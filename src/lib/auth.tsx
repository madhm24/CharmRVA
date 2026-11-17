import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { digits, formatPhone } from './validator';

// Numbers from UC01 (business rules + exception paths).
export const AuthRules = {
  codeLength: 6, // PRO02: 6-digit code
  codeLifetimeMs: 10 * 60 * 1000, // BR02: codes expire after 10 minutes
  maxAttempts: 5, // E03: 5 wrong tries...
  lockMs: 15 * 60 * 1000, // E03: ...locks for 15 minutes
};

export type AccountType = 'user' | 'vendor';
export type ContactMethod = 'phone' | 'email';
export type VendorStatus = 'unverified' | 'pending' | 'verified' | 'rejected';

export const ORG_CATEGORIES = [
  'Music',
  'Food & Drink',
  'Arts & Culture',
  'Sports & Fitness',
  'Nightlife',
  'Community',
  'Education',
  'Other',
];

export type Organization = {
  name: string;
  contactPerson: string;
  address: string;
  category: string;
  website?: string;
};

export type Account = {
  id: string;
  type: AccountType;
  fullName: string; // contact person for vendors
  username: string;
  birthday?: string; // MM/DD/YYYY, users only
  phone?: string; // 10 digits, no dashes
  email?: string; // lowercased
  passwordSalt: string;
  passwordHash: string;
  organization?: Organization;
  vendorStatus?: VendorStatus;
  createdAt: string;
};

/** Everything collected on the sign-up form, before verification. */
export type SignupDraft = {
  type: AccountType;
  fullName: string;
  username: string;
  birthday?: string;
  contactMethod: ContactMethod;
  phone: string;
  email: string;
  password: string;
  organization?: Organization;
};

export type PendingVerification = {
  draft: SignupDraft;
  code: string;
  sentAt: number;
  destination: string;
  failedAttempts: number;
  lockedUntil?: number;
};

export class AuthError extends Error {
  constructor(
    public kind:
      | 'usernameTaken'
      | 'phoneTaken'
      | 'emailTaken'
      | 'wrongCode'
      | 'codeExpired'
      | 'locked'
      | 'noPendingSignup'
      | 'invalidCredentials',
    message: string,
  ) {
    super(message);
  }

  /** E02: account already exists → offer Sign In. */
  get isDuplicateAccount() {
    return this.kind === 'phoneTaken' || this.kind === 'emailTaken';
  }
}

export const firstName = (a: Account) => a.fullName.split(' ')[0] || a.fullName;
export const contactDisplay = (a: Account) => (a.phone ? formatPhone(a.phone) : (a.email ?? ''));
export const expiresAt = (p: PendingVerification) => p.sentAt + AuthRules.codeLifetimeMs;

const ACCOUNTS_KEY = 'charmrva.accounts';
const SESSION_KEY = 'charmrva.session';

const normalizeEmail = (s: string) => s.trim().toLowerCase();

async function hash(password: string, salt: string) {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, salt + password);
}

function makeCode() {
  const bytes = Crypto.getRandomBytes(4);
  const n = ((bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3]) >>> 0;
  return String(n % 1_000_000).padStart(AuthRules.codeLength, '0');
}

function formatTime(ms: number) {
  return new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

/** Pre-made account so the sign-up test case ("rvagirl123" already exists) works out of the box. */
async function demoAccount(): Promise<Account> {
  const salt = Crypto.randomUUID();
  return {
    id: Crypto.randomUUID(),
    type: 'user',
    fullName: 'Demo User',
    username: 'rvagirl123',
    birthday: '05/01/2004',
    phone: '8045550100',
    passwordSalt: salt,
    passwordHash: await hash('Charm123!', salt),
    createdAt: new Date().toISOString(),
  };
}

/** Fixed id so the mock events (and TC-04's "already published Hackathon") belong to this host. */
export const DEMO_HOST_ID = 'demo-host';

/** Pre-made verified host (vendor) account for the event test cases TC-01 to TC-04. */
async function demoHostAccount(): Promise<Account> {
  const salt = Crypto.randomUUID();
  return {
    id: DEMO_HOST_ID,
    type: 'vendor',
    fullName: 'Riley Host',
    username: 'rvahost',
    email: 'rvahost@example.com',
    passwordSalt: salt,
    passwordHash: await hash('Charm123!', salt),
    organization: {
      name: 'RVA Community Events',
      contactPerson: 'Riley Host',
      address: '500 E Broad St, Richmond, VA 23219',
      category: 'Community',
    },
    vendorStatus: 'verified',
    createdAt: new Date().toISOString(),
  };
}

/** Makes sure both demo accounts exist (older saved data on a device may not have the host yet). */
async function withDemoAccounts(saved: Account[]): Promise<Account[]> {
  const next = [...saved];
  if (!next.some((a) => a.username.toLowerCase() === 'rvagirl123')) next.push(await demoAccount());
  if (!next.some((a) => a.id === DEMO_HOST_ID)) next.push(await demoHostAccount());
  return next;
}

type AuthContextValue = {
  ready: boolean;
  currentAccount: Account | null;
  pending: PendingVerification | null;
  isUsernameTaken: (username: string) => boolean;
  beginSignup: (draft: SignupDraft) => void;
  resendCode: () => void;
  verify: (code: string) => Promise<Account>;
  signIn: (identifier: string, password: string) => Promise<Account>;
  signOut: () => Promise<void>;
  resetDemoData: () => Promise<void>;
  demoVerifyVendor: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Local, on-device auth so the team can demo the flow before there's a backend.
 * Accounts are saved with AsyncStorage (localStorage on web); passwords are salted + hashed (SHA-256).
 * Swap the inside of this provider for a real backend (Firebase, Supabase, etc.) later — the screens
 * only call beginSignup / resendCode / verify / signIn / signOut.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [currentAccount, setCurrentAccount] = useState<Account | null>(null);
  const [pending, setPending] = useState<PendingVerification | null>(null);

  // Refs so async functions always see the latest values.
  const accountsRef = useRef(accounts);
  const pendingRef = useRef(pending);
  accountsRef.current = accounts;
  pendingRef.current = pending;

  const saveAccounts = useCallback(async (next: Account[]) => {
    accountsRef.current = next;
    setAccounts(next);
    await AsyncStorage.setItem(ACCOUNTS_KEY, JSON.stringify(next));
  }, []);

  const updatePending = useCallback((next: PendingVerification | null) => {
    pendingRef.current = next;
    setPending(next);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(ACCOUNTS_KEY);
        const stored: Account[] = raw ? JSON.parse(raw) : [];
        const saved = await withDemoAccounts(stored);
        if (saved.length !== stored.length) {
          await AsyncStorage.setItem(ACCOUNTS_KEY, JSON.stringify(saved));
        }
        accountsRef.current = saved;
        setAccounts(saved);
        const sessionId = await AsyncStorage.getItem(SESSION_KEY);
        setCurrentAccount(saved.find((a) => a.id === sessionId) ?? null);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const startSession = useCallback(async (account: Account) => {
    setCurrentAccount(account);
    await AsyncStorage.setItem(SESSION_KEY, account.id);
  }, []);

  const isUsernameTaken = useCallback((username: string) => {
    const u = username.toLowerCase();
    return accountsRef.current.some((a) => a.username.toLowerCase() === u);
  }, []);

  // UC01 steps 6–7: check for duplicates (BR01), then "send" a code.
  const beginSignup = useCallback(
    (draft: SignupDraft) => {
      if (isUsernameTaken(draft.username)) {
        throw new AuthError('usernameTaken', 'That username is already taken. Please choose another.');
      }
      let destination: string;
      if (draft.contactMethod === 'phone') {
        const phone = digits(draft.phone);
        if (accountsRef.current.some((a) => a.phone === phone)) {
          throw new AuthError('phoneTaken', 'An account already uses this phone number.');
        }
        destination = formatPhone(phone);
      } else {
        const email = normalizeEmail(draft.email);
        if (accountsRef.current.some((a) => a.email === email)) {
          throw new AuthError('emailTaken', 'An account already uses this email.');
        }
        destination = email;
      }
      const code = makeCode();
      updatePending({ draft, code, sentAt: Date.now(), destination, failedAttempts: 0 });
      // No SMS/email service yet, so the code is shown on screen and logged for testing.
      console.log(`[CharmRVA] Verification code for ${destination}: ${code}`);
    },
    [isUsernameTaken, updatePending],
  );

  // A02: send a new code and invalidate the old one.
  const resendCode = useCallback(() => {
    const p = pendingRef.current;
    if (!p) return;
    const code = makeCode();
    updatePending({ ...p, code, sentAt: Date.now() });
    console.log(`[CharmRVA] New verification code for ${p.destination}: ${code}`);
  }, [updatePending]);

  // UC01 steps 8–9: check the code, create the account, sign the person in.
  const verify = useCallback(
    async (code: string) => {
      const p = pendingRef.current;
      if (!p) throw new AuthError('noPendingSignup', 'Your sign-up session ended. Please start again.');
      const now = Date.now();
      if (p.lockedUntil && p.lockedUntil > now) {
        throw new AuthError('locked', `Too many wrong codes. Try again at ${formatTime(p.lockedUntil)}.`);
      }
      if (now > expiresAt(p)) {
        throw new AuthError('codeExpired', 'That code has expired. Tap Resend code to get a new one.');
      }
      if (code !== p.code) {
        const failed = p.failedAttempts + 1;
        if (failed >= AuthRules.maxAttempts) {
          const lockedUntil = now + AuthRules.lockMs;
          updatePending({ ...p, failedAttempts: 0, lockedUntil });
          throw new AuthError('locked', `Too many wrong codes. Try again at ${formatTime(lockedUntil)}.`);
        }
        updatePending({ ...p, failedAttempts: failed });
        const left = AuthRules.maxAttempts - failed;
        throw new AuthError('wrongCode', `That code doesn't match. ${left} ${left === 1 ? 'try' : 'tries'} left.`);
      }

      const d = p.draft;
      const salt = Crypto.randomUUID();
      const account: Account = {
        id: Crypto.randomUUID(),
        type: d.type,
        fullName: d.fullName.trim(),
        username: d.username,
        birthday: d.birthday,
        phone: d.contactMethod === 'phone' ? digits(d.phone) : undefined,
        email: d.contactMethod === 'email' ? normalizeEmail(d.email) : undefined,
        passwordSalt: salt,
        passwordHash: await hash(d.password, salt),
        organization: d.organization,
        vendorStatus: d.type === 'vendor' ? 'unverified' : undefined, // A01 step 3d
        createdAt: new Date().toISOString(),
      };
      await saveAccounts([...accountsRef.current, account]);
      updatePending(null);
      await startSession(account);
      return account;
    },
    [saveAccounts, startSession, updatePending],
  );

  /** Sign in with username, email, or phone number plus password. */
  const signIn = useCallback(
    async (identifier: string, password: string) => {
      const id = identifier.trim();
      const lowered = id.toLowerCase();
      const phone = digits(id);
      const account = accountsRef.current.find(
        (a) =>
          a.username.toLowerCase() === lowered ||
          (a.email !== undefined && a.email === lowered) ||
          (phone.length === 10 && a.phone === phone),
      );
      if (!account || (await hash(password, account.passwordSalt)) !== account.passwordHash) {
        throw new AuthError(
          'invalidCredentials',
          "We couldn't sign you in. Check your username, email, or phone and password.",
        );
      }
      await startSession(account);
      return account;
    },
    [startSession],
  );

  const signOut = useCallback(async () => {
    setCurrentAccount(null);
    await AsyncStorage.removeItem(SESSION_KEY);
  }, []);

  /** Wipes every account on this device and re-adds the demo accounts. */
  const resetDemoData = useCallback(async () => {
    await signOut();
    updatePending(null);
    await saveAccounts(await withDemoAccounts([]));
  }, [saveAccounts, signOut, updatePending]);

  /**
   * Stand-in for UC03 (admin verifies a vendor) until there's an admin screen:
   * marks the signed-in vendor as verified so they can post events (BR01).
   */
  const demoVerifyVendor = useCallback(async () => {
    const me = currentAccount;
    if (!me || me.type !== 'vendor') return;
    const updated: Account = { ...me, vendorStatus: 'verified' };
    await saveAccounts(accountsRef.current.map((a) => (a.id === me.id ? updated : a)));
    setCurrentAccount(updated);
  }, [currentAccount, saveAccounts]);

  return (
    <AuthContext.Provider
      value={{
        ready,
        currentAccount,
        pending,
        isUsernameTaken,
        beginSignup,
        resendCode,
        verify,
        signIn,
        signOut,
        resetDemoData,
        demoVerifyVendor,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

// Input rules from UC01's Business Rules and Data Description.
// Each function returns null when the input is valid, or an error message to show.

// BR04: the team hasn't picked the target age range yet. 13 keeps us clear of COPPA (NFR04).
export const MINIMUM_AGE = 13;

export const digits = (s: string) => s.replace(/\D/g, '');

/** "8041234567" -> "804-123-4567" (also works while the user is still typing). */
export function formatPhone(s: string) {
  const d = digits(s).slice(0, 10);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}-${d.slice(3)}`;
  return `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`;
}

/** Adds slashes while typing a birthday: "05012004" -> "05/01/2004". */
export function formatBirthday(s: string) {
  const d = digits(s).slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

/** Parses MM/DD/YYYY into a Date, or null if it isn't a real date. */
export function parseBirthday(s: string): Date | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s);
  if (!m) return null;
  const [month, day, year] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(year, month - 1, day);
  const isReal =
    date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  return isReal ? date : null;
}

export function validateFullName(s: string) {
  const t = s.trim();
  if (t.length < 2 || t.length > 50) return 'Name must be 2–50 characters.';
  if (!/^[A-Za-z][A-Za-z \-]*$/.test(t)) return 'Use letters, spaces, and hyphens only.';
  return null;
}

export function validateUsername(s: string) {
  if (s.length < 3 || s.length > 20) return 'Username must be 3–20 characters.';
  if (!/^[A-Za-z0-9_.]+$/.test(s)) return 'Use letters, numbers, periods, or underscores.';
  return null;
}

export function validatePhone(s: string) {
  return digits(s).length === 10 ? null : 'Enter a 10-digit phone number.';
}

export function validateEmail(s: string) {
  const t = s.trim();
  if (t.length < 8 || t.length > 64) return 'Invalid email address';
  if (!/^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$/.test(t)) return 'Invalid email address';
  return null;
}

/** BR03: at least 8 characters with a letter, a number, and a special character. */
export function validatePassword(s: string) {
  const missing: string[] = [];
  if (s.length < 8 || s.length > 64) missing.push('8–64 characters');
  if (!/[A-Za-z]/.test(s)) missing.push('a letter');
  if (!/[0-9]/.test(s)) missing.push('a number');
  if (!/[^A-Za-z0-9]/.test(s)) missing.push('a special character');
  return missing.length ? `Password needs ${missing.join(', ')}.` : null;
}

export function validateConfirm(password: string, confirm: string) {
  return password === confirm ? null : "Passwords don't match.";
}

export function validateBirthday(s: string, now = new Date()) {
  const date = parseBirthday(s);
  if (!date) return 'Enter your birthday as MM/DD/YYYY.';
  if (date > now) return "Birthday can't be in the future.";
  let age = now.getFullYear() - date.getFullYear();
  const hadBirthday =
    now.getMonth() > date.getMonth() ||
    (now.getMonth() === date.getMonth() && now.getDate() >= date.getDate());
  if (!hadBirthday) age -= 1;
  return age >= MINIMUM_AGE ? null : `You must be at least ${MINIMUM_AGE} to use Charm RVA.`;
}

export function validateLength(s: string, field: string, min: number, max: number) {
  const n = s.trim().length;
  return n >= min && n <= max ? null : `${field} must be ${min}–${max} characters.`;
}

/** Optional field. If filled in, it must be a full https:// link. */
export function validateWebsite(s: string) {
  const t = s.trim();
  if (!t) return null;
  if (t.length > 200 || !/^https:\/\/[^\s/$.?#].[^\s]*$/i.test(t)) {
    return 'Enter a full link starting with https://';
  }
  return null;
}

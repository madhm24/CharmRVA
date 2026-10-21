import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import {
  Card,
  ChipPicker,
  ErrorBanner,
  LabeledField,
  LinkButton,
  PrimaryButton,
  Screen,
  ScreenHeader,
  SectionTitle,
  Segmented,
  text,
} from '@/components/ui';
import { AccountType, AuthError, ContactMethod, ORG_CATEGORIES, useAuth } from '@/lib/auth';
import {
  formatBirthday,
  formatPhone,
  validateBirthday,
  validateConfirm,
  validateEmail,
  validateFullName,
  validateLength,
  validatePassword,
  validatePhone,
  validateUsername,
  validateWebsite,
} from '@/lib/validator';

type Field =
  | 'fullName'
  | 'username'
  | 'birthday'
  | 'phone'
  | 'email'
  | 'password'
  | 'confirm'
  | 'orgName'
  | 'address'
  | 'website';

/** PRO02 (user registration form) and PRO03 (vendor organization form). */
export default function SignUp() {
  const params = useLocalSearchParams<{ type?: string }>();
  const type: AccountType = params.type === 'vendor' ? 'vendor' : 'user';
  const isVendor = type === 'vendor';

  const router = useRouter();
  const { beginSignup, isUsernameTaken } = useAuth();

  // Shared fields
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [birthday, setBirthday] = useState('');
  const [contactMethod, setContactMethod] = useState<ContactMethod>('phone');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  // Vendor-only fields (A01)
  const [orgName, setOrgName] = useState('');
  const [address, setAddress] = useState('');
  const [category, setCategory] = useState(ORG_CATEGORIES[0]);
  const [website, setWebsite] = useState('');

  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [banner, setBanner] = useState<AuthError | null>(null);

  // UC01 step 6: validate everything, then send the code.
  function submit() {
    const e: Partial<Record<Field, string | null>> = {
      fullName: validateFullName(fullName),
      username:
        validateUsername(username) ??
        (isUsernameTaken(username) ? 'That username is already taken. Please choose another.' : null),
      password: validatePassword(password),
      confirm: validateConfirm(password, confirm),
    };
    if (!isVendor) e.birthday = validateBirthday(birthday);
    if (contactMethod === 'phone') e.phone = validatePhone(phone);
    else e.email = validateEmail(email);
    if (isVendor) {
      e.orgName = validateLength(orgName, 'Organization name', 2, 100);
      e.address = validateLength(address, 'Address', 5, 150);
      e.website = validateWebsite(website);
    }

    const found = Object.fromEntries(Object.entries(e).filter(([, v]) => v)) as Partial<
      Record<Field, string>
    >;
    setErrors(found);
    setBanner(null);
    if (Object.keys(found).length > 0) return; // E01: invalid fields are highlighted

    try {
      beginSignup({
        type,
        fullName,
        username,
        birthday: isVendor ? undefined : birthday,
        contactMethod,
        phone,
        email,
        password,
        organization: isVendor
          ? {
              name: orgName.trim(),
              contactPerson: fullName.trim(),
              address: address.trim(),
              category,
              website: website.trim() || undefined,
            }
          : undefined,
      });
      router.push('/verify');
    } catch (err) {
      if (err instanceof AuthError) {
        if (err.kind === 'usernameTaken') setErrors((prev) => ({ ...prev, username: err.message }));
        else setBanner(err); // E02: account already exists
      }
    }
  }

  return (
    <Screen>
      <ScreenHeader
        title={isVendor ? 'Vendor sign up' : 'Create your account'}
        subtitle={isVendor ? 'Tell us about your organization.' : 'Find Richmond events that fit you.'}
      />

      {banner && (
        <ErrorBanner
          message={banner.message}
          actionTitle={banner.isDuplicateAccount ? 'Sign in instead' : undefined}
          onAction={() => router.replace('/sign-in')}
        />
      )}

      {isVendor && (
        <Card>
          <SectionTitle>Organization</SectionTitle>
          <LabeledField
            label="Organization name"
            value={orgName}
            onChangeText={setOrgName}
            placeholder="Scott's Addition Makers Market"
            error={errors.orgName}
            autoCapitalize="words"
            textContentType="organizationName"
          />
          <LabeledField
            label="Address"
            value={address}
            onChangeText={setAddress}
            placeholder="123 W Broad St, Richmond, VA 23220"
            error={errors.address}
            autoCapitalize="words"
            textContentType="fullStreetAddress"
            autoComplete="street-address"
          />
          <View style={{ gap: 8 }}>
            <Text style={[text.body, text.bold, { fontSize: 14 }]}>Category</Text>
            <ChipPicker options={ORG_CATEGORIES} value={category} onChange={setCategory} />
          </View>
          <LabeledField
            label="Website or social link (optional)"
            value={website}
            onChangeText={setWebsite}
            placeholder="https://instagram.com/yourorg"
            error={errors.website}
            keyboardType="url"
            textContentType="URL"
          />
        </Card>
      )}

      <Card>
        <SectionTitle>{isVendor ? 'Contact' : 'About you'}</SectionTitle>
        <LabeledField
          label={isVendor ? 'Contact person' : 'Full name'}
          value={fullName}
          onChangeText={setFullName}
          placeholder="Jordan Lee"
          error={errors.fullName}
          autoCapitalize="words"
          textContentType="name"
          autoComplete="name"
        />
        <LabeledField
          label="Username"
          value={username}
          onChangeText={setUsername}
          placeholder="jordan.rva"
          error={errors.username}
          textContentType="username"
          autoComplete="username"
        />
        {!isVendor && (
          <LabeledField
            label="Birthday"
            value={birthday}
            onChangeText={(v) => setBirthday(formatBirthday(v))}
            placeholder="MM/DD/YYYY"
            error={errors.birthday}
            keyboardType="number-pad"
            maxLength={10}
            autoComplete="birthdate-full"
          />
        )}

        <View style={{ gap: 8 }}>
          <Text style={[text.body, text.bold, { fontSize: 14 }]}>Sign up with</Text>
          <Segmented
            options={[
              { value: 'phone', label: 'Phone' },
              { value: 'email', label: 'Email' },
            ]}
            value={contactMethod}
            onChange={setContactMethod}
          />
        </View>

        {contactMethod === 'phone' ? (
          <LabeledField
            label="Phone number"
            value={phone}
            onChangeText={(v) => setPhone(formatPhone(v))}
            placeholder="804-123-4567"
            error={errors.phone}
            keyboardType="phone-pad"
            textContentType="telephoneNumber"
            autoComplete="tel"
            maxLength={12}
          />
        ) : (
          <LabeledField
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            error={errors.email}
            keyboardType="email-address"
            textContentType="emailAddress"
            autoComplete="email"
          />
        )}
      </Card>

      <Card>
        <LabeledField
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="At least 8 characters"
          error={errors.password}
          secure
          textContentType="newPassword"
          autoComplete="new-password"
        />
        <LabeledField
          label="Confirm password"
          value={confirm}
          onChangeText={setConfirm}
          placeholder="Type it again"
          error={errors.confirm}
          secure
          textContentType="newPassword"
          autoComplete="new-password"
        />
        <Text style={text.muted}>
          Use 8+ characters with a letter, a number, and a special character (like ! or #).
        </Text>
      </Card>

      <PrimaryButton title={isVendor ? 'Continue' : 'Send verification code'} onPress={submit} />
      <LinkButton title="Already have an account? Sign in" onPress={() => router.replace('/sign-in')} />
    </Screen>
  );
}

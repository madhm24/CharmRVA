import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import {
  Card,
  ErrorBanner,
  LabeledField,
  LinkButton,
  PrimaryButton,
  Screen,
  ScreenHeader,
  text,
} from '@/components/ui';
import { AuthError, useAuth } from '@/lib/auth';

export default function SignIn() {
  const router = useRouter();
  const { signIn } = useAuth();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showResetInfo, setShowResetInfo] = useState(false);

  async function submit() {
    if (!identifier || !password) {
      setError('Enter your username, email, or phone and your password.');
      return;
    }
    try {
      await signIn(identifier, password);
      setError(null);
      router.replace('/welcome');
    } catch (err) {
      setError(err instanceof AuthError ? err.message : 'Something went wrong. Please try again.');
    }
  }

  return (
    <Screen>
      <ScreenHeader title="Welcome back" subtitle="Sign in to see what's happening in RVA." />

      {error && <ErrorBanner message={error} />}

      <Card>
        <LabeledField
          label="Username, email, or phone"
          value={identifier}
          onChangeText={setIdentifier}
          placeholder="jordan.rva"
          textContentType="username"
          autoComplete="username"
        />
        <LabeledField
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Your password"
          secure
          textContentType="password"
          autoComplete="current-password"
          onSubmitEditing={submit}
          returnKeyType="go"
        />
        <LinkButton title="Forgot password?" onPress={() => setShowResetInfo((s) => !s)} />
        {showResetInfo && (
          <Text style={[text.muted, { textAlign: 'center' }]}>
            Password reset is coming soon. For now, use Reset demo data on the first screen to start
            fresh.
          </Text>
        )}
      </Card>

      <PrimaryButton title="Sign In" onPress={submit} />
      <LinkButton title="New here? Create an account" onPress={() => router.replace('/account-type')} />
    </Screen>
  );
}

import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  Card,
  FieldError,
  InfoBanner,
  LinkButton,
  PrimaryButton,
  Screen,
  ScreenHeader,
  text,
} from '@/components/ui';
import { AuthError, AuthRules, expiresAt, useAuth } from '@/lib/auth';
import { colors } from '@/lib/theme';
import { digits } from '@/lib/validator';

/** PRO02: 6-digit code entry (UC01 steps 8–9, A02 resend, E03 wrong/expired code). */
export default function Verify() {
  const router = useRouter();
  const { pending, verify, resendCode } = useAuth();

  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  const [now, setNow] = useState(Date.now());
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  // Tick once a second for the countdown.
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  if (!pending) {
    return (
      <Screen>
        <ScreenHeader title="Session ended" subtitle="Please start sign-up again." />
        <PrimaryButton title="Back to start" onPress={() => router.replace('/')} />
      </Screen>
    );
  }

  const remaining = Math.max(0, Math.floor((expiresAt(pending) - now) / 1000));
  const countdown = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`;

  async function submit(value = code) {
    setInfo(null);
    if (value.length !== AuthRules.codeLength) {
      setError(`Enter all ${AuthRules.codeLength} digits.`);
      return;
    }
    try {
      await verify(value);
      setError(null);
      router.replace('/welcome');
    } catch (err) {
      setError(err instanceof AuthError ? err.message : 'Something went wrong. Please try again.');
      setCode('');
    }
  }

  function onChange(v: string) {
    const next = digits(v).slice(0, AuthRules.codeLength);
    setCode(next);
    if (next.length === AuthRules.codeLength) submit(next);
  }

  const chars = code.split('');
  const current = Math.min(chars.length, AuthRules.codeLength - 1);

  return (
    <Screen>
      <ScreenHeader
        title="Verify it's you"
        subtitle={`Enter the ${AuthRules.codeLength}-digit code we sent to ${pending.destination}.`}
      />

      {/* Stand-in until a real SMS / email service is connected. */}
      <InfoBanner>
        <Text style={[text.body, { fontSize: 14 }]}>
          Demo mode: no text or email is sent yet. Your code is{' '}
          <Text style={[text.bold, { letterSpacing: 1 }]} testID="demo-code">
            {pending.code}
          </Text>
        </Text>
      </InfoBanner>

      <Card>
        {/* Six boxes drawn on top of one real text field (so SMS autofill still works). */}
        <Pressable onPress={() => inputRef.current?.focus()} style={styles.boxes} accessible={false}>
          {Array.from({ length: AuthRules.codeLength }, (_, i) => {
            const active = focused && i === current;
            return (
              <View key={i} style={[styles.box, active && styles.boxActive]}>
                <Text style={styles.digit}>{chars[i] ?? ''}</Text>
              </View>
            );
          })}
          <TextInput
            ref={inputRef}
            value={code}
            onChangeText={onChange}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="one-time-code"
            maxLength={AuthRules.codeLength}
            autoFocus
            caretHidden
            accessibilityLabel="Verification code"
            style={styles.hiddenInput}
          />
        </Pressable>

        <Text style={[text.muted, { textAlign: 'center' }, remaining === 0 && { color: colors.error }]}>
          {remaining > 0 ? `Code expires in ${countdown}` : 'Code expired. Tap Resend code.'}
        </Text>
        <FieldError message={error} />
        {info ? <Text style={[text.muted, { color: colors.sageDark }]}>✓ {info}</Text> : null}
      </Card>

      <PrimaryButton title="Verify" onPress={() => submit()} />
      <LinkButton
        title="Resend code"
        onPress={() => {
          resendCode();
          setCode('');
          setError(null);
          setInfo("New code sent. The old one won't work anymore.");
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  boxes: { flexDirection: 'row', justifyContent: 'center', gap: 8, position: 'relative' },
  box: {
    width: 44,
    height: 54,
    borderRadius: 12,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: 'rgba(156, 175, 136, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxActive: { borderColor: colors.sageDark, borderWidth: 2 },
  digit: { fontSize: 24, fontWeight: '700', color: colors.sageDeep, fontVariant: ['tabular-nums'] },
  // Covers the boxes so taps focus it, but stays invisible.
  hiddenInput: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.01,
    color: 'transparent',
    fontSize: 1,
  },
});

import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CloverLogo } from '@/components/CloverLogo';
import { LinkButton, PrimaryButton, Screen, SecondaryButton, text } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { useEvents } from '@/lib/events';
import { colors } from '@/lib/theme';

/** PRO01: Welcome screen with Sign Up and Sign In. */
export default function Landing() {
  const router = useRouter();
  const { resetDemoData } = useAuth();
  const { resetEvents } = useEvents();
  const [resetDone, setResetDone] = useState(false);

  return (
    <Screen showBack={false}>
      <View style={styles.hero}>
        <CloverLogo size={140} />
        <Text style={styles.appName} accessibilityRole="header">
          Charm RVA
        </Text>
        <Text style={styles.tagline}>Your lucky find for Richmond events.</Text>
      </View>

      <View style={{ gap: 12 }}>
        <PrimaryButton title="Sign Up" onPress={() => router.push('/account-type')} />
        <SecondaryButton title="Sign In" onPress={() => router.push('/sign-in')} />
      </View>

      {__DEV__ && (
        <View style={{ alignItems: 'center', gap: 4 }}>
          <LinkButton
            title="Reset demo data"
            onPress={async () => {
              await resetEvents();
              await resetDemoData();
              setResetDone(true);
            }}
          />
          {resetDone && <Text style={text.muted}>All accounts and events on this device were reset.</Text>}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 10, paddingTop: 48, paddingBottom: 24 },
  appName: { fontSize: 42, fontWeight: '800', color: colors.sageDeep, marginTop: 8 },
  tagline: { fontSize: 18, color: colors.muted, textAlign: 'center' },
});

import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CloverLogo } from '@/components/CloverLogo';
import { Card, PrimaryButton, Screen, SecondaryButton, SectionTitle, text } from '@/components/ui';
import { contactDisplay, firstName, useAuth } from '@/lib/auth';
import { colors } from '@/lib/theme';

const STATUS_LABEL = {
  unverified: 'Unverified',
  pending: 'Pending review',
  verified: 'Verified',
  rejected: 'Rejected',
} as const;

/** The page people land on after signing up or signing in. */
export default function Welcome() {
  const router = useRouter();
  const { currentAccount: account, signOut } = useAuth();
  const [comingSoon, setComingSoon] = useState(false);

  if (!account) return null; // the layout redirects signed-out visitors

  return (
    <Screen showBack={false}>
      <View style={styles.hero}>
        <CloverLogo size={110} />
        <Text style={styles.kicker}>Welcome to Charm RVA,</Text>
        <Text style={styles.name} accessibilityRole="header">
          {firstName(account)}!
        </Text>
      </View>

      {account.type === 'vendor' ? (
        // BR05: vendors can't post events until verified (UC03).
        <Card>
          <SectionTitle>{`Status: ${STATUS_LABEL[account.vendorStatus ?? 'unverified']}`}</SectionTitle>
          <Text style={text.body}>
            You'll be able to post events after the Charm RVA team verifies your organization.
          </Text>
          <PrimaryButton title="Apply for Verification" onPress={() => setComingSoon(true)} />
        </Card>
      ) : (
        // SRS: after sign-up the user takes the interest survey (next sprint).
        <Card>
          <SectionTitle>You're all set ✓</SectionTitle>
          <Text style={text.body}>
            Next, tell us what you're into so we can show you events you'll love.
          </Text>
          <PrimaryButton title="Take the interest survey" onPress={() => setComingSoon(true)} />
        </Card>
      )}

      {comingSoon && (
        <Text style={[text.muted, { textAlign: 'center' }]}>
          This part of Charm RVA is still being built.
        </Text>
      )}

      <Card>
        <SectionTitle>Your account</SectionTitle>
        <InfoRow label="Username" value={`@${account.username}`} />
        <InfoRow label={account.phone ? 'Phone' : 'Email'} value={contactDisplay(account)} />
        <InfoRow label="Account type" value={account.type === 'vendor' ? 'Vendor' : 'User'} />
        {account.organization && <InfoRow label="Organization" value={account.organization.name} />}
      </Card>

      <SecondaryButton
        title="Sign Out"
        onPress={async () => {
          await signOut();
          router.replace('/');
        }}
      />
    </Screen>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={[text.body, { color: colors.muted }]}>{label}</Text>
      <Text style={[text.body, { fontWeight: '600', flexShrink: 1, textAlign: 'right' }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 6, paddingTop: 40, paddingBottom: 8 },
  kicker: { fontSize: 19, color: colors.muted, marginTop: 10 },
  name: { fontSize: 38, fontWeight: '800', color: colors.sageDeep, textAlign: 'center' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
});

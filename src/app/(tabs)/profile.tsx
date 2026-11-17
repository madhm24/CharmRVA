import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CloverLogo } from '@/components/CloverLogo';
import { Card, LinkButton, PrimaryButton, Screen, SecondaryButton, SectionTitle, text } from '@/components/ui';
import { contactDisplay, useAuth } from '@/lib/auth';
import { useEvents } from '@/lib/events';
import { colors } from '@/lib/theme';

const STATUS_LABEL = {
  unverified: 'Unverified',
  pending: 'Pending review',
  verified: 'Verified',
  rejected: 'Rejected',
} as const;

/** Profile + settings (replaces the old welcome page). */
export default function Profile() {
  const router = useRouter();
  const { currentAccount: account, signOut, resetDemoData } = useAuth();
  const { resetEvents } = useEvents();
  const [comingSoon, setComingSoon] = useState(false);

  if (!account) return null;

  return (
    <Screen showBack={false} inTabs>
      <View style={styles.hero}>
        <View style={styles.avatar}>
          <CloverLogo size={58} color={colors.white} />
        </View>
        <Text style={styles.name} accessibilityRole="header">
          {account.fullName}
        </Text>
        <Text style={styles.handle}>@{account.username}</Text>
      </View>

      <Card>
        <SectionTitle>Your account</SectionTitle>
        <InfoRow label="Username" value={`@${account.username}`} />
        <InfoRow label={account.phone ? 'Phone' : 'Email'} value={contactDisplay(account)} />
        <InfoRow label="Account type" value={account.type === 'vendor' ? 'Vendor (host)' : 'User'} />
        {account.organization && <InfoRow label="Organization" value={account.organization.name} />}
        {account.type === 'vendor' && (
          <InfoRow label="Verification" value={STATUS_LABEL[account.vendorStatus ?? 'unverified']} />
        )}
      </Card>

      {account.type === 'user' && (
        // SRS: interest survey (next sprint) will personalize Explore.
        <Card>
          <SectionTitle>Your interests</SectionTitle>
          <Text style={text.body}>Tell us what you're into so Explore can show events you'll love.</Text>
          <PrimaryButton title="Take the interest survey" onPress={() => setComingSoon(true)} />
          {comingSoon && <Text style={text.muted}>This part of Charm RVA is still being built.</Text>}
        </Card>
      )}

      <SecondaryButton
        title="Sign Out"
        onPress={async () => {
          await signOut();
          router.replace('/');
        }}
      />

      <LinkButton
        title="Reset demo data"
        onPress={async () => {
          await resetEvents();
          await resetDemoData();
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
  hero: { alignItems: 'center', gap: 4, paddingTop: 24 },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.sageDark,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  name: { fontSize: 26, fontWeight: '800', color: colors.sageDeep, textAlign: 'center' },
  handle: { fontSize: 15, color: colors.muted },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
});

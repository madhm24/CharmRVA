import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PlusIcon } from '@/components/icons';
import { Card, InfoBanner, LinkButton, PrimaryButton, Screen, SecondaryButton, SectionTitle, text } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { shortDate, useEvents } from '@/lib/events';
import { colors } from '@/lib/theme';

const STATUS_LABEL = {
  unverified: 'Unverified',
  pending: 'Pending review',
  verified: 'Verified',
  rejected: 'Rejected',
} as const;

/** Host (vendor) dashboard: the "Post an Event" entry point for UC01, plus saved drafts. */
export default function HostDashboard() {
  const router = useRouter();
  const { currentAccount: account, demoVerifyVendor } = useAuth();
  const { events, deleteDraft } = useEvents();
  const { saved } = useLocalSearchParams<{ saved?: string }>();
  if (!account) return null;

  const isVendor = account.type === 'vendor';
  const verified = isVendor && account.vendorStatus === 'verified';
  const mine = events.filter((e) => e.hostId === account.id);
  const drafts = mine.filter((e) => e.status === 'draft');
  const publishedCount = mine.filter((e) => e.status === 'published').length;

  return (
    <Screen showBack={false} inTabs>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          Host Dashboard
        </Text>
        <Text style={styles.subtitle}>
          {isVendor ? (account.organization?.name ?? account.fullName) : 'Create and host events in RVA'}
        </Text>
      </View>

      {!isVendor ? (
        // BR01: only registered vendors may post events.
        <Card>
          <SectionTitle>Hosting is for vendor accounts</SectionTitle>
          <Text style={text.body}>
            To post events, sign up with a vendor (host) account. Your organization gets verified by the Charm RVA
            team, then you can publish events here.
          </Text>
        </Card>
      ) : !verified ? (
        <Card>
          <SectionTitle>{`Status: ${STATUS_LABEL[account.vendorStatus ?? 'unverified']}`}</SectionTitle>
          <Text style={text.body}>
            You can post events once the Charm RVA team verifies your organization (BR01).
          </Text>
          <InfoBanner>
            <Text style={text.muted}>
              Demo only: there's no admin screen yet, so you can verify this account yourself to test posting.
            </Text>
          </InfoBanner>
          <SecondaryButton title="Verify my account (demo)" onPress={demoVerifyVendor} />
        </Card>
      ) : (
        <>
          {saved ? (
            <View style={styles.savedBanner} accessibilityRole="alert">
              <Text style={styles.savedText}>✓ Draft saved: "{saved}". Continue it any time below.</Text>
              <LinkButton title="Dismiss" onPress={() => router.setParams({ saved: undefined })} />
            </View>
          ) : null}

          <Pressable
            onPress={() => router.push('/post-event')}
            accessibilityRole="button"
            accessibilityLabel="Post an Event"
            style={({ pressed }) => [styles.postCard, pressed && { opacity: 0.9, transform: [{ scale: 0.99 }] }]}
          >
            <View style={styles.postIcon}>
              <PlusIcon size={34} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.postTitle}>Post an Event</Text>
              <Text style={styles.postSub}>Fill in the details, preview it, then publish.</Text>
            </View>
          </Pressable>

          <Card>
            <SectionTitle>{`Drafts (${drafts.length})`}</SectionTitle>
            {drafts.length === 0 ? (
              <Text style={text.muted}>Tap "Save as Draft" on the event form to finish an event later.</Text>
            ) : (
              drafts.map((d) => (
                <View key={d.id} style={styles.draftRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={[text.body, text.bold]} numberOfLines={1}>
                      {d.title.trim() || 'Untitled event'}
                    </Text>
                    <Text style={text.muted}>
                      Draft{d.date ? ` · ${shortDate(d.date)}` : ''}
                    </Text>
                  </View>
                  <LinkButton
                    title="Continue"
                    onPress={() => router.push({ pathname: '/post-event', params: { draftId: d.id } })}
                  />
                  <LinkButton title="Delete" onPress={() => deleteDraft(d.id)} />
                </View>
              ))
            )}
          </Card>

          <Card>
            <SectionTitle>{`Published events (${publishedCount})`}</SectionTitle>
            <Text style={text.muted}>Your published events are listed under Your Events and in Explore.</Text>
            <PrimaryButton title="See Your Events" onPress={() => router.navigate('/my-events')} />
          </Card>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 12, gap: 2 },
  title: { fontSize: 30, fontWeight: '800', color: colors.sageDeep },
  subtitle: { fontSize: 14, color: colors.muted },
  postCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: colors.sageDark,
    borderRadius: 22,
    padding: 20,
  },
  postIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  postTitle: { color: colors.white, fontSize: 20, fontWeight: '800' },
  postSub: { color: 'rgba(255,255,255,0.85)', fontSize: 14, marginTop: 2 },
  savedBanner: {
    backgroundColor: colors.sageLight,
    borderColor: colors.sage,
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 4,
  },
  savedText: { color: colors.sageDeep, fontSize: 14, fontWeight: '700' },
  draftRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});

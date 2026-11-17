import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { EmptyState, EventGrid } from '@/components/events';
import { Screen, SectionTitle } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { CharmEvent, eventStart, useEvents } from '@/lib/events';
import { colors } from '@/lib/theme';

const byDate = (a: CharmEvent, b: CharmEvent) => (eventStart(a)?.getTime() ?? 0) - (eventStart(b)?.getTime() ?? 0);

/** Your events: what you host (published + drafts) and what you starred. */
export default function MyEvents() {
  const router = useRouter();
  const { currentAccount: account } = useAuth();
  const { events, saved } = useEvents();
  if (!account) return null;

  const open = (e: CharmEvent) =>
    e.status === 'draft'
      ? router.push({ pathname: '/post-event', params: { draftId: e.id } })
      : router.push({ pathname: '/event/[id]', params: { id: e.id } });

  const hosting = events.filter((e) => e.hostId === account.id).sort(byDate);
  const savedIds = saved[account.id] ?? [];
  const starred = events.filter((e) => e.status === 'published' && savedIds.includes(e.id)).sort(byDate);
  const isVendor = account.type === 'vendor';

  return (
    <Screen showBack={false} inTabs>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          Your Events
        </Text>
        <Text style={styles.subtitle}>{isVendor ? 'Events you host and events you saved' : 'Events you saved'}</Text>
      </View>

      {isVendor && (
        <View style={{ gap: 10 }}>
          <SectionTitle>{`Hosting (${hosting.length})`}</SectionTitle>
          {hosting.length ? (
            <EventGrid
              events={hosting}
              onOpen={open}
              badgeFor={(e) => (e.status === 'draft' ? 'Draft' : 'Published')}
            />
          ) : (
            <EmptyState title="Nothing hosted yet" message="Tap the + button to post your first event." />
          )}
        </View>
      )}

      <View style={{ gap: 10 }}>
        <SectionTitle>{`Saved (${starred.length})`}</SectionTitle>
        {starred.length ? (
          <EventGrid events={starred} onOpen={open} />
        ) : (
          <EmptyState title="No saved events" message="Tap the star on any event to keep it here." />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 12, gap: 2 },
  title: { fontSize: 30, fontWeight: '800', color: colors.sageDeep },
  subtitle: { fontSize: 14, color: colors.muted },
});

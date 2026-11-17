import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { EmptyState, EventGrid } from '@/components/events';
import { PrimaryButton, Screen } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { upcomingPublished, useEvents } from '@/lib/events';
import { colors } from '@/lib/theme';

/** Upcoming events the signed-in person said they're attending. */
export default function Attending() {
  const router = useRouter();
  const { currentAccount } = useAuth();
  const { events, rsvps } = useEvents();
  const ids = currentAccount ? (rsvps[currentAccount.id] ?? []) : [];
  const going = upcomingPublished(events).filter((e) => ids.includes(e.id));

  return (
    <Screen showBack={false} inTabs>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          Upcoming
        </Text>
        <Text style={styles.subtitle}>Events you're attending</Text>
      </View>

      {going.length ? (
        <EventGrid events={going} onOpen={(e) => router.push({ pathname: '/event/[id]', params: { id: e.id } })} />
      ) : (
        <EmptyState
          title="No tickets yet"
          message="Open any event and tap Attend. It'll show up here so you don't miss it."
        >
          <View style={{ alignSelf: 'stretch', marginTop: 12 }}>
            <PrimaryButton title="Find events" onPress={() => router.navigate('/explore')} />
          </View>
        </EmptyState>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 12, gap: 2 },
  title: { fontSize: 30, fontWeight: '800', color: colors.sageDeep },
  subtitle: { fontSize: 14, color: colors.muted },
});

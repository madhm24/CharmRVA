import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { EmptyState, EventDetailsCard } from '@/components/events';
import { InfoBanner, PrimaryButton, Screen, SecondaryButton, text } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { eventStart, useEvents } from '@/lib/events';
import { colors } from '@/lib/theme';

/** Full event listing, opened by tapping a card. */
export default function EventPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { currentAccount: account } = useAuth();
  const { events, rsvps, saved, toggleRsvp, toggleSaved, attendeeCount } = useEvents();
  const event = events.find((e) => e.id === id && e.status === 'published');

  if (!event || !account) {
    return (
      <Screen>
        <EmptyState title="Event not found" message="This event may have been removed or is still a draft." />
      </Screen>
    );
  }

  const isHost = event.hostId === account.id;
  const going = (rsvps[account.id] ?? []).includes(event.id);
  const isSaved = (saved[account.id] ?? []).includes(event.id);
  const spotsLeft = Math.max(0, Number(event.capacity) - attendeeCount(event.id));
  const past = (eventStart(event) ?? new Date()) <= new Date();

  return (
    <Screen>
      <EventDetailsCard
        event={event}
        hostName={event.hostName}
        spotsLeft={spotsLeft}
        saved={isSaved}
        onToggleSaved={() => toggleSaved(account.id, event.id)}
      />

      {isHost ? (
        <InfoBanner>
          <Text style={[text.body, text.bold]}>You're hosting this event · Published</Text>
          <Text style={text.muted}>{attendeeCount(event.id)} attending so far.</Text>
        </InfoBanner>
      ) : past ? (
        <Text style={[text.muted, { textAlign: 'center' }]}>This event has already started.</Text>
      ) : going ? (
        <View style={{ gap: 10 }}>
          <View style={styles.goingBanner}>
            <Text style={styles.goingText}>🎟  You're going! Find it under Upcoming.</Text>
          </View>
          <SecondaryButton title="Cancel my spot" onPress={() => toggleRsvp(account.id, event.id)} />
        </View>
      ) : (
        <PrimaryButton
          title={spotsLeft > 0 ? 'Attend' : 'Sold out'}
          disabled={spotsLeft === 0}
          onPress={() => toggleRsvp(account.id, event.id)}
        />
      )}

      <SecondaryButton title="Back to Explore" onPress={() => (router.canDismiss() ? router.dismissTo('/explore') : router.replace('/explore'))} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  goingBanner: {
    backgroundColor: colors.sageLight,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.sage,
  },
  goingText: { color: colors.sageDeep, fontSize: 15, fontWeight: '700', textAlign: 'center' },
});

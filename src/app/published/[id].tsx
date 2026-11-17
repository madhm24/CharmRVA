import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { CloverLogo } from '@/components/CloverLogo';
import { EventPicture } from '@/components/events';
import { Card, InfoBanner, LinkButton, PrimaryButton, Screen, SecondaryButton, text } from '@/components/ui';
import { shortDate, useEvents } from '@/lib/events';
import { colors } from '@/lib/theme';

/** UC01 step 9: confirmation with a link to the new listing + the confirmation email notice. */
export default function Published() {
  const { id, emailTo } = useLocalSearchParams<{ id: string; emailTo?: string }>();
  const router = useRouter();
  const { events } = useEvents();
  const event = events.find((e) => e.id === id);

  return (
    <Screen showBack={false}>
      <View style={styles.hero}>
        <CloverLogo size={96} />
        <Text style={styles.title} accessibilityRole="header">
          Event published!
        </Text>
        <Text style={styles.subtitle}>You've successfully created a new event.</Text>
      </View>

      {event && (
        <Card style={{ padding: 0, overflow: 'hidden', gap: 0 }}>
          <EventPicture image={event.image} style={{ aspectRatio: 16 / 9 }} />
          <View style={{ padding: 16, gap: 4 }}>
            <Text style={styles.eventTitle}>{event.title}</Text>
            <Text style={text.muted}>
              {shortDate(event.date)} · {event.startTime} – {event.endTime}
            </Text>
            <View style={styles.statusPill}>
              <Text style={styles.statusText}>Status: Published</Text>
            </View>
            <LinkButton
              title="View your event listing →"
              onPress={() => router.replace({ pathname: '/event/[id]', params: { id: event.id } })}
            />
          </View>
        </Card>
      )}

      <InfoBanner>
        <Text style={text.body}>
          ✉︎ A confirmation email was sent to <Text style={text.bold}>{emailTo ?? 'your account'}</Text>.
        </Text>
        <Text style={[text.muted, { marginTop: 4 }]}>
          It's now on your profile under Your Events and shows up in Explore search.
        </Text>
      </InfoBanner>

      <View style={{ gap: 12 }}>
        <PrimaryButton title="Back to Host Dashboard" onPress={() => router.replace('/host')} />
        <SecondaryButton title="Go to Explore" onPress={() => router.replace('/explore')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 6, paddingTop: 32 },
  title: { fontSize: 32, fontWeight: '800', color: colors.sageDeep, textAlign: 'center' },
  subtitle: { fontSize: 16, color: colors.muted, textAlign: 'center' },
  eventTitle: { fontSize: 20, fontWeight: '800', color: colors.sageDeep },
  statusPill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.sageLight,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginTop: 6,
  },
  statusText: { fontSize: 12, fontWeight: '800', color: colors.sageDeep },
});

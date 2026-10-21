import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { Screen, ScreenHeader } from '@/components/ui';
import { colors, radius } from '@/lib/theme';

/** PRO01 / UC01 step 2: choose User or Vendor. */
export default function AccountType() {
  const router = useRouter();

  return (
    <Screen>
      <ScreenHeader title="Join Charm RVA" subtitle="How will you use the app?" />

      <TypeCard
        icon={<PeopleIcon />}
        title="I'm looking for events"
        detail="Find concerts, food pop-ups, and meetups around Richmond."
        onPress={() => router.push({ pathname: '/signup', params: { type: 'user' } })}
      />
      <TypeCard
        icon={<StoreIcon />}
        title="I host events"
        detail="Sign up as a vendor. You can post events once your organization is verified."
        onPress={() => router.push({ pathname: '/signup', params: { type: 'vendor' } })}
      />
    </Screen>
  );
}

function TypeCard({
  icon,
  title,
  detail,
  onPress,
}: {
  icon: React.ReactNode;
  title: string;
  detail: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${detail}`}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.8 }]}
    >
      <View style={styles.iconCircle}>{icon}</View>
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.detail}>{detail}</Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

function PeopleIcon() {
  return (
    <Svg width={26} height={26} viewBox="0 0 24 24" fill={colors.white}>
      <Circle cx={9} cy={8} r={3.5} />
      <Circle cx={17} cy={9} r={2.8} />
      <Path d="M2 19c0-3.6 3.1-6 7-6s7 2.4 7 6v1H2z" />
      <Path d="M17 13.2c2.9 0 5 1.9 5 4.8v1h-4.5v-1c0-1.8-.6-3.4-1.7-4.7.4-.1.8-.1 1.2-.1z" />
    </Svg>
  );
}

function StoreIcon() {
  return (
    <Svg width={26} height={26} viewBox="0 0 24 24" fill={colors.white}>
      <Path d="M3 4h18l1 5c0 1.7-1.3 3-3 3-1.2 0-2.2-.7-2.7-1.7C15.8 11.3 14.9 12 13.7 12h-3.4c-1.2 0-2.1-.7-2.6-1.7C7.2 11.3 6.2 12 5 12c-1.7 0-3-1.3-3-3z" />
      <Rect x={4} y={13} width={16} height={7} rx={1} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 18,
    borderRadius: radius.card,
    backgroundColor: 'rgba(246, 244, 236, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(156, 175, 136, 0.6)',
    shadowColor: colors.sageDeep,
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.sageDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 17, fontWeight: '700', color: colors.sageDeep },
  detail: { fontSize: 14, color: colors.muted, lineHeight: 19 },
  chevron: { fontSize: 28, color: colors.sageDark, fontWeight: '300' },
});

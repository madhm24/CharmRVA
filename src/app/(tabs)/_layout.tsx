import { Tabs } from 'expo-router/tabs';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CloverIcon, PersonIcon, PlusIcon, StarIcon, TicketIcon } from '@/components/icons';
import { colors } from '@/lib/theme';

type TabInfo = {
  label: string;
  Icon: (p: { size?: number; color?: string; filled?: boolean }) => React.ReactElement;
};

// Order here = order in the bottom bar (Instagram-style, big Host button in the middle).
const TABS: Record<string, TabInfo> = {
  explore: { label: 'Explore', Icon: CloverIcon },
  attending: { label: 'Upcoming', Icon: TicketIcon },
  host: { label: 'Create/Host', Icon: PlusIcon },
  'my-events': { label: 'Your Events', Icon: StarIcon },
  profile: { label: 'Profile', Icon: PersonIcon },
};

function CharmTabBar({ state, navigateToTab, insets }: BottomTabBarProps) {
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      <View style={styles.inner}>
        {state.routes.map((route, i) => {
          const tab = TABS[route.name];
          if (!tab) return null;
          const focused = state.index === i;

          if (route.name === 'host') {
            return (
              <Pressable
                key={route.key}
                onPress={() => navigateToTab(route.key)}
                accessibilityRole="tab"
                accessibilityState={{ selected: focused }}
                accessibilityLabel="Create or host an event"
                style={styles.item}
              >
                <View style={[styles.plus, focused && styles.plusFocused]}>
                  <PlusIcon size={32} />
                </View>
                <Text style={[styles.label, styles.plusLabel, focused && styles.labelFocused]}>{tab.label}</Text>
              </Pressable>
            );
          }

          const color = focused ? colors.sageDeep : 'rgba(52, 69, 47, 0.55)';
          return (
            <Pressable
              key={route.key}
              onPress={() => navigateToTab(route.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={tab.label}
              style={styles.item}
            >
              <tab.Icon size={26} color={color} filled={focused} />
              <Text style={[styles.label, focused && styles.labelFocused]}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// Explore is the home page after signing in.
export const unstable_settings = { initialRouteName: 'explore' };

export default function TabsLayout() {
  return (
    <Tabs
      backBehavior="history"
      tabBar={(props) => <CharmTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.cream } }}
    >
      <Tabs.Screen name="explore" />
      <Tabs.Screen name="attending" />
      <Tabs.Screen name="host" />
      <Tabs.Screen name="my-events" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: 'rgba(156, 175, 136, 0.45)',
    paddingTop: 6,
    shadowColor: colors.sageDeep,
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: -2 },
    elevation: 8,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
  item: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 2 },
  label: { fontSize: 10.5, color: 'rgba(52, 69, 47, 0.6)', fontWeight: '600' },
  labelFocused: { color: colors.sageDeep, fontWeight: '800' },
  plus: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.sageDark,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -26,
    borderWidth: 4,
    borderColor: colors.white,
    shadowColor: colors.sageDeep,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  plusFocused: { backgroundColor: colors.sageDeep },
  plusLabel: { marginTop: -1 },
});

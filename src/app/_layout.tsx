import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '@/lib/auth';
import { EventsProvider, useEvents } from '@/lib/events';
import { colors } from '@/lib/theme';

function RootStack() {
  const { ready, currentAccount } = useAuth();
  const { ready: eventsReady } = useEvents();

  if (!ready || !eventsReady) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cream }}>
        <ActivityIndicator color={colors.sageDark} />
      </View>
    );
  }

  const signedIn = currentAccount !== null;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.cream } }}>
      {/* Signed-out flow (UC01). These redirect away once someone is signed in. */}
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="index" />
        <Stack.Screen name="account-type" />
        <Stack.Screen name="signup" />
        <Stack.Screen name="verify" />
        <Stack.Screen name="sign-in" />
      </Stack.Protected>

      {/* Signed-in pages: the tab bar (Explore, Upcoming, Create/Host, Your Events, Profile) + event screens. */}
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="event/[id]" />
        <Stack.Screen name="post-event" />
        <Stack.Screen name="published/[id]" options={{ gestureEnabled: false }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <EventsProvider>
          <StatusBar style="dark" />
          <RootStack />
        </EventsProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { CloverLogo } from '@/components/CloverLogo';
import { EmptyState, EventGrid } from '@/components/events';
import { Screen } from '@/components/ui';
import { firstName, useAuth } from '@/lib/auth';
import { upcomingPublished, useEvents } from '@/lib/events';
import { colors, radius } from '@/lib/theme';

/** Home / explore feed: current public events, two cards per row, with search (TC-01 "search results"). */
export default function Explore() {
  const router = useRouter();
  const { currentAccount } = useAuth();
  const { events, rsvps } = useEvents();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const upcoming = useMemo(() => upcomingPublished(events), [events]);
  const categories = useMemo(() => ['All', ...Array.from(new Set(upcoming.map((e) => e.category))).sort()], [upcoming]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return upcoming.filter(
      (e) =>
        (category === 'All' || e.category === category) &&
        (!q || [e.title, e.description, e.location, e.category, e.hostName].some((f) => f.toLowerCase().includes(q))),
    );
  }, [upcoming, query, category]);

  const going = currentAccount ? (rsvps[currentAccount.id] ?? []) : [];

  return (
    <Screen showBack={false} inTabs>
      <View style={styles.header}>
        <CloverLogo size={40} />
        <View style={{ flex: 1 }}>
          <Text style={styles.title} accessibilityRole="header">
            Explore
          </Text>
          {currentAccount && <Text style={styles.subtitle}>Hey {firstName(currentAccount)}, here's what's on in RVA.</Text>}
        </View>
      </View>

      <View style={styles.search}>
        <Text style={styles.searchIcon}>⌕</Text>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search events, places, categories"
          placeholderTextColor="rgba(52, 69, 47, 0.45)"
          style={styles.searchInput}
          accessibilityLabel="Search events"
          autoCorrect={false}
          returnKeyType="search"
        />
        {query ? (
          <Pressable onPress={() => setQuery('')} accessibilityLabel="Clear search" hitSlop={8}>
            <Text style={styles.clear}>✕</Text>
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0 }}
        contentContainerStyle={styles.chips}
      >
        {categories.map((c) => {
          const selected = c === category;
          return (
            <Pressable
              key={c}
              onPress={() => setCategory(c)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              style={[styles.chip, selected && styles.chipSelected]}
            >
              <Text style={[styles.chipText, selected && { color: colors.white }]}>{c}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {results.length ? (
        <EventGrid
          events={results}
          onOpen={(e) => router.push({ pathname: '/event/[id]', params: { id: e.id } })}
          badgeFor={(e) => (going.includes(e.id) ? 'Going' : e.hostId === currentAccount?.id ? 'Hosting' : undefined)}
        />
      ) : (
        <EmptyState
          title="No events match"
          message={query ? `Nothing found for "${query}". Try another word or category.` : 'Check back soon for new events.'}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 12 },
  title: { fontSize: 30, fontWeight: '800', color: colors.sageDeep },
  subtitle: { fontSize: 14, color: colors.muted },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.white,
    borderRadius: radius.field,
    borderWidth: 1,
    borderColor: 'rgba(156, 175, 136, 0.8)',
    paddingHorizontal: 14,
  },
  searchIcon: { fontSize: 20, color: colors.sageDark },
  searchInput: { flex: 1, paddingVertical: 11, fontSize: 16, color: colors.sageDeep, minWidth: 0, outlineWidth: 0 },
  clear: { fontSize: 15, color: colors.muted, fontWeight: '700' },
  chips: { gap: 8, paddingRight: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.sage,
    backgroundColor: colors.white,
  },
  chipSelected: { backgroundColor: colors.sageDark, borderColor: colors.sageDark },
  chipText: { fontSize: 14, color: colors.sageDeep, fontWeight: '600' },
});

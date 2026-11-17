import { Image, Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { CloverLogo } from './CloverLogo';
import { StarIcon } from './icons';
import { CharmEvent, EventForm, EventImage, MockImageKey, priceLabel, shortDate } from '@/lib/events';
import { colors, radius } from '@/lib/theme';

const MOCK_IMAGES: Record<MockImageKey, number> = {
  hackathon: require('../../assets/events/hackathon.jpg'),
  wine_tasting: require('../../assets/events/wine_tasting.jpg'),
  swapmeet_rva: require('../../assets/events/swapmeet_rva.jpg'),
  farmers_market: require('../../assets/events/farmers_market.jpg'),
};

/** The event's picture, or a soft clover placeholder when there isn't one. */
export function EventPicture({ image, style }: { image?: EventImage; style?: StyleProp<ViewStyle> }) {
  if (!image) {
    return (
      <View style={[styles.placeholder, style]}>
        <CloverLogo size={64} color="rgba(94, 119, 84, 0.35)" />
      </View>
    );
  }
  const source = image.kind === 'asset' ? MOCK_IMAGES[image.key] : { uri: image.uri };
  // The wrapper sets the shape (aspectRatio); the image just fills it.
  return (
    <View style={[styles.picture, style]}>
      <Image source={source} style={styles.fill} resizeMode="cover" accessibilityIgnoresInvertColors />
    </View>
  );
}

/** Rectangular card for the 2-per-row grid. */
export function EventCard({
  event,
  onPress,
  badge,
}: {
  event: CharmEvent;
  onPress: () => void;
  badge?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${event.title}, ${shortDate(event.date)}`}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] }]}
    >
      <EventPicture image={event.image} style={styles.cardImage} />
      {badge ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      ) : null}
      <View style={styles.cardBody}>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {event.title || 'Untitled event'}
        </Text>
        <Text style={styles.cardMeta} numberOfLines={1}>
          {event.date ? shortDate(event.date) : 'No date yet'}
          {event.startTime ? ` · ${event.startTime}` : ''}
        </Text>
        <View style={styles.cardFooter}>
          <Text style={styles.priceTag}>{priceLabel(event.price)}</Text>
          {event.category ? (
            <Text style={styles.cardCategory} numberOfLines={1}>
              {event.category}
            </Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

/** 2-per-row grid of cards. */
export function EventGrid({
  events,
  onOpen,
  badgeFor,
}: {
  events: CharmEvent[];
  onOpen: (e: CharmEvent) => void;
  badgeFor?: (e: CharmEvent) => string | undefined;
}) {
  return (
    <View style={styles.grid}>
      {events.map((e) => (
        <View key={e.id} style={styles.gridCell}>
          <EventCard event={e} onPress={() => onOpen(e)} badge={badgeFor?.(e)} />
        </View>
      ))}
    </View>
  );
}

/**
 * The tall, vertical event card with every detail. Used on the event page and as the
 * read-only Preview (PRO02), so hosts see exactly what customers will see.
 */
export function EventDetailsCard({
  event,
  hostName,
  spotsLeft,
  saved,
  onToggleSaved,
}: {
  event: EventForm;
  hostName?: string;
  spotsLeft?: number;
  saved?: boolean;
  onToggleSaved?: () => void;
}) {
  const price = event.price.trim().replace(/^\$/, '');
  const rows: [string, string][] = [
    ['Location', event.location],
    ['Date', event.date],
    ['Start Time', event.startTime],
    ['End Time', event.endTime],
    ['Ticket Price', price ? `$${Number(price).toFixed(2)}` : '$0.00 (Free)'],
    ['Capacity', spotsLeft !== undefined ? `${event.capacity} (${spotsLeft} spots left)` : event.capacity],
    ['Event Image', event.image?.name ?? 'None'],
    ['Category', event.category],
  ];

  return (
    <View style={styles.details}>
      <EventPicture image={event.image} style={styles.detailsImage} />
      <View style={styles.detailsBody}>
        <View style={styles.titleRow}>
          <View style={{ flex: 1, gap: 6 }}>
            {event.category ? <Text style={styles.categoryPill}>{event.category}</Text> : null}
            <Text style={styles.detailsTitle} accessibilityRole="header">
              {event.title}
            </Text>
            {hostName ? <Text style={styles.hostedBy}>Hosted by {hostName}</Text> : null}
          </View>
          {onToggleSaved ? (
            <Pressable
              onPress={onToggleSaved}
              accessibilityRole="button"
              accessibilityLabel={saved ? 'Remove from saved' : 'Save event'}
              hitSlop={10}
              style={styles.saveButton}
            >
              <StarIcon size={26} filled={saved} />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.rows}>
          {rows.map(([label, value]) => (
            <View key={label} style={styles.row}>
              <Text style={styles.rowLabel}>{label}</Text>
              <Text style={styles.rowValue}>{value}</Text>
            </View>
          ))}
        </View>

        <View style={{ gap: 6 }}>
          <Text style={styles.rowLabel}>Description</Text>
          <Text style={styles.description}>{event.description}</Text>
        </View>
      </View>
    </View>
  );
}

export function EmptyState({ title, message, children }: { title: string; message: string; children?: React.ReactNode }) {
  return (
    <View style={styles.empty}>
      <CloverLogo size={72} color="rgba(94, 119, 84, 0.45)" />
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyMessage}>{message}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  picture: { width: '100%', backgroundColor: colors.sageLight, overflow: 'hidden' },
  // Explicit size so bundled images don't fall back to their 1200x900 pixel size on web.
  fill: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  placeholder: { width: '100%', backgroundColor: colors.sageLight, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 },
  gridCell: { width: '50%', padding: 6 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(156, 175, 136, 0.45)',
    shadowColor: colors.sageDeep,
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  cardImage: { aspectRatio: 4 / 3 },
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: colors.sageDeep,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  badgeText: { color: colors.white, fontSize: 11, fontWeight: '700' },
  cardBody: { padding: 10, gap: 3 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: colors.sageDeep, minHeight: 20 },
  cardMeta: { fontSize: 12, color: colors.muted },
  cardFooter: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  priceTag: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.sageDeep,
    backgroundColor: colors.sageLight,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
    overflow: 'hidden',
  },
  cardCategory: { fontSize: 11, color: colors.muted, flexShrink: 1 },
  details: {
    backgroundColor: colors.white,
    borderRadius: radius.card,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(156, 175, 136, 0.45)',
    shadowColor: colors.sageDeep,
    shadowOpacity: 0.1,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  detailsImage: { aspectRatio: 4 / 3 },
  detailsBody: { padding: 20, gap: 18 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  categoryPill: {
    alignSelf: 'flex-start',
    fontSize: 12,
    fontWeight: '700',
    color: colors.white,
    backgroundColor: colors.sageDark,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: 'hidden',
  },
  detailsTitle: { fontSize: 26, fontWeight: '800', color: colors.sageDeep },
  hostedBy: { fontSize: 14, color: colors.muted },
  saveButton: { padding: 8, borderRadius: 999, backgroundColor: colors.sageLight },
  rows: { gap: 10 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(156, 175, 136, 0.3)',
  },
  rowLabel: { fontSize: 14, fontWeight: '600', color: colors.muted },
  rowValue: { fontSize: 15, fontWeight: '600', color: colors.sageDeep, flexShrink: 1, textAlign: 'right' },
  description: { fontSize: 15, lineHeight: 22, color: colors.sageDeep },
  empty: { alignItems: 'center', gap: 8, paddingVertical: 40, paddingHorizontal: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: colors.sageDeep, textAlign: 'center' },
  emptyMessage: { fontSize: 14, color: colors.muted, textAlign: 'center', lineHeight: 20 },
});

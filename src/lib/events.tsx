import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { Account } from './auth';
import { DEMO_HOST_ID } from './auth';
import { parseBirthday as parseDate } from './validator';

// MARK: - Types

export type EventStatus = 'draft' | 'published';

export const EVENT_CATEGORIES = [
  'Market',
  'Food & Drink',
  'Tech',
  'Entertainment',
  'Music',
  'Arts & Culture',
  'Sports & Fitness',
  'Community',
  'Education',
  'Nightlife',
  'Other',
];

/** Bundled pictures for the mock events. */
export type MockImageKey = 'hackathon' | 'wine_tasting' | 'swapmeet_rva' | 'farmers_market';

export type EventImage =
  | { kind: 'asset'; key: MockImageKey; name: string }
  | { kind: 'uri'; uri: string; name: string };

/** Everything typed into the event form. Kept as strings so drafts can be half-filled (A01). */
export type EventForm = {
  title: string;
  description: string;
  category: string;
  date: string; // MM/DD/YYYY
  startTime: string; // HH:MM AM/PM
  endTime: string; // HH:MM AM/PM
  location: string;
  price: string; // blank = free (BR03)
  capacity: string;
  image?: EventImage;
};

export type CharmEvent = EventForm & {
  id: string;
  hostId: string;
  hostName: string;
  status: EventStatus;
  createdAt: string;
  publishedAt?: string;
};

export const emptyForm = (): EventForm => ({
  title: '',
  description: '',
  category: '',
  date: '',
  startTime: '',
  endTime: '',
  location: '',
  price: '',
  capacity: '',
});

/** Where the "If this is a mistake, contact the team" message points (TC-04). Swap for the real address. */
export const SUPPORT_EMAIL = 'support@charmrva.example';

function mockImage(key: MockImageKey): EventImage {
  return { kind: 'asset', key, name: `${key}.jpg` };
}

// MARK: - Mock events (all hosted by the demo host, so TC-04's duplicate Hackathon is caught)

const MOCK_SEED: (EventForm & { id: string })[] = [
  {
    id: 'mock-hackathon',
    title: 'Hackathon',
    location: '500 E Broad St, Richmond, VA 23219',
    date: '03/06/2027',
    startTime: '9:00 AM',
    endTime: '9:00 PM',
    price: '0.00',
    capacity: '150',
    image: mockImage('hackathon'),
    description: 'A one-day hackathon for student and community teams.',
    category: 'Tech',
  },
  {
    id: 'mock-wine-tasting',
    title: 'Wine Tasting',
    location: '1305 E Cary St, Richmond, VA 23219',
    date: '12/05/2026',
    startTime: '6:00 PM',
    endTime: '9:00 PM',
    price: '25.00',
    capacity: '40',
    image: mockImage('wine_tasting'),
    description: 'An evening of Virginia wines paired with local cheeses. 21+ only, ID required.',
    category: 'Food & Drink',
  },
  {
    id: 'mock-swapmeet',
    title: 'Swapmeet RVA',
    location: '3400 W Broad St, Richmond, VA 23230',
    date: '01/16/2027',
    startTime: '10:00 AM',
    endTime: '3:00 PM',
    price: '5.00',
    capacity: '300',
    image: mockImage('swapmeet_rva'),
    description: 'Bring your vintage clothes, records, plants, and collectibles to trade or sell.',
    category: 'Market',
  },
  {
    id: 'mock-farmers-market',
    title: 'Farmers Market',
    location: '100 N 17th St, Richmond, VA 23219',
    date: '12/12/2026',
    startTime: '8:00 AM',
    endTime: '12:00 PM',
    price: '0.00',
    capacity: '500',
    image: mockImage('farmers_market'),
    description: 'Fresh produce, baked goods, and flowers from farms around Central Virginia.',
    category: 'Market',
  },
];

const MOCK_EVENTS: CharmEvent[] = MOCK_SEED.map((e) => ({
  ...e,
  hostId: DEMO_HOST_ID,
  hostName: 'RVA Community Events',
  status: 'published' as const,
  createdAt: '2026-11-01T12:00:00.000Z',
  publishedAt: '2026-11-01T12:00:00.000Z',
}));

// MARK: - Parsing and formatting

/** "9:00am" / "09:00 AM" -> minutes after midnight, or null if it isn't HH:MM AM/PM. */
export function parseTime(s: string): number | null {
  const m = /^(\d{1,2}):(\d{2})\s*([AaPp])\.?\s*[Mm]\.?$/.exec(s.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 1 || h > 12 || min > 59) return null;
  const pm = m[3].toUpperCase() === 'P';
  return ((h % 12) + (pm ? 12 : 0)) * 60 + min;
}

export function formatTime(minutes: number) {
  const h24 = Math.floor(minutes / 60);
  const min = minutes % 60;
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h}:${String(min).padStart(2, '0')} ${h24 < 12 ? 'AM' : 'PM'}`;
}

/** Start of the event as a Date, or null if date or start time is invalid. */
export function eventStart(e: Pick<EventForm, 'date' | 'startTime'>): Date | null {
  const d = parseDate(e.date);
  const t = parseTime(e.startTime);
  if (!d || t === null) return null;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(t / 60), t % 60);
}

/** "0.00" -> "Free", "25.00" -> "$25.00". */
export function priceLabel(price: string) {
  const n = Number(price || 0);
  return n === 0 ? 'Free' : `$${n.toFixed(2)}`;
}

/** "12/15/2026" -> "Tue, Dec 15". */
export function shortDate(date: string) {
  const d = parseDate(date);
  if (!d) return date;
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

/** Adds slashes while typing: "12152026" -> "12/15/2026". */
export function formatDateInput(s: string) {
  const d = s.replace(/\D/g, '').slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

// MARK: - Validation (UC01 business rules + data description)

export const EventRules = {
  titleMax: 100,
  descriptionMax: 2000,
  locationMax: 150,
  priceMax: 999.99, // $###.##
  capacityMax: 99999, // #####
  minDurationMin: 30, // TC-03: duration must be 30 minutes...
  maxDurationMin: 100 * 60, // ...to 100 hours
  imageMaxBytes: 5 * 1024 * 1024, // BR04: 5 MB
};

const US_STATES = new Set(
  'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(
    ' ',
  ),
);

/**
 * Address standard (TC-02): "<number> <street>, <city>, <ST> <ZIP>",
 * e.g. "500 E Broad St, Richmond, VA 23219".
 */
export function isValidAddress(s: string) {
  const m = /^\d{1,6}[A-Za-z]?\s+[A-Za-z0-9.'#\- ]*[A-Za-z][A-Za-z0-9.'#\- ]*,\s*([A-Za-z.'\- ]+),\s*([A-Za-z]{2})\s+(\d{5})(-\d{4})?$/.exec(
    s.trim(),
  );
  return !!m && US_STATES.has(m[2].toUpperCase());
}

export type FieldKey = keyof EventForm;
export type EventErrors = Partial<Record<FieldKey | 'duplicate', string>>;

/** Checks the form at the Preview step (E01) and again on Publish. Returns {} when it's all good. */
export function validateEvent(
  form: EventForm,
  opts: { hostId: string; existing: CharmEvent[]; editingId?: string; now?: Date },
): EventErrors {
  const errors: EventErrors = {};
  const now = opts.now ?? new Date();
  const title = form.title.trim();

  // BR03: mandatory fields
  if (!title) errors.title = 'Enter an event title.';
  else if (title.length > EventRules.titleMax) errors.title = `Title must be ${EventRules.titleMax} characters or fewer.`;

  const desc = form.description.trim();
  if (!desc) errors.description = 'Enter a description.';
  else if (desc.length > EventRules.descriptionMax)
    errors.description = `Description must be ${EventRules.descriptionMax} characters or fewer.`;

  if (!EVENT_CATEGORIES.includes(form.category)) errors.category = 'Pick a category.';

  const date = parseDate(form.date);
  if (!form.date.trim()) errors.date = 'Enter a date.';
  else if (!date) errors.date = 'Enter a real date as MM/DD/YYYY.';

  const start = parseTime(form.startTime);
  const end = parseTime(form.endTime);
  if (!form.startTime.trim()) errors.startTime = 'Enter a start time.';
  else if (start === null) errors.startTime = 'Enter a valid time as HH:MM AM/PM.';
  if (!form.endTime.trim()) errors.endTime = 'Enter an end time.';
  else if (end === null) errors.endTime = 'Enter a valid time as HH:MM AM/PM.';

  if (start !== null && end !== null) {
    const duration = end - start;
    if (duration <= 0) {
      errors.endTime = 'Please enter a valid time. The end time must be after the start time.';
    } else if (duration < EventRules.minDurationMin) {
      errors.endTime = 'Please enter a valid time. Events must last at least 30 minutes.';
    } else if (duration > EventRules.maxDurationMin) {
      errors.endTime = 'Please enter a valid time. Events can last at most 100 hours.';
    }
  }

  // BR02: must start in the future
  if (date && start !== null) {
    const startsAt = eventStart(form)!;
    if (startsAt <= now) errors.date = 'The event date and start time must be in the future.';
  }

  const loc = form.location.trim();
  if (!loc) errors.location = 'Please enter a location.';
  else if (loc.length > EventRules.locationMax || !isValidAddress(loc))
    errors.location = 'Please enter a valid location, like "500 E Broad St, Richmond, VA 23219".';

  // Price is optional; blank means free (BR03).
  const price = form.price.trim().replace(/^\$/, '');
  if (price && (!/^\d{1,3}(\.\d{1,2})?$/.test(price) || Number(price) > EventRules.priceMax)) {
    errors.price = 'Enter a price from $0.00 to $999.99, or leave it blank for free.';
  }

  const cap = form.capacity.trim();
  if (!cap) errors.capacity = 'Enter a capacity.';
  else if (!/^\d{1,5}$/.test(cap) || Number(cap) < 1) errors.capacity = 'Capacity must be a whole number from 1 to 99999.';

  if (form.image) {
    const imageError = checkImageName(form.image.name);
    if (imageError) errors.image = imageError;
  }

  // BR05 / TC-04: same host can't publish the same event title on the same date twice.
  if (title && date) {
    const dup = opts.existing.find(
      (e) =>
        e.status === 'published' &&
        e.hostId === opts.hostId &&
        e.id !== opts.editingId &&
        e.title.trim().toLowerCase() === title.toLowerCase() &&
        e.date === form.date,
    );
    if (dup) {
      errors.duplicate = `You already published "${dup.title}" on ${dup.date}. If this is a mistake, contact the Charm RVA team at ${SUPPORT_EMAIL}.`;
    }
  }

  return errors;
}

export const IMAGE_RULES_TEXT = 'Images must be JPG or PNG and no larger than 5 MB.';

/** BR04: file type check by name / mime type. */
export function checkImageName(name: string, mimeType?: string | null) {
  const ext = name.toLowerCase().split('.').pop() ?? '';
  const okExt = ['jpg', 'jpeg', 'png'].includes(ext);
  const okMime = !mimeType || ['image/jpeg', 'image/jpg', 'image/png'].includes(mimeType.toLowerCase());
  return okExt && okMime ? null : `That file type isn't supported. ${IMAGE_RULES_TEXT}`;
}

/** Turns typed values into the tidy form saved on a published event. */
function normalize(form: EventForm): EventForm {
  const price = form.price.trim().replace(/^\$/, '');
  return {
    ...form,
    title: form.title.trim(),
    description: form.description.trim(),
    location: form.location.trim(),
    startTime: formatTime(parseTime(form.startTime)!),
    endTime: formatTime(parseTime(form.endTime)!),
    price: price ? Number(price).toFixed(2) : '0.00',
    capacity: String(Number(form.capacity.trim())),
  };
}

// MARK: - Store

const EVENTS_KEY = 'charmrva.events';
const RSVPS_KEY = 'charmrva.rsvps';
const SAVED_KEY = 'charmrva.saved';
const OUTBOX_KEY = 'charmrva.outbox';

type ByAccount = Record<string, string[]>;

export type SentEmail = { to: string; subject: string; body: string; sentAt: string };

export class EventError extends Error {
  constructor(public errors: EventErrors) {
    super('The event has errors.');
  }
}

type EventsContextValue = {
  ready: boolean;
  events: CharmEvent[];
  rsvps: ByAccount;
  saved: ByAccount;
  getEvent: (id: string) => CharmEvent | undefined;
  saveDraft: (form: EventForm, host: Account, draftId?: string) => Promise<CharmEvent>;
  publish: (form: EventForm, host: Account, draftId?: string) => Promise<{ event: CharmEvent; email: SentEmail }>;
  deleteDraft: (id: string) => Promise<void>;
  toggleRsvp: (accountId: string, eventId: string) => Promise<void>;
  toggleSaved: (accountId: string, eventId: string) => Promise<void>;
  attendeeCount: (eventId: string) => number;
  resetEvents: () => Promise<void>;
};

const EventsContext = createContext<EventsContextValue | null>(null);

async function persist(key: string, value: unknown) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    // Storage full (big images on web) shouldn't crash the app; the change still lives in memory.
    console.warn(`[CharmRVA] Couldn't save ${key}`, err);
  }
}

/**
 * On-device event storage (AsyncStorage / localStorage on web) so the team can demo
 * UC01 without a backend. Screens only use the functions below, so a real API can replace this later.
 */
export function EventsProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [events, setEvents] = useState<CharmEvent[]>([]);
  const [rsvps, setRsvps] = useState<ByAccount>({});
  const [saved, setSaved] = useState<ByAccount>({});
  const eventsRef = useRef(events);
  eventsRef.current = events;

  useEffect(() => {
    (async () => {
      try {
        const [rawEvents, rawRsvps, rawSaved] = await Promise.all([
          AsyncStorage.getItem(EVENTS_KEY),
          AsyncStorage.getItem(RSVPS_KEY),
          AsyncStorage.getItem(SAVED_KEY),
        ]);
        let list: CharmEvent[] = rawEvents ? JSON.parse(rawEvents) : [];
        // Add any mock event that's missing (first launch, or older saved data).
        const missing = MOCK_EVENTS.filter((m) => !list.some((e) => e.id === m.id));
        if (missing.length) {
          list = [...missing, ...list];
          await persist(EVENTS_KEY, list);
        }
        eventsRef.current = list;
        setEvents(list);
        setRsvps(rawRsvps ? JSON.parse(rawRsvps) : {});
        setSaved(rawSaved ? JSON.parse(rawSaved) : {});
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const saveEvents = useCallback(async (next: CharmEvent[]) => {
    eventsRef.current = next;
    setEvents(next);
    await persist(EVENTS_KEY, next);
  }, []);

  const getEvent = useCallback((id: string) => eventsRef.current.find((e) => e.id === id), []);

  // A01: save without full validation.
  const saveDraft = useCallback(
    async (form: EventForm, host: Account, draftId?: string) => {
      const existing = draftId ? eventsRef.current.find((e) => e.id === draftId) : undefined;
      const draft: CharmEvent = {
        ...form,
        id: existing?.id ?? Crypto.randomUUID(),
        hostId: host.id,
        hostName: host.organization?.name ?? host.fullName,
        status: 'draft',
        createdAt: existing?.createdAt ?? new Date().toISOString(),
      };
      const others = eventsRef.current.filter((e) => e.id !== draft.id);
      await saveEvents([...others, draft]);
      return draft;
    },
    [saveEvents],
  );

  // Basic path steps 8–9: validate again, save as Published, link to host, "send" the email.
  const publish = useCallback(
    async (form: EventForm, host: Account, draftId?: string) => {
      const errors = validateEvent(form, { hostId: host.id, existing: eventsRef.current, editingId: draftId });
      if (Object.keys(errors).length) throw new EventError(errors);

      const now = new Date().toISOString();
      const existing = draftId ? eventsRef.current.find((e) => e.id === draftId) : undefined;
      const event: CharmEvent = {
        ...normalize(form),
        id: existing?.id ?? Crypto.randomUUID(),
        hostId: host.id,
        hostName: host.organization?.name ?? host.fullName,
        status: 'published',
        createdAt: existing?.createdAt ?? now,
        publishedAt: now,
      };
      const others = eventsRef.current.filter((e) => e.id !== event.id);
      await saveEvents([...others, event]);

      // No email service yet: the message goes to a local outbox and the console.
      const to = host.email ?? host.phone ?? host.username;
      const email: SentEmail = {
        to,
        subject: `Your event "${event.title}" is live on Charm RVA`,
        body: `Hi ${host.fullName}, "${event.title}" on ${event.date} at ${event.startTime} is now published. View it in the Charm RVA app under Your Events.`,
        sentAt: now,
      };
      console.log(`[CharmRVA] Confirmation email to ${to}: ${email.subject}`);
      try {
        const raw = await AsyncStorage.getItem(OUTBOX_KEY);
        await persist(OUTBOX_KEY, [...(raw ? JSON.parse(raw) : []), email]);
      } catch {}
      return { event, email };
    },
    [saveEvents],
  );

  const deleteDraft = useCallback(
    async (id: string) => {
      await saveEvents(eventsRef.current.filter((e) => !(e.id === id && e.status === 'draft')));
    },
    [saveEvents],
  );

  const toggleIn = (map: ByAccount, accountId: string, eventId: string): ByAccount => {
    const list = map[accountId] ?? [];
    return {
      ...map,
      [accountId]: list.includes(eventId) ? list.filter((id) => id !== eventId) : [...list, eventId],
    };
  };

  const toggleRsvp = useCallback(async (accountId: string, eventId: string) => {
    setRsvps((prev) => {
      const next = toggleIn(prev, accountId, eventId);
      persist(RSVPS_KEY, next);
      return next;
    });
  }, []);

  const toggleSaved = useCallback(async (accountId: string, eventId: string) => {
    setSaved((prev) => {
      const next = toggleIn(prev, accountId, eventId);
      persist(SAVED_KEY, next);
      return next;
    });
  }, []);

  const attendeeCount = useCallback(
    (eventId: string) => Object.values(rsvps).filter((ids) => ids.includes(eventId)).length,
    [rsvps],
  );

  const resetEvents = useCallback(async () => {
    await saveEvents(MOCK_EVENTS);
    setRsvps({});
    setSaved({});
    await Promise.all([persist(RSVPS_KEY, {}), persist(SAVED_KEY, {}), persist(OUTBOX_KEY, [])]);
  }, [saveEvents]);

  return (
    <EventsContext.Provider
      value={{
        ready,
        events,
        rsvps,
        saved,
        getEvent,
        saveDraft,
        publish,
        deleteDraft,
        toggleRsvp,
        toggleSaved,
        attendeeCount,
        resetEvents,
      }}
    >
      {children}
    </EventsContext.Provider>
  );
}

export function useEvents() {
  const ctx = useContext(EventsContext);
  if (!ctx) throw new Error('useEvents must be used inside <EventsProvider>');
  return ctx;
}

/** Published events that haven't started yet, soonest first. */
export function upcomingPublished(events: CharmEvent[], now = new Date()) {
  return events
    .filter((e) => e.status === 'published' && (eventStart(e) ?? now) > now)
    .sort((a, b) => (eventStart(a)?.getTime() ?? 0) - (eventStart(b)?.getTime() ?? 0));
}

import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { EventDetailsCard } from '@/components/events';
import { ImagePlaceholderIcon } from '@/components/icons';
import {
  Card,
  ChipPicker,
  ErrorBanner,
  FieldError,
  InfoBanner,
  LabeledField,
  PrimaryButton,
  Screen,
  ScreenHeader,
  SecondaryButton,
  SectionTitle,
  text,
} from '@/components/ui';
import { useAuth } from '@/lib/auth';
import {
  EVENT_CATEGORIES,
  EventError,
  EventErrors,
  EventForm,
  EventRules,
  IMAGE_RULES_TEXT,
  checkImageName,
  emptyForm,
  formatDateInput,
  useEvents,
  validateEvent,
} from '@/lib/events';
import { colors, radius } from '@/lib/theme';

type Step = 'form' | 'preview';

const FIELD_ORDER: (keyof EventErrors)[] = [
  'duplicate',
  'title',
  'description',
  'category',
  'date',
  'startTime',
  'endTime',
  'location',
  'price',
  'capacity',
  'image',
];

/**
 * UC01 Vendor Posts an Event.
 * PRO01 (form with "Save as Draft" + "Preview") and PRO02 (preview with "Edit" + "Publish Event").
 */
export default function PostEvent() {
  const router = useRouter();
  const { draftId } = useLocalSearchParams<{ draftId?: string }>();
  const { currentAccount: host } = useAuth();
  const { events, saveDraft, publish } = useEvents();

  const draft = draftId ? events.find((e) => e.id === draftId && e.status === 'draft') : undefined;
  const [form, setForm] = useState<EventForm>(() => {
    if (!draft) return emptyForm();
    const { id, hostId, hostName, status, createdAt, publishedAt, ...fields } = draft;
    return fields;
  });
  const [step, setStep] = useState<Step>('form');
  const [errors, setErrors] = useState<EventErrors>({});
  const [imageError, setImageError] = useState<string | null>(null);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // BR01: only verified vendors may post.
  if (!host || host.type !== 'vendor' || host.vendorStatus !== 'verified') {
    return (
      <Screen>
        <ScreenHeader title="Post an Event" />
        <ErrorBanner message="Only verified vendor accounts can post events." />
      </Screen>
    );
  }

  const set = <K extends keyof EventForm>(key: K, value: EventForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined, duplicate: undefined }));
  };

  // Step 4 (+ E02): optional image, JPG/PNG up to 5 MB.
  async function pickImage() {
    setImageError(null);
    let result: ImagePicker.ImagePickerResult;
    try {
      result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
    } catch {
      setImageError(`The upload failed. ${IMAGE_RULES_TEXT}`);
      return;
    }
    if (result.canceled || !result.assets?.length) return;
    const asset = result.assets[0];
    const name = asset.fileName ?? asset.file?.name ?? asset.uri.split('/').pop() ?? 'image';

    const typeError = checkImageName(name, asset.mimeType);
    if (typeError) {
      setImageError(typeError);
      return;
    }
    const size = asset.fileSize ?? asset.file?.size;
    if (size !== undefined && size > EventRules.imageMaxBytes) {
      setImageError(`That image is ${(size / 1024 / 1024).toFixed(1)} MB, which is too big. ${IMAGE_RULES_TEXT}`);
      return;
    }

    // Shrink the picture so it fits in on-device storage (this is only the stored copy).
    let uri = asset.uri;
    try {
      const ctx = ImageManipulator.ImageManipulator.manipulate(asset.uri);
      if (asset.width > 1200) ctx.resize({ width: 1200 });
      const rendered = await ctx.renderAsync();
      const saved = await rendered.saveAsync({
        format: ImageManipulator.SaveFormat.JPEG,
        compress: 0.75,
        base64: Platform.OS === 'web',
      });
      uri = Platform.OS === 'web' && saved.base64 ? `data:image/jpeg;base64,${saved.base64}` : saved.uri;
    } catch {
      // Keep the original if resizing isn't available.
    }
    set('image', { kind: 'uri', uri, name });
  }

  // A01: Save as Draft without full validation.
  async function onSaveDraft() {
    if (!form.title.trim()) {
      setDraftError('Add at least a title so you can find this draft later.');
      return;
    }
    setDraftError(null);
    await saveDraft(form, host!, draftId);
    router.dismissTo({ pathname: '/host', params: { saved: form.title.trim() } });
  }

  // Steps 5–6 (+ E01): validate, then show the preview.
  function onPreview() {
    const found = validateEvent(form, { hostId: host!.id, existing: events, editingId: draftId });
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;
    setStep('preview');
  }

  // Steps 7–9: publish, then show the confirmation screen.
  async function onPublish() {
    setBusy(true);
    try {
      const { event, email } = await publish(form, host!, draftId);
      router.replace({ pathname: '/published/[id]', params: { id: event.id, emailTo: email.to } });
    } catch (err) {
      if (err instanceof EventError) {
        setErrors(err.errors);
        setStep('form');
      }
    } finally {
      setBusy(false);
    }
  }

  const errorList = FIELD_ORDER.map((k) => errors[k]).filter(Boolean) as string[];

  if (step === 'preview') {
    return (
      <Screen key="preview">
        <ScreenHeader title="Preview your event" subtitle="This is how customers will see your listing." />
        <EventDetailsCard event={form} hostName={host.organization?.name ?? host.fullName} />
        <View style={{ gap: 12 }}>
          <PrimaryButton title={busy ? 'Publishing…' : 'Publish Event'} onPress={onPublish} disabled={busy} />
          {/* A02: back to the form with everything kept. */}
          <SecondaryButton title="Edit" onPress={() => setStep('form')} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen key="form">
      <ScreenHeader
        title="Post an Event"
        subtitle={draft ? 'Finish your draft, then preview it.' : 'Tell Richmond what you’re hosting.'}
      />

      <Card>
        <SectionTitle>Event details</SectionTitle>
        <LabeledField
          label="Event Title"
          value={form.title}
          onChangeText={(v) => set('title', v)}
          placeholder="Richmond Flea Market"
          maxLength={EventRules.titleMax}
          autoCapitalize="words"
          error={errors.title}
        />
        <LabeledField
          label="Description"
          value={form.description}
          onChangeText={(v) => set('description', v)}
          placeholder="What should people know?"
          maxLength={EventRules.descriptionMax}
          multiline
          numberOfLines={4}
          autoCapitalize="sentences"
          autoCorrect
          style={styles.multiline}
          error={errors.description}
        />
        <View style={{ gap: 6 }}>
          <Text style={styles.label}>Category</Text>
          <ChipPicker options={EVENT_CATEGORIES} value={form.category} onChange={(v) => set('category', v)} />
          <FieldError message={errors.category} />
        </View>
      </Card>

      <Card>
        <SectionTitle>When and where</SectionTitle>
        <LabeledField
          label="Date (MM/DD/YYYY)"
          value={form.date}
          onChangeText={(v) => set('date', formatDateInput(v))}
          placeholder="12/15/2026"
          keyboardType="number-pad"
          maxLength={10}
          error={errors.date}
        />
        <View style={styles.twoCol}>
          <View style={{ flex: 1 }}>
            <LabeledField
              label="Start Time"
              value={form.startTime}
              onChangeText={(v) => set('startTime', v)}
              placeholder="10:00 AM"
              maxLength={8}
              autoCapitalize="characters"
              error={errors.startTime}
            />
          </View>
          <View style={{ flex: 1 }}>
            <LabeledField
              label="End Time"
              value={form.endTime}
              onChangeText={(v) => set('endTime', v)}
              placeholder="2:00 PM"
              maxLength={8}
              autoCapitalize="characters"
              error={errors.endTime}
            />
          </View>
        </View>
        <LabeledField
          label="Location"
          value={form.location}
          onChangeText={(v) => set('location', v)}
          placeholder="500 E Broad St, Richmond, VA 23219"
          maxLength={EventRules.locationMax}
          autoCapitalize="words"
          error={errors.location}
        />
      </Card>

      <Card>
        <SectionTitle>Tickets</SectionTitle>
        <View style={styles.twoCol}>
          <View style={{ flex: 1 }}>
            <LabeledField
              label="Ticket Price ($)"
              value={form.price}
              onChangeText={(v) => set('price', v)}
              placeholder="0.00"
              keyboardType="decimal-pad"
              maxLength={7}
              error={errors.price}
            />
          </View>
          <View style={{ flex: 1 }}>
            <LabeledField
              label="Capacity"
              value={form.capacity}
              onChangeText={(v) => set('capacity', v.replace(/\D/g, ''))}
              placeholder="100"
              keyboardType="number-pad"
              maxLength={5}
              error={errors.capacity}
            />
          </View>
        </View>
        <Text style={text.muted}>Leave the price blank for a free event.</Text>
      </Card>

      <Card>
        <SectionTitle>Event Image (optional)</SectionTitle>
        {form.image ? (
          <View style={styles.imageRow}>
            <Image source={{ uri: form.image.kind === 'uri' ? form.image.uri : undefined }} style={styles.thumb} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={[text.body, text.bold]} numberOfLines={1}>
                {form.image.name}
              </Text>
              <View style={{ flexDirection: 'row', gap: 16 }}>
                <Pressable onPress={pickImage} accessibilityRole="button" hitSlop={6}>
                  <Text style={styles.link}>Change</Text>
                </Pressable>
                <Pressable onPress={() => set('image', undefined)} accessibilityRole="button" hitSlop={6}>
                  <Text style={styles.link}>Remove</Text>
                </Pressable>
              </View>
            </View>
          </View>
        ) : (
          <Pressable
            onPress={pickImage}
            accessibilityRole="button"
            accessibilityLabel="Upload event image"
            style={({ pressed }) => [styles.upload, pressed && { opacity: 0.8 }]}
          >
            <ImagePlaceholderIcon />
            <Text style={styles.link}>Upload image</Text>
          </Pressable>
        )}
        <FieldError message={imageError ?? errors.image} />
        <Text style={text.muted}>{IMAGE_RULES_TEXT}</Text>
      </Card>

      {errorList.length > 0 && (
        <View style={styles.errorBox} accessibilityRole="alert">
          <Text style={styles.errorTitle}>
            {errors.duplicate ? 'This event already exists' : `Please fix ${errorList.length === 1 ? 'this' : 'these'} before previewing:`}
          </Text>
          {errorList.map((m) => (
            <Text key={m} style={styles.errorItem}>
              • {m}
            </Text>
          ))}
        </View>
      )}
      {draftError && <ErrorBanner message={draftError} />}
      {draft && (
        <InfoBanner>
          <Text style={text.muted}>Editing a saved draft.</Text>
        </InfoBanner>
      )}

      <View style={{ gap: 12 }}>
        <PrimaryButton title="Preview" onPress={onPreview} />
        <SecondaryButton title="Save as Draft" onPress={onSaveDraft} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 14, fontWeight: '600', color: colors.sageDeep },
  multiline: { minHeight: 96, textAlignVertical: 'top' },
  twoCol: { flexDirection: 'row', gap: 12 },
  upload: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: 22,
    borderRadius: radius.field,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.sage,
    backgroundColor: colors.white,
  },
  imageRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  thumb: { width: 88, height: 66, borderRadius: 10, backgroundColor: colors.sageLight },
  link: { color: colors.sageDark, fontSize: 15, fontWeight: '700' },
  errorBox: {
    backgroundColor: 'rgba(180, 71, 61, 0.08)',
    borderColor: 'rgba(180, 71, 61, 0.45)',
    borderWidth: 1,
    borderRadius: radius.field,
    padding: 14,
    gap: 6,
  },
  errorTitle: { color: colors.error, fontSize: 15, fontWeight: '800' },
  errorItem: { color: colors.sageDeep, fontSize: 14, lineHeight: 20 },
});

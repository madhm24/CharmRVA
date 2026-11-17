import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CloverLogo } from './CloverLogo';
import { colors, radius } from '@/lib/theme';

// MARK: - Screen layout

/** Cream background, faint clover in the corner, optional back button, scrolls when the keyboard is up. */
export function Screen({
  children,
  showBack = true,
  scroll = true,
  inTabs = false,
}: {
  children: React.ReactNode;
  showBack?: boolean;
  scroll?: boolean;
  /** Tab pages: the tab bar already handles the bottom safe area. */
  inTabs?: boolean;
}) {
  const router = useRouter();
  const body = <View style={styles.content}>{children}</View>;

  return (
    <View style={styles.background}>
      <View style={styles.cornerClover} pointerEvents="none">
        <CloverLogo size={260} color="rgba(156, 175, 136, 0.16)" />
      </View>
      <SafeAreaView style={{ flex: 1 }} edges={inTabs ? ['top'] : ['top', 'bottom']}>
        {showBack && (
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            style={styles.back}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={12}
          >
            <Text style={styles.backText}>‹ Back</Text>
          </Pressable>
        )}
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {scroll ? (
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
            >
              {body}
            </ScrollView>
          ) : (
            body
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

export function ScreenHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.header}>
      <CloverLogo size={56} />
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionTitle({ children }: { children: string }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

// MARK: - Buttons

export function PrimaryButton({
  title,
  onPress,
  disabled,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.primary,
        disabled && { opacity: 0.5 },
        pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
      ]}
    >
      <Text style={styles.primaryText}>{title}</Text>
    </Pressable>
  );
}

export function SecondaryButton({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.secondary, pressed && { opacity: 0.7 }]}
    >
      <Text style={styles.secondaryText}>{title}</Text>
    </Pressable>
  );
}

export function LinkButton({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" hitSlop={8} style={styles.linkWrap}>
      <Text style={styles.link}>{title}</Text>
    </Pressable>
  );
}

// MARK: - Inputs

export function FieldError({ message }: { message?: string | null }) {
  if (!message) return null;
  return <Text style={styles.fieldError}>⚠︎ {message}</Text>;
}

/** Labeled text input with inline error. Set secure for passwords (adds a Show/Hide toggle). */
export function LabeledField({
  label,
  error,
  secure,
  style,
  ...inputProps
}: { label: string; error?: string | null; secure?: boolean } & TextInputProps) {
  const [revealed, setRevealed] = useState(false);
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.inputWrap,
          focused && { borderColor: colors.sageDark, borderWidth: 1.5 },
          !!error && { borderColor: colors.error, borderWidth: 1.5 },
        ]}
      >
        <TextInput
          style={[styles.input, style]}
          placeholderTextColor="rgba(52, 69, 47, 0.4)"
          autoCapitalize="none"
          autoCorrect={false}
          secureTextEntry={secure && !revealed}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          accessibilityLabel={label}
          {...inputProps}
        />
        {secure && (
          <Pressable
            onPress={() => setRevealed((r) => !r)}
            accessibilityRole="button"
            accessibilityLabel={revealed ? 'Hide password' : 'Show password'}
            hitSlop={8}
          >
            <Text style={styles.reveal}>{revealed ? 'Hide' : 'Show'}</Text>
          </Pressable>
        )}
      </View>
      <FieldError message={error} />
    </View>
  );
}

/** Two-or-more option toggle (used for Phone / Email). */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={styles.segmented} accessibilityRole="radiogroup">
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            style={[styles.segment, selected && styles.segmentSelected]}
          >
            <Text style={[styles.segmentText, selected && { color: colors.white }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Wrap of pill buttons for picking one option (used for vendor category). */
export function ChipPicker({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <View style={styles.chips} accessibilityRole="radiogroup">
      {options.map((o) => {
        const selected = o === value;
        return (
          <Pressable
            key={o}
            onPress={() => onChange(o)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            style={[styles.chip, selected && styles.chipSelected]}
          >
            <Text style={[styles.chipText, selected && { color: colors.white }]}>{o}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// MARK: - Banners

export function ErrorBanner({
  message,
  actionTitle,
  onAction,
}: {
  message: string;
  actionTitle?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.errorBanner} accessibilityRole="alert">
      <Text style={styles.errorBannerText}>⚠︎ {message}</Text>
      {actionTitle && onAction ? (
        <Pressable onPress={onAction} accessibilityRole="button" hitSlop={8}>
          <Text style={[styles.link, { marginTop: 6 }]}>{actionTitle}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function InfoBanner({ children }: { children: React.ReactNode }) {
  return <View style={styles.infoBanner}>{children}</View>;
}

export const text = StyleSheet.create({
  body: { fontSize: 15, color: colors.sageDeep, lineHeight: 21 },
  muted: { fontSize: 13, color: colors.muted, lineHeight: 18 },
  bold: { fontWeight: '700' },
});

const styles = StyleSheet.create({
  background: { flex: 1, backgroundColor: colors.cream, overflow: 'hidden' },
  cornerClover: { position: 'absolute', top: -60, right: -90, transform: [{ rotate: '18deg' }] },
  back: { paddingHorizontal: 20, paddingVertical: 10, alignSelf: 'flex-start' },
  backText: { fontSize: 17, color: colors.sageDark, fontWeight: '600' },
  scrollContent: { flexGrow: 1 },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingBottom: 32,
    gap: 18,
  },
  header: { alignItems: 'center', gap: 10, paddingTop: 4 },
  title: { fontSize: 28, fontWeight: '800', color: colors.sageDeep, textAlign: 'center' },
  subtitle: { fontSize: 16, color: colors.muted, textAlign: 'center' },
  card: {
    backgroundColor: 'rgba(246, 244, 236, 0.95)',
    borderRadius: radius.card,
    padding: 20,
    gap: 16,
    borderWidth: 1,
    borderColor: 'rgba(156, 175, 136, 0.45)',
    shadowColor: colors.sageDeep,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: colors.sageDeep },
  primary: {
    backgroundColor: colors.sageDark,
    borderRadius: 999,
    paddingVertical: 15,
    alignItems: 'center',
  },
  primaryText: { color: colors.white, fontSize: 17, fontWeight: '700' },
  secondary: {
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderRadius: 999,
    paddingVertical: 15,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.sageDark,
  },
  secondaryText: { color: colors.sageDeep, fontSize: 17, fontWeight: '700' },
  linkWrap: { alignSelf: 'center', paddingVertical: 4 },
  link: { color: colors.sageDark, fontSize: 15, fontWeight: '700' },
  field: { gap: 6 },
  label: { fontSize: 14, fontWeight: '600', color: colors.sageDeep },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.field,
    borderWidth: 1,
    borderColor: 'rgba(156, 175, 136, 0.8)',
    paddingHorizontal: 14,
    gap: 8,
  },
  input: { flex: 1, paddingVertical: 12, fontSize: 16, color: colors.sageDeep, minWidth: 0, outlineWidth: 0 },
  reveal: { color: colors.sageDark, fontWeight: '700', fontSize: 14 },
  fieldError: { color: colors.error, fontSize: 13 },
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.sageLight,
    borderRadius: 12,
    padding: 3,
  },
  segment: { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center' },
  segmentSelected: { backgroundColor: colors.sageDark },
  segmentText: { fontSize: 15, fontWeight: '600', color: colors.sageDeep },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.sage,
    backgroundColor: colors.white,
  },
  chipSelected: { backgroundColor: colors.sageDark, borderColor: colors.sageDark },
  chipText: { fontSize: 14, color: colors.sageDeep, fontWeight: '500' },
  errorBanner: {
    backgroundColor: 'rgba(180, 71, 61, 0.08)',
    borderColor: 'rgba(180, 71, 61, 0.4)',
    borderWidth: 1,
    borderRadius: radius.field,
    padding: 14,
  },
  errorBannerText: { color: colors.sageDeep, fontSize: 14, lineHeight: 20 },
  infoBanner: {
    backgroundColor: colors.sageLight,
    borderColor: colors.sage,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: radius.field,
    padding: 12,
  },
});

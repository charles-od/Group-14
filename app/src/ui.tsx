import React from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle } from 'react-native-svg';
import { C, R, shadow } from './theme';
import { initials, statusMeta } from './utils';
import type { DoseStatus } from './types';

export type IconName = keyof typeof Ionicons.glyphMap;

export function Icon({ name, size = 20, color = C.ink }: { name: IconName; size?: number; color?: string }) {
  return <Ionicons name={name} size={size} color={color} />;
}

export function Logo({ size = 54 }: { size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.32,
        backgroundColor: C.primary,
        alignItems: 'center',
        justifyContent: 'center',
        ...shadow,
      }}
    >
      <Ionicons name="medkit" size={size * 0.46} color="#fff" />
    </View>
  );
}

export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

type BtnVariant = 'primary' | 'soft' | 'light' | 'ghost' | 'danger' | 'amber' | 'darkGhost';

const BTN_TONES: Record<BtnVariant, { bg: string; fg: string }> = {
  primary: { bg: C.primary, fg: '#FFFFFF' },
  soft: { bg: C.mint, fg: C.primaryDark },
  light: { bg: '#FFFFFF', fg: C.primaryDark },
  ghost: { bg: 'transparent', fg: C.inkSoft },
  danger: { bg: C.coralSoft, fg: C.coral },
  amber: { bg: C.amberSoft, fg: '#8A5A0D' },
  darkGhost: { bg: 'rgba(255,255,255,0.14)', fg: '#FFFFFF' },
};

export function Btn({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled,
  small,
  style,
}: {
  label: string;
  onPress?: () => void;
  variant?: BtnVariant;
  icon?: IconName;
  disabled?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const tone = BTN_TONES[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.btn,
        small && styles.btnSmall,
        { backgroundColor: tone.bg, opacity: disabled ? 0.45 : pressed ? 0.85 : 1 },
        style,
      ]}
    >
      {icon ? <Icon name={icon} size={small ? 14 : 17} color={tone.fg} /> : null}
      <Text style={[styles.btnLabel, { color: tone.fg, fontSize: small ? 13 : 15 }]}>{label}</Text>
    </Pressable>
  );
}

export function SectionTitle({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionRow}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? (
        onAction ? (
          <Pressable onPress={onAction} hitSlop={8}>
            <Text style={styles.sectionAction}>{action}</Text>
          </Pressable>
        ) : (
          <Text style={styles.sectionAction}>{action}</Text>
        )
      ) : null}
    </View>
  );
}

export function Field({
  label,
  style,
  ...props
}: TextInputProps & { label?: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={{ gap: 7 }}>
      {label ? <Text style={styles.fieldLabel}>{label}</Text> : null}
      <TextInput placeholderTextColor={C.inkFaint} style={[styles.input, style]} {...props} />
    </View>
  );
}

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={[styles.chipLabel, selected && { color: C.primaryDark }]}>{label}</Text>
    </Pressable>
  );
}

export function Ring({
  size = 64,
  stroke = 7,
  value,
  color = C.primary,
  track = C.track,
  label,
}: {
  size?: number;
  stroke?: number;
  value: number;
  color?: string;
  track?: string;
  label?: string;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, Math.min(1, value));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={StyleSheet.absoluteFill}>
        <Svg width={size} height={size}>
          <Circle cx={size / 2} cy={size / 2} r={radius} stroke={track} strokeWidth={stroke} fill="none" />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={stroke}
            fill="none"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={circumference * (1 - progress)}
            strokeLinecap="round"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </Svg>
      </View>
      <Text style={{ fontSize: size * 0.23, fontWeight: '800', color: C.ink }}>
        {label ?? `${Math.round(progress * 100)}%`}
      </Text>
    </View>
  );
}

export function StatusChip({ status, small }: { status: DoseStatus; small?: boolean }) {
  const meta = statusMeta(status);
  return (
    <View style={[styles.statusChip, { backgroundColor: meta.bg, paddingVertical: small ? 3 : 5 }]}>
      <Ionicons name={meta.icon} size={small ? 11 : 13} color={meta.color} />
      <Text style={{ color: meta.color, fontWeight: '700', fontSize: small ? 11 : 12 }}>{meta.label}</Text>
    </View>
  );
}

export function ConnectionPill({ live, devices }: { live: boolean; devices?: number }) {
  return (
    <View style={[styles.conn, { backgroundColor: live ? 'rgba(20,125,115,0.10)' : C.coralSoft }]}>
      <View style={[styles.connDot, { backgroundColor: live ? C.primary : C.coral }]} />
      <Text style={[styles.connText, { color: live ? C.primaryDark : C.coral }]}>
        {live ? (devices && devices > 1 ? `Live · ${devices}` : 'Live') : 'Offline'}
      </Text>
    </View>
  );
}

export function Avatar({ name, size = 42 }: { name: string; size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: C.mint,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ fontWeight: '800', color: C.primaryDark, fontSize: size * 0.34 }}>
        {initials(name)}
      </Text>
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  actionLabel,
  onAction,
}: {
  icon: IconName;
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <Card style={{ alignItems: 'center', paddingVertical: 28, paddingHorizontal: 22, gap: 6 }}>
      <View style={styles.emptyIcon}>
        <Icon name={icon} size={26} color={C.primary} />
      </View>
      <Text style={{ fontSize: 16, fontWeight: '700', color: C.ink, marginTop: 6 }}>{title}</Text>
      <Text style={{ fontSize: 13, color: C.inkFaint, textAlign: 'center', lineHeight: 19 }}>{body}</Text>
      {actionLabel && onAction ? (
        <Btn label={actionLabel} onPress={onAction} variant="soft" small style={{ marginTop: 10 }} />
      ) : null}
    </Card>
  );
}

export function ScreenHeader({
  title,
  subtitle,
  right,
  onBack,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  onBack?: () => void;
}) {
  return (
    <View style={styles.headerRow}>
      {onBack ? (
        <Pressable onPress={onBack} hitSlop={10} style={styles.backBtn}>
          <Icon name="chevron-back" size={20} color={C.ink} />
        </Pressable>
      ) : null}
      <View style={{ flex: 1 }}>
        <Text style={styles.pageTitle}>{title}</Text>
        {subtitle ? <Text style={styles.pageSub}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function Screen({
  children,
  scroll = true,
  contentStyle,
}: {
  children: React.ReactNode;
  scroll?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  if (!scroll) {
    return <View style={[styles.screen, contentStyle]}>{children}</View>;
  }
  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[styles.screen, contentStyle]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  destructive,
  onCancel,
  onConfirm,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  destructive?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View style={styles.dialog}>
          <View style={[styles.dialogIcon, { backgroundColor: destructive ? C.coralSoft : C.mint }]}>
            <Icon
              name={destructive ? 'trash-outline' : 'help-circle-outline'}
              size={22}
              color={destructive ? C.coral : C.primary}
            />
          </View>
          <Text style={styles.dialogTitle}>{title}</Text>
          <Text style={styles.dialogBody}>{message}</Text>
          <View style={styles.dialogActions}>
            <Btn label="Cancel" variant="ghost" onPress={onCancel} style={{ flex: 1 }} />
            <Btn
              label={confirmLabel}
              variant={destructive ? 'danger' : 'primary'}
              onPress={onConfirm}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
      <ActivityIndicator color={C.primary} size="large" />
      {label ? <Text style={{ color: C.inkFaint, fontSize: 13 }}>{label}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 28,
    gap: 16,
  },
  card: {
    backgroundColor: C.surface,
    borderRadius: R.lg,
    padding: 18,
    borderWidth: 1,
    borderColor: C.line,
    ...shadow,
  },
  btn: {
    minHeight: 48,
    borderRadius: 15,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnSmall: {
    minHeight: 36,
    borderRadius: 12,
    paddingHorizontal: 13,
  },
  btnLabel: {
    fontWeight: '700',
    letterSpacing: 0.1,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: C.ink,
    letterSpacing: -0.2,
  },
  sectionAction: {
    fontSize: 13,
    fontWeight: '700',
    color: C.primary,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: C.inkSoft,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    color: C.ink,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: C.track,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  chipSelected: {
    backgroundColor: C.mint,
    borderColor: C.mintDeep,
  },
  chipLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: C.inkSoft,
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    borderRadius: 999,
  },
  conn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  connDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  connText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  emptyIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: C.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: C.ink,
    letterSpacing: -0.4,
  },
  pageSub: {
    fontSize: 13,
    color: C.inkFaint,
    marginTop: 2,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(10,42,38,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 22,
  },
  dialog: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: C.surface,
    borderRadius: R.xl,
    padding: 22,
    gap: 10,
    alignItems: 'center',
  },
  dialogIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: C.ink,
    textAlign: 'center',
  },
  dialogBody: {
    fontSize: 13.5,
    color: C.inkSoft,
    textAlign: 'center',
    lineHeight: 20,
  },
  dialogActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
    width: '100%',
  },
});

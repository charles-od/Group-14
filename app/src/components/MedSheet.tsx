import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { C } from '../theme';
import { useStore } from '../store';
import { Btn, Chip, Field, Icon } from '../ui';
import { fmtTime } from '../utils';
import type { FormKind, Med } from '../types';

const PRESET_TIMES = ['07:00', '08:00', '09:00', '12:00', '13:00', '18:00', '20:00', '21:00'];
const FORMS: FormKind[] = ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Drops'];
const COLORS = ['#147D73', '#3C7DD9', '#C98A21', '#7A5AC2', '#CF5F4B', '#2E8B57'];
const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
const DAY_LETTERS: Record<number, string> = { 0: 'S', 1: 'M', 2: 'T', 3: 'W', 4: 'T', 5: 'F', 6: 'S' };
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export function MedSheet({
  initial,
  onClose,
}: {
  initial: Med | 'new';
  onClose: () => void;
}) {
  const { actions } = useStore();
  const editing = initial !== 'new';

  const [name, setName] = useState(editing ? initial.name : '');
  const [dosage, setDosage] = useState(editing ? initial.dosage : '');
  const [form, setForm] = useState<FormKind>(editing ? initial.form : 'Tablet');
  const [color, setColor] = useState(editing ? initial.color : COLORS[0]);
  const [instructions, setInstructions] = useState(editing ? initial.instructions : '');
  const [times, setTimes] = useState<string[]>(editing ? initial.times : []);
  const [days, setDays] = useState<number[]>(
    editing ? initial.days : [0, 1, 2, 3, 4, 5, 6]
  );
  const [customTime, setCustomTime] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const toggleTime = (time: string) =>
    setTimes((prev) =>
      prev.includes(time) ? prev.filter((t) => t !== time) : [...prev, time].sort()
    );

  const toggleDay = (day: number) =>
    setDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]));

  const addCustomTime = () => {
    const value = customTime.trim();
    if (!TIME_RE.test(value)) {
      setError('Use 24-hour time, for example 14:30.');
      return;
    }
    if (!times.includes(value)) setTimes((prev) => [...prev, value].sort());
    setCustomTime('');
    setError('');
  };

  const save = async () => {
    if (!name.trim()) {
      setError('Give this medicine a name.');
      return;
    }
    if (times.length === 0) {
      setError('Add at least one reminder time.');
      return;
    }
    if (days.length === 0) {
      setError('Choose at least one day.');
      return;
    }
    setError('');
    setSaving(true);
    const result = await actions.saveMed({
      id: editing ? initial.id : '',
      name: name.trim(),
      dosage: dosage.trim() || '1 dose',
      form,
      color,
      instructions: instructions.trim(),
      times,
      days,
    });
    setSaving(false);
    if (!result.ok) {
      setError(result.error || 'Could not save this medicine. Please try again.');
      return;
    }
    onClose();
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <View style={styles.sheet}>
          <View style={styles.grabber} />
          <View style={styles.head}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{editing ? 'Edit medicine' : 'New medicine'}</Text>
              <Text style={styles.sub}>DoseCare will remind you at these times</Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={8}>
              <Icon name="close" size={18} color={C.inkSoft} />
            </Pressable>
          </View>

          <ScrollView
            style={{ flexGrow: 0 }}
            contentContainerStyle={styles.form}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <Field
              label="Medicine name"
              placeholder="e.g. Metformin"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Field
                  label="Dose"
                  placeholder="e.g. 500 mg"
                  value={dosage}
                  onChangeText={setDosage}
                />
              </View>
              <View style={{ width: 96 }}>
                <Text style={styles.label}>Color</Text>
                <View style={styles.swatchWrap}>
                  {COLORS.map((swatch) => (
                    <Pressable
                      key={swatch}
                      onPress={() => setColor(swatch)}
                      style={[
                        styles.swatch,
                        { backgroundColor: swatch },
                        color === swatch && styles.swatchActive,
                      ]}
                    >
                      {color === swatch ? <Icon name="checkmark" size={12} color="#FFFFFF" /> : null}
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>

            <View style={{ gap: 8 }}>
              <Text style={styles.label}>Form</Text>
              <View style={styles.chipRow}>
                {FORMS.map((item) => (
                  <Chip
                    key={item}
                    label={item}
                    selected={form === item}
                    onPress={() => setForm(item)}
                  />
                ))}
              </View>
            </View>

            <View style={{ gap: 8 }}>
              <Text style={styles.label}>Reminder times</Text>
              <View style={styles.chipRow}>
                {PRESET_TIMES.map((time) => (
                  <Pressable
                    key={time}
                    onPress={() => toggleTime(time)}
                    style={[styles.timeChip, times.includes(time) && styles.timeChipActive]}
                  >
                    <Text
                      style={[
                        styles.timeChipText,
                        times.includes(time) && { color: C.primaryDark },
                      ]}
                    >
                      {fmtTime(time)}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <View style={styles.customRow}>
                <TextInput
                  value={customTime}
                  onChangeText={setCustomTime}
                  placeholder="Custom time, e.g. 14:30"
                  placeholderTextColor={C.inkFaint}
                  style={[styles.input, { flex: 1 }]}
                  onSubmitEditing={addCustomTime}
                />
                <Btn label="Add" variant="soft" small onPress={addCustomTime} />
              </View>
            </View>

            <View style={{ gap: 8 }}>
              <View style={styles.daysHead}>
                <Text style={styles.label}>Days</Text>
                <Pressable
                  onPress={() => setDays([0, 1, 2, 3, 4, 5, 6])}
                  hitSlop={8}
                >
                  <Text style={styles.everyDay}>Every day</Text>
                </Pressable>
              </View>
              <View style={styles.dayRow}>
                {DAY_ORDER.map((day) => {
                  const selected = days.includes(day);
                  return (
                    <Pressable
                      key={day}
                      onPress={() => toggleDay(day)}
                      style={[styles.dayChip, selected && styles.dayChipActive]}
                    >
                      <Text
                        style={[styles.dayChipText, selected && { color: '#FFFFFF' }]}
                      >
                        {DAY_LETTERS[day]}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <Field
              label="Instructions (optional)"
              placeholder="e.g. Take with food"
              value={instructions}
              onChangeText={setInstructions}
            />
          </ScrollView>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Btn
            label={saving ? 'Saving…' : editing ? 'Save changes' : 'Add medicine'}
            icon="checkmark"
            onPress={save}
            disabled={saving}
            style={{ marginTop: 4 }}
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(9,38,34,0.55)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '92%',
    backgroundColor: C.bg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 24,
    gap: 14,
  },
  grabber: {
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: C.mintDeep,
    alignSelf: 'center',
    marginBottom: 4,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontSize: 21,
    fontWeight: '800',
    color: C.ink,
    letterSpacing: -0.4,
  },
  sub: {
    fontSize: 12,
    color: C.inkFaint,
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  form: {
    gap: 16,
    paddingVertical: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: C.inkSoft,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.line,
  },
  timeChipActive: {
    backgroundColor: C.mint,
    borderColor: C.mintDeep,
  },
  timeChipText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: C.inkSoft,
  },
  customRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: C.ink,
  },
  daysHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  everyDay: {
    fontSize: 12,
    fontWeight: '700',
    color: C.primary,
  },
  dayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  dayChip: {
    flex: 1,
    height: 40,
    borderRadius: 13,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayChipActive: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },
  dayChipText: {
    fontSize: 13,
    fontWeight: '800',
    color: C.inkSoft,
  },
  swatchWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 7,
  },
  swatch: {
    width: 22,
    height: 22,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchActive: {
    borderWidth: 2,
    borderColor: C.ink,
  },
  error: {
    fontSize: 12.5,
    color: C.coral,
    fontWeight: '600',
    textAlign: 'center',
  },
});

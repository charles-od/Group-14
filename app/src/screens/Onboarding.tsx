import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { C } from '../theme';
import { useStore } from '../store';
import { Btn, Chip, Field, Logo, StatusChip } from '../ui';

const AGE_GROUPS = ['18-29', '30-44', '45-59', '60+'];

export function Onboarding() {
  const { actions, connected } = useStore();
  const [name, setName] = useState('');
  const [ageGroup, setAgeGroup] = useState('30-44');
  const ready = name.trim().length > 0;

  const start = () => {
    if (!ready) return;
    actions.setUser(name.trim(), ageGroup);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={styles.wrap}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.brandRow}>
          <Logo size={42} />
          <Text style={styles.brand}>DoseCare</Text>
        </View>

        <View style={{ gap: 10 }}>
          <Text style={styles.title}>Never miss a dose again.</Text>
          <Text style={styles.body}>
            A calm, simple way to follow your medication plan. Log doses, get reminded on time,
            and review your history.
          </Text>
        </View>

        <View style={styles.preview}>
          <View style={styles.previewTop}>
            <Text style={styles.previewDate}>TODAY</Text>
            <View style={styles.previewLive}>
              <View style={styles.previewDot} />
              <Text style={styles.previewLiveText}>Live reminders</Text>
            </View>
          </View>
          <View style={styles.previewRow}>
            <Text style={styles.previewTime}>8:00 AM</Text>
            <Text style={styles.previewMed}>Your medicine</Text>
            <StatusChip status="taken" small />
          </View>
          <View style={styles.previewRow}>
            <Text style={styles.previewTime}>1:00 PM</Text>
            <Text style={styles.previewMed}>Your medicine</Text>
            <StatusChip status="due" small />
          </View>
          <View style={styles.previewRow}>
            <Text style={styles.previewTime}>8:00 PM</Text>
            <Text style={styles.previewMed}>Your medicine</Text>
            <StatusChip status="pending" small />
          </View>
        </View>

        <View style={{ gap: 14 }}>
          <Field
            label="Your name"
            placeholder="e.g. Ama Mensah"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            returnKeyType="done"
          />
          <View style={{ gap: 8 }}>
            <Text style={styles.label}>Age group</Text>
            <View style={styles.chips}>
              {AGE_GROUPS.map((group) => (
                <Chip
                  key={group}
                  label={group}
                  selected={ageGroup === group}
                  onPress={() => setAgeGroup(group)}
                />
              ))}
            </View>
          </View>
        </View>

        <View style={{ gap: 10 }}>
          <Btn
            label="Get started"
            icon="arrow-forward"
            disabled={!ready}
            onPress={start}
          />
          <Text style={styles.fine}>
            Your plan starts empty. You will add your own medicines and reminder times next.
          </Text>
          <Text style={[styles.fine, { color: connected ? C.primary : C.amber }]}>
            {connected ? 'Realtime server connected' : 'Connecting to the realtime server…'}
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 24,
    paddingTop: 26,
    paddingBottom: 34,
    gap: 24,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brand: {
    fontSize: 20,
    fontWeight: '800',
    color: C.ink,
    letterSpacing: -0.3,
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    color: C.ink,
    letterSpacing: -1.1,
    lineHeight: 39,
  },
  body: {
    fontSize: 15,
    lineHeight: 23,
    color: C.inkSoft,
  },
  preview: {
    backgroundColor: C.primaryDeep,
    borderRadius: 24,
    padding: 18,
    gap: 12,
    overflow: 'hidden',
  },
  previewTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  previewDate: {
    color: '#8FCFC4',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.6,
  },
  previewLive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  previewDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#67D0BE',
  },
  previewLiveText: {
    color: '#BEE6DE',
    fontSize: 10.5,
    fontWeight: '700',
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.10)',
    paddingTop: 12,
  },
  previewTime: {
    width: 66,
    color: '#CDE9E3',
    fontSize: 12.5,
    fontWeight: '700',
  },
  previewMed: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '600',
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: C.inkSoft,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  fine: {
    fontSize: 11.5,
    lineHeight: 17,
    color: C.inkFaint,
    textAlign: 'center',
  },
});

import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { C, R } from '../theme';
import { useStore } from '../store';
import { Btn, Icon } from '../ui';
import { fmtTime } from '../utils';

export function DoseModal() {
  const { dueQueue, dismissDue, actions, snapshot } = useStore();
  const dose = dueQueue[0] ?? null;
  if (!dose) return null;

  const devices = snapshot?.devices ?? 1;

  const act = (action: 'taken' | 'snooze' | 'skipped') => {
    actions.doseAction(dose.key, action);
    dismissDue(dose.key);
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={() => dismissDue(dose.key)}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.bell}>
            <Icon name="notifications" size={26} color={C.amber} />
          </View>
          <Text style={styles.eyebrow}>REMINDER</Text>
          <Text style={styles.title}>Time for your medicine</Text>

          <View style={styles.medBox}>
            <View style={[styles.dot, { backgroundColor: dose.color }]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{dose.name}</Text>
              <Text style={styles.sub}>
                {dose.dosage} · {dose.form} · {fmtTime(dose.time)}
              </Text>
            </View>
          </View>

          {dose.instructions ? <Text style={styles.note}>{dose.instructions}</Text> : null}

          <Btn label="I took it" icon="checkmark" onPress={() => act('taken')} style={{ alignSelf: 'stretch' }} />
          <Btn
            label="Snooze 10 minutes"
            icon="time-outline"
            variant="soft"
            onPress={() => act('snooze')}
            style={{ alignSelf: 'stretch' }}
          />
          <Pressable onPress={() => act('skipped')} hitSlop={8} style={{ alignSelf: 'center', padding: 6 }}>
            <Text style={styles.skip}>Skip this dose</Text>
          </Pressable>

          <Text style={styles.sync}>
            Synced with {devices} connected device{devices === 1 ? '' : 's'}
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(9,38,34,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 22,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: C.surface,
    borderRadius: R.xl,
    padding: 24,
    alignItems: 'center',
    gap: 11,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 14 },
    elevation: 10,
  },
  bell: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: C.amberSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.8,
    color: C.amber,
    marginTop: 2,
  },
  title: {
    fontSize: 21,
    fontWeight: '800',
    color: C.ink,
    letterSpacing: -0.4,
  },
  medBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    backgroundColor: C.bg,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 16,
    padding: 14,
    alignSelf: 'stretch',
  },
  dot: {
    width: 5,
    alignSelf: 'stretch',
    borderRadius: 4,
    minHeight: 32,
  },
  name: {
    fontSize: 16,
    fontWeight: '800',
    color: C.ink,
  },
  sub: {
    fontSize: 12.5,
    color: C.inkFaint,
    marginTop: 2,
  },
  note: {
    fontSize: 12.5,
    lineHeight: 18,
    color: C.inkSoft,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  skip: {
    fontSize: 13,
    fontWeight: '700',
    color: C.inkFaint,
  },
  sync: {
    fontSize: 10.5,
    color: C.inkFaint,
    marginTop: 2,
  },
});

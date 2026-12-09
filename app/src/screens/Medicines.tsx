import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { C } from '../theme';
import { useStore } from '../store';
import {
  Btn,
  Card,
  ConfirmDialog,
  EmptyState,
  Icon,
  Screen,
  ScreenHeader,
} from '../ui';
import { daysSummary, fmtTime } from '../utils';
import type { Med } from '../types';

export function Medicines({
  onBack,
  onAdd,
  onEdit,
}: {
  onBack: () => void;
  onAdd: () => void;
  onEdit: (med: Med) => void;
}) {
  const { snapshot, actions } = useStore();
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const meds = snapshot?.meds ?? [];
  const target = meds.find((med) => med.id === confirmId);

  return (
    <Screen>
      <ScreenHeader
        title="My medicines"
        subtitle={`${meds.length} in your plan`}
        onBack={onBack}
        right={<Btn label="Add" icon="add" variant="soft" small onPress={onAdd} />}
      />

      {meds.length === 0 ? (
        <EmptyState
          icon="medkit-outline"
          title="No medicines yet"
          body="Add your prescription details and DoseCare will remind you at the right times."
          actionLabel="Add medicine"
          onAction={onAdd}
        />
      ) : (
        <View style={{ gap: 12 }}>
          {meds.map((med) => (
            <Card key={med.id} style={styles.medCard}>
              <View style={styles.medHead}>
                <View style={styles.swatch}>
                  <View style={[styles.swatchCore, { backgroundColor: med.color }]} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.medName}>{med.name}</Text>
                  <Text style={styles.medSub}>
                    {med.dosage} · {med.form}
                  </Text>
                </View>
                <Pressable
                  onPress={() => onEdit(med)}
                  style={styles.iconBtn}
                  hitSlop={6}
                  accessibilityLabel={`Edit ${med.name}`}
                >
                  <Icon name="pencil" size={16} color={C.inkSoft} />
                </Pressable>
                <Pressable
                  onPress={() => setConfirmId(med.id)}
                  style={styles.iconBtn}
                  hitSlop={6}
                  accessibilityLabel={`Delete ${med.name}`}
                >
                  <Icon name="trash-outline" size={16} color={C.coral} />
                </Pressable>
              </View>

              <View style={styles.timeRow}>
                {med.times.map((time) => (
                  <View key={time} style={styles.timePill}>
                    <Icon name="alarm-outline" size={12} color={C.primaryDark} />
                    <Text style={styles.timeText}>{fmtTime(time)}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.metaRow}>
                <Icon name="calendar-outline" size={13} color={C.inkFaint} />
                <Text style={styles.metaText}>{daysSummary(med.days)}</Text>
              </View>

              {med.instructions ? <Text style={styles.instructions}>{med.instructions}</Text> : null}
            </Card>
          ))}
        </View>
      )}

      <Btn label="Add medicine" variant="soft" icon="add" onPress={onAdd} />

      <ConfirmDialog
        visible={Boolean(target)}
        title="Delete medicine?"
        message={
          target
            ? `${target.name} and its reminder times will be removed. Your past history stays intact.`
            : ''
        }
        confirmLabel="Delete"
        destructive
        onCancel={() => setConfirmId(null)}
        onConfirm={() => {
          if (confirmId) actions.deleteMed(confirmId);
          setConfirmId(null);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  medCard: {
    gap: 11,
    paddingVertical: 15,
  },
  medHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  swatch: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: C.track,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchCore: {
    width: 16,
    height: 16,
    borderRadius: 6,
  },
  medName: {
    fontSize: 15.5,
    fontWeight: '700',
    color: C.ink,
  },
  medSub: {
    fontSize: 12,
    color: C.inkFaint,
    marginTop: 1,
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: C.track,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  timePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: C.mint,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  timeText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: C.primaryDark,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaText: {
    fontSize: 12,
    color: C.inkFaint,
    fontWeight: '600',
  },
  instructions: {
    fontSize: 12,
    lineHeight: 17,
    color: C.inkSoft,
    fontStyle: 'italic',
  },
});

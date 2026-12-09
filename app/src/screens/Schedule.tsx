import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { C } from '../theme';
import { useStore } from '../store';
import { Btn, Card, EmptyState, Icon, Screen, ScreenHeader, SectionTitle } from '../ui';
import { DAYS_SHORT, daysSummary, fmtTime, justDate, toDateStr } from '../utils';
import type { Med } from '../types';

function weekDates() {
  const base = new Date();
  const monday = new Date(base);
  monday.setDate(base.getDate() - ((base.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + index);
    return day;
  });
}

export function Schedule({ onAdd }: { onAdd: () => void }) {
  const { snapshot } = useStore();
  const [selected, setSelected] = useState(() => new Date());
  const week = useMemo(weekDates, []);

  const meds = snapshot?.meds ?? [];
  const medsForDay = (day: Date) => meds.filter((med) => med.days.includes(day.getDay()));
  const selectedDate = toDateStr(selected);
  const selectedMeds = medsForDay(selected);
  const selectedCount = selectedMeds.reduce((total, med) => total + med.times.length, 0);

  return (
    <Screen>
      <ScreenHeader
        title="Schedule"
        subtitle="Your weekly medication plan"
        right={<Btn label="Add" icon="add" variant="soft" small onPress={onAdd} />}
      />

      <Card style={{ paddingVertical: 14 }}>
        <View style={styles.weekRow}>
          {week.map((day) => {
            const count = medsForDay(day).reduce((total, med) => total + med.times.length, 0);
            const active = toDateStr(day) === selectedDate;
            const isToday = toDateStr(day) === toDateStr(new Date());
            return (
              <Pressable
                key={toDateStr(day)}
                onPress={() => setSelected(day)}
                style={[styles.dayChip, active && styles.dayChipActive]}
              >
                <Text style={[styles.dayLetter, active && { color: '#FFFFFF' }]}>
                  {DAYS_SHORT[day.getDay()][0]}
                </Text>
                <Text
                  style={[
                    styles.dayNum,
                    active && { color: '#FFFFFF' },
                    isToday && !active && { color: C.primaryDark },
                  ]}
                >
                  {day.getDate()}
                </Text>
                <View
                  style={[
                    styles.dayDot,
                    {
                      backgroundColor: active
                        ? 'rgba(255,255,255,0.8)'
                        : count
                          ? C.primary
                          : 'transparent',
                    },
                  ]}
                />
              </Pressable>
            );
          })}
        </View>
      </Card>

      <SectionTitle
        title={justDate(selectedDate)}
        action={`${selectedCount} dose${selectedCount === 1 ? '' : 's'}`}
      />

      {selectedMeds.length === 0 ? (
        <EmptyState
          icon="calendar-outline"
          title="No doses on this day"
          body="Pick another day or add a medicine to your plan."
          actionLabel="Add medicine"
          onAction={onAdd}
        />
      ) : (
        <View style={{ gap: 10 }}>
          {selectedMeds.map((med) => (
            <MedDayCard key={med.id} med={med} />
          ))}
        </View>
      )}

      <SectionTitle title="Weekly plan" />
      {meds.length === 0 ? (
        <EmptyState
          icon="medkit-outline"
          title="No medicines yet"
          body="Add your first medicine and DoseCare will build your reminders."
          actionLabel="Add medicine"
          onAction={onAdd}
        />
      ) : (
        <View style={{ gap: 10 }}>
          {meds.map((med) => (
            <Card key={med.id} style={styles.planRow}>
              <View style={[styles.medDot, { backgroundColor: med.color }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.planName}>{med.name}</Text>
                <Text style={styles.planSub}>{daysSummary(med.days)}</Text>
              </View>
              <View style={styles.countPill}>
                <Text style={styles.countText}>
                  {med.times.length}× daily
                </Text>
              </View>
            </Card>
          ))}
        </View>
      )}
    </Screen>
  );
}

function MedDayCard({ med }: { med: Med }) {
  return (
    <Card style={{ gap: 11, paddingVertical: 15 }}>
      <View style={styles.medHead}>
        <View style={[styles.medDot, { backgroundColor: med.color }]} />
        <View style={{ flex: 1 }}>
          <Text style={styles.planName}>{med.name}</Text>
          <Text style={styles.planSub}>
            {med.dosage} · {med.form}
          </Text>
        </View>
        <View style={styles.countPill}>
          <Text style={styles.countText}>{med.times.length}× / day</Text>
        </View>
      </View>
      <View style={styles.timeRow}>
        {med.times.map((time) => (
          <View key={time} style={styles.timePill}>
            <Icon name="alarm-outline" size={12} color={C.primaryDark} />
            <Text style={styles.timeText}>{fmtTime(time)}</Text>
          </View>
        ))}
      </View>
      {med.instructions ? <Text style={styles.instructions}>{med.instructions}</Text> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
  },
  dayChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    borderRadius: 14,
    gap: 2,
  },
  dayChipActive: {
    backgroundColor: C.primary,
  },
  dayLetter: {
    fontSize: 10,
    fontWeight: '700',
    color: C.inkFaint,
  },
  dayNum: {
    fontSize: 15,
    fontWeight: '800',
    color: C.ink,
  },
  dayDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 2,
  },
  medHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  medDot: {
    width: 4,
    alignSelf: 'stretch',
    minHeight: 20,
    borderRadius: 4,
  },
  planName: {
    fontSize: 15,
    fontWeight: '700',
    color: C.ink,
  },
  planSub: {
    fontSize: 12,
    color: C.inkFaint,
    marginTop: 1,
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
  instructions: {
    fontSize: 12,
    lineHeight: 17,
    color: C.inkSoft,
    fontStyle: 'italic',
  },
  planRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
  },
  countPill: {
    backgroundColor: C.track,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  countText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: C.inkSoft,
  },
});

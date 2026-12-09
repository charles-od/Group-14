import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { C } from '../theme';
import { useStore } from '../store';
import { Card, Screen, ScreenHeader, Ring, StatusChip } from '../ui';
import { dayLabel, fmtTime, toDateStr } from '../utils';
import type { Dose, DayDoses } from '../types';

export function History() {
  const { snapshot } = useStore();
  if (!snapshot) return null;
  const { stats, days } = snapshot;
  const today = toDateStr(new Date());

  return (
    <Screen>
      <ScreenHeader title="History" subtitle="Your last 7 days at a glance" />

      <Card style={styles.summary}>
        <Ring size={86} stroke={9} value={stats.weekAdherence / 100} />
        <View style={{ flex: 1, gap: 8 }}>
          <Text style={styles.summaryTitle}>Weekly adherence</Text>
          <Text style={styles.summarySub}>Completed doses over the last 7 days</Text>
          <View style={styles.legendRow}>
            <Legend value={stats.weekTaken} label="Taken" color={C.primary} />
            <Legend value={stats.weekMissed} label="Missed" color={C.coral} />
            <Legend value={stats.weekSkipped} label="Skipped" color={C.blue} />
          </View>
        </View>
      </Card>

      <Card>
        <Text style={styles.cardTitle}>Daily doses</Text>
        <Text style={styles.cardSub}>Each bar shows how your day went</Text>
        <View style={styles.chartRow}>
          {days.map((day) => (
            <ChartColumn key={day.date} day={day} isToday={day.date === today} />
          ))}
        </View>
      </Card>

      {[...days].reverse().map((day) => (
        <DayGroup key={day.date} day={day} />
      ))}
    </Screen>
  );
}

function Legend({ value, label, color }: { value: number; label: string; color: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 5 }}>
      <Text style={{ fontSize: 15, fontWeight: '800', color }}>{value}</Text>
      <Text style={{ fontSize: 11.5, color: C.inkFaint }}>{label}</Text>
    </View>
  );
}

function ChartColumn({ day, isToday }: { day: DayDoses; isToday: boolean }) {
  const total = day.doses.length;
  const count = (status: Dose['status']) => day.doses.filter((dose) => dose.status === status).length;
  const taken = count('taken');
  const missed = count('missed');
  const skipped = count('skipped');
  const pending = total - taken - missed - skipped;
  const percent = total ? Math.round((taken / total) * 100) : 0;
  const letter = ['S', 'M', 'T', 'W', 'T', 'F', 'S'][new Date(`${day.date}T12:00:00`).getDay()];

  return (
    <View style={styles.chartCol}>
      <Text style={[styles.chartPct, isToday && { color: C.primaryDark }]}>{percent}%</Text>
      <View style={styles.chartTrack}>
        {total > 0 ? (
          <>
            {pending > 0 ? <View style={{ flex: pending, backgroundColor: C.track }} /> : null}
            {skipped > 0 ? <View style={{ flex: skipped, backgroundColor: C.blue }} /> : null}
            {missed > 0 ? <View style={{ flex: missed, backgroundColor: C.coral }} /> : null}
            {taken > 0 ? <View style={{ flex: taken, backgroundColor: C.primary }} /> : null}
          </>
        ) : null}
      </View>
      <Text style={[styles.chartDay, isToday && { color: C.primaryDark }]}>{letter}</Text>
      <Text style={styles.chartDate}>{Number(day.date.slice(8))}</Text>
    </View>
  );
}

function DayGroup({ day }: { day: DayDoses }) {
  if (day.doses.length === 0) return null;
  const taken = day.doses.filter((dose) => dose.status === 'taken').length;

  return (
    <View style={{ gap: 8 }}>
      <View style={styles.groupHeader}>
        <Text style={styles.groupTitle}>{dayLabel(day.date)}</Text>
        <Text style={styles.groupMeta}>
          {taken}/{day.doses.length} taken
        </Text>
      </View>
      <View style={styles.groupCard}>
        {day.doses.map((dose, index) => (
          <View
            key={dose.key}
            style={[styles.histRow, index > 0 && { borderTopWidth: 1, borderTopColor: C.line }]}
          >
            <Text style={styles.histTime}>{fmtTime(dose.time)}</Text>
            <View style={[styles.histDot, { backgroundColor: dose.color }]} />
            <Text style={styles.histName} numberOfLines={1}>
              {dose.name}
            </Text>
            <StatusChip status={dose.status} small />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  summaryTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: C.ink,
  },
  summarySub: {
    fontSize: 12,
    color: C.inkFaint,
    lineHeight: 17,
  },
  legendRow: {
    flexDirection: 'row',
    gap: 14,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: C.ink,
  },
  cardSub: {
    fontSize: 12,
    color: C.inkFaint,
    marginTop: 2,
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 18,
    gap: 4,
  },
  chartCol: {
    flex: 1,
    alignItems: 'center',
    gap: 5,
  },
  chartPct: {
    fontSize: 9.5,
    fontWeight: '700',
    color: C.inkFaint,
  },
  chartTrack: {
    width: 26,
    height: 92,
    borderRadius: 9,
    overflow: 'hidden',
    backgroundColor: '#F6F8F4',
    borderWidth: 1,
    borderColor: C.line,
  },
  chartDay: {
    fontSize: 10.5,
    fontWeight: '700',
    color: C.inkFaint,
  },
  chartDate: {
    fontSize: 9,
    color: C.inkFaint,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  groupTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: C.ink,
  },
  groupMeta: {
    fontSize: 11.5,
    color: C.inkFaint,
    fontWeight: '600',
  },
  groupCard: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 16,
    paddingHorizontal: 13,
  },
  histRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingVertical: 10,
  },
  histTime: {
    width: 62,
    fontSize: 11.5,
    fontWeight: '700',
    color: C.inkSoft,
  },
  histDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  histName: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: C.ink,
  },
});

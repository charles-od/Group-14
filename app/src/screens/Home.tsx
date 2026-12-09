import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { C, shadow } from '../theme';
import { useStore } from '../store';
import { useNow } from '../hooks';
import {
  Avatar,
  Btn,
  Card,
  ConnectionPill,
  EmptyState,
  Icon,
  Ring,
  Screen,
  SectionTitle,
  StatusChip,
} from '../ui';
import { countdown, dayLabel, fmtTime, greeting, longDate, statusMeta, toDateStr } from '../utils';
import type { Dose } from '../types';

export function Home({ onAdd, onManage }: { onAdd: () => void; onManage: () => void }) {
  const { snapshot, connected, actions } = useStore();
  const now = useNow(15000);

  if (!snapshot || !snapshot.user) return null;
  const { user, today, next, stats, devices } = snapshot;
  const firstName = user.name.split(/\s+/)[0];

  const remaining = next ? Math.max(0, next.dueAt - now) : 0;
  const dueNow = next ? next.status === 'due' || remaining <= 0 : false;
  const nextIsToday = next ? next.date === toDateStr(new Date()) : false;
  const progress = today.length ? stats.todayTaken / today.length : 1;
  const open = today.filter((dose) => dose.status === 'pending' || dose.status === 'due').length;

  return (
    <Screen>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.date}>{longDate()}</Text>
          <Text style={styles.hello} numberOfLines={1}>
            {greeting()}, {firstName}
          </Text>
        </View>
        <ConnectionPill live={connected} devices={devices} />
        <Avatar name={user.name} />
      </View>

      <View style={styles.hero}>
        <View style={styles.blobA} />
        <View style={styles.blobB} />
        <View style={styles.heroTop}>
          <Text style={styles.heroEyebrow}>NEXT DOSE</Text>
          <View style={styles.heroLive}>
            <View style={styles.heroDot} />
            <Text style={styles.heroLiveText}>{connected ? 'Synced' : 'Offline'}</Text>
          </View>
        </View>

        {next ? (
          <>
            <Text style={styles.heroCountdown}>{dueNow ? 'Due now' : countdown(remaining)}</Text>
            <Text style={styles.heroMed}>
              {next.name} · {next.dosage}
            </Text>
            <Text style={styles.heroMeta}>
              {dayLabel(next.date)} at {fmtTime(next.time)} · {next.form}
            </Text>
            <View style={styles.heroActions}>
              {nextIsToday ? (
                <>
                  <Btn
                    label={dueNow ? 'I took it' : 'Mark as taken'}
                    variant="light"
                    icon="checkmark"
                    small
                    onPress={() => actions.doseAction(next.key, 'taken')}
                    style={{ flex: 1 }}
                  />
                  {dueNow ? (
                    <Btn
                      label="Snooze"
                      variant="darkGhost"
                      icon="time-outline"
                      small
                      onPress={() => actions.doseAction(next.key, 'snooze')}
                    />
                  ) : null}
                </>
              ) : (
                <Text style={styles.heroTomorrow}>Nothing else due today</Text>
              )}
            </View>
          </>
        ) : (
          <>
            <Text style={styles.heroCountdown}>All done</Text>
            <Text style={styles.heroMeta}>
              No more doses scheduled. Come back tomorrow for your next reminder.
            </Text>
          </>
        )}
      </View>

      <Card style={styles.progressCard}>
        <Ring size={64} value={progress} />
        <View style={{ flex: 1, gap: 5 }}>
          <Text style={styles.progressTitle}>Today's progress</Text>
          <Text style={styles.progressSub}>
            {stats.todayTaken} of {today.length} doses taken
          </Text>
          <View style={styles.progressStats}>
            <MiniStat value={open} label="Open" color={C.amber} />
            <MiniStat value={stats.todayMissed} label="Missed" color={C.coral} />
          </View>
        </View>
      </Card>

      {devices > 1 ? (
        <View style={styles.syncBanner}>
          <Icon name="sync" size={15} color={C.primaryDark} />
          <Text style={styles.syncText}>Synced live across {devices} devices</Text>
        </View>
      ) : null}

      <SectionTitle title="Today's plan" action="Manage" onAction={onManage} />

      {today.length === 0 ? (
        <EmptyState
          icon="sunny-outline"
          title="Nothing scheduled today"
          body="Add a medicine to start building your reminder plan."
          actionLabel="Add medicine"
          onAction={onAdd}
        />
      ) : (
        <View style={{ gap: 10 }}>
          {today.map((dose) => (
            <DoseRow
              key={dose.key}
              dose={dose}
              onTake={() => actions.doseAction(dose.key, 'taken')}
              onSkip={() => actions.doseAction(dose.key, 'skipped')}
            />
          ))}
        </View>
      )}

      {today.length > 0 ? (
        <Btn label="Add another medicine" variant="soft" icon="add" onPress={onAdd} />
      ) : null}
    </Screen>
  );
}

function MiniStat({ value, label, color }: { value: number; label: string; color: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 5 }}>
      <Text style={{ fontSize: 15, fontWeight: '800', color }}>{value}</Text>
      <Text style={{ fontSize: 12, color: C.inkFaint }}>{label}</Text>
    </View>
  );
}

function DoseRow({
  dose,
  onTake,
  onSkip,
}: {
  dose: Dose;
  onTake: () => void;
  onSkip: () => void;
}) {
  const meta = statusMeta(dose.status);
  const due = dose.status === 'due';

  return (
    <View
      style={[
        styles.doseRow,
        due && { backgroundColor: C.amberSoft, borderColor: '#EFD9AE' },
      ]}
    >
      <View style={{ width: 68 }}>
        <Text style={styles.doseTime}>{fmtTime(dose.time)}</Text>
        <Text style={[styles.doseState, { color: meta.color }]}>{meta.label}</Text>
      </View>
      <View style={[styles.medDot, { backgroundColor: dose.color }]} />
      <View style={{ flex: 1 }}>
        <Text style={styles.doseName} numberOfLines={1}>
          {dose.name}
        </Text>
        <Text style={styles.doseSub} numberOfLines={1}>
          {dose.dosage} · {dose.form}
        </Text>
      </View>
      {due ? (
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Pressable onPress={onTake} style={styles.takeBtn} hitSlop={6}>
            <Icon name="checkmark" size={17} color="#FFFFFF" />
          </Pressable>
          <Pressable onPress={onSkip} style={styles.skipBtn} hitSlop={6}>
            <Icon name="close" size={15} color={C.inkSoft} />
          </Pressable>
        </View>
      ) : (
        <StatusChip status={dose.status} small />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  date: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: C.inkFaint,
    textTransform: 'uppercase',
  },
  hello: {
    fontSize: 25,
    fontWeight: '800',
    color: C.ink,
    letterSpacing: -0.6,
    marginTop: 2,
  },
  hero: {
    backgroundColor: C.primaryDeep,
    borderRadius: 26,
    padding: 20,
    overflow: 'hidden',
    ...shadow,
  },
  blobA: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    top: -70,
    right: -50,
  },
  blobB: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.04)',
    bottom: -50,
    right: 30,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroEyebrow: {
    color: '#8FCFC4',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.8,
  },
  heroLive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  heroDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#67D0BE',
  },
  heroLiveText: {
    color: '#BEE6DE',
    fontSize: 10.5,
    fontWeight: '700',
  },
  heroCountdown: {
    color: '#FFFFFF',
    fontSize: 40,
    fontWeight: '800',
    letterSpacing: -1.4,
    marginTop: 12,
  },
  heroMed: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 8,
  },
  heroMeta: {
    color: '#A9D7CF',
    fontSize: 12.5,
    marginTop: 3,
    lineHeight: 18,
  },
  heroActions: {
    flexDirection: 'row',
    gap: 9,
    marginTop: 16,
  },
  heroTomorrow: {
    color: '#A9D7CF',
    fontSize: 12.5,
    fontWeight: '600',
  },
  progressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  progressTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: C.ink,
  },
  progressSub: {
    fontSize: 12.5,
    color: C.inkFaint,
  },
  progressStats: {
    flexDirection: 'row',
    gap: 14,
    marginTop: 2,
  },
  syncBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: C.mint,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  syncText: {
    fontSize: 12,
    fontWeight: '600',
    color: C.primaryDark,
  },
  doseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 13,
  },
  doseTime: {
    fontSize: 13,
    fontWeight: '800',
    color: C.ink,
  },
  doseState: {
    fontSize: 10.5,
    fontWeight: '700',
    marginTop: 2,
  },
  medDot: {
    width: 4,
    alignSelf: 'stretch',
    borderRadius: 4,
    minHeight: 34,
  },
  doseName: {
    fontSize: 14.5,
    fontWeight: '700',
    color: C.ink,
  },
  doseSub: {
    fontSize: 11.5,
    color: C.inkFaint,
    marginTop: 1,
  },
  takeBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: C.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: C.track,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

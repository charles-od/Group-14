import { parseAt, toDateStr } from './dates.js';

export const GRACE_MS = 45 * 60 * 1000;
export const LATE_MS = 15 * 60 * 1000;

export function dosesForDate(db, date, now = Date.now()) {
  const today = toDateStr(new Date(now));
  const isToday = date === today;
  const weekday = new Date(`${date}T12:00:00`).getDay();
  const doses = [];

  for (const med of db.meds) {
    const days = Array.isArray(med.days) && med.days.length ? med.days : [0, 1, 2, 3, 4, 5, 6];
    if (!days.includes(weekday)) continue;

    for (const time of med.times) {
      const key = `${date}|${time}|${med.id}`;
      const log = db.logs[key];
      const scheduledAt = parseAt(date, time);
      let status = 'pending';
      let dueAt = scheduledAt;
      let actedAt;
      let late = false;

      if (log && (log.status === 'taken' || log.status === 'skipped')) {
        status = log.status;
        actedAt = log.actedAt;
        if (status === 'taken' && actedAt && actedAt - scheduledAt > LATE_MS) late = true;
      } else if (log && log.status === 'snoozed' && log.snoozeUntil) {
        dueAt = log.snoozeUntil;
        actedAt = log.actedAt;
        if (now < dueAt) status = 'snoozed';
        else status = isToday ? 'due' : 'missed';
      } else if (now < scheduledAt) {
        status = 'pending';
      } else {
        // A dose stays actionable until the user records an outcome.
        status = isToday ? 'due' : 'missed';
      }

      doses.push({
        key,
        medId: med.id,
        name: med.name,
        dosage: med.dosage,
        form: med.form,
        foodRelation: med.foodRelation || 'none',
        instructions: med.instructions || '',
        prescriber: med.prescriber || '',
        color: med.color,
        date,
        time,
        status,
        late,
        scheduledAt,
        dueAt,
        actedAt,
      });
    }
  }

  doses.sort((a, b) => a.scheduledAt - b.scheduledAt);
  return doses;
}

function findNext(db, today, now) {
  for (let offset = 0; offset <= 7; offset++) {
    const day = new Date();
    day.setDate(day.getDate() + offset);
    const list = offset === 0 ? today : dosesForDate(db, toDateStr(day), now);
    for (const dose of list) {
      if (dose.status === 'pending' || dose.status === 'due' || dose.status === 'snoozed') {
        return { ...dose, inMs: Math.max(0, dose.dueAt - now) };
      }
    }
  }
  return null;
}

export function buildSnapshot(db, devices = 0) {
  const now = Date.now();
  const days = [];
  for (let offset = 6; offset >= 0; offset--) {
    const day = new Date();
    day.setDate(day.getDate() - offset);
    const date = toDateStr(day);
    days.push({ date, doses: dosesForDate(db, date, now) });
  }

  const today = days[days.length - 1].doses;
  const completed = days
    .flatMap((day) => day.doses)
    .filter((dose) => dose.status === 'taken' || dose.status === 'missed' || dose.status === 'skipped');
  const taken = completed.filter((dose) => dose.status === 'taken').length;

  const stats = {
    todayTotal: today.length,
    todayTaken: today.filter((dose) => dose.status === 'taken').length,
    todayDue: today.filter((dose) => dose.status === 'due' || dose.status === 'snoozed').length,
    todayOverdue: today.filter((dose) => dose.status === 'due').length,
    todayPending: today.filter((dose) => dose.status === 'pending').length,
    todayMissed: today.filter((dose) => dose.status === 'missed').length,
    weekAdherence: completed.length ? Math.round((taken / completed.length) * 100) : 100,
    weekTaken: taken,
    weekLate: completed.filter((dose) => dose.status === 'taken' && dose.late).length,
    weekMissed: completed.filter((dose) => dose.status === 'missed').length,
    weekSkipped: completed.filter((dose) => dose.status === 'skipped').length,
  };

  return {
    serverTime: now,
    user: db.user,
    meds: db.meds,
    today,
    days,
    next: findNext(db, today, now),
    stats,
    settings: db.settings,
    devices,
  };
}

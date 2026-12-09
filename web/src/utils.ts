import type { Dose, FoodRelation } from './types';

export const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
export const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const DAY_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function pad(n: number) {
  return n < 10 ? `0${n}` : String(n);
}

export function fmtTime(time: string) {
  const [h, m] = time.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${pad(m)} ${suffix}`;
}

export function fmtClock(ts?: number) {
  if (!ts) return '';
  const d = new Date(ts);
  return fmtTime(`${pad(d.getHours())}:${pad(d.getMinutes())}`);
}

export function dateFrom(date: string) {
  return new Date(`${date}T12:00:00`);
}

export function isoDate(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayIso() {
  return isoDate(new Date());
}

export function longDate(date: Date) {
  return `${DAY_LONG[date.getDay()]}, ${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

export function shortDate(date: Date) {
  return `${DAY_SHORT[date.getDay()]} ${date.getDate()} ${MONTHS[date.getMonth()].slice(0, 3)}`;
}

export function relativeDay(date: string) {
  const today = new Date();
  const target = dateFrom(date);
  const diff = Math.round(
    (new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime() -
      new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()) /
      86400000,
  );
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  return shortDate(target);
}

export function greeting(hour = new Date().getHours()) {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function countdown(ms: number) {
  if (ms <= 0) return 'Due now';
  const minutes = Math.round(ms / 60000);
  if (minutes < 1) return 'Less than a minute';
  if (minutes < 60) return `in ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours < 24) return rest ? `in ${hours} hr ${rest} min` : `in ${hours} hr`;
  const days = Math.floor(hours / 24);
  const restHours = hours % 24;
  return restHours ? `in ${days} day${days > 1 ? 's' : ''} ${restHours} hr` : `in ${days} day${days > 1 ? 's' : ''}`;
}

export const FOOD_LABEL: Record<FoodRelation, string> = {
  before: 'Before food',
  with: 'With food',
  after: 'After food',
  none: 'No food preference',
};

export function foodLabel(relation?: FoodRelation) {
  return FOOD_LABEL[relation ?? 'none'];
}

export function daysSummary(days: number[]) {
  if (!days.length || days.length === 7) return 'Every day';
  return DAY_ORDER.filter((d) => days.includes(d))
    .map((d) => DAY_SHORT[d])
    .join(', ');
}

export function minutesOverdue(dose: Dose, now = Date.now()) {
  return Math.max(0, Math.round((now - dose.scheduledAt) / 60000));
}

export function doseBadge(dose: Dose) {
  switch (dose.status) {
    case 'taken':
      return dose.late
        ? { tone: 'late', label: `Taken late · ${fmtClock(dose.actedAt)}` }
        : { tone: 'taken', label: `Taken · ${fmtClock(dose.actedAt)}` };
    case 'skipped':
      return { tone: 'skipped', label: 'Skipped' };
    case 'missed':
      return { tone: 'missed', label: 'Missed' };
    case 'snoozed':
      return { tone: 'snoozed', label: `Snoozed to ${fmtClock(dose.dueAt)}` };
    case 'due':
      return { tone: 'due', label: 'Due now' };
    default:
      return { tone: 'pending', label: 'Upcoming' };
  }
}

import { C } from './theme';
import type { DoseStatus } from './types';

export const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const WEEK_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

export function pad(n: number) {
  return n < 10 ? `0${n}` : String(n);
}

export function toDateStr(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fmtTime(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${pad(m)} ${suffix}`;
}

export function countdown(ms: number) {
  const total = Math.max(0, Math.round(ms / 1000));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${pad(minutes)}m`;
  if (minutes > 0) return `${minutes}m ${pad(total % 60)}s`;
  return `${total}s`;
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join('');
}

export function greeting(now = new Date()) {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function longDate(now = new Date()) {
  return now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}

export function justDate(dateStr: string) {
  return new Date(`${dateStr}T12:00:00`).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function dayLabel(dateStr: string) {
  const today = toDateStr(new Date());
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (dateStr === today) return 'Today';
  if (dateStr === toDateStr(yesterday)) return 'Yesterday';
  return justDate(dateStr);
}

export function daysSummary(days: number[]) {
  if (days.length === 7) return 'Every day';
  if (days.length === 5 && !days.includes(0) && !days.includes(6)) return 'Weekdays';
  if (days.length === 2 && days.includes(0) && days.includes(6)) return 'Weekends';
  return DAY_ORDER.filter((d) => days.includes(d))
    .map((d) => DAYS_SHORT[d])
    .join(', ');
}

export interface StatusMeta {
  label: string;
  color: string;
  bg: string;
  icon: 'checkmark-circle' | 'alarm' | 'time' | 'remove-circle' | 'alert-circle' | 'ellipse-outline';
}

export function statusMeta(status: DoseStatus): StatusMeta {
  switch (status) {
    case 'taken':
      return { label: 'Taken', color: C.primary, bg: C.mint, icon: 'checkmark-circle' };
    case 'due':
      return { label: 'Due now', color: C.amber, bg: C.amberSoft, icon: 'alarm' };
    case 'snoozed':
      return { label: 'Snoozed', color: C.blue, bg: C.blueSoft, icon: 'time' };
    case 'skipped':
      return { label: 'Skipped', color: C.inkSoft, bg: C.track, icon: 'remove-circle' };
    case 'missed':
      return { label: 'Missed', color: C.coral, bg: C.coralSoft, icon: 'alert-circle' };
    default:
      return { label: 'Upcoming', color: C.inkFaint, bg: C.track, icon: 'ellipse-outline' };
  }
}

export type FoodRelation = 'before' | 'with' | 'after' | 'none';
export type MedForm = 'Tablet' | 'Capsule' | 'Syrup' | 'Injection' | 'Drops';
export type DoseStatus = 'pending' | 'due' | 'snoozed' | 'taken' | 'skipped' | 'missed';
export type DoseAction = 'taken' | 'snooze' | 'skipped';

export interface User {
  name: string;
  ageGroup: string;
}

export interface Med {
  id: string;
  name: string;
  dosage: string;
  form: MedForm;
  foodRelation: FoodRelation;
  instructions: string;
  prescriber: string;
  color: string;
  times: string[];
  days: number[];
}

export interface Dose {
  key: string;
  medId: string;
  name: string;
  dosage: string;
  form: MedForm;
  foodRelation: FoodRelation;
  instructions: string;
  prescriber: string;
  color: string;
  date: string;
  time: string;
  status: DoseStatus;
  late: boolean;
  scheduledAt: number;
  dueAt: number;
  actedAt?: number;
  reminder?: 'initial' | 'follow-up' | 'test';
  minutesOverdue?: number;
}

export interface Settings {
  snoozeMinutes: number;
  followUpMinutes: number;
}

export interface Stats {
  todayTotal: number;
  todayTaken: number;
  todayDue: number;
  todayOverdue: number;
  todayPending: number;
  todayMissed: number;
  weekAdherence: number;
  weekTaken: number;
  weekLate: number;
  weekMissed: number;
  weekSkipped: number;
}

export interface Snapshot {
  serverTime: number;
  user: User | null;
  meds: Med[];
  today: Dose[];
  days: { date: string; doses: Dose[] }[];
  next: (Dose & { inMs: number }) | null;
  stats: Stats;
  settings: Settings;
  devices: number;
}

export type Page = 'today' | 'schedule' | 'medicines' | 'history' | 'settings';

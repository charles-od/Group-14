export type FormKind = 'Tablet' | 'Capsule' | 'Syrup' | 'Injection' | 'Drops';

export type DoseStatus = 'pending' | 'due' | 'snoozed' | 'taken' | 'skipped' | 'missed';

export interface Med {
  id: string;
  name: string;
  dosage: string;
  form: FormKind;
  instructions: string;
  color: string;
  times: string[];
  days: number[];
}

export interface Dose {
  key: string;
  medId: string;
  name: string;
  dosage: string;
  form: FormKind;
  instructions: string;
  color: string;
  date: string;
  time: string;
  status: DoseStatus;
  scheduledAt: number;
  dueAt: number;
  actedAt?: number;
}

export interface DayDoses {
  date: string;
  doses: Dose[];
}

export interface Stats {
  todayTotal: number;
  todayTaken: number;
  todayDue: number;
  todayPending: number;
  todayMissed: number;
  weekAdherence: number;
  weekTaken: number;
  weekMissed: number;
  weekSkipped: number;
}

export interface Snapshot {
  serverTime: number;
  user: { name: string; ageGroup: string } | null;
  meds: Med[];
  today: Dose[];
  days: DayDoses[];
  next: (Dose & { inMs: number }) | null;
  stats: Stats;
  devices: number;
}

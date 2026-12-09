import http from 'node:http';
import crypto from 'node:crypto';
import express from 'express';
import cors from 'cors';
import { Server } from 'socket.io';
import { loadDb, saveDb } from './store.js';
import { buildSnapshot, dosesForDate } from './doses.js';
import { toDateStr } from './dates.js';

const PORT = Number(process.env.PORT ?? 4000);
const AGE_GROUPS = ['18-29', '30-44', '45-59', '60+'];
const FORMS = ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Drops'];
const FOOD_RELATIONS = ['before', 'with', 'after', 'none'];
const SNOOZE_OPTIONS = [5, 10, 15, 30];
const FOLLOW_UP_OPTIONS = [10, 15, 20, 30];
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const DOSE_KEY_RE = /^\d{4}-\d{2}-\d{2}\|[0-9]{2}:[0-9]{2}\|[A-Za-z0-9-]{1,64}$/;
const ACTIONS = ['taken', 'skipped', 'snooze'];

const db = loadDb();

const app = express();
app.use(cors());
app.use(express.json());

const httpServer = http.createServer(app);
const io = new Server(httpServer, { cors: { origin: '*' } });

const snapshot = () => buildSnapshot(db, io.engine.clientsCount);
const pushState = () => io.emit('state', snapshot());

app.get('/', (_req, res) => {
  res.json({ service: 'DoseCare realtime API', ok: true });
});

app.get('/health', (_req, res) => {
  res.json({ ok: true, clients: io.engine.clientsCount, uptime: Math.round(process.uptime()) });
});

app.get('/api/snapshot', (_req, res) => {
  res.json(snapshot());
});

function sanitizeMed(input) {
  if (!input || typeof input !== 'object') throw new Error('Invalid medicine');
  const name = String(input.name ?? '').trim().slice(0, 60);
  if (!name) throw new Error('Medicine name is required');

  const times = Array.isArray(input.times)
    ? [...new Set(input.times.filter((t) => typeof t === 'string' && TIME_RE.test(t)))].sort()
    : [];
  if (!times.length) throw new Error('Add at least one reminder time');

  const days = Array.isArray(input.days)
    ? [...new Set(input.days.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort()
    : [0, 1, 2, 3, 4, 5, 6];
  if (!days.length) throw new Error('Choose at least one day');

  const id =
    typeof input.id === 'string' && /^[A-Za-z0-9-]{6,64}$/.test(input.id)
      ? input.id
      : crypto.randomUUID();

  return {
    id,
    name,
    dosage: String(input.dosage ?? '').trim().slice(0, 40) || '1 dose',
    form: FORMS.includes(input.form) ? input.form : 'Tablet',
    foodRelation: FOOD_RELATIONS.includes(input.foodRelation) ? input.foodRelation : 'none',
    instructions: String(input.instructions ?? '').trim().slice(0, 240),
    prescriber: String(input.prescriber ?? '').trim().slice(0, 60),
    color:
      typeof input.color === 'string' && /^#[0-9A-Fa-f]{6}$/.test(input.color)
        ? input.color
        : '#147D73',
    times,
    days,
  };
}

function removeLogsForMed(medId) {
  for (const key of Object.keys(db.logs)) {
    if (key.endsWith(`|${medId}`)) delete db.logs[key];
  }
}

io.on('connection', (socket) => {
  socket.emit('state', snapshot());
  pushState();

  socket.on('user:set', (payload = {}) => {
    const name = String(payload.name ?? '').trim().slice(0, 40);
    if (!name) return;
    db.user = {
      name,
      ageGroup: AGE_GROUPS.includes(payload.ageGroup) ? payload.ageGroup : AGE_GROUPS[0],
    };
    saveDb(db);
    pushState();
  });

  socket.on('settings:update', (payload = {}) => {
    const snooze = Number(payload.snoozeMinutes);
    const followUp = Number(payload.followUpMinutes);
    if (SNOOZE_OPTIONS.includes(snooze)) db.settings.snoozeMinutes = snooze;
    if (FOLLOW_UP_OPTIONS.includes(followUp)) db.settings.followUpMinutes = followUp;
    saveDb(db);
    pushState();
  });

  socket.on('med:save', (payload = {}, ack) => {
    try {
      const med = sanitizeMed(payload.med);
      const index = db.meds.findIndex((m) => m.id === med.id);
      if (index >= 0) db.meds[index] = med;
      else db.meds.push(med);
      saveDb(db);
      pushState();
      if (typeof ack === 'function') ack({ ok: true, id: med.id });
    } catch (error) {
      if (typeof ack === 'function') ack({ ok: false, error: error.message });
    }
  });

  socket.on('med:delete', (payload = {}) => {
    const id = String(payload.id ?? '');
    db.meds = db.meds.filter((med) => med.id !== id);
    removeLogsForMed(id);
    saveDb(db);
    pushState();
  });

  socket.on('dose:action', (payload = {}) => {
    const { key, action } = payload;
    if (!DOSE_KEY_RE.test(String(key ?? '')) || !ACTIONS.includes(action)) return;
    const now = Date.now();
    db.logs[key] =
      action === 'snooze'
        ? { status: 'snoozed', snoozeUntil: now + db.settings.snoozeMinutes * 60 * 1000, actedAt: now }
        : { status: action, actedAt: now };
    lastDue.delete(key);
    saveDb(db);
    pushState();
  });

  socket.on('disconnect', () => {
    pushState();
  });
});

// Remembers when each still-pending dose was last announced, so reminders
// follow up every settings.followUpMinutes until an outcome is recorded.
const lastDue = new Map();
let lastFingerprint = '';

function fingerprint(s) {
  return JSON.stringify({
    user: s.user,
    meds: s.meds,
    today: s.today.map((d) => `${d.key}:${d.status}:${d.dueAt}`),
    next: s.next?.key ?? null,
    settings: s.settings,
    devices: s.devices,
  });
}

function tick() {
  const now = Date.now();
  const state = snapshot();
  const today = dosesForDate(db, toDateStr(new Date(now)), now);
  const followUpMs = db.settings.followUpMinutes * 60 * 1000;
  const dueKeys = new Set();

  for (const dose of today) {
    if (dose.status !== 'due') continue;
    dueKeys.add(dose.key);
    const last = lastDue.get(dose.key);
    if (last === undefined) {
      lastDue.set(dose.key, now);
      io.emit('dose:due', { ...dose, reminder: 'initial', minutesOverdue: 0 });
    } else if (now - last >= followUpMs) {
      lastDue.set(dose.key, now);
      io.emit('dose:due', {
        ...dose,
        reminder: 'follow-up',
        minutesOverdue: Math.round((now - dose.scheduledAt) / 60000),
      });
    }
  }

  for (const key of lastDue.keys()) {
    if (!dueKeys.has(key)) lastDue.delete(key);
  }
  if (lastDue.size > 2000) lastDue.clear();

  const current = fingerprint(state);
  if (current !== lastFingerprint) {
    lastFingerprint = current;
    io.emit('state', state);
  }
}

setInterval(tick, 10 * 1000);
tick();

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`DoseCare realtime API running at http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});

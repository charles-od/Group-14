import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DATA_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

export const DEFAULT_SETTINGS = {
  snoozeMinutes: 10,
  followUpMinutes: 10,
};

export function saveDb(db) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
}

const EMPTY_DB = () => ({ user: null, meds: [], logs: {}, settings: { ...DEFAULT_SETTINGS } });

export function loadDb() {
  let raw;
  try {
    raw = fs.readFileSync(DB_FILE, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    const db = EMPTY_DB();
    saveDb(db);
    return db;
  }

  try {
    const db = JSON.parse(raw);
    if (!db || !Array.isArray(db.meds) || typeof db.logs !== 'object') throw new Error('invalid db');
    db.settings = { ...DEFAULT_SETTINGS, ...(db.settings || {}) };
    return db;
  } catch {
    try {
      fs.renameSync(DB_FILE, `${DB_FILE}.corrupt-${Date.now()}`);
    } catch {
      // keep going with a fresh database even if the backup rename fails
    }
    const db = EMPTY_DB();
    saveDb(db);
    return db;
  }
}

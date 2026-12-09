import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { io } from 'socket.io-client';
import type { Dose, DoseAction, Med, Snapshot } from './types';
import { fmtClock } from './utils';

function resolveApiUrl() {
  if (typeof window === 'undefined') return 'http://localhost:4000';
  const custom = new URLSearchParams(window.location.search).get('api');
  if (custom) return custom.replace(/\/$/, '');
  const host = window.location.hostname || 'localhost';
  return `http://${host}:4000`;
}

export const API_URL = resolveApiUrl();

const socket = io(API_URL, { transports: ['websocket', 'polling'] });

export interface Toast {
  id: number;
  message: string;
}

interface SaveMedResult {
  ok: boolean;
  error?: string;
}

interface StoreValue {
  snapshot: Snapshot | null;
  connected: boolean;
  dueQueue: Dose[];
  toasts: Toast[];
  dismissDue: (key: string) => void;
  reviewDose: (dose: Dose) => void;
  setUser: (name: string, ageGroup: string) => void;
  saveMed: (med: Partial<Med>, ack?: (result: SaveMedResult) => void) => void;
  deleteMed: (id: string) => void;
  recordDose: (dose: Dose, action: DoseAction) => void;
  updateSettings: (settings: { snoozeMinutes?: number; followUpMinutes?: number }) => void;
  toast: (message: string) => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [connected, setConnected] = useState(socket.connected);
  const [dueQueue, setDueQueue] = useState<Dose[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  useEffect(() => {
    const onState = (state: Snapshot) => setSnapshot(state);
    const onDue = (dose: Dose) => {
      setDueQueue((queue) => (queue.some((item) => item.key === dose.key) ? queue : [...queue, dose]));
    };
    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);

    socket.on('state', onState);
    socket.on('dose:due', onDue);
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    if (!socket.connected) socket.connect();

    return () => {
      socket.off('state', onState);
      socket.off('dose:due', onDue);
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
    };
  }, []);

  const toast = useCallback((message: string) => {
    const id = ++toastId.current;
    setToasts((list) => [...list, { id, message }]);
    window.setTimeout(() => {
      setToasts((list) => list.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const dismissDue = useCallback((key: string) => {
    setDueQueue((queue) => queue.filter((dose) => dose.key !== key));
  }, []);

  const reviewDose = useCallback((dose: Dose) => {
    setDueQueue((queue) => (queue.some((item) => item.key === dose.key) ? queue : [...queue, dose]));
  }, []);

  const setUser = useCallback((name: string, ageGroup: string) => {
    socket.emit('user:set', { name, ageGroup });
  }, []);

  const saveMed = useCallback(
    (med: Partial<Med>, ack?: (result: SaveMedResult) => void) => {
      socket.emit('med:save', { med }, (result: SaveMedResult) => ack?.(result));
    },
    [],
  );

  const deleteMed = useCallback((id: string) => {
    socket.emit('med:delete', { id });
  }, []);

  const recordDose = useCallback(
    (dose: Dose, action: DoseAction) => {
      socket.emit('dose:action', { key: dose.key, action });
      if (action === 'taken') {
        toast(`${dose.name} recorded as taken at ${fmtClock(Date.now())}`);
      } else if (action === 'snooze') {
        const snooze = snapshot?.settings.snoozeMinutes ?? 10;
        toast(`${dose.name} snoozed until ${fmtClock(Date.now() + snooze * 60000)}`);
      } else {
        toast(`${dose.name} marked as skipped`);
      }
    },
    [snapshot?.settings.snoozeMinutes, toast],
  );

  const updateSettings = useCallback((settings: { snoozeMinutes?: number; followUpMinutes?: number }) => {
    socket.emit('settings:update', settings);
  }, []);

  const value: StoreValue = {
    snapshot,
    connected,
    dueQueue,
    toasts,
    dismissDue,
    reviewDose,
    setUser,
    saveMed,
    deleteMed,
    recordDose,
    updateSettings,
    toast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error('useStore must be used inside StoreProvider');
  return value;
}

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

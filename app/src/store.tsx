import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Platform, Vibration } from 'react-native';
import Constants from 'expo-constants';
import { io } from 'socket.io-client';
import type { Dose, Med, Snapshot } from './types';

function resolveApiUrl() {
  const explicit = process.env.EXPO_PUBLIC_API_URL;
  if (explicit) return explicit.replace(/\/$/, '');
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const host = window.location.hostname || 'localhost';
    return `http://${host}:4000`;
  }
  const hostUri = Constants.expoConfig?.hostUri ?? '';
  const host = hostUri.split(':')[0];
  return `http://${host || 'localhost'}:4000`;
}

export const API_URL = resolveApiUrl();
const socket = io(API_URL, { transports: ['websocket', 'polling'] });

export interface SaveResult {
  ok: boolean;
  error?: string;
}

interface Actions {
  setUser: (name: string, ageGroup: string) => void;
  saveMed: (med: Partial<Med>) => Promise<SaveResult>;
  deleteMed: (id: string) => void;
  doseAction: (key: string, action: 'taken' | 'skipped' | 'snooze') => void;
}

interface StoreValue {
  snapshot: Snapshot | null;
  connected: boolean;
  dueQueue: Dose[];
  dismissDue: (key: string) => void;
  actions: Actions;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [connected, setConnected] = useState(socket.connected);
  const [dueQueue, setDueQueue] = useState<Dose[]>([]);

  useEffect(() => {
    const onState = (state: Snapshot) => setSnapshot(state);
    const onDue = (dose: Dose) => {
      setDueQueue((queue) => (queue.some((d) => d.key === dose.key) ? queue : [...queue, dose]));
      try {
        Vibration.vibrate([0, 350, 150, 350]);
      } catch {
        // vibration is not available on every platform
      }
    };
    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);

    socket.on('state', onState);
    socket.on('dose:due', onDue);
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onDisconnect);

    return () => {
      socket.off('state', onState);
      socket.off('dose:due', onDue);
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onDisconnect);
    };
  }, []);

  const actions = useMemo<Actions>(
    () => ({
      setUser: (name, ageGroup) => socket.emit('user:set', { name, ageGroup }),
      saveMed: (med) =>
        new Promise<SaveResult>((resolve) => {
          if (!socket.connected) {
            resolve({
              ok: false,
              error: 'Not connected to the server. Check your Wi-Fi and make sure the API is running.',
            });
            return;
          }
          socket.timeout(8000).emit(
            'med:save',
            { med },
            (timeoutError: Error | null, result: SaveResult | undefined) => {
              if (timeoutError) {
                resolve({ ok: false, error: 'The server did not respond. Please try again.' });
              } else if (!result) {
                resolve({ ok: false, error: 'Unexpected response from the server.' });
              } else {
                resolve(result);
              }
            }
          );
        }),
      deleteMed: (id) => socket.emit('med:delete', { id }),
      doseAction: (key, action) => socket.emit('dose:action', { key, action }),
    }),
    []
  );

  const dismissDue = (key: string) => setDueQueue((queue) => queue.filter((d) => d.key !== key));

  const value = useMemo<StoreValue>(
    () => ({ snapshot, connected, dueQueue, dismissDue, actions }),
    [snapshot, connected, dueQueue, actions]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error('useStore must be used inside StoreProvider');
  return value;
}

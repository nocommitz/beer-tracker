import { useSQLiteContext } from 'expo-sqlite';
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';

import type { Drink } from './db';

export type Settings = {
  financeEnabled: boolean;
  currency: string;
};

const DEFAULT_SETTINGS: Settings = { financeEnabled: false, currency: 'USD' };

type Store = {
  drinks: Drink[];
  settings: Settings;
  addDrink: (cost: number | null) => Promise<void>;
  undoLast: () => Promise<Drink | null>;
  updateSettings: (patch: Partial<Settings>) => Promise<void>;
  deleteAllDrinks: () => Promise<void>;
};

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [drinks, setDrinks] = useState<Drink[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      const rows = await db.getAllAsync<Drink>('SELECT id, ts, cost, currency FROM drinks ORDER BY ts');
      const saved = await db.getFirstAsync<{ value: string }>(
        'SELECT value FROM settings WHERE key = ?',
        'settings',
      );
      setDrinks(rows);
      if (saved) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(saved.value) });
      setReady(true);
    })();
  }, [db]);

  const addDrink = useCallback(
    async (cost: number | null) => {
      const ts = Date.now();
      const currency = cost == null ? null : settings.currency;
      const res = await db.runAsync(
        'INSERT INTO drinks (ts, cost, currency) VALUES (?, ?, ?)',
        ts,
        cost,
        currency,
      );
      setDrinks((d) => [...d, { id: res.lastInsertRowId, ts, cost, currency }]);
    },
    [db, settings.currency],
  );

  const undoLast = useCallback(async () => {
    const last = drinks[drinks.length - 1];
    if (!last) return null;
    await db.runAsync('DELETE FROM drinks WHERE id = ?', last.id);
    setDrinks((d) => d.filter((x) => x.id !== last.id));
    return last;
  }, [db, drinks]);

  const updateSettings = useCallback(
    async (patch: Partial<Settings>) => {
      const next = { ...settings, ...patch };
      setSettings(next);
      await db.runAsync(
        'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
        'settings',
        JSON.stringify(next),
      );
    },
    [db, settings],
  );

  const deleteAllDrinks = useCallback(async () => {
    await db.runAsync('DELETE FROM drinks');
    setDrinks([]);
  }, [db]);

  if (!ready) return null;

  return (
    <StoreContext.Provider value={{ drinks, settings, addDrink, undoLast, updateSettings, deleteAllDrinks }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore must be used inside StoreProvider');
  return store;
}

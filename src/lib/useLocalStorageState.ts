'use client';

import { useCallback, useSyncExternalStore } from 'react';

const EVENT = 'pokeapp-local-state-change';
const cache = new Map<string, { raw: string | null; value: unknown }>();

/**
 * Estado persistido en localStorage, sincronizado entre pestañas y sin desajustes
 * de hidratación (en el servidor siempre devuelve `initial`).
 */
export function useLocalStorageState<T>(key: string, initial: T) {
  const read = useCallback((): T => {
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      return initial;
    }
    const cached = cache.get(key);
    if (cached && cached.raw === raw) return cached.value as T;
    let value: T = initial;
    if (raw) {
      try {
        value = { ...initial, ...(JSON.parse(raw) as T) };
      } catch {
        value = initial;
      }
    }
    cache.set(key, { raw, value });
    return value;
  }, [key, initial]);

  const subscribe = useCallback(
    (callback: () => void) => {
      const onStorage = (e: StorageEvent) => {
        if (e.key === key) callback();
      };
      window.addEventListener('storage', onStorage);
      window.addEventListener(EVENT, callback);
      return () => {
        window.removeEventListener('storage', onStorage);
        window.removeEventListener(EVENT, callback);
      };
    },
    [key]
  );

  const value = useSyncExternalStore(subscribe, read, () => initial);

  const setValue = useCallback(
    (updater: (prev: T) => T) => {
      const next = updater(read());
      try {
        const raw = JSON.stringify(next);
        window.localStorage.setItem(key, raw);
        cache.set(key, { raw, value: next });
      } catch {
        // Sin almacenamiento disponible: se mantiene solo en esta sesión.
      }
      window.dispatchEvent(new Event(EVENT));
    },
    [key, read]
  );

  return [value, setValue] as const;
}

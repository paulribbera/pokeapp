'use client';

import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
} from 'react';
import {
  INITIAL_GUEST_TRAINER_STATE,
  type TrainerState,
} from '@/types/trainer';

const TRAINER_STORAGE_KEY = 'pokeapp_guest_state_v1';
const TRAINER_EVENT = 'pokeapp-trainer-change';

interface TrainerContextValue {
  trainer: TrainerState;
  updateGuestTrainer: (
    updater: (prev: TrainerState) => TrainerState
  ) => void;
  resetGuestTrainer: () => void;
}

const TrainerContext = createContext<TrainerContextValue | null>(null);

let cachedRaw: string | null = null;
let cachedParsed: TrainerState = INITIAL_GUEST_TRAINER_STATE;

function readTrainerSnapshot(): TrainerState {
  if (typeof window === 'undefined') return INITIAL_GUEST_TRAINER_STATE;
  try {
    const raw = window.localStorage.getItem(TRAINER_STORAGE_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedParsed = INITIAL_GUEST_TRAINER_STATE;
      return INITIAL_GUEST_TRAINER_STATE;
    }
    if (raw === cachedRaw) {
      return cachedParsed;
    }
    const parsed = JSON.parse(raw) as Partial<TrainerState>;
    cachedRaw = raw;
    cachedParsed = {
      ...INITIAL_GUEST_TRAINER_STATE,
      ...parsed,
      unlockedPokemonIds: Array.isArray(parsed.unlockedPokemonIds)
        ? parsed.unlockedPokemonIds
        : [],
      shinyPokemonIds: Array.isArray(parsed.shinyPokemonIds)
        ? parsed.shinyPokemonIds
        : [],
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
    };
    return cachedParsed;
  } catch {
    return INITIAL_GUEST_TRAINER_STATE;
  }
}

function getServerTrainerSnapshot(): TrainerState {
  return INITIAL_GUEST_TRAINER_STATE;
}

function subscribeTrainer(callback: () => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === TRAINER_STORAGE_KEY) callback();
  };
  window.addEventListener('storage', handleStorage);
  window.addEventListener(TRAINER_EVENT, callback);
  return () => {
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener(TRAINER_EVENT, callback);
  };
}

export function TrainerProvider({ children }: { children: React.ReactNode }) {
  const trainer = useSyncExternalStore(
    subscribeTrainer,
    readTrainerSnapshot,
    getServerTrainerSnapshot
  );

  const updateGuestTrainer = useCallback(
    (updater: (prev: TrainerState) => TrainerState) => {
      const next = updater(readTrainerSnapshot());
      try {
        const serialized = JSON.stringify(next);
        window.localStorage.setItem(TRAINER_STORAGE_KEY, serialized);
        cachedRaw = serialized;
        cachedParsed = next;
      } catch {
        // Ignorar errores de cuota/almacenamiento
      }
      window.dispatchEvent(new Event(TRAINER_EVENT));
    },
    []
  );

  const resetGuestTrainer = useCallback(() => {
    try {
      window.localStorage.removeItem(TRAINER_STORAGE_KEY);
      cachedRaw = null;
      cachedParsed = INITIAL_GUEST_TRAINER_STATE;
    } catch {
      // Ignorar
    }
    window.dispatchEvent(new Event(TRAINER_EVENT));
  }, []);

  return (
    <TrainerContext.Provider
      value={{ trainer, updateGuestTrainer, resetGuestTrainer }}
    >
      {children}
    </TrainerContext.Provider>
  );
}

export function useTrainer() {
  const ctx = useContext(TrainerContext);
  if (!ctx) {
    throw new Error('useTrainer debe usarse dentro de TrainerProvider');
  }
  return ctx;
}

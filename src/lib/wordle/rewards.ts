import { WORDLE_REWARDS, wordlePokecuartos } from '@/config/wordle';
import type { TrainerState } from '@/types/trainer';

export interface WordleReward {
  pokecuartos: number;
  tickets: number;
  xp: number;
  streak: number;
  streakBonus: boolean;
}

/** Fecha AAAA-MM-DD del día anterior. */
export function previousDate(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/** Racha vigente: se pierde si no se ganó ni hoy ni ayer. */
export function currentStreak(trainer: TrainerState, today: string): number {
  if (!trainer.wordleLastWinDate) return 0;
  if (trainer.wordleLastWinDate === today || trainer.wordleLastWinDate === previousDate(today)) {
    return trainer.wordleStreak;
  }
  return 0;
}

export function applyDailyWin(
  prev: TrainerState,
  date: string,
  attempts: number
): { next: TrainerState; reward: WordleReward } {
  const r = WORDLE_REWARDS.daily;
  const alreadyToday = prev.wordleLastWinDate === date;
  const streak = alreadyToday
    ? prev.wordleStreak
    : prev.wordleLastWinDate === previousDate(date)
      ? prev.wordleStreak + 1
      : 1;
  const streakBonus = !alreadyToday && streak % r.streakBonusEvery === 0;

  const reward: WordleReward = alreadyToday
    ? { pokecuartos: 0, tickets: 0, xp: 0, streak, streakBonus: false }
    : {
        pokecuartos: wordlePokecuartos('daily', attempts),
        tickets: r.tickets + (streakBonus ? r.streakBonusTickets : 0),
        xp: r.xp,
        streak,
        streakBonus,
      };

  return {
    reward,
    next: {
      ...prev,
      pokecuartos: prev.pokecuartos + reward.pokecuartos,
      pokeballTickets: prev.pokeballTickets + reward.tickets,
      xp: prev.xp + reward.xp,
      wordleStreak: streak,
      wordleBestStreak: Math.max(prev.wordleBestStreak, streak),
      wordleLastWinDate: date,
    },
  };
}

/** Rendirse en el reto diario rompe la racha. */
export function applyDailyLoss(prev: TrainerState): TrainerState {
  return { ...prev, wordleStreak: 0 };
}

export function applyInfiniteWin(
  prev: TrainerState,
  attempts: number
): { next: TrainerState; reward: WordleReward } {
  const reward: WordleReward = {
    pokecuartos: wordlePokecuartos('infinite', attempts),
    tickets: 0,
    xp: WORDLE_REWARDS.infinite.xp,
    streak: prev.wordleStreak,
    streakBonus: false,
  };
  return {
    reward,
    next: { ...prev, pokecuartos: prev.pokecuartos + reward.pokecuartos, xp: prev.xp + reward.xp },
  };
}

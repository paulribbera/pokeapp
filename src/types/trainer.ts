export type TrainerMode = 'guest' | 'authenticated';

export interface TrainerState {
  mode: TrainerMode;
  displayName: string;
  pokecuartos: number;
  pokeballTickets: number;
  candies: number;
  xp: number;
  wordleStreak: number;
  unlockedPokemonIds: number[];
  badges: string[];
  loginBonusClaimed: boolean;
}

export const INITIAL_GUEST_TRAINER_STATE: TrainerState = {
  mode: 'guest',
  displayName: 'Entrenador Invitado',
  pokecuartos: 500,
  pokeballTickets: 3,
  candies: 0,
  xp: 0,
  wordleStreak: 0,
  unlockedPokemonIds: [],
  badges: [],
  loginBonusClaimed: false,
};

export const SIGN_IN_BONUS_TICKETS = 5;

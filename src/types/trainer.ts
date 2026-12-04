export type TrainerMode = 'guest' | 'authenticated';

export interface TrainerState {
  mode: TrainerMode;
  displayName: string;
  pokecuartos: number;
  pokeballTickets: number;
  candies: number;
  xp: number;
  wordleStreak: number;
  wordleBestStreak: number;
  /** Fecha (AAAA-MM-DD, hora de Madrid) del último reto diario ganado. */
  wordleLastWinDate: string | null;
  unlockedPokemonIds: number[];
  /** Pokémon de los que se ha conseguido la versión shiny. */
  shinyPokemonIds: number[];
  /** Total de tiradas realizadas en la ruleta. */
  totalSpins: number;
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
  wordleBestStreak: 0,
  wordleLastWinDate: null,
  unlockedPokemonIds: [],
  shinyPokemonIds: [],
  totalSpins: 0,
  badges: [],
  loginBonusClaimed: false,
};

export const SIGN_IN_BONUS_TICKETS = 5;

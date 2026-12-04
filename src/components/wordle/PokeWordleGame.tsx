'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useState, useTransition } from 'react';
import {
  getDailyStatus,
  guessDaily,
  guessInfinite,
  newInfiniteGame,
  revealDaily,
  revealInfinite,
  type GuessResponse,
  type RevealedPokemon,
} from '@/app/(app)/jugar/pokewordle/actions';
import { useTrainer } from '@/components/providers/TrainerProvider';
import { WORDLE_COLUMNS, WORDLE_REWARDS, wordlePokecuartos } from '@/config/wordle';
import type { WordleRow } from '@/lib/wordle/compare';
import {
  applyDailyLoss,
  applyDailyWin,
  applyInfiniteWin,
  currentStreak,
  type WordleReward,
} from '@/lib/wordle/rewards';
import { useLocalStorageState } from '@/lib/useLocalStorageState';
import { GuessInput, type GuessOption } from './GuessInput';
import { STATUS_EMOJI, WordleBoard, WordleLegend } from './WordleBoard';

type Mode = 'daily' | 'infinite';
type GameStatus = 'playing' | 'won' | 'lost';

interface GameState {
  rows: WordleRow[];
  status: GameStatus;
  answer: RevealedPokemon | null;
  reward: WordleReward | null;
}

interface DailyGame extends GameState {
  date: string;
  number: number;
}

interface InfiniteGame extends GameState {
  token: string;
}

interface SavedWordle {
  daily: DailyGame | null;
  infinite: InfiniteGame | null;
}

const STORAGE_KEY = 'pokeapp_wordle_v1';
const INITIAL_SAVED: SavedWordle = { daily: null, infinite: null };
const EMPTY_GAME: GameState = { rows: [], status: 'playing', answer: null, reward: null };

export function PokeWordleGame({ options }: { options: GuessOption[] }) {
  const { trainer, updateGuestTrainer } = useTrainer();
  const [saved, setSaved] = useLocalStorageState<SavedWordle>(STORAGE_KEY, INITIAL_SAVED);
  const [mode, setMode] = useState<Mode>('daily');
  const [today, setToday] = useState<{ date: string; number: number; nextResetAt: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [confirmGiveUp, setConfirmGiveUp] = useState(false);

  // Cargar el reto del día (la fecha la decide el servidor, en hora de Madrid).
  const loadDaily = useCallback(() => {
    startTransition(async () => {
      try {
        const info = await getDailyStatus();
        setToday(info);
        setSaved((prev) =>
          prev.daily?.date === info.date
            ? prev
            : { ...prev, daily: { ...EMPTY_GAME, date: info.date, number: info.number } }
        );
      } catch {
        setError('No se pudo cargar el reto diario. Recarga la página.');
      }
    });
  }, [setSaved]);

  useEffect(() => {
    loadDaily();
  }, [loadDaily]);

  const startInfinite = useCallback(() => {
    setError(null);
    setConfirmGiveUp(false);
    startTransition(async () => {
      try {
        const token = await newInfiniteGame();
        setSaved((prev) => ({ ...prev, infinite: { ...EMPTY_GAME, token } }));
      } catch {
        setError('No se pudo crear la partida. Inténtalo de nuevo.');
      }
    });
  }, [setSaved]);

  const daily = saved.daily && today && saved.daily.date === today.date ? saved.daily : null;
  const game: GameState | null = mode === 'daily' ? daily : saved.infinite;

  const handleGuess = (guessId: number) => {
    if (!game || game.status !== 'playing' || pending) return;
    setError(null);
    setConfirmGiveUp(false);

    startTransition(async () => {
      let response: GuessResponse;
      if (mode === 'daily') {
        if (!daily) return;
        response = await guessDaily(daily.date, guessId);
      } else {
        if (!saved.infinite) return;
        response = await guessInfinite(saved.infinite.token, guessId);
      }

      if (!response.ok) {
        setError(response.error);
        if (response.code === 'day-changed') loadDaily();
        if (response.code === 'invalid-game') startInfinite();
        return;
      }

      const row = response.row;
      if (mode === 'daily' && daily) {
        const attempts = daily.rows.length + 1;
        let reward: WordleReward | null = null;
        if (row.solved) {
          updateGuestTrainer((prev) => {
            const applied = applyDailyWin(prev, daily.date, attempts);
            reward = applied.reward;
            return applied.next;
          });
        }
        setSaved((prev) =>
          prev.daily && prev.daily.date === daily.date
            ? {
                ...prev,
                daily: {
                  ...prev.daily,
                  rows: [...prev.daily.rows, row],
                  status: row.solved ? 'won' : 'playing',
                  answer: response.answer,
                  reward,
                },
              }
            : prev
        );
      } else if (mode === 'infinite' && saved.infinite) {
        const token = saved.infinite.token;
        const attempts = saved.infinite.rows.length + 1;
        let reward: WordleReward | null = null;
        if (row.solved) {
          updateGuestTrainer((prev) => {
            const applied = applyInfiniteWin(prev, attempts);
            reward = applied.reward;
            return applied.next;
          });
        }
        setSaved((prev) =>
          prev.infinite && prev.infinite.token === token
            ? {
                ...prev,
                infinite: {
                  ...prev.infinite,
                  rows: [...prev.infinite.rows, row],
                  status: row.solved ? 'won' : 'playing',
                  answer: response.answer,
                  reward,
                },
              }
            : prev
        );
      }
    });
  };

  const handleGiveUp = () => {
    if (!confirmGiveUp) {
      setConfirmGiveUp(true);
      return;
    }
    setConfirmGiveUp(false);
    startTransition(async () => {
      if (mode === 'daily' && daily) {
        const answer = await revealDaily(daily.date);
        if (!answer) return loadDaily();
        updateGuestTrainer(applyDailyLoss);
        setSaved((prev) =>
          prev.daily ? { ...prev, daily: { ...prev.daily, status: 'lost', answer } } : prev
        );
      } else if (mode === 'infinite' && saved.infinite) {
        const answer = await revealInfinite(saved.infinite.token);
        if (!answer) return startInfinite();
        setSaved((prev) =>
          prev.infinite ? { ...prev, infinite: { ...prev.infinite, status: 'lost', answer } } : prev
        );
      }
    });
  };

  const streak = today ? currentStreak(trainer, today.date) : 0;

  return (
    <div className="space-y-5">
      {/* Selector de modo + estadísticas */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="tablist" aria-label="Modo de juego" className="inline-flex rounded-2xl border border-border-subtle bg-surface p-1">
          {(
            [
              ['daily', today ? `Reto diario #${today.number}` : 'Reto diario'],
              ['infinite', 'Modo infinito'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              role="tab"
              aria-selected={mode === id}
              onClick={() => {
                setMode(id);
                setError(null);
                setConfirmGiveUp(false);
                if (id === 'infinite' && !saved.infinite) startInfinite();
              }}
              className={`rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
                mode === id ? 'bg-poke-red text-white' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex gap-2 text-xs">
          <span className="rounded-xl border border-border-subtle bg-surface px-3 py-2 font-semibold text-ink">
            🔥 Racha: <span className="font-mono">{streak}</span>
          </span>
          <span className="rounded-xl border border-border-subtle bg-surface px-3 py-2 font-semibold text-ink">
            🏆 Mejor: <span className="font-mono">{trainer.wordleBestStreak}</span>
          </span>
        </div>
      </div>

      <section className="space-y-4 rounded-2xl border border-border-subtle bg-surface p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-ink">
              {mode === 'daily' ? '¿Cuál es el Pokémon de hoy?' : '¿Cuál es el Pokémon secreto?'}
            </h2>
            <p className="text-sm text-ink-muted">
              {mode === 'daily'
                ? `Un Pokémon nuevo cada día (hora de España). Ganar: +${WORDLE_REWARDS.daily.tickets} tirada y hasta ${WORDLE_REWARDS.daily.pokecuartosBase} ₽.`
                : `Partidas ilimitadas. Ganar: hasta ${WORDLE_REWARDS.infinite.pokecuartosBase} ₽ según tus intentos.`}
            </p>
          </div>
          {mode === 'daily' && today && <Countdown target={today.nextResetAt} onEnd={loadDaily} />}
        </div>

        {game?.status === 'playing' && (
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex-1">
              <GuessInput
                options={options}
                excludedIds={game.rows.map((r) => r.pokemonId)}
                disabled={pending}
                onGuess={handleGuess}
              />
            </div>
            {game.rows.length > 0 && (
              <button
                type="button"
                onClick={handleGiveUp}
                onBlur={() => setConfirmGiveUp(false)}
                disabled={pending}
                className={`h-12 shrink-0 rounded-xl border px-4 text-sm font-bold transition-colors disabled:opacity-50 ${
                  confirmGiveUp
                    ? 'border-poke-red bg-poke-red text-white'
                    : 'border-border-subtle text-ink-muted hover:bg-surface-muted hover:text-ink'
                }`}
              >
                {confirmGiveUp
                  ? mode === 'daily'
                    ? '¿Seguro? Perderás la racha'
                    : '¿Seguro?'
                  : 'Rendirse'}
              </button>
            )}
          </div>
        )}

        {!game && (
          <p className="py-6 text-center text-sm text-ink-muted">{pending ? 'Preparando partida…' : ' '}</p>
        )}

        {game && game.status === 'playing' && (
          <p className="text-xs text-ink-muted">
            Intentos: <span className="font-mono font-bold text-ink">{game.rows.length}</span>
            {game.rows.length > 0 &&
              ` · Si aciertas ahora: ${wordlePokecuartos(mode, game.rows.length + 1)} ₽`}
          </p>
        )}

        {error && (
          <p role="alert" className="rounded-xl bg-poke-red-soft px-4 py-2 text-sm font-semibold text-poke-red">
            {error}
          </p>
        )}

        {game && game.status !== 'playing' && (
          <ResultPanel
            mode={mode}
            game={game}
            dailyNumber={daily?.number}
            onNewGame={startInfinite}
            onPlayInfinite={() => {
              setMode('infinite');
              if (!saved.infinite || saved.infinite.status !== 'playing') startInfinite();
            }}
            pending={pending}
          />
        )}

        {game && <WordleBoard rows={game.rows} />}

        <WordleLegend />
      </section>
    </div>
  );
}

function ResultPanel({
  mode,
  game,
  dailyNumber,
  onNewGame,
  onPlayInfinite,
  pending,
}: {
  mode: Mode;
  game: GameState;
  dailyNumber?: number;
  onNewGame: () => void;
  onPlayInfinite: () => void;
  pending: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const won = game.status === 'won';

  const share = async () => {
    const lines = game.rows.map((r) => WORDLE_COLUMNS.map((c) => STATUS_EMOJI[r.cells[c.key].status]).join(''));
    const title =
      mode === 'daily' ? `PokéWordle #${dailyNumber}` : 'PokéWordle (modo infinito)';
    const text = `${title} · ${won ? `${game.rows.length} intentos` : 'me rendí'}\n${lines.join('\n')}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Portapapeles no disponible
    }
  };

  return (
    <div
      className={`roulette-reveal flex flex-col items-center gap-4 rounded-2xl border-2 p-5 text-center sm:flex-row sm:text-left ${
        won ? 'border-emerald-500 bg-emerald-500/10' : 'border-border-subtle bg-surface-muted'
      }`}
    >
      {game.answer && (
        <Image
          src={game.answer.sprite}
          alt={game.answer.name}
          width={96}
          height={96}
          className="pixel-art h-24 w-24 shrink-0"
        />
      )}
      <div className="min-w-0 flex-1 space-y-1.5">
        <p className="text-xl font-extrabold text-ink">
          {won
            ? `¡Correcto! Era ${game.answer?.name}`
            : `Era ${game.answer?.name ?? '…'}`}
        </p>
        <p className="text-sm text-ink-muted">
          {won
            ? `Lo has adivinado en ${game.rows.length} ${game.rows.length === 1 ? 'intento' : 'intentos'}.`
            : mode === 'daily'
              ? 'Te has rendido: la racha vuelve a 0. ¡Mañana hay otro!'
              : 'Te has rendido. ¡Prueba con otro!'}
        </p>
        {won && game.reward && (
          <p className="text-sm font-semibold text-ink">
            Recompensa: +{game.reward.pokecuartos} ₽
            {game.reward.tickets > 0 && ` · +${game.reward.tickets} ${game.reward.tickets === 1 ? 'tirada' : 'tiradas'}`}
            {game.reward.xp > 0 && ` · +${game.reward.xp} XP`}
            {mode === 'daily' && ` · 🔥 Racha ${game.reward.streak}`}
            {game.reward.streakBonus && ' · ¡Bonus de racha!'}
          </p>
        )}
        <div className="flex flex-wrap justify-center gap-2 pt-1 sm:justify-start">
          {mode === 'infinite' ? (
            <button
              type="button"
              onClick={onNewGame}
              disabled={pending}
              className="h-10 rounded-xl bg-poke-red px-4 text-sm font-bold text-white hover:opacity-90 disabled:opacity-50"
            >
              Nueva partida
            </button>
          ) : (
            <button
              type="button"
              onClick={onPlayInfinite}
              className="h-10 rounded-xl bg-poke-red px-4 text-sm font-bold text-white hover:opacity-90"
            >
              Jugar al modo infinito
            </button>
          )}
          <button
            type="button"
            onClick={share}
            className="h-10 rounded-xl border border-border-subtle bg-surface px-4 text-sm font-bold text-ink hover:bg-surface-muted"
          >
            {copied ? '¡Copiado!' : 'Compartir resultado'}
          </button>
          <Link
            href="/ruleta"
            className="inline-flex h-10 items-center rounded-xl border border-border-subtle bg-surface px-4 text-sm font-bold text-ink hover:bg-surface-muted"
          >
            Ir a la ruleta
          </Link>
        </div>
      </div>
    </div>
  );
}

function Countdown({ target, onEnd }: { target: string; onEnd: () => void }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const id = setInterval(tick, 1000);
    const first = setTimeout(tick, 0);
    return () => {
      clearInterval(id);
      clearTimeout(first);
    };
  }, []);

  const remaining = now === null ? null : Date.parse(target) - now;
  const ended = remaining !== null && remaining <= 0;

  useEffect(() => {
    if (ended) onEnd();
  }, [ended, onEnd]);

  if (remaining === null) return null;
  const total = Math.max(0, Math.floor(remaining / 1000));
  const hh = String(Math.floor(total / 3600)).padStart(2, '0');
  const mm = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');

  return (
    <div className="rounded-xl bg-surface-muted px-3 py-2 text-right">
      <div className="text-[10px] font-bold text-ink-muted uppercase">Siguiente reto en</div>
      <div className="font-mono text-sm font-bold text-ink">
        {hh}:{mm}:{ss}
      </div>
    </div>
  );
}

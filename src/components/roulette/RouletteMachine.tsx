'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useRef, useState, useTransition } from 'react';
import { spinRoulette, type SpinResponse } from '@/app/(app)/ruleta/actions';
import { useTrainer } from '@/components/providers/TrainerProvider';
import {
  BALLS,
  DUPLICATE_CANDY_REWARD,
  RARITY_META,
  RARITY_ORDER,
  resolvePayment,
  type BallConfig,
  type BallId,
} from '@/config/roulette';
import { applySpinResult, type SpinOutcome } from '@/lib/roulette/apply';
import { BallIcon, buildSegments, RouletteWheel } from './RouletteWheel';

const TOTAL_POKEMON = 151;
const SPIN_MS = 4200;
const REDUCED_SPIN_MS = 600;

type SpinSuccess = Extract<SpinResponse, { ok: true }>;

interface HistoryEntry {
  key: number;
  result: SpinSuccess;
  outcome: SpinOutcome;
}

type Phase = 'idle' | 'requesting' | 'spinning' | 'revealed';

export function RouletteMachine() {
  const { trainer, updateGuestTrainer } = useTrainer();
  const [ballId, setBallId] = useState<BallId>('poke');
  const [phase, setPhase] = useState<Phase>('idle');
  const [rotation, setRotation] = useState(0);
  const [duration, setDuration] = useState(SPIN_MS);
  const [current, setCurrent] = useState<HistoryEntry | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const keyRef = useRef(0);

  const ball = BALLS.find((b) => b.id === ballId)!;
  const payment = resolvePayment(ball, trainer);
  const busy = phase === 'requesting' || phase === 'spinning';

  const handleSpin = useCallback(() => {
    if (busy || !payment) return;
    setError(null);
    setPhase('requesting');

    startTransition(async () => {
      const response = await spinRoulette(ball.id);
      if (!response.ok) {
        setError(response.error);
        setPhase('idle');
        return;
      }

      // Cobro y entrega inmediatos (si se recarga a mitad de la animación no se pierde nada).
      let outcome: SpinOutcome = { isNew: false, isNewShiny: false, candiesEarned: 0 };
      updateGuestTrainer((prev) => {
        const pay = resolvePayment(ball, prev) ?? payment;
        const applied = applySpinResult(prev, ball, pay, {
          pokemonId: response.pokemon.id,
          rarity: response.rarity,
          shiny: response.shiny,
        });
        outcome = applied.outcome;
        return applied.next;
      });

      const entry: HistoryEntry = { key: ++keyRef.current, result: response, outcome };
      setCurrent(entry);

      // Girar la rueda hasta un punto aleatorio dentro del segmento de la rareza obtenida.
      const seg = buildSegments(ball).find((s) => s.rarity === response.rarity)!;
      const span = seg.end - seg.start;
      const target = seg.start + span * (0.15 + Math.random() * 0.7);
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setDuration(reduced ? REDUCED_SPIN_MS : SPIN_MS);
      setRotation((prev) => {
        const desired = (((360 - target) % 360) + 360) % 360;
        const currentMod = ((prev % 360) + 360) % 360;
        const delta = (((desired - currentMod) % 360) + 360) % 360;
        return prev + (reduced ? 360 : 360 * 6) + delta;
      });
      setPhase('spinning');
    });
  }, [ball, busy, payment, updateGuestTrainer]);

  const handleSpinEnd = useCallback(() => {
    if (phase !== 'spinning' || !current) return;
    setHistory((prev) => [current, ...prev].slice(0, 10));
    setPhase('revealed');
  }, [phase, current]);

  const unlockedCount = trainer.unlockedPokemonIds.length;

  return (
    <div className="space-y-6">
      {/* Progreso de colección */}
      <div className="grid grid-cols-3 gap-3">
        <StatTile label="Colección" value={`${unlockedCount}/${TOTAL_POKEMON}`} />
        <StatTile label="Shiny" value={String(trainer.shinyPokemonIds.length)} />
        <StatTile label="Tiradas hechas" value={String(trainer.totalSpins)} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* Rueda */}
        <section className="flex flex-col items-center gap-5 rounded-2xl border border-border-subtle bg-surface p-5 sm:p-8">
          <RouletteWheel
            ball={ball}
            rotation={rotation}
            durationMs={duration}
            onSpinEnd={handleSpinEnd}
          />

          <button
            type="button"
            onClick={handleSpin}
            disabled={busy || !payment}
            className="inline-flex h-12 min-w-56 items-center justify-center gap-2 rounded-2xl bg-poke-red px-6 text-base font-extrabold text-white shadow-md transition-all hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? (
              'Girando…'
            ) : ball.locked ? (
              'Bloqueada'
            ) : payment === 'ticket' ? (
              <>Tirar · 1 tirada</>
            ) : payment === 'pokecuartos' ? (
              <>Tirar · {ball.pokecuartosCost} ₽</>
            ) : (
              'Saldo insuficiente'
            )}
          </button>

          <p className="text-center text-xs text-ink-muted">
            {ball.acceptsTicket
              ? `Usa 1 tirada; si no te quedan, cuesta ${ball.pokecuartosCost} ₽.`
              : ball.locked
                ? ball.lockedReason
                : `Cuesta ${ball.pokecuartosCost} ₽ por tirada.`}{' '}
            Resultado generado en el servidor de forma aleatoria.
          </p>

          {error && (
            <p role="alert" className="rounded-xl bg-poke-red-soft px-4 py-2 text-sm font-semibold text-poke-red">
              {error}
            </p>
          )}

          <div aria-live="polite" className="w-full">
            {phase === 'revealed' && current && <ResultCard entry={current} />}
          </div>
        </section>

        {/* Selector y probabilidades */}
        <aside className="space-y-4">
          <section className="rounded-2xl border border-border-subtle bg-surface p-4">
            <h2 className="text-sm font-bold tracking-wide text-ink-muted uppercase">Elige tu Pokéball</h2>
            <div className="mt-3 grid gap-2">
              {BALLS.map((b) => (
                <BallOption
                  key={b.id}
                  ball={b}
                  selected={b.id === ballId}
                  disabled={busy || b.locked}
                  onSelect={() => setBallId(b.id)}
                />
              ))}
            </div>
          </section>

          <OddsTable ball={ball} />
        </aside>
      </div>

      {history.length > 0 && (
        <section className="rounded-2xl border border-border-subtle bg-surface p-4">
          <h2 className="text-sm font-bold tracking-wide text-ink-muted uppercase">Últimas tiradas</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {history.map(({ key, result, outcome }) => (
              <li
                key={key}
                title={`${result.pokemon.name}${result.shiny ? ' (shiny)' : ''} · ${RARITY_META[result.rarity].label}`}
                className="relative flex h-16 w-16 items-center justify-center rounded-xl border-2 bg-surface-muted"
                style={{ borderColor: RARITY_META[result.rarity].color }}
              >
                <Image
                  src={(result.shiny && result.pokemon.sprite_shiny) || result.pokemon.sprite_pixel}
                  alt={result.pokemon.name}
                  width={56}
                  height={56}
                  className="pixel-art h-14 w-14"
                />
                {outcome.isNew && (
                  <span className="absolute -top-1.5 -right-1.5 rounded-md bg-poke-emerald px-1 text-[9px] font-bold text-white">
                    NUEVO
                  </span>
                )}
                {result.shiny && <span className="absolute -bottom-1 -left-1 text-sm">✨</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border-subtle bg-surface p-3 text-center sm:p-4">
      <div className="font-mono text-xl font-extrabold text-ink sm:text-2xl">{value}</div>
      <div className="mt-0.5 text-[11px] font-semibold text-ink-muted uppercase sm:text-xs">{label}</div>
    </div>
  );
}

function BallOption({
  ball,
  selected,
  disabled,
  onSelect,
}: {
  ball: BallConfig;
  selected: boolean;
  disabled: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      aria-pressed={selected}
      className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-colors disabled:cursor-not-allowed ${
        selected
          ? 'border-poke-red bg-poke-red-soft'
          : 'border-border-subtle hover:bg-surface-muted'
      } ${ball.locked ? 'opacity-55' : ''}`}
    >
      <BallIcon ball={ball} className="h-9 w-9 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <span className="font-bold text-ink">{ball.name}</span>
          <span className="shrink-0 font-mono text-xs font-bold text-ink-muted">
            {ball.locked
              ? '🔒'
              : ball.acceptsTicket
                ? `1 tirada / ${ball.pokecuartosCost} ₽`
                : `${ball.pokecuartosCost} ₽`}
          </span>
        </span>
        <span className="mt-0.5 block text-xs text-ink-muted">{ball.description}</span>
      </span>
    </button>
  );
}

function OddsTable({ ball }: { ball: BallConfig }) {
  return (
    <section className="rounded-2xl border border-border-subtle bg-surface p-4">
      <h2 className="text-sm font-bold tracking-wide text-ink-muted uppercase">
        Probabilidades · {ball.name}
      </h2>
      <table className="mt-3 w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-ink-muted">
            <th className="pb-1.5 font-semibold">Rareza</th>
            <th className="pb-1.5 text-right font-semibold">Prob.</th>
            <th className="pb-1.5 text-right font-semibold">Si repites</th>
          </tr>
        </thead>
        <tbody>
          {RARITY_ORDER.map((r) => (
            <tr key={r} className="border-t border-border-subtle">
              <td className="py-1.5">
                <span className="inline-flex items-center gap-2 font-semibold text-ink">
                  <span className="h-3 w-3 rounded-full" style={{ background: RARITY_META[r].color }} />
                  {RARITY_META[r].label}
                </span>
              </td>
              <td className={`py-1.5 text-right font-mono ${ball.odds[r] ? 'text-ink' : 'text-ink-muted/60'}`}>
                {ball.odds[r]}%
              </td>
              <td className="py-1.5 text-right font-mono text-ink-muted">+{DUPLICATE_CANDY_REWARD[r]} 🍬</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-xs text-ink-muted">
        Probabilidad de shiny: <strong className="text-ink">{ball.shinyChance}%</strong>. Dentro de
        cada rareza, todos los Pokémon tienen la misma probabilidad. Sin dinero real: solo usa
        recursos ganados jugando.
      </p>
    </section>
  );
}

function ResultCard({ entry }: { entry: HistoryEntry }) {
  const { result, outcome } = entry;
  const meta = RARITY_META[result.rarity];
  const sprite = (result.shiny && result.pokemon.sprite_shiny) || result.pokemon.sprite_pixel;
  const paddedId = String(result.pokemon.id).padStart(3, '0');

  return (
    <div
      className="roulette-reveal flex flex-col items-center gap-4 rounded-2xl border-2 bg-surface-muted p-5 text-center sm:flex-row sm:text-left"
      style={{ borderColor: meta.color }}
    >
      <div
        className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl"
        style={{ background: `radial-gradient(circle, ${meta.color}40, transparent 70%)` }}
      >
        <Image src={sprite} alt={result.pokemon.name} width={96} height={96} className="pixel-art h-24 w-24" />
      </div>
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
          <span className={`rounded-md px-2 py-0.5 text-xs font-bold ${meta.badge}`}>{meta.label}</span>
          {result.shiny && (
            <span className="rounded-md bg-amber-400/25 px-2 py-0.5 text-xs font-bold text-amber-700 dark:text-amber-300">
              ✨ Shiny
            </span>
          )}
          {outcome.isNew && (
            <span className="rounded-md bg-poke-emerald px-2 py-0.5 text-xs font-bold text-white">¡Nuevo!</span>
          )}
        </div>
        <p className="text-xl font-extrabold text-ink">
          <span className="font-pixel text-xs text-ink-muted">#{paddedId}</span> {result.pokemon.name}
        </p>
        <p className="text-sm text-ink-muted">
          {outcome.isNew
            ? `¡${result.pokemon.name} se ha añadido a tu colección!`
            : outcome.isNewShiny
              ? `¡Ya lo tenías, pero ahora también en versión shiny!`
              : `Ya lo tenías: recibes +${outcome.candiesEarned} caramelos.`}
        </p>
        <Link href="/pokedex" className="inline-block text-sm font-semibold text-poke-red hover:underline">
          Ver mi colección en la Pokédex →
        </Link>
      </div>
    </div>
  );
}

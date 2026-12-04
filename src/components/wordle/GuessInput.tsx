'use client';

import Image from 'next/image';
import { useId, useMemo, useState } from 'react';

export interface GuessOption {
  id: number;
  name: string;
  sprite: string;
}

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]/g, '');

export function GuessInput({
  options,
  excludedIds,
  disabled,
  onGuess,
}: {
  options: GuessOption[];
  excludedIds: number[];
  disabled: boolean;
  onGuess: (id: number) => void;
}) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listId = useId();

  const suggestions = useMemo(() => {
    const q = normalize(query);
    if (!q) return [];
    const available = options.filter((o) => !excludedIds.includes(o.id));
    const starts = available.filter((o) => normalize(o.name).startsWith(q));
    const contains = available.filter(
      (o) => !normalize(o.name).startsWith(q) && normalize(o.name).includes(q)
    );
    return [...starts, ...contains].slice(0, 8);
  }, [query, options, excludedIds]);

  const choose = (option: GuessOption | undefined) => {
    if (!option || disabled) return;
    onGuess(option.id);
    setQuery('');
    setActive(0);
  };

  const open = suggestions.length > 0 && !disabled;

  return (
    <div className="relative">
      <input
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        aria-autocomplete="list"
        autoComplete="off"
        spellCheck={false}
        disabled={disabled}
        value={query}
        placeholder="Escribe el nombre de un Pokémon de Kanto…"
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
        }}
        onKeyDown={(e) => {
          if (!open) return;
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActive((a) => (a + 1) % suggestions.length);
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((a) => (a - 1 + suggestions.length) % suggestions.length);
          } else if (e.key === 'Enter') {
            e.preventDefault();
            choose(suggestions[active]);
          } else if (e.key === 'Escape') {
            setQuery('');
          }
        }}
        className="h-12 w-full rounded-xl border border-border-subtle bg-app px-4 text-base text-ink outline-none placeholder:text-ink-muted/70 focus:border-poke-red focus:ring-2 focus:ring-poke-red/20 disabled:opacity-60"
      />

      {open && (
        <ul
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-full z-20 mt-1.5 max-h-80 overflow-y-auto rounded-xl border border-border-subtle bg-surface p-1 shadow-lg"
        >
          {suggestions.map((o, i) => (
            <li
              key={o.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(o);
              }}
              onMouseEnter={() => setActive(i)}
              className={`flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 ${
                i === active ? 'bg-poke-red-soft' : ''
              }`}
            >
              <Image src={o.sprite} alt="" width={40} height={40} className="pixel-art h-10 w-10" />
              <span className="font-semibold text-ink">{o.name}</span>
              <span className="ml-auto font-pixel text-[10px] text-ink-muted">
                #{String(o.id).padStart(3, '0')}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

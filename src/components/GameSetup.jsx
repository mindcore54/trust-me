import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Plus, X } from 'lucide-react';
import { useGame } from '../context/GameContext';
import {
  AVATAR_EMOJIS,
  AVATAR_PALETTE,
  MAX_PLAYERS,
  MIN_PLAYERS,
} from '../utils/scoring';
import {
  playAddPlayer,
  playRemovePlayer,
  playReveal,
  playTap,
} from '../utils/sound';
import EmojiPickerModal from './EmojiPickerModal';
import { Avatar, GameButton, Pill } from './ui';

const OUTCOMES = [
  { me: '🤝', rival: '🤝', label: 'Ambos confían', classic: ['+3', '+3'], final: ['+5', '+5'] },
  { me: '🔪', rival: '🤝', label: 'Tú traicionas', classic: ['+5', '-3'], final: ['+3', '-3'] },
  { me: '🤝', rival: '🔪', label: 'Te traicionan', classic: ['-3', '+5'], final: ['-3', '+3'] },
  { me: '🔪', rival: '🔪', label: 'Ambos traicionan', classic: ['-1', '-1'], final: ['-1', '-1'] },
];

function Points({ value }) {
  const positive = value.startsWith('+');
  return (
    <span
      className={`font-display text-lg font-semibold tabular-nums ${
        positive ? 'text-jade' : 'text-berry'
      }`}
    >
      {value}
    </span>
  );
}

function getNextFreeEmoji(players) {
  const used = new Set(players.map((p) => p.emoji));
  return AVATAR_EMOJIS.find((e) => !used.has(e)) || AVATAR_EMOJIS[0];
}

function getNextFreeColor(players) {
  const used = new Set(players.map((p) => p.paletteIndex));
  let idx = 0;
  while (used.has(idx) && idx < AVATAR_PALETTE.length) idx++;
  return AVATAR_PALETTE[idx % AVATAR_PALETTE.length];
}

export default function GameSetup() {
  const {
    players,
    addPlayer,
    updatePlayerEmoji,
    removePlayer,
    canStartGame,
    startGame,
  } = useGame();

  const [nameInput, setNameInput] = useState('');
  const [draftEmoji, setDraftEmoji] = useState(() => getNextFreeEmoji(players));
  const [pickerTarget, setPickerTarget] = useState(null); // null | { mode: 'draft' } | { mode: 'player', id }
  const [error, setError] = useState('');
  const [rulesOpen, setRulesOpen] = useState(false);
  const [rulesTab, setRulesTab] = useState('classic');
  const inputRef = useRef(null);

  const nextColor = useMemo(() => getNextFreeColor(players), [players]);

  // If the current draft emoji was just taken by an added player, advance automatically
  useEffect(() => {
    const taken = players.some((p) => p.emoji === draftEmoji);
    if (taken) {
      setDraftEmoji(getNextFreeEmoji(players));
    }
  }, [players, draftEmoji]);

  const handleAdd = (e) => {
    e.preventDefault();
    const res = addPlayer(nameInput, draftEmoji);
    if (!res.ok) {
      setError(res.error);
      playTap();
      return;
    }
    playAddPlayer();
    setNameInput('');
    setError('');
    inputRef.current?.focus();
  };

  const handleStart = () => {
    if (!canStartGame) return;
    playReveal();
    startGame();
  };

  const missing = Math.max(0, MIN_PLAYERS - players.length);
  const slots = Array.from({ length: MAX_PLAYERS }, (_, i) => players[i] || null);
  const isFull = players.length >= MAX_PLAYERS;

  const activePickerPlayer =
    pickerTarget?.mode === 'player'
      ? players.find((p) => p.id === pickerTarget.id) || null
      : null;

  const usedByOthers = useMemo(() => {
    if (!pickerTarget) return new Set();
    if (pickerTarget.mode === 'draft') {
      return new Set(players.map((p) => p.emoji));
    }
    return new Set(
      players.filter((p) => p.id !== pickerTarget.id).map((p) => p.emoji)
    );
  }, [pickerTarget, players]);

  return (
    <div className="flex flex-1 flex-col gap-5 px-5 pt-16 pb-7">
      {/* Logo */}
      <header className="animate-pop text-center">
        <div className="animate-float mx-auto mb-3 flex w-fit items-center">
          <span className="flex h-14 w-14 -rotate-12 items-center justify-center rounded-2xl bg-white text-3xl shadow-[0_5px_0_rgba(20,10,50,0.18)]">
            🤝
          </span>
          <span className="-ml-3 flex h-14 w-14 rotate-12 items-center justify-center rounded-2xl bg-sun text-3xl shadow-[0_5px_0_#D99A1E]">
            🔪
          </span>
        </div>
        <h1 className="font-display text-lift text-[52px] leading-[0.95] font-bold tracking-tight">
          Confía <span className="text-sun">en Mí</span>
        </h1>
        <p className="mt-2 text-[15px] font-bold text-white/80">
          Sonríe a la mesa. Traiciona en secreto.
        </p>
      </header>

      {/* Players */}
      <section
        className="card animate-rise rounded-3xl p-4 text-ink"
        style={{ animationDelay: '80ms' }}
      >
        <div className="mb-3 flex items-center justify-between px-1">
          <h2 className="font-display text-xl font-semibold">¿Quién juega?</h2>
          <span className="rounded-full bg-mist px-2.5 py-0.5 text-sm font-extrabold text-ink-soft tabular-nums">
            {players.length}/{MAX_PLAYERS}
          </span>
        </div>

        <form onSubmit={handleAdd} className="flex items-center gap-2">
          {/* Tappable draft emoji avatar */}
          <button
            type="button"
            disabled={isFull}
            onClick={() => {
              playTap();
              setPickerTarget({ mode: 'draft' });
            }}
            aria-label="Elegir emoji del jugador"
            title="Cambiar emoji"
            className="btn-3d-sm relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl [--edge:rgba(20,10,50,0.16)] disabled:opacity-45"
            style={{ backgroundColor: nextColor }}
          >
            <span className="leading-none">{draftEmoji}</span>
          </button>

          <input
            ref={inputRef}
            type="text"
            value={nameInput}
            onChange={(e) => {
              setNameInput(e.target.value);
              if (error) setError('');
            }}
            placeholder={isFull ? '¡Mesa llena!' : 'Escribe un nombre'}
            disabled={isFull}
            maxLength={14}
            autoComplete="off"
            enterKeyHint="done"
            className="h-12 min-w-0 flex-1 rounded-2xl border-2 border-line bg-mist px-3.5 text-base font-bold text-ink placeholder:font-semibold placeholder:text-ink-soft/60 transition focus:border-ink-soft/50 focus:bg-white focus:outline-none disabled:opacity-50"
          />

          <button
            type="submit"
            disabled={isFull || !nameInput.trim()}
            aria-label="Agregar jugador"
            className="btn-3d flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sun text-ink [--edge:#D99A1E] disabled:opacity-40"
          >
            <Plus className="h-6 w-6" strokeWidth={3} />
          </button>
        </form>

        {error && <p className="mt-2 px-1 text-sm font-bold text-berry">{error}</p>}

        {/* Seat grid */}
        <ul className="mt-4 grid grid-cols-3 gap-2.5">
          {slots.map((player, i) =>
            player ? (
              <li
                key={player.id}
                className="animate-pop relative flex flex-col items-center gap-1.5 rounded-2xl bg-mist px-1 pt-3 pb-2.5"
              >
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    setPickerTarget({ mode: 'player', id: player.id });
                  }}
                  aria-label={`Cambiar emoji de ${player.name}`}
                  className="rounded-full transition active:scale-90"
                >
                  <Avatar player={player} size={48} />
                </button>
                <span className="w-full truncate px-1 text-center text-sm font-extrabold">
                  {player.name}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playRemovePlayer();
                    removePlayer(player.id);
                  }}
                  aria-label={`Quitar a ${player.name}`}
                  className="absolute -top-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-white text-ink-soft shadow-[0_2px_0_rgba(20,10,50,0.15)] ring-1 ring-line transition active:scale-90"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={3} />
                </button>
              </li>
            ) : (
              <li key={`empty-${i}`}>
                <button
                  type="button"
                  onClick={() => inputRef.current?.focus()}
                  className="flex h-full min-h-[92px] w-full flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-line text-ink-soft/50 transition active:scale-95"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-mist">
                    <Plus className="h-5 w-5" strokeWidth={2.5} />
                  </span>
                  <span className="text-xs font-bold">
                    {i < MIN_PLAYERS ? 'Necesario' : 'Opcional'}
                  </span>
                </button>
              </li>
            )
          )}
        </ul>

        {players.length > 0 && (
          <p className="mt-3 text-center text-[11px] font-bold text-ink-soft/70">
            Toca cualquier avatar para cambiar su emoji
          </p>
        )}
      </section>

      {/* Rules */}
      <section
        className="card animate-rise overflow-hidden rounded-3xl text-ink"
        style={{ animationDelay: '160ms' }}
      >
        <button
          type="button"
          onClick={() => {
            playTap();
            setRulesOpen((v) => !v);
          }}
          className="flex w-full items-center justify-between px-5 py-4 text-left"
        >
          <span className="font-display text-lg font-semibold">📖 ¿Cómo se juega?</span>
          <ChevronDown
            className={`h-5 w-5 text-ink-soft transition-transform duration-300 ${rulesOpen ? 'rotate-180' : ''}`}
            strokeWidth={2.5}
          />
        </button>

        {rulesOpen && (
          <div className="animate-rise border-t-2 border-mist px-4 pt-3 pb-4">
            <p className="px-1 text-sm leading-relaxed font-semibold text-ink-soft">
              Cada ronda eliges en secreto si <b className="text-ink">confías</b> o{' '}
              <b className="text-ink">traicionas</b> a cada jugador. Nadie sabrá quién fue hasta el
              final. Gana quien tenga más puntos tras 5 rondas.
            </p>

            <div className="mt-3 grid grid-cols-2 gap-1 rounded-2xl bg-mist p-1">
              {[
                ['classic', 'Rondas 1–4'],
                ['final', 'Ronda 5 ✨'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    playTap();
                    setRulesTab(id);
                  }}
                  className={`font-display rounded-xl py-2 text-[15px] font-semibold transition ${
                    rulesTab === id
                      ? 'bg-white text-ink shadow-[0_2px_0_rgba(20,10,50,0.12)]'
                      : 'text-ink-soft'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              {OUTCOMES.map((o) => {
                const [mine, theirs] = o[rulesTab];
                return (
                  <div key={o.label} className="rounded-2xl border-2 border-mist p-3">
                    <div className="flex items-center justify-between text-xl">
                      <span>{o.me}</span>
                      <span className="text-[10px] font-extrabold text-ink-soft/60 uppercase">vs</span>
                      <span>{o.rival}</span>
                    </div>
                    <p className="mt-1 text-center text-xs font-bold text-ink-soft">{o.label}</p>
                    <div className="mt-1 flex items-center justify-center gap-1.5">
                      <Points value={mine} />
                      <span className="text-ink-soft/40">/</span>
                      <Points value={theirs} />
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-2 text-center text-[11px] font-bold text-ink-soft/70">Tú / Rival</p>
          </div>
        )}
      </section>

      <div className="flex-1" />

      <footer className="animate-rise" style={{ animationDelay: '240ms' }}>
        <GameButton
          onClick={handleStart}
          disabled={!canStartGame}
          className={canStartGame ? 'animate-breathe' : ''}
        >
          {canStartGame
            ? '¡A jugar!'
            : `Faltan ${missing} jugador${missing === 1 ? '' : 'es'}`}
        </GameButton>
        {!canStartGame && (
          <div className="mt-3 flex justify-center">
            <Pill>De {MIN_PLAYERS} a {MAX_PLAYERS} jugadores · 1 teléfono</Pill>
          </div>
        )}
      </footer>

      {/* Emoji Picker Modal */}
      {pickerTarget && (
        <EmojiPickerModal
          title={
            pickerTarget.mode === 'draft'
              ? 'Tu avatar'
              : `Avatar de ${activePickerPlayer?.name ?? ''}`
          }
          currentEmoji={
            pickerTarget.mode === 'draft'
              ? draftEmoji
              : activePickerPlayer?.emoji ?? draftEmoji
          }
          avatarColor={
            pickerTarget.mode === 'draft'
              ? nextColor
              : activePickerPlayer?.color ?? nextColor
          }
          usedByOthers={usedByOthers}
          onSelect={(emoji) => {
            playAddPlayer();
            if (pickerTarget.mode === 'draft') {
              setDraftEmoji(emoji);
            } else if (activePickerPlayer) {
              updatePlayerEmoji(activePickerPlayer.id, emoji);
            }
            setPickerTarget(null);
          }}
          onClose={() => setPickerTarget(null)}
        />
      )}
    </div>
  );
}

import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Plus,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { MAX_PLAYERS, MIN_PLAYERS } from '../utils/scoring';
import {
  playAddPlayer,
  playRemovePlayer,
  playReveal,
  playTap,
} from '../utils/sound';

export default function GameSetup() {
  const {
    players,
    addPlayer,
    removePlayer,
    canStartGame,
    startGame,
  } = useGame();

  const [nameInput, setNameInput] = useState('');
  const [error, setError] = useState('');
  const [showRules, setShowRules] = useState(false);

  const handleAdd = (e) => {
    e.preventDefault();
    const res = addPlayer(nameInput);
    if (!res.ok) {
      setError(res.error);
      playTap();
      return;
    }
    playAddPlayer();
    setNameInput('');
    setError('');
  };

  const handleRemove = (id) => {
    playRemovePlayer();
    removePlayer(id);
  };

  const handleStart = () => {
    if (!canStartGame) return;
    playReveal();
    startGame();
  };

  const remainingToStart = Math.max(0, MIN_PLAYERS - players.length);

  return (
    <div className="animate-screen-in flex flex-1 flex-col justify-between gap-5 px-5 pt-16 pb-7">
      {/* Editorial Masthead */}
      <header className="text-center">
        <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] text-stone-500 uppercase">
          <span className="h-px w-5 bg-stone-400/70" />
          Pass &amp; Play · 5 Rondas
          <span className="h-px w-5 bg-stone-400/70" />
        </p>

        <h1 className="font-display mt-3 text-[2.75rem] leading-[1.02] font-semibold tracking-[-0.025em] text-stone-900">
          Confía en Mí
        </h1>

        <p className="font-display mt-2 text-[15px] italic text-stone-600">
          Sonríe a la mesa. Traiciona en silencio.
        </p>
      </header>

      {/* Main Content */}
      <div className="flex flex-col gap-3.5">
        {/* Player Roster Card */}
        <section
          className="surface-paper animate-card-in rounded-[1.75rem] p-5"
          style={{ '--stagger': 1 }}
        >
          <div className="mb-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-stone-500" strokeWidth={2} />
              <h2 className="text-[11px] font-bold tracking-[0.16em] text-stone-500 uppercase">
                Jugadores en la mesa
              </h2>
            </div>
            <span className="rounded-full bg-stone-900/[0.06] px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-stone-700">
              {players.length} / {MAX_PLAYERS}
            </span>
          </div>

          <form onSubmit={handleAdd} className="flex gap-2">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value);
                if (error) setError('');
              }}
              placeholder={
                players.length >= MAX_PLAYERS
                  ? 'Mesa completa (6 máx.)'
                  : 'Nombre del jugador...'
              }
              disabled={players.length >= MAX_PLAYERS}
              maxLength={18}
              autoComplete="off"
              className="min-w-0 flex-1 rounded-2xl border border-stone-900/10 bg-stone-100/70 px-3.5 py-2.5 text-sm font-medium text-stone-900 placeholder:text-stone-400 transition focus:border-stone-900/40 focus:bg-white focus:outline-none disabled:opacity-45"
            />
            <button
              type="submit"
              disabled={players.length >= MAX_PLAYERS || !nameInput.trim()}
              aria-label="Agregar jugador"
              className="flex shrink-0 items-center justify-center gap-1 rounded-2xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-stone-50 shadow-sm transition hover:bg-stone-800 active:scale-[0.97] disabled:opacity-30"
            >
              <Plus className="h-4 w-4" strokeWidth={2.2} />
              <span>Sumar</span>
            </button>
          </form>

          {error && (
            <p className="mt-2 text-xs font-medium text-rose-700">{error}</p>
          )}

          {/* Player Grid */}
          <div className="mt-4">
            {players.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-stone-900/12 bg-stone-900/[0.02] px-4 py-6 text-center">
                <p className="text-xs leading-relaxed font-medium text-stone-500">
                  Reúne entre <strong className="text-stone-800">{MIN_PLAYERS}</strong> y{' '}
                  <strong className="text-stone-800">{MAX_PLAYERS}</strong> personas alrededor de
                  este teléfono.
                </p>
              </div>
            ) : (
              <ul className="grid grid-cols-2 gap-2">
                {players.map((player) => (
                  <li
                    key={player.id}
                    className="animate-card-in flex items-center justify-between gap-2 rounded-2xl border border-stone-900/[0.06] bg-white/80 px-2.5 py-2 shadow-2xs"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tracking-wide ring-1 ${player.avatarBg} ${player.avatarText} ${player.avatarRing}`}
                      >
                        {player.initials}
                      </span>
                      <span className="truncate text-sm font-semibold text-stone-900">
                        {player.name}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemove(player.id)}
                      aria-label={`Eliminar a ${player.name}`}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-stone-400 transition hover:bg-stone-200/70 hover:text-stone-800"
                    >
                      <X className="h-3.5 w-3.5" strokeWidth={2.2} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Collapsible Rules & Matrices */}
        <section
          className="surface-paper animate-card-in overflow-hidden rounded-[1.5rem]"
          style={{ '--stagger': 2 }}
        >
          <button
            type="button"
            onClick={() => {
              playTap();
              setShowRules((v) => !v);
            }}
            className="flex w-full items-center justify-between px-5 py-3.5 text-left transition hover:bg-stone-900/[0.02]"
          >
            <div className="flex items-center gap-2.5">
              <BookOpen className="h-4 w-4 text-stone-500" strokeWidth={2} />
              <span className="text-sm font-semibold text-stone-800">
                Reglas y matrices de puntuación
              </span>
            </div>
            {showRules ? (
              <ChevronUp className="h-4 w-4 text-stone-400" />
            ) : (
              <ChevronDown className="h-4 w-4 text-stone-400" />
            )}
          </button>

          {showRules && (
            <div className="space-y-4 border-t border-stone-900/[0.07] px-5 pt-4 pb-5 text-xs text-stone-600">
              <p className="leading-relaxed">
                Cada ronda decides en secreto si{' '}
                <strong className="font-semibold text-stone-900">confías</strong> o{' '}
                <strong className="font-semibold text-stone-900">traicionas</strong> a
                cada jugador. La verdad permanece sellada hasta el final de la Ronda 5.
              </p>

              {/* Classic Matrix */}
              <div>
                <p className="mb-1.5 text-[10px] font-bold tracking-[0.16em] text-stone-400 uppercase">
                  Rondas 1 a 4 · Dilema Clásico
                </p>
                <div className="overflow-hidden rounded-xl border border-stone-900/10 bg-white/80">
                  <table className="w-full border-collapse text-center text-[11px] tabular-nums">
                    <thead>
                      <tr className="border-b border-stone-900/8 bg-stone-100/70 text-stone-600">
                        <th className="px-2.5 py-2 text-left font-semibold">
                          Tú \ Rival
                        </th>
                        <th className="px-2 py-2 font-semibold">Confía</th>
                        <th className="px-2 py-2 font-semibold">Traiciona</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-900/8 font-medium text-stone-800">
                      <tr>
                        <td className="bg-stone-50/70 px-2.5 py-2 text-left font-semibold text-stone-900">
                          Confío
                        </td>
                        <td className="px-2 py-2">+3 / +3</td>
                        <td className="px-2 py-2">-3 / +5</td>
                      </tr>
                      <tr>
                        <td className="bg-stone-50/70 px-2.5 py-2 text-left font-semibold text-stone-900">
                          Traiciono
                        </td>
                        <td className="px-2 py-2">+5 / -3</td>
                        <td className="px-2 py-2">-1 / -1</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Conciliation Matrix */}
              <div>
                <p className="mb-1.5 flex items-center gap-1 text-[10px] font-bold tracking-[0.16em] text-[#9A6B22] uppercase">
                  <Sparkles className="h-3 w-3" />
                  Ronda 5 · La Conciliación
                </p>
                <div className="overflow-hidden rounded-xl border border-[#C9A05B]/35 bg-[#FDF8EC]">
                  <table className="w-full border-collapse text-center text-[11px] tabular-nums">
                    <thead>
                      <tr className="border-b border-[#C9A05B]/25 bg-[#F6E9CE]/70 text-stone-800">
                        <th className="px-2.5 py-2 text-left font-semibold">
                          Tú \ Rival
                        </th>
                        <th className="px-2 py-2 font-semibold">Confía</th>
                        <th className="px-2 py-2 font-semibold">Traiciona</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#C9A05B]/20 font-medium text-stone-800">
                      <tr>
                        <td className="bg-[#FAF1DF]/60 px-2.5 py-2 text-left font-semibold text-stone-900">
                          Confío
                        </td>
                        <td className="px-2 py-2 font-bold text-stone-900">
                          +5 / +5
                        </td>
                        <td className="px-2 py-2">-3 / +3</td>
                      </tr>
                      <tr>
                        <td className="bg-[#FAF1DF]/60 px-2.5 py-2 text-left font-semibold text-stone-900">
                          Traiciono
                        </td>
                        <td className="px-2 py-2">+3 / -3</td>
                        <td className="px-2 py-2">-1 / -1</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Primary CTA */}
      <footer className="animate-card-in pt-1" style={{ '--stagger': 3 }}>
        <button
          type="button"
          onClick={handleStart}
          disabled={!canStartGame}
          className="flex w-full items-center justify-center gap-2.5 rounded-full bg-stone-900 px-6 py-4 text-sm font-semibold tracking-[0.1em] text-stone-50 uppercase shadow-lg shadow-stone-900/15 transition hover:bg-stone-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-30"
        >
          <span>
            {canStartGame
              ? 'Iniciar partida'
              : `Agrega ${remainingToStart} ${
                  remainingToStart === 1 ? 'jugador más' : 'jugadores más'
                }`}
          </span>
          {canStartGame && <ArrowRight className="h-4 w-4" strokeWidth={2.2} />}
        </button>
      </footer>
    </div>
  );
}

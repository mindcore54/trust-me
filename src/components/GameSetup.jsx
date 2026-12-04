import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  Handshake,
  HelpCircle,
  Play,
  Plus,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { MAX_PLAYERS, MIN_PLAYERS } from '../utils/scoring';

export default function GameSetup() {
  const {
    players,
    addPlayer,
    removePlayer,
    showPrivateScore,
    setShowPrivateScore,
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
      return;
    }
    setNameInput('');
    setError('');
  };

  const remainingToStart = Math.max(0, MIN_PLAYERS - players.length);

  return (
    <div className="flex flex-1 flex-col justify-between gap-4 px-4 pt-12 pb-6">
      {/* Header */}
      <header className="text-center">
        <div className="mx-auto mb-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1 text-xs font-extrabold tracking-wider text-slate-900 uppercase shadow-sm">
          <Handshake className="h-3.5 w-3.5" strokeWidth={2.5} />
          Pass &amp; Play · 5 Rondas
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 drop-shadow-xs">
          Confía en Mí
        </h1>
        <p className="mt-1 text-sm font-semibold text-slate-900/75">
          Sonríe a la mesa. Traiciona en silencio.
        </p>
      </header>

      {/* Main Setup Card */}
      <div className="flex flex-col gap-4">
        <section className="rounded-3xl bg-white p-5 shadow-lg">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-slate-700" strokeWidth={2.4} />
              <h2 className="text-sm font-extrabold tracking-wide text-slate-900 uppercase">
                Jugadores en la mesa
              </h2>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
              {players.length} / {MAX_PLAYERS}
            </span>
          </div>

          {/* Add Player Form */}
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
                  ? 'Mesa llena (máx. 6)'
                  : 'Nombre del jugador...'
              }
              disabled={players.length >= MAX_PLAYERS}
              maxLength={18}
              autoComplete="off"
              className="min-w-0 flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={players.length >= MAX_PLAYERS || !nameInput.trim()}
              aria-label="Agregar jugador"
              className="flex shrink-0 items-center justify-center gap-1 rounded-2xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition active:scale-95 disabled:opacity-35"
            >
              <Plus className="h-4 w-4" strokeWidth={2.6} />
              <span>Sumar</span>
            </button>
          </form>

          {error && (
            <p className="mt-2 text-xs font-semibold text-rose-600">{error}</p>
          )}

          {/* Player List */}
          <div className="mt-3.5">
            {players.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-5 text-center">
                <p className="text-xs font-semibold text-slate-500">
                  Agrega entre {MIN_PLAYERS} y {MAX_PLAYERS} personas alrededor
                  del teléfono.
                </p>
              </div>
            ) : (
              <ul className="grid grid-cols-2 gap-2">
                {players.map((player) => (
                  <li
                    key={player.id}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-slate-100 bg-slate-50 px-2.5 py-2"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${player.avatarBg} ${player.avatarText}`}
                      >
                        {player.initials}
                      </span>
                      <span className="truncate text-sm font-bold text-slate-900">
                        {player.name}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removePlayer(player.id)}
                      aria-label={`Eliminar a ${player.name}`}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-200 hover:text-slate-700"
                    >
                      <X className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Private Score Toggle */}
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div className="flex items-start gap-2.5">
              <Eye
                className="mt-0.5 h-4 w-4 shrink-0 text-slate-700"
                strokeWidth={2.2}
              />
              <div>
                <p className="text-xs font-extrabold text-slate-900">
                  Mostrar puntaje privado en turno
                </p>
                <p className="text-[11px] leading-snug font-medium text-slate-500">
                  Buzón oculto desde Ronda 2 sin revelar nombres.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={showPrivateScore}
              onClick={() => setShowPrivateScore((v) => !v)}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                showPrivateScore ? 'bg-slate-900' : 'bg-slate-200'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  showPrivateScore ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </section>

        {/* How to play accordion */}
        <section className="overflow-hidden rounded-3xl bg-white shadow-lg">
          <button
            type="button"
            onClick={() => setShowRules((v) => !v)}
            className="flex w-full items-center justify-between px-5 py-3.5 text-left"
          >
            <div className="flex items-center gap-2">
              <HelpCircle
                className="h-4 w-4 text-slate-700"
                strokeWidth={2.4}
              />
              <span className="text-sm font-extrabold text-slate-900">
                Cómo jugar y matrices de puntos
              </span>
            </div>
            {showRules ? (
              <ChevronUp className="h-4 w-4 text-slate-500" />
            ) : (
              <ChevronDown className="h-4 w-4 text-slate-500" />
            )}
          </button>

          {showRules && (
            <div className="space-y-4 border-t border-slate-100 px-5 pt-3.5 pb-5 text-xs text-slate-700">
              <p className="leading-relaxed font-medium">
                En cada ronda votas en secreto si{' '}
                <strong className="text-slate-900">CONFÍAS</strong> o{' '}
                <strong className="text-slate-900">TRAICIONAS</strong> a cada
                persona de la mesa. Nadie sabrá quién traicionó hasta abrir la
                bóveda al cierre de la Ronda 5.
              </p>

              {/* Matrix 1-4 */}
              <div>
                <p className="mb-1.5 text-[11px] font-extrabold tracking-wider text-slate-500 uppercase">
                  Rondas 1 a 4 · Dilema Clásico
                </p>
                <div className="overflow-hidden rounded-2xl border border-slate-200">
                  <table className="w-full border-collapse text-center text-[11px]">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700">
                        <th className="p-2 text-left font-bold">Tú \ Rival</th>
                        <th className="p-2 font-extrabold">Confía</th>
                        <th className="p-2 font-extrabold">Traiciona</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 font-semibold">
                      <tr>
                        <td className="bg-slate-50 p-2 text-left font-extrabold text-slate-900">
                          Confío
                        </td>
                        <td className="p-2">+3 / +3</td>
                        <td className="p-2">-3 / +5</td>
                      </tr>
                      <tr>
                        <td className="bg-slate-50 p-2 text-left font-extrabold text-slate-900">
                          Traiciono
                        </td>
                        <td className="p-2">+5 / -3</td>
                        <td className="p-2">-1 / -1</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Matrix 5 */}
              <div>
                <p className="mb-1.5 flex items-center gap-1 text-[11px] font-extrabold tracking-wider text-amber-700 uppercase">
                  <Sparkles className="h-3.5 w-3.5" />
                  Ronda 5 · La Conciliación
                </p>
                <div className="overflow-hidden rounded-2xl border border-amber-300 bg-amber-50/40">
                  <table className="w-full border-collapse text-center text-[11px]">
                    <thead>
                      <tr className="bg-amber-100/80 text-slate-800">
                        <th className="p-2 text-left font-bold">Tú \ Rival</th>
                        <th className="p-2 font-extrabold">Confía</th>
                        <th className="p-2 font-extrabold">Traiciona</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-amber-200/80 font-semibold">
                      <tr>
                        <td className="bg-amber-50/80 p-2 text-left font-extrabold text-slate-900">
                          Confío
                        </td>
                        <td className="p-2 font-extrabold text-slate-900">
                          +5 / +5
                        </td>
                        <td className="p-2">-3 / +3</td>
                      </tr>
                      <tr>
                        <td className="bg-amber-50/80 p-2 text-left font-extrabold text-slate-900">
                          Traiciono
                        </td>
                        <td className="p-2">+3 / -3</td>
                        <td className="p-2">-1 / -1</td>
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
      <footer className="pt-1">
        <button
          type="button"
          onClick={startGame}
          disabled={!canStartGame}
          className="flex w-full items-center justify-center gap-2 rounded-3xl bg-slate-900 px-6 py-4 text-base font-extrabold tracking-wide text-white shadow-xl transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Play className="h-5 w-5 fill-current" />
          <span>
            {canStartGame
              ? 'INICIAR PARTIDA'
              : `AGREGA ${remainingToStart} ${
                  remainingToStart === 1 ? 'JUGADOR MÁS' : 'JUGADORES MÁS'
                }`}
          </span>
        </button>
      </footer>
    </div>
  );
}

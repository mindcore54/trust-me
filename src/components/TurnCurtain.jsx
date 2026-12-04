import { Lock, MessageCircle, Sparkles } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { CONCILIATION_ROUND } from '../utils/scoring';

export default function TurnCurtain() {
  const {
    currentRound,
    totalRounds,
    turnIndex,
    roundTurnOrder,
    currentPlayer,
    revealVoting,
  } = useGame();

  if (!currentPlayer) return null;

  const isConciliation = currentRound === CONCILIATION_ROUND;

  return (
    <div className="flex flex-1 flex-col justify-between px-4 pt-14 pb-6">
      {/* Round Badge */}
      <header className="flex flex-col items-center gap-2 text-center">
        {isConciliation ? (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-4 py-1.5 text-xs font-extrabold tracking-wide text-amber-300 shadow-md">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>RONDA 5 · CONCILIACIÓN (+5 si ambos confían)</span>
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-1.5 text-xs font-extrabold tracking-wider text-slate-900 uppercase shadow-sm">
            <span>
              Ronda {currentRound} de {totalRounds}
            </span>
          </div>
        )}

        <p className="text-xs font-bold text-slate-900/70">
          Turno {turnIndex + 1} de {roundTurnOrder.length}
        </p>
      </header>

      {/* Anti-Spy Neutral Curtain Card */}
      <section className="my-auto rounded-3xl bg-white px-6 py-8 text-center shadow-xl">
        <div
          className={`mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full text-3xl font-extrabold ring-4 ${currentPlayer.avatarBg} ${currentPlayer.avatarText} ${currentPlayer.avatarRing}`}
        >
          {currentPlayer.initials}
        </div>

        <p className="text-sm font-bold tracking-wide text-slate-500 uppercase">
          Pasa el teléfono a
        </p>
        <h1 className="mt-1 break-words text-4xl font-extrabold tracking-tight text-slate-900">
          {currentPlayer.name}
        </h1>

        <div className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-700">
          <MessageCircle className="h-4 w-4 shrink-0 text-slate-500" />
          <span>Negocien en la mesa antes de revelar</span>
        </div>

        {isConciliation && (
          <p className="mt-3 rounded-2xl bg-amber-50 px-3.5 py-2 text-[11px] font-bold text-amber-900">
            Última ronda: Confianza mutua +5/+5 · Traición solitaria +3/-3
          </p>
        )}
      </section>

      {/* Reveal Button */}
      <footer>
        <button
          type="button"
          onClick={revealVoting}
          className="flex w-full items-center justify-center gap-2.5 rounded-3xl bg-slate-900 px-6 py-4 text-base font-extrabold tracking-wide text-white shadow-xl transition active:scale-[0.98]"
        >
          <Lock className="h-4 w-4 shrink-0" strokeWidth={2.5} />
          <span className="truncate">
            SOY {currentPlayer.name.toUpperCase()}, REVELAR
          </span>
        </button>
      </footer>
    </div>
  );
}

import { Lock, MessageCircle, Sparkles } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { CONCILIATION_ROUND } from '../utils/scoring';
import { playReveal } from '../utils/sound';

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

  const handleReveal = () => {
    playReveal();
    revealVoting();
  };

  return (
    <div className="animate-screen-in flex flex-1 flex-col justify-between px-5 pt-16 pb-7">
      {/* Round Header */}
      <header className="flex flex-col items-center gap-2.5 text-center">
        {isConciliation ? (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A05B]/40 bg-stone-900 px-4 py-1.5 text-[11px] font-semibold tracking-[0.12em] text-[#E9C988] uppercase shadow-md">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>Ronda 5 · Conciliación (+5 mutuo)</span>
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 rounded-full border border-stone-900/10 bg-[#FFFCF8]/85 px-4 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-stone-700 uppercase shadow-2xs backdrop-blur-sm">
            <span>
              Ronda {currentRound} de {totalRounds}
            </span>
          </div>
        )}

        {/* Turn Progress Dots */}
        <div className="flex items-center gap-1.5" aria-label={`Turno ${turnIndex + 1} de ${roundTurnOrder.length}`}>
          {roundTurnOrder.map((p, idx) => (
            <span
              key={p.id}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === turnIndex
                  ? 'w-5 bg-stone-900'
                  : idx < turnIndex
                    ? 'w-1.5 bg-stone-900/40'
                    : 'w-1.5 bg-stone-900/15'
              }`}
            />
          ))}
        </div>
      </header>

      {/* Anti-Spy Neutral Curtain Card */}
      <section className="surface-paper animate-card-in my-auto rounded-[2rem] px-7 py-9 text-center">
        <div
          className={`mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-full text-2xl font-bold tracking-wide ring-2 ring-offset-4 ring-offset-[#FFFCF8] ${currentPlayer.avatarBg} ${currentPlayer.avatarText} ${currentPlayer.avatarRing}`}
        >
          {currentPlayer.initials}
        </div>

        <p className="text-[11px] font-semibold tracking-[0.2em] text-stone-400 uppercase">
          Pasa el teléfono a
        </p>

        <h1 className="font-display mt-2 break-words text-[2.5rem] leading-tight font-semibold tracking-[-0.02em] text-stone-900">
          {currentPlayer.name}
        </h1>

        <div className="mx-auto mt-6 inline-flex items-center gap-2 rounded-full border border-stone-900/8 bg-stone-900/[0.03] px-4 py-2 text-xs font-medium text-stone-600">
          <MessageCircle className="h-3.5 w-3.5 shrink-0 text-stone-400" strokeWidth={2} />
          <span>Negocien en la mesa antes de revelar</span>
        </div>

        {isConciliation && (
          <div className="mt-4 rounded-2xl border border-[#C9A05B]/30 bg-[#FDF7EA] px-4 py-2.5 text-[11px] font-medium text-[#7C5418]">
            Última ronda · Confianza mutua{' '}
            <strong className="font-bold">+5/+5</strong> · Traición{' '}
            <strong className="font-bold">+3/-3</strong>
          </div>
        )}
      </section>

      {/* Reveal CTA */}
      <footer className="animate-card-in" style={{ '--stagger': 1 }}>
        <button
          type="button"
          onClick={handleReveal}
          className="flex w-full items-center justify-center gap-2.5 rounded-full bg-stone-900 px-6 py-4 text-sm font-semibold tracking-[0.1em] text-stone-50 uppercase shadow-lg shadow-stone-900/15 transition hover:bg-stone-800 active:scale-[0.98]"
        >
          <Lock className="h-4 w-4 shrink-0 text-stone-300" strokeWidth={2.2} />
          <span className="truncate">
            Soy {currentPlayer.name}, revelar
          </span>
        </button>
      </footer>
    </div>
  );
}

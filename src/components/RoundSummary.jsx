import { useEffect } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Flame,
  ShieldCheck,
  Sparkles,
  Swords,
  Vault,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import {
  CONCILIATION_ROUND,
  TOTAL_ROUNDS,
  getRoundClimate,
} from '../utils/scoring';
import {
  playConciliationCue,
  playRoundClimate,
  playTap,
  playVaultOpen,
} from '../utils/sound';

export default function RoundSummary() {
  const { currentRound, latestRoundSummary, advanceAfterSummary } = useGame();

  const totalBetrayals = latestRoundSummary?.totalBetrayals ?? 0;
  const totalVotes = latestRoundSummary?.totalVotes ?? 0;
  const climate = getRoundClimate(totalBetrayals, totalVotes);

  useEffect(() => {
    if (!latestRoundSummary) return;
    playRoundClimate(climate.level);
  }, [latestRoundSummary?.round, climate.level]);

  if (!latestRoundSummary) return null;

  const nextIsConciliation = currentRound === CONCILIATION_ROUND - 1;
  const isFinalRoundDone = currentRound >= TOTAL_ROUNDS;

  const ClimateIcon =
    climate.level === 'peace'
      ? ShieldCheck
      : climate.level === 'low'
        ? AlertTriangle
        : climate.level === 'medium'
          ? Swords
          : Flame;

  const handleAdvance = () => {
    if (isFinalRoundDone) {
      playVaultOpen();
    } else if (nextIsConciliation) {
      playConciliationCue();
    } else {
      playTap();
    }
    advanceAfterSummary();
  };

  return (
    <div className="animate-screen-in flex flex-1 flex-col justify-between gap-4 px-5 pt-16 pb-7">
      {/* Header */}
      <header className="text-center">
        <span className="inline-flex items-center rounded-full border border-stone-900/10 bg-[#FFFCF8]/85 px-4 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-stone-700 uppercase shadow-2xs backdrop-blur-sm">
          Fin de la Ronda {currentRound} de {TOTAL_ROUNDS}
        </span>
        <p className="mt-2 text-xs font-medium text-stone-500">
          Coloca el teléfono al centro de la mesa
        </p>
      </header>

      {/* Anonymous Table Climate */}
      <div className="my-auto flex flex-col gap-3.5">
        <section className="surface-paper animate-card-in rounded-[2rem] px-6 py-8 text-center">
          <div className="mx-auto mb-3.5 flex h-14 w-14 items-center justify-center rounded-2xl bg-stone-900 text-stone-50 shadow-md">
            <ClimateIcon className="h-6 w-6" strokeWidth={1.9} />
          </div>

          <span className="inline-block text-[10px] font-bold tracking-[0.22em] text-stone-400 uppercase">
            {climate.badge}
          </span>

          <div className="font-display animate-number-pop mt-3 text-[4.5rem] leading-none font-semibold tracking-tight tabular-nums text-stone-900">
            {totalBetrayals}
          </div>
          <p className="mt-1.5 text-[11px] font-semibold tracking-[0.16em] text-stone-400 uppercase">
            {totalBetrayals === 1
              ? 'traición registrada'
              : 'traiciones registradas'}
          </p>

          <h1 className="font-display mt-5 text-2xl leading-snug font-semibold text-stone-900">
            {climate.headline}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-stone-600">
            {climate.subline}
          </p>

          {/* Anonymous Tension Meter */}
          <div className="mt-6 rounded-2xl border border-stone-900/[0.06] bg-stone-900/[0.025] p-3.5">
            <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-stone-500 tabular-nums">
              <span>Clima anónimo de la mesa</span>
              <span>
                {totalBetrayals} de {totalVotes} votos
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-900/10">
              <div
                className="h-full rounded-full bg-stone-900 transition-all duration-700 ease-out"
                style={{
                  width: `${
                    totalVotes > 0
                      ? Math.round((totalBetrayals / totalVotes) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>
        </section>

        {/* Ceremonial Alert before Round 5 (Conciliation) */}
        {nextIsConciliation && (
          <section
            className="animate-card-in rounded-[1.5rem] border border-[#C9A05B]/45 bg-[#FDF7E9] p-5 shadow-md"
            style={{ '--stagger': 2 }}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-stone-900 text-[#E9C988]">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-display text-base font-semibold text-stone-900">
                  Se acerca la Ronda de la Conciliación
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-stone-700">
                  En la última ronda, <strong className="font-semibold text-stone-900">confiar juntos paga +5</strong>{' '}
                  y <strong className="font-semibold text-stone-900">traicionar baja a +3</strong>.
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-semibold tabular-nums text-stone-800">
                  <span className="rounded-lg border border-[#C9A05B]/30 bg-white/85 px-2.5 py-1">
                    Confianza: +5 / +5
                  </span>
                  <span className="rounded-lg border border-[#C9A05B]/30 bg-white/85 px-2.5 py-1">
                    Traición: +3 / -3
                  </span>
                  <span className="rounded-lg border border-[#C9A05B]/30 bg-white/85 px-2.5 py-1">
                    Doble traición: -1 / -1
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Advance CTA */}
      <footer className="animate-card-in" style={{ '--stagger': 3 }}>
        <button
          type="button"
          onClick={handleAdvance}
          className="flex w-full items-center justify-center gap-2.5 rounded-full bg-stone-900 px-6 py-4 text-sm font-semibold tracking-[0.1em] text-stone-50 uppercase shadow-lg shadow-stone-900/15 transition hover:bg-stone-800 active:scale-[0.98]"
        >
          {isFinalRoundDone ? (
            <>
              <Vault className="h-4 w-4 text-[#E9C988]" strokeWidth={2.2} />
              <span>Abrir la bóveda</span>
            </>
          ) : (
            <>
              <span>
                {nextIsConciliation
                  ? 'Ir a la Conciliación'
                  : 'Siguiente ronda'}
              </span>
              <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
            </>
          )}
        </button>
      </footer>
    </div>
  );
}

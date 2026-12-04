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

export default function RoundSummary() {
  const { currentRound, latestRoundSummary, advanceAfterSummary } = useGame();

  if (!latestRoundSummary) return null;

  const { totalBetrayals, totalVotes } = latestRoundSummary;
  const climate = getRoundClimate(totalBetrayals, totalVotes);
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

  return (
    <div className="flex flex-1 flex-col justify-between gap-4 px-4 pt-14 pb-6">
      {/* Header */}
      <header className="text-center">
        <span className="inline-flex items-center rounded-full bg-white/90 px-4 py-1.5 text-xs font-extrabold tracking-wider text-slate-900 uppercase shadow-sm">
          Fin de la Ronda {currentRound} de {TOTAL_ROUNDS}
        </span>
        <p className="mt-2 text-xs font-bold text-slate-900/75">
          Coloca el teléfono al centro de la mesa
        </p>
      </header>

      {/* Main Anonymous Global Climate Card */}
      <div className="my-auto flex flex-col gap-4">
        <section className="rounded-3xl bg-white px-6 py-7 text-center shadow-xl">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-md">
            <ClimateIcon className="h-8 w-8" strokeWidth={2.2} />
          </div>

          <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-[11px] font-extrabold tracking-widest text-slate-600 uppercase">
            {climate.badge}
          </span>

          <div className="mt-4 text-6xl font-extrabold tracking-tight text-slate-900">
            {totalBetrayals}
          </div>
          <p className="mt-1 text-xs font-bold tracking-wider text-slate-400 uppercase">
            {totalBetrayals === 1
              ? 'traición registrada'
              : 'traiciones registradas'}
          </p>

          <h1 className="mt-4 text-xl font-extrabold text-slate-900">
            {climate.headline}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed font-medium text-slate-600">
            {climate.subline}
          </p>

          {/* Anonymous ratio bar (no individual data leaked) */}
          <div className="mt-5 rounded-2xl bg-slate-50 p-3">
            <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold text-slate-500">
              <span>Clima anónimo de la mesa</span>
              <span>
                {totalBetrayals} de {totalVotes} votos
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-slate-900 transition-all duration-700"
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

        {/* Special Alert before Round 5 (Conciliation) */}
        {nextIsConciliation && (
          <section className="rounded-3xl border-2 border-slate-900 bg-amber-100 p-5 shadow-lg">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-amber-300">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold tracking-wide text-slate-900 uppercase">
                  ¡Se viene la Ronda de la Conciliación!
                </h2>
                <p className="mt-1 text-xs leading-relaxed font-semibold text-slate-800">
                  En la última ronda, <strong>confiar juntos paga +5</strong> y{' '}
                  <strong>traicionar baja a +3</strong>.
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] font-extrabold text-slate-900">
                  <span className="rounded-lg bg-white/90 px-2 py-1">
                    Ambos confían: +5 / +5
                  </span>
                  <span className="rounded-lg bg-white/90 px-2 py-1">
                    Traición: +3 / -3
                  </span>
                  <span className="rounded-lg bg-white/90 px-2 py-1">
                    Ambos traicionan: -1 / -1
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Advance CTA */}
      <footer>
        <button
          type="button"
          onClick={advanceAfterSummary}
          className="flex w-full items-center justify-center gap-2 rounded-3xl bg-slate-900 px-6 py-4 text-base font-extrabold tracking-wide text-white shadow-xl transition active:scale-[0.98]"
        >
          {isFinalRoundDone ? (
            <>
              <Vault className="h-5 w-5" />
              <span>ABRIR LA BÓVEDA</span>
            </>
          ) : (
            <>
              <span>
                {nextIsConciliation
                  ? 'IR A LA RONDA 5 · CONCILIACIÓN'
                  : 'SIGUIENTE RONDA'}
              </span>
              <ArrowRight className="h-5 w-5" />
            </>
          )}
        </button>
      </footer>
    </div>
  );
}

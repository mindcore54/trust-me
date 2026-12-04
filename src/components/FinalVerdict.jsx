import { useMemo, useState } from 'react';
import {
  Crown,
  Handshake,
  HeartHandshake,
  RotateCcw,
  Sparkles,
  Swords,
  Target,
  Trophy,
  Users,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import {
  CONCILIATION_ROUND,
  VOTE,
  formatSignedPoints,
} from '../utils/scoring';

const AWARD_ICONS = {
  mastermind: Crown,
  judas: Swords,
  noble: HeartHandshake,
  magnet: Target,
};

export default function FinalVerdict() {
  const {
    players,
    history,
    finalVerdict,
    playAgainSamePlayers,
    backToSetup,
  } = useGame();

  const [selectedRound, setSelectedRound] = useState(1);

  const playerMap = useMemo(() => {
    const map = {};
    for (const p of players) map[p.id] = p;
    return map;
  }, [players]);

  if (!finalVerdict) return null;

  const { ranking, winners, awards } = finalVerdict;
  const activeRoundData =
    history.find((r) => r.round === selectedRound) || history[0];

  const isTieForFirst = winners.length > 1;

  return (
    <div className="flex flex-1 flex-col gap-5 px-4 pt-12 pb-8">
      {/* Header */}
      <header className="text-center">
        <div className="mx-auto mb-2 inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-1 text-xs font-extrabold tracking-wider text-white uppercase shadow-sm">
          <Trophy className="h-3.5 w-3.5 text-amber-300" />
          Juicio Final · Bóveda Abierta
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          {isTieForFirst
            ? '¡Empate en la cima!'
            : `¡${winners[0]?.player.name} gana!`}
        </h1>
        <p className="mt-1 text-xs font-bold text-slate-700">
          {isTieForFirst
            ? `${winners.map((w) => w.player.name).join(' y ')} empatan con ${winners[0]?.score} pts`
            : `Victoria definitiva con ${winners[0]?.score} puntos tras 5 rondas`}
        </p>
      </header>

      {/* Podium & Complete Ranking */}
      <section className="rounded-3xl bg-white p-5 shadow-lg">
        <h2 className="mb-3 text-xs font-extrabold tracking-wider text-slate-500 uppercase">
          Podio y Ranking Final
        </h2>

        <ol className="space-y-2.5">
          {ranking.map((entry) => {
            const isFirst = entry.rank === 1;
            return (
              <li
                key={entry.player.id}
                className={`flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 ${
                  isFirst
                    ? 'bg-slate-900 text-white shadow-md'
                    : 'border border-slate-100 bg-slate-50 text-slate-900'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                      isFirst
                        ? 'bg-amber-300 text-slate-900'
                        : 'bg-white text-slate-700 ring-1 ring-slate-200'
                    }`}
                  >
                    #{entry.rank}
                  </span>

                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${entry.player.avatarBg} ${entry.player.avatarText}`}
                  >
                    {entry.player.initials}
                  </span>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-extrabold">
                        {entry.player.name}
                      </span>
                      {entry.isTied && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[9px] font-extrabold uppercase ${
                            isFirst
                              ? 'bg-white/20 text-white'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          Empate
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-[11px] font-semibold ${
                        isFirst ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {entry.trustsMade} confianzas · {entry.betrayalsMade}{' '}
                      traiciones
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <span className="text-lg font-extrabold">
                    {entry.score > 0 ? `+${entry.score}` : entry.score}
                  </span>
                  <span
                    className={`ml-0.5 text-[11px] font-bold ${
                      isFirst ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    pts
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Automatic Table Titles */}
      <section className="rounded-3xl bg-white p-5 shadow-lg">
        <h2 className="mb-3 text-xs font-extrabold tracking-wider text-slate-500 uppercase">
          Títulos de la Mesa
        </h2>

        <div className="grid grid-cols-2 gap-2.5">
          {awards.map((award) => {
            const Icon = AWARD_ICONS[award.id] || Trophy;
            return (
              <div
                key={award.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-100 bg-slate-50 p-3.5"
              >
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 text-white">
                      <Icon className="h-4 w-4" strokeWidth={2.3} />
                    </span>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold text-slate-700 ring-1 ring-slate-200">
                      {award.valueLabel}
                    </span>
                  </div>
                  <h3 className="text-xs font-extrabold text-slate-900">
                    {award.title}
                  </h3>
                  <p className="text-[10px] font-semibold text-slate-500">
                    {award.subtitle}
                  </p>
                </div>

                <div className="mt-2.5 border-t border-slate-200/70 pt-2">
                  {award.players.length > 0 ? (
                    <p className="truncate text-xs font-extrabold text-slate-900">
                      {award.players.map((p) => p.name).join(', ')}
                    </p>
                  ) : (
                    <p className="text-xs font-semibold text-slate-400">
                      {award.emptyText}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Truth Matrix (Interactive R1 - R5 Inspector) */}
      <section className="rounded-3xl bg-white p-5 shadow-lg">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-xs font-extrabold tracking-wider text-slate-500 uppercase">
            Matriz de la Verdad
          </h2>
          {activeRoundData && (
            <span className="text-[11px] font-bold text-slate-500">
              {activeRoundData.totalBetrayals}{' '}
              {activeRoundData.totalBetrayals === 1 ? 'traición' : 'traiciones'}
            </span>
          )}
        </div>

        {/* Round Selector Tabs */}
        <div className="mb-3.5 grid grid-cols-5 gap-1.5 rounded-2xl bg-slate-100 p-1">
          {history.map((r) => {
            const active = r.round === selectedRound;
            const isR5 = r.round === CONCILIATION_ROUND;
            return (
              <button
                key={r.round}
                type="button"
                onClick={() => setSelectedRound(r.round)}
                className={`flex items-center justify-center gap-0.5 rounded-xl py-2 text-xs font-extrabold transition ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>R{r.round}</span>
                {isR5 && (
                  <Sparkles
                    className={`h-3 w-3 ${
                      active ? 'text-amber-300' : 'text-amber-500'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {activeRoundData?.isConciliation && (
          <div className="mb-3 flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1.5 text-[11px] font-bold text-amber-900">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>Ronda de la Conciliación (+5 confianza mutua)</span>
          </div>
        )}

        {/* Pair-by-pair Breakdown */}
        {activeRoundData && (
          <div className="space-y-2">
            {activeRoundData.pairs.map((pair) => {
              const pA = playerMap[pair.playerAId];
              const pB = playerMap[pair.playerBId];
              if (!pA || !pB) return null;

              const aBetrayed = pair.voteAB === VOTE.BETRAY;
              const bBetrayed = pair.voteBA === VOTE.BETRAY;

              return (
                <div
                  key={`${pair.playerAId}-${pair.playerBId}`}
                  className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-2xl border border-slate-100 bg-slate-50 px-3 py-2.5"
                >
                  {/* Player A side */}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold ${pA.avatarBg} ${pA.avatarText}`}
                      >
                        {pA.initials}
                      </span>
                      <span className="truncate text-xs font-extrabold text-slate-900">
                        {pA.name}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${
                          aBetrayed
                            ? 'bg-slate-900 text-white'
                            : 'bg-emerald-100 text-emerald-900'
                        }`}
                      >
                        {aBetrayed ? (
                          <Swords className="h-2.5 w-2.5" />
                        ) : (
                          <Handshake className="h-2.5 w-2.5" />
                        )}
                        {aBetrayed ? 'Traicionó' : 'Confió'}
                      </span>
                      <span
                        className={`text-[11px] font-extrabold ${
                          pair.pointsA >= 0
                            ? 'text-emerald-700'
                            : 'text-rose-600'
                        }`}
                      >
                        {formatSignedPoints(pair.pointsA)}
                      </span>
                    </div>
                  </div>

                  {/* Center divider */}
                  <span className="text-[10px] font-extrabold text-slate-300 uppercase">
                    vs
                  </span>

                  {/* Player B side */}
                  <div className="min-w-0 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <span className="truncate text-xs font-extrabold text-slate-900">
                        {pB.name}
                      </span>
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold ${pB.avatarBg} ${pB.avatarText}`}
                      >
                        {pB.initials}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-end gap-1.5">
                      <span
                        className={`text-[11px] font-extrabold ${
                          pair.pointsB >= 0
                            ? 'text-emerald-700'
                            : 'text-rose-600'
                        }`}
                      >
                        {formatSignedPoints(pair.pointsB)}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${
                          bBetrayed
                            ? 'bg-slate-900 text-white'
                            : 'bg-emerald-100 text-emerald-900'
                        }`}
                      >
                        {bBetrayed ? (
                          <Swords className="h-2.5 w-2.5" />
                        ) : (
                          <Handshake className="h-2.5 w-2.5" />
                        )}
                        {bBetrayed ? 'Traicionó' : 'Confió'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Play Again Actions */}
      <footer className="flex flex-col gap-2.5">
        <button
          type="button"
          onClick={playAgainSamePlayers}
          className="flex w-full items-center justify-center gap-2 rounded-3xl bg-slate-900 px-6 py-4 text-sm font-extrabold tracking-wide text-white shadow-xl transition active:scale-[0.98]"
        >
          <RotateCcw className="h-4 w-4" strokeWidth={2.5} />
          <span>JUGAR DE NUEVO (MISMOS JUGADORES)</span>
        </button>

        <button
          type="button"
          onClick={backToSetup}
          className="flex w-full items-center justify-center gap-2 rounded-3xl bg-white px-6 py-3.5 text-sm font-extrabold tracking-wide text-slate-900 shadow-md transition active:scale-[0.98]"
        >
          <Users className="h-4 w-4" strokeWidth={2.4} />
          <span>VOLVER A CONFIGURACIÓN</span>
        </button>
      </footer>
    </div>
  );
}

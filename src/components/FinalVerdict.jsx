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
import { playReveal, playTabSwitch, playTap } from '../utils/sound';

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
    <div className="animate-screen-in flex flex-1 flex-col gap-5 px-5 pt-16 pb-10">
      {/* Dark Vault Masthead */}
      <header className="text-center">
        <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#D4A853]/35 bg-[#D4A853]/12 px-3.5 py-1 text-[10px] font-semibold tracking-[0.2em] text-[#E9C988] uppercase">
          <Trophy className="h-3 w-3" />
          Juicio Final · Bóveda Abierta
        </div>

        <h1 className="font-display animate-number-pop text-4xl leading-tight font-semibold tracking-[-0.02em] text-[#FBF7F0]">
          {isTieForFirst
            ? 'Empate en la cima'
            : `${winners[0]?.player.name} gana`}
        </h1>

        <p className="mt-1.5 text-xs font-medium text-stone-400 tabular-nums">
          {isTieForFirst
            ? `${winners.map((w) => w.player.name).join(' y ')} empatan con ${winners[0]?.score} pts`
            : `Victoria tras 5 rondas con ${winners[0]?.score > 0 ? `+${winners[0]?.score}` : winners[0]?.score} puntos`}
        </p>
      </header>

      {/* Podium & Full Ranking */}
      <section
        className="animate-card-in rounded-[1.75rem] border border-white/10 bg-[#1D1B20]/90 p-5 shadow-2xl backdrop-blur-md"
        style={{ '--stagger': 1 }}
      >
        <h2 className="mb-3.5 text-[10px] font-bold tracking-[0.2em] text-stone-400 uppercase">
          Podio y Ranking Final
        </h2>

        <ol className="space-y-2">
          {ranking.map((entry) => {
            const isFirst = entry.rank === 1;
            return (
              <li
                key={entry.player.id}
                className={`flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 transition ${
                  isFirst
                    ? 'border border-[#D4A853]/40 bg-gradient-to-r from-[#2A251D] to-[#231F1B] text-[#FBF7F0] shadow-md'
                    : 'border border-white/[0.06] bg-white/[0.03] text-stone-200'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums ${
                      isFirst
                        ? 'bg-[#D4A853] text-stone-950'
                        : 'bg-white/[0.07] text-stone-400'
                    }`}
                  >
                    #{entry.rank}
                  </span>

                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tracking-wide ${entry.player.avatarBg} ${entry.player.avatarText}`}
                  >
                    {entry.player.initials}
                  </span>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-display truncate text-[15px] font-semibold">
                        {entry.player.name}
                      </span>
                      {entry.isTied && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold tracking-wider uppercase ${
                            isFirst
                              ? 'bg-[#D4A853]/25 text-[#E9C988]'
                              : 'bg-white/10 text-stone-400'
                          }`}
                        >
                          Empate
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-stone-400 tabular-nums">
                      {entry.trustsMade} confianzas · {entry.betrayalsMade}{' '}
                      traiciones
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right tabular-nums">
                  <span
                    className={`font-display text-xl font-semibold ${
                      isFirst ? 'text-[#E9C988]' : 'text-stone-100'
                    }`}
                  >
                    {entry.score > 0 ? `+${entry.score}` : entry.score}
                  </span>
                  <span className="ml-1 text-[10px] font-semibold text-stone-500 uppercase">
                    pts
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Automatic Table Titles */}
      <section
        className="animate-card-in rounded-[1.75rem] border border-white/10 bg-[#1D1B20]/90 p-5 shadow-2xl backdrop-blur-md"
        style={{ '--stagger': 2 }}
      >
        <h2 className="mb-3.5 text-[10px] font-bold tracking-[0.2em] text-stone-400 uppercase">
          Títulos de la Mesa
        </h2>

        <div className="grid grid-cols-2 gap-2.5">
          {awards.map((award) => {
            const Icon = AWARD_ICONS[award.id] || Trophy;
            const isMastermind = award.id === 'mastermind';
            return (
              <div
                key={award.id}
                className={`flex flex-col justify-between rounded-2xl border p-3.5 ${
                  isMastermind
                    ? 'border-[#D4A853]/30 bg-[#26211A]/80'
                    : 'border-white/[0.07] bg-white/[0.03]'
                }`}
              >
                <div>
                  <div className="mb-2.5 flex items-center justify-between">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                        isMastermind
                          ? 'bg-[#D4A853]/20 text-[#E9C988]'
                          : 'bg-white/[0.08] text-stone-200'
                      }`}
                    >
                      <Icon className="h-4 w-4" strokeWidth={2} />
                    </span>
                    <span className="rounded-full bg-white/[0.07] px-2 py-0.5 text-[10px] font-semibold tabular-nums text-stone-300">
                      {award.valueLabel}
                    </span>
                  </div>
                  <h3 className="font-display text-sm font-semibold text-[#FBF7F0]">
                    {award.title}
                  </h3>
                  <p className="mt-0.5 text-[10px] text-stone-400">
                    {award.subtitle}
                  </p>
                </div>

                <div className="mt-3 border-t border-white/[0.07] pt-2">
                  {award.players.length > 0 ? (
                    <p className="truncate text-xs font-semibold text-stone-100">
                      {award.players.map((p) => p.name).join(', ')}
                    </p>
                  ) : (
                    <p className="text-xs text-stone-500">{award.emptyText}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Truth Matrix (Interactive R1 - R5 Inspector) */}
      <section
        className="animate-card-in rounded-[1.75rem] border border-white/10 bg-[#1D1B20]/90 p-5 shadow-2xl backdrop-blur-md"
        style={{ '--stagger': 3 }}
      >
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <h2 className="text-[10px] font-bold tracking-[0.2em] text-stone-400 uppercase">
            Matriz de la Verdad
          </h2>
          {activeRoundData && (
            <span className="text-[11px] font-medium text-stone-400 tabular-nums">
              {activeRoundData.totalBetrayals}{' '}
              {activeRoundData.totalBetrayals === 1 ? 'traición' : 'traiciones'}
            </span>
          )}
        </div>

        {/* Round Selector Tabs */}
        <div className="mb-3.5 grid grid-cols-5 gap-1 rounded-2xl bg-black/35 p-1">
          {history.map((r) => {
            const active = r.round === selectedRound;
            const isR5 = r.round === CONCILIATION_ROUND;
            return (
              <button
                key={r.round}
                type="button"
                onClick={() => {
                  playTabSwitch();
                  setSelectedRound(r.round);
                }}
                className={`flex items-center justify-center gap-0.5 rounded-xl py-2 text-xs font-semibold tabular-nums transition ${
                  active
                    ? 'bg-[#FBF7F0] text-stone-950 shadow-sm'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                <span>R{r.round}</span>
                {isR5 && (
                  <Sparkles
                    className={`h-2.5 w-2.5 ${
                      active ? 'text-[#A6741F]' : 'text-[#D4A853]'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {activeRoundData?.isConciliation && (
          <div className="mb-3 flex items-center gap-1.5 rounded-xl border border-[#D4A853]/25 bg-[#D4A853]/10 px-3 py-1.5 text-[11px] font-medium text-[#E9C988]">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>Ronda de la Conciliación (+5 por confianza mutua)</span>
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
                  className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-2xl border border-white/[0.06] bg-white/[0.03] px-3 py-2.5"
                >
                  {/* Player A */}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${pA.avatarBg} ${pA.avatarText}`}
                      >
                        {pA.initials}
                      </span>
                      <span className="truncate text-xs font-semibold text-stone-100">
                        {pA.name}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                          aBetrayed
                            ? 'bg-rose-400/18 text-rose-200'
                            : 'bg-emerald-400/15 text-emerald-200'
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
                        className={`text-[11px] font-bold tabular-nums ${
                          pair.pointsA >= 0
                            ? 'text-[#E9C988]'
                            : 'text-rose-300'
                        }`}
                      >
                        {formatSignedPoints(pair.pointsA)}
                      </span>
                    </div>
                  </div>

                  {/* Divider */}
                  <span className="font-display text-[11px] italic text-stone-600">
                    vs
                  </span>

                  {/* Player B */}
                  <div className="min-w-0 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <span className="truncate text-xs font-semibold text-stone-100">
                        {pB.name}
                      </span>
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${pB.avatarBg} ${pB.avatarText}`}
                      >
                        {pB.initials}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-end gap-1.5">
                      <span
                        className={`text-[11px] font-bold tabular-nums ${
                          pair.pointsB >= 0
                            ? 'text-[#E9C988]'
                            : 'text-rose-300'
                        }`}
                      >
                        {formatSignedPoints(pair.pointsB)}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                          bBetrayed
                            ? 'bg-rose-400/18 text-rose-200'
                            : 'bg-emerald-400/15 text-emerald-200'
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
      <footer className="animate-card-in flex flex-col gap-2.5" style={{ '--stagger': 4 }}>
        <button
          type="button"
          onClick={() => {
            playReveal();
            playAgainSamePlayers();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#FBF7F0] px-6 py-4 text-xs font-bold tracking-[0.12em] text-stone-950 uppercase shadow-lg transition hover:bg-white active:scale-[0.98]"
        >
          <RotateCcw className="h-4 w-4" strokeWidth={2.2} />
          <span>Jugar de nuevo · Mismo grupo</span>
        </button>

        <button
          type="button"
          onClick={() => {
            playTap();
            backToSetup();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-6 py-3.5 text-xs font-semibold tracking-[0.12em] text-stone-200 uppercase transition hover:bg-white/[0.1] active:scale-[0.98]"
        >
          <Users className="h-4 w-4" strokeWidth={2} />
          <span>Cambiar jugadores</span>
        </button>
      </footer>
    </div>
  );
}

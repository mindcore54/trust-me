import { useEffect, useState } from 'react';
import {
  Check,
  Eye,
  EyeOff,
  Handshake,
  Sparkles,
  Swords,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import {
  CONCILIATION_ROUND,
  VOTE,
  formatSignedPoints,
} from '../utils/scoring';
import {
  playConfirm,
  playInboxPeek,
  playVoteTap,
} from '../utils/sound';

export default function VotingScreen() {
  const {
    currentRound,
    currentPlayer,
    currentRivals,
    showPrivateScore,
    getPrivateInbox,
    submitPlayerVotes,
  } = useGame();

  const [selections, setSelections] = useState({});
  const [inboxVisible, setInboxVisible] = useState(false);

  useEffect(() => {
    setSelections({});
    setInboxVisible(false);
  }, [currentPlayer?.id, currentRound]);

  if (!currentPlayer) return null;

  const isConciliation = currentRound === CONCILIATION_ROUND;
  const inbox =
    showPrivateScore && currentRound >= 2
      ? getPrivateInbox(currentPlayer.id)
      : null;

  const rivalCount = currentRivals.length;
  const votedCount = Object.keys(selections).length;
  const allVoted = rivalCount > 0 && votedCount === rivalCount;

  const handleVote = (rivalId, choice) => {
    // Anti-Spy Audio: identical neutral sound for TRUST and BETRAY
    playVoteTap();
    setSelections((prev) => ({
      ...prev,
      [rivalId]: choice,
    }));
  };

  const handleToggleInbox = () => {
    playInboxPeek();
    setInboxVisible((v) => !v);
  };

  const handleConfirm = () => {
    if (!allVoted) return;
    playConfirm();
    submitPlayerVotes(currentPlayer.id, selections);
  };

  // Dynamic compact sizing so 3, 4, or 5 rivals ALWAYS fit within 100dvh with zero scroll
  const isCompact = rivalCount >= 5;
  const listGapClass =
    rivalCount >= 5 ? 'gap-2' : rivalCount === 4 ? 'gap-2.5' : 'gap-3.5';
  const cardPaddingClass = isCompact
    ? 'rounded-2xl px-3.5 py-2'
    : 'rounded-[1.35rem] px-4 py-2.5';
  const btnHeightClass = isCompact ? 'h-8' : 'h-9';

  const betrayalText = (count) => {
    if (count === 0) return '0 te traicionaron';
    if (count === 1) return '1 te traicionó';
    return `${count} te traicionaron`;
  };

  return (
    <div className="animate-screen-in flex h-[100dvh] flex-col justify-between overflow-hidden px-4 py-3">
      {/* Compact Header (right padding clears floating audio+fullscreen pill) */}
      <header className="shrink-0 pr-24">
        <div className="flex items-center gap-2">
          {isConciliation ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-stone-900 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.12em] text-[#E9C988] uppercase">
              <Sparkles className="h-2.5 w-2.5" />
              Ronda Final · Conciliación
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full border border-stone-900/10 bg-[#FFFCF8]/85 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.16em] text-stone-600 uppercase">
              Ronda {currentRound}
            </span>
          )}
          <span className="text-[11px] font-medium text-stone-500">
            Decisión privada
          </span>
        </div>

        <h1 className="font-display mt-0.5 truncate text-[1.45rem] leading-tight font-semibold tracking-[-0.015em] text-stone-900">
          Turno de {currentPlayer.name}
        </h1>
      </header>

      {/* Discrete Private Inbox Pill (hidden by default, Round 2+) */}
      {inbox && (
        <div className="mt-1.5 shrink-0">
          <button
            type="button"
            onClick={handleToggleInbox}
            className="flex w-full items-center justify-between gap-2 rounded-2xl border border-stone-900/8 bg-[#FFFCF8]/85 px-3.5 py-2 text-left text-xs shadow-2xs backdrop-blur-sm transition hover:bg-[#FFFCF8] active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-2">
              {inboxVisible ? (
                <EyeOff className="h-3.5 w-3.5 shrink-0 text-stone-500" strokeWidth={2} />
              ) : (
                <Eye className="h-3.5 w-3.5 shrink-0 text-stone-500" strokeWidth={2} />
              )}
              {inboxVisible ? (
                <span className="truncate text-[11px] font-semibold tabular-nums text-stone-800">
                  Puntaje: {inbox.totalScore} pts · Anterior:{' '}
                  {formatSignedPoints(inbox.lastRoundDelta)} pts (
                  {betrayalText(inbox.lastRoundBetrayalsReceived)})
                </span>
              ) : (
                <span className="text-xs font-medium text-stone-500">
                  Buzón privado oculto · Toca para ver
                </span>
              )}
            </div>
            <span className="shrink-0 rounded-full bg-stone-900/[0.06] px-2 py-0.5 text-[10px] font-semibold text-stone-600">
              {inboxVisible ? 'Ocultar' : 'Ver'}
            </span>
          </button>
        </div>
      )}

      {/* Rival Cards — 2 Columns (Left: Avatar+Name, Right: Vertical TRUST / BETRAY) */}
      <section
        aria-label="Decisiones por rival"
        className={`my-2 flex min-h-0 flex-1 flex-col justify-center ${listGapClass}`}
      >
        {currentRivals.map((rival) => {
          const choice = selections[rival.id];
          const isTrust = choice === VOTE.TRUST;
          const isBetray = choice === VOTE.BETRAY;

          return (
            <div
              key={rival.id}
              className={`surface-paper flex items-center justify-between gap-3 ${cardPaddingClass}`}
            >
              {/* Left Column: Avatar + Rival Name */}
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold tracking-wide ring-1 ${rival.avatarBg} ${rival.avatarText} ${rival.avatarRing}`}
                >
                  {rival.initials}
                </span>
                <div className="min-w-0">
                  <p className="font-display truncate text-[17px] leading-snug font-semibold text-stone-900">
                    {rival.name}
                  </p>
                </div>
              </div>

              {/* Right Column: Vertically Stacked Neutral Anti-Spy Buttons */}
              <div className="flex w-36 shrink-0 flex-col gap-1.5">
                <button
                  type="button"
                  aria-pressed={isTrust}
                  onClick={() => handleVote(rival.id, VOTE.TRUST)}
                  className={`flex ${btnHeightClass} w-full items-center justify-center gap-1.5 rounded-xl text-[11px] font-bold tracking-[0.08em] uppercase transition-all duration-150 select-none active:scale-[0.97] ${
                    isTrust
                      ? 'border border-stone-900 bg-stone-900 text-stone-50 shadow-sm'
                      : 'border border-stone-900/12 bg-white text-stone-400 hover:border-stone-900/25 hover:text-stone-600'
                  }`}
                >
                  <Handshake className="h-3.5 w-3.5 shrink-0" strokeWidth={2.1} />
                  <span>Confío</span>
                </button>

                <button
                  type="button"
                  aria-pressed={isBetray}
                  onClick={() => handleVote(rival.id, VOTE.BETRAY)}
                  className={`flex ${btnHeightClass} w-full items-center justify-center gap-1.5 rounded-xl text-[11px] font-bold tracking-[0.08em] uppercase transition-all duration-150 select-none active:scale-[0.97] ${
                    isBetray
                      ? 'border border-stone-900 bg-stone-900 text-stone-50 shadow-sm'
                      : 'border border-stone-900/12 bg-white text-stone-400 hover:border-stone-900/25 hover:text-stone-600'
                  }`}
                >
                  <Swords className="h-3.5 w-3.5 shrink-0" strokeWidth={2.1} />
                  <span>Traiciono</span>
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* Fixed Footer */}
      <footer className="shrink-0 pt-1">
        <p className="mb-1.5 text-center text-[11px] font-medium text-stone-500">
          Toca cualquier opción para cambiar antes de sellar
        </p>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={!allVoted}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-stone-900 px-5 py-3.5 text-xs font-semibold tracking-[0.12em] text-stone-50 uppercase shadow-lg shadow-stone-900/15 transition hover:bg-stone-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-30"
        >
          <Check className="h-4 w-4 shrink-0" strokeWidth={2.4} />
          <span>
            {allVoted
              ? 'Confirmar decisiones'
              : `Elige por todos (${votedCount}/${rivalCount})`}
          </span>
        </button>
      </footer>
    </div>
  );
}

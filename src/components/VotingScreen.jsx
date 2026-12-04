import { useEffect, useState } from 'react';
import {
  CheckCircle2,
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

  // Reset local state whenever player or round changes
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
  const allVoted =
    rivalCount > 0 && Object.keys(selections).length === rivalCount;

  const handleVote = (rivalId, choice) => {
    setSelections((prev) => ({
      ...prev,
      [rivalId]: choice,
    }));
  };

  const handleConfirm = () => {
    if (!allVoted) return;
    submitPlayerVotes(currentPlayer.id, selections);
  };

  // Dynamic compact sizing so 3, 4, or 5 rivals ALWAYS fit within 100dvh without scroll
  const isCompact = rivalCount >= 5;
  const listGapClass =
    rivalCount >= 5 ? 'gap-2' : rivalCount === 4 ? 'gap-2.5' : 'gap-3.5';
  const cardPaddingClass = isCompact
    ? 'rounded-2xl px-3.5 py-2'
    : 'rounded-3xl px-4 py-2.5';
  const btnHeightClass = isCompact ? 'h-8' : 'h-9';

  const betrayalText = (count) => {
    if (count === 0) return '0 te traicionaron';
    if (count === 1) return '1 te traicionó';
    return `${count} te traicionaron`;
  };

  return (
    <div className="flex h-[100dvh] flex-col justify-between overflow-hidden px-3.5 py-3">
      {/* Compact Header (right padding avoids overlapping top-right fullscreen button) */}
      <header className="shrink-0 pr-12">
        <div className="flex items-center gap-2">
          {isConciliation ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-amber-300 uppercase">
              <Sparkles className="h-3 w-3" />
              RONDA FINAL · CONCILIACIÓN
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-slate-900 uppercase shadow-xs">
              RONDA {currentRound}
            </span>
          )}
          <span className="text-[11px] font-bold text-slate-900/70">
            Elige en secreto
          </span>
        </div>
        <h1 className="mt-0.5 truncate text-xl font-extrabold tracking-tight text-slate-900">
          Turno de {currentPlayer.name}
        </h1>
      </header>

      {/* Discrete Private Inbox Pill (hidden by default, Round 2+) */}
      {inbox && (
        <div className="mt-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setInboxVisible((v) => !v)}
            className="flex w-full items-center justify-between gap-2 rounded-2xl bg-white/90 px-3.5 py-2 text-left text-xs font-bold text-slate-900 shadow-sm ring-1 ring-slate-900/5 transition active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-2">
              {inboxVisible ? (
                <EyeOff className="h-3.5 w-3.5 shrink-0 text-slate-600" />
              ) : (
                <Eye className="h-3.5 w-3.5 shrink-0 text-slate-600" />
              )}
              {inboxVisible ? (
                <span className="truncate text-[11px] font-bold text-slate-900">
                  Tu puntaje: {inbox.totalScore} pts · Ronda anterior:{' '}
                  {formatSignedPoints(inbox.lastRoundDelta)} pts (
                  {betrayalText(inbox.lastRoundBetrayalsReceived)})
                </span>
              ) : (
                <span className="text-xs font-bold text-slate-600">
                  Buzón privado oculto · Toca para ver
                </span>
              )}
            </div>
            <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-extrabold text-slate-600">
              {inboxVisible ? 'Ocultar' : 'Ver'}
            </span>
          </button>
        </div>
      )}

      {/* Stacked Rival Cards — 2 Columns (Left: Avatar+Name, Right: Vertical TRUST / BETRAY) */}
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
              className={`flex items-center justify-between gap-3 bg-white shadow-md ${cardPaddingClass}`}
            >
              {/* Left Column: Avatar + Rival Name */}
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${rival.avatarBg} ${rival.avatarText}`}
                >
                  {rival.initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-base font-extrabold text-slate-900">
                    {rival.name}
                  </p>
                </div>
              </div>

              {/* Right Column: Vertically Stacked Anti-Spy Neutral Buttons */}
              <div className="flex w-36 shrink-0 flex-col gap-1.5">
                <button
                  type="button"
                  aria-pressed={isTrust}
                  onClick={() => handleVote(rival.id, VOTE.TRUST)}
                  className={`flex ${btnHeightClass} w-full items-center justify-center gap-1.5 rounded-xl text-xs font-extrabold tracking-wide transition select-none active:scale-[0.97] ${
                    isTrust
                      ? 'border border-slate-900 bg-slate-900 text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <Handshake className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} />
                  <span>CONFÍO</span>
                </button>

                <button
                  type="button"
                  aria-pressed={isBetray}
                  onClick={() => handleVote(rival.id, VOTE.BETRAY)}
                  className={`flex ${btnHeightClass} w-full items-center justify-center gap-1.5 rounded-xl text-xs font-extrabold tracking-wide transition select-none active:scale-[0.97] ${
                    isBetray
                      ? 'border border-slate-900 bg-slate-900 text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <Swords className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} />
                  <span>TRAICIONO</span>
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* Fixed Footer */}
      <footer className="shrink-0 pt-1">
        <p className="mb-1.5 text-center text-[11px] font-bold text-slate-900/70">
          Toca para cambiar antes de confirmar
        </p>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={!allVoted}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3.5 text-sm font-extrabold tracking-wide text-white shadow-xl transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-35"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2.5} />
          <span>
            {allVoted
              ? 'CONFIRMAR DECISIONES'
              : `ELIGE POR TODOS (${Object.keys(selections).length}/${rivalCount})`}
          </span>
        </button>
      </footer>
    </div>
  );
}

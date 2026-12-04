import { useEffect, useState } from 'react';
import { Eye, EyeOff, Handshake, Swords } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { CONCILIATION_ROUND, VOTE, formatSignedPoints } from '../utils/scoring';
import { playConfirm, playInboxPeek, playVoteTap } from '../utils/sound';
import { Avatar, GameButton, Pill } from './ui';

/**
 * ANTI-SPY RULES (do not change):
 * - CONFÍO on top, TRAICIONO below, stacked in the right column → thumb only moves vertically.
 * - Both buttons share the exact same selected style (ink fill + sunken) and the same sound.
 */
function VoteButton({ selected, onClick, icon: Icon, label, height }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`btn-3d-sm font-display flex w-full items-center justify-center gap-1.5 rounded-xl text-[15px] font-semibold tracking-wide ${height} ${
        selected
          ? 'is-pressed bg-ink text-white [--edge:#0E0820]'
          : 'bg-mist text-ink/45 [--edge:#DCD7EA]'
      }`}
    >
      <Icon className="h-4 w-4 shrink-0" strokeWidth={2.5} />
      {label}
    </button>
  );
}

export default function VotingScreen() {
  const { currentRound, currentPlayer, currentRivals, showPrivateScore, getPrivateInbox, submitPlayerVotes } =
    useGame();

  const [selections, setSelections] = useState({});
  const [inboxVisible, setInboxVisible] = useState(false);

  useEffect(() => {
    setSelections({});
    setInboxVisible(false);
  }, [currentPlayer?.id, currentRound]);

  if (!currentPlayer) return null;

  const isConciliation = currentRound === CONCILIATION_ROUND;
  const inbox = showPrivateScore && currentRound >= 2 ? getPrivateInbox(currentPlayer.id) : null;

  const rivalCount = currentRivals.length;
  const votedCount = Object.keys(selections).length;
  const allVoted = rivalCount > 0 && votedCount === rivalCount;

  const vote = (rivalId, choice) => {
    playVoteTap();
    setSelections((prev) => ({ ...prev, [rivalId]: choice }));
  };

  // Density so 3–5 rivals always fit in 100dvh without scrolling
  const dense = rivalCount >= 5;
  const btnHeight = dense ? 'h-[34px]' : 'h-[38px]';
  const gap = dense ? 'gap-2.5' : rivalCount === 4 ? 'gap-3' : 'gap-4';
  const avatarSize = dense ? 42 : 48;

  const betrayalText = (n) => (n === 0 ? 'nadie te traicionó' : n === 1 ? '1 te traicionó' : `${n} te traicionaron`);

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden px-4 pt-3 pb-4">
      {/* Header (right padding clears floating controls) */}
      <header className="animate-rise shrink-0 pr-[100px]">
        {isConciliation ? (
          <Pill tone="ink">✨ Ronda final</Pill>
        ) : (
          <Pill>Ronda {currentRound}</Pill>
        )}
        <h1 className="font-display text-lift mt-1.5 truncate text-[28px] leading-tight font-bold">
          Turno de {currentPlayer.name}
        </h1>
        <p className="text-sm font-bold text-white/75">Elige en secreto para cada jugador</p>
      </header>

      {/* Private inbox (hidden by default) */}
      {inbox && (
        <button
          type="button"
          onClick={() => {
            playInboxPeek();
            setInboxVisible((v) => !v);
          }}
          className="mt-2.5 flex w-full shrink-0 items-center gap-2.5 rounded-2xl bg-black/15 px-3.5 py-2.5 text-left ring-1 ring-white/15 backdrop-blur-sm transition active:scale-[0.99]"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/20">
            {inboxVisible ? (
              <EyeOff className="h-4 w-4" strokeWidth={2.5} />
            ) : (
              <Eye className="h-4 w-4" strokeWidth={2.5} />
            )}
          </span>
          {inboxVisible ? (
            <span className="min-w-0 flex-1 text-[13px] leading-tight font-bold">
              <span className="font-display text-base">{inbox.totalScore} pts</span>
              <span className="text-white/75">
                {' '}
                · Ronda anterior {formatSignedPoints(inbox.lastRoundDelta)} ({betrayalText(inbox.lastRoundBetrayalsReceived)})
              </span>
            </span>
          ) : (
            <span className="flex-1 text-sm font-bold text-white/80">Tu buzón privado · toca para ver</span>
          )}
        </button>
      )}

      {/* Rival cards */}
      <section aria-label="Decisiones por rival" className={`flex min-h-0 flex-1 flex-col justify-center py-3 ${gap}`}>
        {currentRivals.map((rival, i) => {
          const choice = selections[rival.id];
          return (
            <div
              key={rival.id}
              className="card animate-rise flex items-center justify-between gap-3 rounded-[1.4rem] py-2.5 pr-2.5 pl-3 text-ink"
              style={{ animationDelay: `${60 + i * 50}ms` }}
            >
              <div className="flex min-w-0 items-center gap-3">
                <Avatar player={rival} size={avatarSize} />
                <span className="font-display truncate text-[19px] font-semibold">{rival.name}</span>
              </div>
              <div className="flex w-36 shrink-0 flex-col gap-1.5">
                <VoteButton
                  selected={choice === VOTE.TRUST}
                  onClick={() => vote(rival.id, VOTE.TRUST)}
                  icon={Handshake}
                  label="Confío"
                  height={btnHeight}
                />
                <VoteButton
                  selected={choice === VOTE.BETRAY}
                  onClick={() => vote(rival.id, VOTE.BETRAY)}
                  icon={Swords}
                  label="Traiciono"
                  height={btnHeight}
                />
              </div>
            </div>
          );
        })}
      </section>

      {/* Footer */}
      <footer className="shrink-0">
        <div className="mb-2.5 flex items-center justify-center gap-1.5">
          {currentRivals.map((r) => (
            <span
              key={r.id}
              className={`h-2 rounded-full transition-all duration-300 ${
                selections[r.id] ? 'w-6 bg-white' : 'w-2 bg-white/35'
              }`}
            />
          ))}
        </div>
        <GameButton
          size="md"
          disabled={!allVoted}
          onClick={() => {
            if (!allVoted) return;
            playConfirm();
            submitPlayerVotes(currentPlayer.id, selections);
          }}
        >
          {allVoted ? 'Confirmar decisiones' : `Elige por todos (${votedCount}/${rivalCount})`}
        </GameButton>
        <p className="mt-2 text-center text-xs font-bold text-white/65">
          Puedes cambiar cualquier voto antes de confirmar
        </p>
      </footer>
    </div>
  );
}

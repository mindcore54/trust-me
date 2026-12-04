import { useMemo, useState } from 'react';
import { useGame } from '../context/GameContext';
import { CONCILIATION_ROUND, VOTE, formatSignedPoints } from '../utils/scoring';
import { playReveal, playTabSwitch, playTap } from '../utils/sound';
import Confetti from './Confetti';
import { Avatar, GameButton, Pill } from './ui';

const AWARD_STYLE = {
  mastermind: { emoji: '🧠', bg: '#FFC83D', edge: '#D99A1E' },
  judas: { emoji: '🗡️', bg: '#FF8FA3', edge: '#D9637A' },
  noble: { emoji: '😇', bg: '#7FE0B5', edge: '#4DB98C' },
  magnet: { emoji: '🎯', bg: '#B9A6FF', edge: '#8E77E0' },
};

const PODIUM = {
  1: { height: 'h-28', bg: '#FFC83D', edge: '#D99A1E' },
  2: { height: 'h-20', bg: '#E4E0F0', edge: '#BDB6D6' },
  3: { height: 'h-14', bg: '#FFB98A', edge: '#D98E5C' },
};

const scoreLabel = (s) => (s > 0 ? `+${s}` : `${s}`);

function PodiumColumn({ entry, place }) {
  if (!entry) return <div className="flex-1" />;
  const style = PODIUM[place];
  const isTop = entry.rank === 1;
  return (
    <div className="animate-rise flex flex-1 flex-col items-center" style={{ animationDelay: `${(3 - place) * 150 + 200}ms` }}>
      <div className="relative mb-2">
        {isTop && <span className="animate-float absolute -top-6 left-1/2 -translate-x-1/2 text-2xl">👑</span>}
        <Avatar player={entry.player} size={place === 1 ? 64 : 52} className="ring-4 ring-white/20" />
      </div>
      <span className="font-display max-w-full truncate px-1 text-[15px] font-semibold">{entry.player.name}</span>
      <span className="mb-2 text-sm font-extrabold text-white/70 tabular-nums">{scoreLabel(entry.score)} pts</span>
      <div
        className={`font-display flex w-full items-start justify-center rounded-t-2xl pt-2 text-3xl font-bold text-ink ${style.height}`}
        style={{ backgroundColor: style.bg, boxShadow: `inset 0 -6px 0 ${style.edge}` }}
      >
        {entry.rank}
      </div>
    </div>
  );
}

export default function FinalVerdict() {
  const { players, history, finalVerdict, playAgainSamePlayers, backToSetup } = useGame();
  const [selectedRound, setSelectedRound] = useState(1);

  const playerMap = useMemo(() => Object.fromEntries(players.map((p) => [p.id, p])), [players]);

  if (!finalVerdict) return null;

  const { ranking, winners, awards } = finalVerdict;
  const roundData = history.find((r) => r.round === selectedRound) || history[0];
  const tie = winners.length > 1;

  return (
    <div className="flex flex-1 flex-col gap-5 px-5 pt-16 pb-10">
      <Confetti />

      {/* Title */}
      <header className="animate-pop text-center">
        <Pill tone="sun">🏆 Juicio final</Pill>
        <h1 className="font-display text-lift mt-3 text-[40px] leading-[1.05] font-bold">
          {tie ? '¡Empate en la cima!' : `¡${winners[0]?.player.name} gana!`}
        </h1>
        <p className="mt-1 text-sm font-bold text-white/70">
          {tie
            ? `${winners.map((w) => w.player.name).join(' y ')} con ${scoreLabel(winners[0]?.score)} pts`
            : 'La mente más fría de la mesa'}
        </p>
      </header>

      {/* Podium */}
      <section className="flex items-end gap-2 px-1 pt-6">
        <PodiumColumn entry={ranking[1]} place={2} />
        <PodiumColumn entry={ranking[0]} place={1} />
        <PodiumColumn entry={ranking[2]} place={3} />
      </section>

      {/* Full ranking */}
      <section className="card animate-rise -mt-5 rounded-3xl p-3 text-ink" style={{ animationDelay: '500ms' }}>
        <ol className="flex flex-col gap-1.5">
          {ranking.map((e) => (
            <li
              key={e.player.id}
              className={`flex items-center gap-3 rounded-2xl px-3 py-2 ${e.rank === 1 ? 'bg-sun/25' : 'bg-mist'}`}
            >
              <span className="font-display w-6 text-center text-lg font-bold text-ink-soft">{e.rank}</span>
              <Avatar player={e.player} size={36} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="font-display truncate text-base font-semibold">{e.player.name}</span>
                  {e.isTied && (
                    <span className="rounded-full bg-white px-1.5 py-0.5 text-[10px] font-extrabold text-ink-soft uppercase">
                      Empate
                    </span>
                  )}
                </div>
                <p className="text-xs font-bold text-ink-soft">
                  🤝 {e.trustsMade} · 🔪 {e.betrayalsMade}
                </p>
              </div>
              <span className="font-display text-xl font-bold tabular-nums">{scoreLabel(e.score)}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Awards */}
      <section className="animate-rise" style={{ animationDelay: '650ms' }}>
        <h2 className="font-display mb-3 px-1 text-xl font-semibold">Premios de la mesa</h2>
        <div className="grid grid-cols-2 gap-3">
          {awards.map((a, i) => {
            const s = AWARD_STYLE[a.id];
            return (
              <div
                key={a.id}
                className="animate-pop rounded-3xl p-3.5 text-ink"
                style={{ backgroundColor: s.bg, boxShadow: `0 5px 0 ${s.edge}`, animationDelay: `${750 + i * 90}ms` }}
              >
                <div className="flex items-start justify-between">
                  <span className="text-3xl">{s.emoji}</span>
                  <span className="rounded-full bg-white/60 px-2 py-0.5 text-[11px] font-extrabold tabular-nums">
                    {a.valueLabel}
                  </span>
                </div>
                <h3 className="font-display mt-2 text-[17px] leading-tight font-bold">{a.title}</h3>
                <p className="text-[11px] font-bold text-ink/65">{a.subtitle}</p>
                <p className="font-display mt-2 truncate text-[15px] font-semibold">
                  {a.players.length ? a.players.map((p) => p.name).join(', ') : a.emptyText}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Truth matrix */}
      <section className="card animate-rise rounded-3xl p-4 text-ink" style={{ animationDelay: '800ms' }}>
        <div className="mb-3 flex items-center justify-between px-1">
          <h2 className="font-display text-xl font-semibold">🔍 La verdad</h2>
          {roundData && (
            <span className="text-sm font-extrabold text-ink-soft tabular-nums">
              🔪 {roundData.totalBetrayals}
            </span>
          )}
        </div>

        <div className="grid grid-cols-5 gap-1 rounded-2xl bg-mist p-1">
          {history.map((r) => (
            <button
              key={r.round}
              type="button"
              onClick={() => {
                playTabSwitch();
                setSelectedRound(r.round);
              }}
              className={`font-display rounded-xl py-2 text-[15px] font-semibold transition ${
                r.round === selectedRound ? 'bg-ink text-white shadow-[0_2px_0_#0E0820]' : 'text-ink-soft'
              }`}
            >
              R{r.round}
              {r.round === CONCILIATION_ROUND && '✨'}
            </button>
          ))}
        </div>

        {roundData && (
          <div className="mt-3 flex flex-col gap-2">
            {roundData.pairs.map((pair) => {
              const a = playerMap[pair.playerAId];
              const b = playerMap[pair.playerBId];
              if (!a || !b) return null;
              const side = (player, voted, pts, alignRight) => {
                const betrayed = voted === VOTE.BETRAY;
                return (
                  <div className={`flex min-w-0 flex-1 items-center gap-2 ${alignRight ? 'flex-row-reverse text-right' : ''}`}>
                    <Avatar player={player} size={32} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold">{player.name}</p>
                      <p className={`text-xs font-extrabold ${betrayed ? 'text-berry' : 'text-jade'}`}>
                        {betrayed ? '🔪 Traicionó' : '🤝 Confió'}{' '}
                        <span className="tabular-nums">{formatSignedPoints(pts)}</span>
                      </p>
                    </div>
                  </div>
                );
              };
              return (
                <div key={`${pair.playerAId}-${pair.playerBId}`} className="flex items-center gap-2 rounded-2xl bg-mist px-2.5 py-2">
                  {side(a, pair.voteAB, pair.pointsA, false)}
                  <span className="font-display shrink-0 text-xs font-bold text-ink-soft/50">VS</span>
                  {side(b, pair.voteBA, pair.pointsB, true)}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <footer className="flex flex-col gap-3">
        <GameButton
          onClick={() => {
            playReveal();
            playAgainSamePlayers();
          }}
        >
          🔁 Revancha
        </GameButton>
        <GameButton
          variant="ghost"
          size="md"
          onClick={() => {
            playTap();
            backToSetup();
          }}
        >
          Cambiar jugadores
        </GameButton>
      </footer>
    </div>
  );
}

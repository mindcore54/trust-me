import { Check } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { CONCILIATION_ROUND } from '../utils/scoring';
import { playReveal } from '../utils/sound';
import { Avatar, GameButton, Pill } from './ui';

export default function TurnCurtain() {
  const { currentRound, totalRounds, turnIndex, roundTurnOrder, currentPlayer, revealVoting } =
    useGame();

  if (!currentPlayer) return null;
  const isConciliation = currentRound === CONCILIATION_ROUND;

  return (
    <div className="flex flex-1 flex-col px-5 pt-16 pb-7">
      {/* Round + turn tracker */}
      <header className="animate-rise flex flex-col items-center gap-3">
        {isConciliation ? (
          <Pill tone="ink">✨ Ronda final · Conciliación</Pill>
        ) : (
          <Pill>
            Ronda {currentRound} de {totalRounds}
          </Pill>
        )}

        <div className="flex items-center gap-1.5" aria-label={`Turno ${turnIndex + 1} de ${roundTurnOrder.length}`}>
          {roundTurnOrder.map((p, idx) => {
            const done = idx < turnIndex;
            const current = idx === turnIndex;
            return (
              <div key={p.id} className="relative">
                <Avatar
                  player={p}
                  size={current ? 34 : 28}
                  className={`transition-all ${current ? 'ring-[3px] ring-sun' : done ? 'opacity-45' : 'opacity-80'}`}
                />
                {done && (
                  <span className="absolute -right-1 -bottom-1 flex h-4 w-4 items-center justify-center rounded-full bg-white text-ink">
                    <Check className="h-2.5 w-2.5" strokeWidth={4} />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </header>

      {/* Hand-off card */}
      <section className="flex flex-1 flex-col items-center justify-center py-6">
        <div className="card animate-pop relative w-full rounded-[2rem] px-6 pt-16 pb-7 text-center text-ink">
          <div className="absolute -top-14 left-1/2 -translate-x-1/2">
            <div className="animate-float rounded-full bg-white p-2 shadow-[0_6px_0_rgba(20,10,50,0.14)]">
              <Avatar player={currentPlayer} size={104} />
            </div>
          </div>

          <p className="text-sm font-extrabold tracking-widest text-ink-soft uppercase">
            Pasa el teléfono a
          </p>
          <h1 className="font-display mt-1 text-[44px] leading-tight font-bold break-words">
            {currentPlayer.name}
          </h1>

          <div className="relative mx-auto mt-5 w-fit max-w-full rounded-2xl bg-mist px-4 py-3 text-sm font-bold text-ink-soft">
            🗣️ Negocien, prometan o amenacen antes de revelar
          </div>

          {isConciliation && (
            <div className="mt-3 rounded-2xl bg-sun/25 px-4 py-2.5 text-sm font-bold text-ink">
              Confiar juntos paga <b>+5</b> · Traicionar paga <b>+3</b>
            </div>
          )}
        </div>
      </section>

      <footer className="animate-rise" style={{ animationDelay: '120ms' }}>
        <GameButton
          onClick={() => {
            playReveal();
            revealVoting();
          }}
        >
          <span className="truncate">Soy {currentPlayer.name}, revelar</span>
          <span aria-hidden="true">👀</span>
        </GameButton>
        <p className="mt-3 text-center text-xs font-bold text-white/70">
          Que nadie más mire la pantalla
        </p>
      </footer>
    </div>
  );
}

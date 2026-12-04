import { useEffect, useState } from 'react';
import { useGame } from '../context/GameContext';
import { CONCILIATION_ROUND, TOTAL_ROUNDS, getRoundClimate } from '../utils/scoring';
import {
  playConciliationCue,
  playCountTick,
  playRoundClimate,
  playTap,
  playVaultOpen,
} from '../utils/sound';
import { GameButton, Pill } from './ui';

const CLIMATE_EMOJI = { peace: '😇', low: '🤨', medium: '😈', chaos: '💀' };

function useCountUp(target, duration = 800) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (target === 0) {
      setValue(0);
      return undefined;
    }
    let raf;
    let last = 0;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const v = Math.round(eased * target);
      if (v !== last) {
        last = v;
        playCountTick();
      }
      setValue(v);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

export default function RoundSummary() {
  const { currentRound, latestRoundSummary, advanceAfterSummary } = useGame();

  const totalBetrayals = latestRoundSummary?.totalBetrayals ?? 0;
  const totalVotes = latestRoundSummary?.totalVotes ?? 0;
  const climate = getRoundClimate(totalBetrayals, totalVotes);
  const shown = useCountUp(totalBetrayals);

  useEffect(() => {
    if (!latestRoundSummary) return undefined;
    const id = setTimeout(() => playRoundClimate(climate.level), 850);
    return () => clearTimeout(id);
  }, [latestRoundSummary?.round, climate.level]);

  if (!latestRoundSummary) return null;

  const nextIsConciliation = currentRound === CONCILIATION_ROUND - 1;
  const isFinal = currentRound >= TOTAL_ROUNDS;
  const pct = totalVotes > 0 ? Math.round((totalBetrayals / totalVotes) * 100) : 0;
  const intense = climate.level === 'medium' || climate.level === 'chaos';

  const advance = () => {
    if (isFinal) playVaultOpen();
    else if (nextIsConciliation) playConciliationCue();
    else playTap();
    advanceAfterSummary();
  };

  return (
    <div className="flex flex-1 flex-col px-5 pt-16 pb-7">
      <header className="animate-rise flex flex-col items-center gap-2 text-center">
        <Pill>
          Fin de la ronda {currentRound} de {TOTAL_ROUNDS}
        </Pill>
        <p className="text-sm font-bold text-white/75">📱 Pongan el teléfono al centro</p>
      </header>

      <div className="flex flex-1 flex-col justify-center gap-4 py-6">
        <section
          className={`card relative rounded-[2rem] px-6 pt-14 pb-7 text-center text-ink ${
            intense ? 'animate-shake' : 'animate-pop'
          }`}
          style={intense ? { animationDelay: '800ms' } : undefined}
        >
          <div className="absolute -top-11 left-1/2 -translate-x-1/2">
            <div className="animate-float flex h-[88px] w-[88px] items-center justify-center rounded-full bg-white text-5xl shadow-[0_6px_0_rgba(20,10,50,0.14)]">
              {CLIMATE_EMOJI[climate.level]}
            </div>
          </div>

          <p className="text-xs font-extrabold tracking-widest text-ink-soft uppercase">{climate.badge}</p>

          <div className="font-display mt-1 text-[88px] leading-none font-bold tabular-nums">{shown}</div>
          <p className="font-display text-lg font-semibold text-ink-soft">
            {totalBetrayals === 1 ? 'traición en la mesa' : 'traiciones en la mesa'}
          </p>

          <p className="mx-auto mt-4 max-w-[18rem] text-[15px] leading-snug font-bold text-ink-soft">
            {climate.subline}
          </p>

          {/* Anonymous tension meter */}
          <div className="mt-5">
            <div className="h-4 w-full overflow-hidden rounded-full bg-mist p-[3px]">
              <div
                className="h-full rounded-full transition-[width] duration-1000 ease-out"
                style={{
                  width: `${Math.max(pct, totalBetrayals > 0 ? 6 : 0)}%`,
                  background: 'linear-gradient(90deg, #FFC83D, #E8566F)',
                }}
              />
            </div>
            <div className="mt-1.5 flex justify-between text-xs font-extrabold text-ink-soft/70">
              <span>😇 Paz</span>
              <span className="tabular-nums">
                {totalBetrayals}/{totalVotes} votos
              </span>
              <span>Caos 💀</span>
            </div>
          </div>
        </section>

        {nextIsConciliation && (
          <section
            className="animate-pop flex items-center gap-3.5 rounded-3xl bg-sun p-4 text-ink shadow-[0_5px_0_#D99A1E]"
            style={{ animationDelay: '400ms' }}
          >
            <span className="animate-wiggle text-4xl">✨</span>
            <div>
              <h2 className="font-display text-lg leading-tight font-bold">¡Se viene la Conciliación!</h2>
              <p className="mt-0.5 text-sm leading-snug font-bold text-ink/75">
                En la última ronda, confiar juntos paga <b className="text-ink">+5</b> y traicionar baja a{' '}
                <b className="text-ink">+3</b>.
              </p>
            </div>
          </section>
        )}
      </div>

      <footer className="animate-rise" style={{ animationDelay: '300ms' }}>
        <GameButton onClick={advance} variant={isFinal ? 'sun' : 'white'}>
          {isFinal ? '🔓 Abrir la bóveda' : nextIsConciliation ? 'Ir a la ronda final ✨' : 'Siguiente ronda →'}
        </GameButton>
      </footer>
    </div>
  );
}

import { useEffect } from 'react';
import { Heart, Sparkle, Star } from 'lucide-react';
import { GAME_STATE, useGame } from './context/GameContext';
import FloatingControls from './components/FloatingControls';
import GameSetup from './components/GameSetup';
import TurnCurtain from './components/TurnCurtain';
import VotingScreen from './components/VotingScreen';
import RoundSummary from './components/RoundSummary';
import FinalVerdict from './components/FinalVerdict';

// Rich, harmonious gradient per phase (top → bottom)
const THEMES = {
  setup: ['#6A5AE0', '#4433B0'],
  1: ['#4A8FE7', '#2F5BC0'],
  2: ['#2BB394', '#17807A'],
  3: ['#E8698A', '#B4436C'],
  4: ['#8A63D8', '#5A41AC'],
  5: ['#F2A93B', '#D5702A'],
  verdict: ['#2C2062', '#140E32'],
};

function getTheme(gameState, round) {
  if (gameState === GAME_STATE.SETUP) return THEMES.setup;
  if (gameState === GAME_STATE.FINAL_VERDICT) return THEMES.verdict;
  return THEMES[round] || THEMES.setup;
}

// Soft decorative shapes floating in the background
const DECOR = [
  { Icon: Star, top: '9%', left: '7%', size: 22, delay: '0s' },
  { Icon: Sparkle, top: '18%', left: '86%', size: 26, delay: '-3s' },
  { Icon: Heart, top: '58%', left: '4%', size: 18, delay: '-6s' },
  { Icon: Star, top: '76%', left: '88%', size: 16, delay: '-2s' },
  { Icon: Sparkle, top: '90%', left: '14%', size: 20, delay: '-5s' },
  { Icon: Heart, top: '40%', left: '92%', size: 14, delay: '-8s' },
];

export default function App() {
  const { gameState, currentRound, currentPlayer } = useGame();
  const [top, bottom] = getTheme(gameState, currentRound);

  useEffect(() => {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', top);
  }, [top]);

  const viewKey = `${gameState}-${currentRound}-${currentPlayer?.id ?? 'none'}`;

  return (
    <div
      className="relative min-h-[100dvh] w-full overflow-x-clip text-white transition-colors duration-700"
      style={{ backgroundColor: top }}
    >
      {/* Background layers */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0">
        {/* Bottom tone (color transitions smoothly, gradient via mask) */}
        <div
          className="absolute inset-0 transition-colors duration-700"
          style={{
            backgroundColor: bottom,
            maskImage: 'linear-gradient(to bottom, transparent 0%, black 85%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, black 85%)',
          }}
        />
        {/* Top glow */}
        <div className="absolute -top-40 left-1/2 h-[30rem] w-[30rem] -translate-x-1/2 rounded-full bg-white/15 blur-3xl" />
        <div className="bg-dots absolute inset-0" />
        {DECOR.map(({ Icon, top: t, left, size, delay }, i) => (
          <Icon
            key={i}
            className="animate-drift absolute fill-white/10 text-white/10"
            style={{ top: t, left, width: size, height: size, animationDelay: delay }}
            strokeWidth={0}
          />
        ))}
      </div>

      <FloatingControls />

      <main
        key={viewKey}
        className="relative z-10 mx-auto flex min-h-[100dvh] max-w-md flex-col"
      >
        {gameState === GAME_STATE.SETUP && <GameSetup />}
        {gameState === GAME_STATE.CURTAIN && <TurnCurtain />}
        {gameState === GAME_STATE.VOTING && <VotingScreen />}
        {gameState === GAME_STATE.ROUND_SUMMARY && <RoundSummary />}
        {gameState === GAME_STATE.FINAL_VERDICT && <FinalVerdict />}
      </main>
    </div>
  );
}

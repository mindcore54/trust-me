import { useEffect } from 'react';
import { GAME_STATE, useGame } from './context/GameContext';
import FloatingControls from './components/FloatingControls';
import GameSetup from './components/GameSetup';
import TurnCurtain from './components/TurnCurtain';
import VotingScreen from './components/VotingScreen';
import RoundSummary from './components/RoundSummary';
import FinalVerdict from './components/FinalVerdict';

const THEMES = {
  setup: {
    bg: '#F5F0E6',
    auraTop: 'rgba(214, 188, 146, 0.34)',
    auraBottom: 'rgba(181, 198, 184, 0.28)',
    dark: false,
  },
  1: {
    bg: '#ECEFE9',
    auraTop: 'rgba(167, 194, 175, 0.36)',
    auraBottom: 'rgba(222, 207, 180, 0.25)',
    dark: false,
  },
  2: {
    bg: '#EAEFF4',
    auraTop: 'rgba(164, 187, 212, 0.36)',
    auraBottom: 'rgba(205, 198, 214, 0.22)',
    dark: false,
  },
  3: {
    bg: '#F3EAEA',
    auraTop: 'rgba(216, 173, 173, 0.36)',
    auraBottom: 'rgba(225, 200, 176, 0.24)',
    dark: false,
  },
  4: {
    bg: '#EEEAF4',
    auraTop: 'rgba(186, 170, 214, 0.36)',
    auraBottom: 'rgba(212, 178, 190, 0.24)',
    dark: false,
  },
  5: {
    bg: '#F5EBDA',
    auraTop: 'rgba(222, 182, 108, 0.42)',
    auraBottom: 'rgba(216, 169, 126, 0.26)',
    dark: false,
  },
  verdict: {
    bg: '#141316',
    auraTop: 'rgba(212, 168, 83, 0.16)',
    auraBottom: 'rgba(120, 105, 140, 0.14)',
    dark: true,
  },
};

function getTheme(gameState, currentRound) {
  if (gameState === GAME_STATE.SETUP) return THEMES.setup;
  if (gameState === GAME_STATE.FINAL_VERDICT) return THEMES.verdict;
  return THEMES[currentRound] || THEMES.setup;
}

export default function App() {
  const { gameState, currentRound, currentPlayer } = useGame();
  const theme = getTheme(gameState, currentRound);

  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme.bg);
    }
  }, [theme.bg]);

  const viewKey = `${gameState}-${currentRound}-${currentPlayer?.id ?? 'none'}`;

  return (
    <div
      style={{ backgroundColor: theme.bg }}
      className={`relative min-h-[100dvh] w-full overflow-x-clip transition-colors duration-1000 ease-in-out ${
        theme.dark ? 'text-stone-100' : 'text-stone-900'
      }`}
    >
      {/* Subtle atmospheric radial light — replaces harsh moving stripes */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div
          className="animate-ambient absolute -top-32 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full blur-3xl transition-colors duration-1000"
          style={{
            background: `radial-gradient(circle, ${theme.auraTop} 0%, transparent 70%)`,
          }}
        />
        <div
          className="animate-ambient absolute -bottom-36 left-1/2 h-[26rem] w-[26rem] -translate-x-1/2 rounded-full blur-3xl transition-colors duration-1000"
          style={{
            animationDelay: '-8s',
            background: `radial-gradient(circle, ${theme.auraBottom} 0%, transparent 70%)`,
          }}
        />
        <div className="bg-salon-grain absolute inset-0" />
      </div>

      <FloatingControls darkSurface={theme.dark} />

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

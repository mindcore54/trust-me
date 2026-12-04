import { GAME_STATE, useGame } from './context/GameContext';
import FullscreenButton from './components/FullscreenButton';
import GameSetup from './components/GameSetup';
import TurnCurtain from './components/TurnCurtain';
import VotingScreen from './components/VotingScreen';
import RoundSummary from './components/RoundSummary';
import FinalVerdict from './components/FinalVerdict';

const ROUND_COLORS = {
  1: 'bg-cyan-400',
  2: 'bg-teal-300',
  3: 'bg-pink-300',
  4: 'bg-violet-300',
  5: 'bg-amber-300',
};

function getBackgroundColor(gameState, currentRound) {
  if (gameState === GAME_STATE.SETUP) return 'bg-cyan-400';
  if (gameState === GAME_STATE.FINAL_VERDICT) return 'bg-slate-300';
  return ROUND_COLORS[currentRound] || 'bg-slate-400';
}

export default function App() {
  const { gameState, currentRound } = useGame();
  const bgColor = getBackgroundColor(gameState, currentRound);

  return (
    <div
      className={`relative min-h-[100dvh] w-full ${bgColor} bg-moving-stripes transition-colors duration-1000 ease-in-out text-slate-900`}
    >
      <FullscreenButton />
      <main className="max-w-md mx-auto min-h-[100dvh] flex flex-col">
        {gameState === GAME_STATE.SETUP && <GameSetup />}
        {gameState === GAME_STATE.CURTAIN && <TurnCurtain />}
        {gameState === GAME_STATE.VOTING && <VotingScreen />}
        {gameState === GAME_STATE.ROUND_SUMMARY && <RoundSummary />}
        {gameState === GAME_STATE.FINAL_VERDICT && <FinalVerdict />}
      </main>
    </div>
  );
}

import { createContext, useContext, useMemo, useState, useCallback } from 'react';
import {
  AVATAR_EMOJIS,
  AVATAR_PALETTE,
  MAX_PLAYERS,
  MIN_PLAYERS,
  TOTAL_ROUNDS,
  computeCumulativeStats,
  computeFinalVerdict,
  evaluateRound,
  getInitials,
  getRoundTurnOrder,
} from '../utils/scoring';

export const GAME_STATE = {
  SETUP: 'SETUP',
  CURTAIN: 'CURTAIN',
  VOTING: 'VOTING',
  ROUND_SUMMARY: 'ROUND_SUMMARY',
  FINAL_VERDICT: 'FINAL_VERDICT',
};

const GameContext = createContext(null);

function pickEmoji(existingPlayers) {
  const used = new Set(existingPlayers.map((p) => p.emoji));
  const free = AVATAR_EMOJIS.filter((e) => !used.has(e));
  const pool = free.length ? free : AVATAR_EMOJIS;
  return pool[Math.floor(Math.random() * pool.length)];
}

function createPlayer(name, paletteIndex, emoji) {
  const idx = paletteIndex % AVATAR_PALETTE.length;
  return {
    id: `p_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: name.trim(),
    initials: getInitials(name),
    color: AVATAR_PALETTE[idx],
    emoji,
    paletteIndex: idx,
  };
}

export function GameProvider({ children }) {
  const [gameState, setGameState] = useState(GAME_STATE.SETUP);
  const [players, setPlayers] = useState([]);
  const [showPrivateScore, setShowPrivateScore] = useState(true);
  const [currentRound, setCurrentRound] = useState(1);
  const [turnIndex, setTurnIndex] = useState(0);
  const [currentRoundVotes, setCurrentRoundVotes] = useState({});
  const [history, setHistory] = useState([]);

  const addPlayer = useCallback(
    (rawName, customEmoji) => {
      const trimmed = rawName.trim();
      if (!trimmed) return { ok: false, error: 'Escribe un nombre.' };
      if (players.length >= MAX_PLAYERS) {
        return { ok: false, error: `Máximo ${MAX_PLAYERS} jugadores.` };
      }
      const duplicate = players.some(
        (p) => p.name.toLowerCase() === trimmed.toLowerCase()
      );
      if (duplicate) {
        return { ok: false, error: 'Ese nombre ya está en la mesa.' };
      }

      const used = new Set(players.map((p) => p.paletteIndex));
      let paletteIndex = 0;
      while (used.has(paletteIndex) && paletteIndex < AVATAR_PALETTE.length) {
        paletteIndex++;
      }

      const emojiTaken =
        customEmoji && players.some((p) => p.emoji === customEmoji);
      const chosenEmoji =
        customEmoji && !emojiTaken ? customEmoji : pickEmoji(players);
      const newPlayer = createPlayer(trimmed, paletteIndex, chosenEmoji);
      setPlayers((prev) => [...prev, newPlayer]);
      return { ok: true };
    },
    [players]
  );

  const updatePlayerEmoji = useCallback((playerId, emoji) => {
    setPlayers((prev) => {
      if (prev.some((p) => p.id !== playerId && p.emoji === emoji)) {
        return prev;
      }
      return prev.map((p) => (p.id === playerId ? { ...p, emoji } : p));
    });
  }, []);

  const removePlayer = useCallback((playerId) => {
    setPlayers((prev) => prev.filter((p) => p.id !== playerId));
  }, []);

  const canStartGame =
    players.length >= MIN_PLAYERS && players.length <= MAX_PLAYERS;

  const startGame = useCallback(() => {
    if (players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) return;
    setCurrentRound(1);
    setTurnIndex(0);
    setCurrentRoundVotes({});
    setHistory([]);
    setGameState(GAME_STATE.CURTAIN);
  }, [players.length]);

  const roundTurnOrder = useMemo(
    () => getRoundTurnOrder(players, currentRound),
    [players, currentRound]
  );

  const currentPlayer = roundTurnOrder[turnIndex] || null;

  const currentRivals = useMemo(() => {
    if (!currentPlayer) return [];
    // Show rivals in consistent table order (excluding current player)
    return players.filter((p) => p.id !== currentPlayer.id);
  }, [players, currentPlayer]);

  const revealVoting = useCallback(() => {
    setGameState(GAME_STATE.VOTING);
  }, []);

  const submitPlayerVotes = useCallback(
    (voterId, selectionsByTargetId) => {
      const updatedVotes = {
        ...currentRoundVotes,
        [voterId]: { ...selectionsByTargetId },
      };

      const isLastPlayerOfRound = turnIndex >= roundTurnOrder.length - 1;

      if (!isLastPlayerOfRound) {
        setCurrentRoundVotes(updatedVotes);
        setTurnIndex((prev) => prev + 1);
        setGameState(GAME_STATE.CURTAIN);
        return;
      }

      // Evaluate entire round and append to history
      const roundResult = evaluateRound(players, updatedVotes, currentRound);
      setHistory((prev) => [...prev, roundResult]);
      setCurrentRoundVotes({});
      setGameState(GAME_STATE.ROUND_SUMMARY);
    },
    [currentRoundVotes, turnIndex, roundTurnOrder.length, players, currentRound]
  );

  const advanceAfterSummary = useCallback(() => {
    if (currentRound >= TOTAL_ROUNDS) {
      setGameState(GAME_STATE.FINAL_VERDICT);
      return;
    }
    setCurrentRound((prev) => prev + 1);
    setTurnIndex(0);
    setCurrentRoundVotes({});
    setGameState(GAME_STATE.CURTAIN);
  }, [currentRound]);

  const playAgainSamePlayers = useCallback(() => {
    setCurrentRound(1);
    setTurnIndex(0);
    setCurrentRoundVotes({});
    setHistory([]);
    setGameState(GAME_STATE.CURTAIN);
  }, []);

  const backToSetup = useCallback(() => {
    setCurrentRound(1);
    setTurnIndex(0);
    setCurrentRoundVotes({});
    setHistory([]);
    setGameState(GAME_STATE.SETUP);
  }, []);

  const cumulativeStats = useMemo(
    () => computeCumulativeStats(players, history),
    [players, history]
  );

  const getPrivateInbox = useCallback(
    (playerId) => {
      if (history.length === 0) return null;
      const lastRound = history[history.length - 1];
      const lastStats = lastRound.playerStats[playerId];
      const totalScore = cumulativeStats[playerId]?.score ?? 0;
      return {
        totalScore,
        lastRoundNumber: lastRound.round,
        lastRoundDelta: lastStats?.delta ?? 0,
        lastRoundBetrayalsReceived: lastStats?.betrayalsReceived ?? 0,
      };
    },
    [history, cumulativeStats]
  );

  const latestRoundSummary = history.length > 0 ? history[history.length - 1] : null;

  const finalVerdict = useMemo(() => {
    if (gameState !== GAME_STATE.FINAL_VERDICT) return null;
    return computeFinalVerdict(players, history);
  }, [gameState, players, history]);

  const value = {
    gameState,
    players,
    showPrivateScore,
    setShowPrivateScore,
    currentRound,
    totalRounds: TOTAL_ROUNDS,
    turnIndex,
    roundTurnOrder,
    currentPlayer,
    currentRivals,
    history,
    latestRoundSummary,
    finalVerdict,
    canStartGame,
    addPlayer,
    updatePlayerEmoji,
    removePlayer,
    startGame,
    revealVoting,
    submitPlayerVotes,
    advanceAfterSummary,
    playAgainSamePlayers,
    backToSetup,
    getPrivateInbox,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return ctx;
}

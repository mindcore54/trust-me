export const VOTE = {
  TRUST: 'TRUST',
  BETRAY: 'BETRAY',
};

export const TOTAL_ROUNDS = 5;
export const CONCILIATION_ROUND = 5;
export const MIN_PLAYERS = 4;
export const MAX_PLAYERS = 6;

export const AVATAR_PALETTE = [
  { bg: 'bg-[#EED9D4]', text: 'text-[#6D332B]', ring: 'ring-[#DFC0B9]' }, // Terracotta blush
  { bg: 'bg-[#D7E4DC]', text: 'text-[#284738]', ring: 'ring-[#BCD2C5]' }, // Botanical sage
  { bg: 'bg-[#DAE3EE]', text: 'text-[#273E59]', ring: 'ring-[#C0D0E3]' }, // Slate mist
  { bg: 'bg-[#EFE2C6]', text: 'text-[#5E441A]', ring: 'ring-[#E1CCA0]' }, // Champagne ochre
  { bg: 'bg-[#E4DCF0]', text: 'text-[#432E63]', ring: 'ring-[#CFC2E3]' }, // Dusty plum
  { bg: 'bg-[#E9DFD3]', text: 'text-[#543E29]', ring: 'ring-[#D8C8B6]' }, // Warm sandstone
];

export function getInitials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

/**
 * Pure payoff calculation for a pair (A vs B) in a given round.
 * Rounds 1-4 (Classic):
 *   TRUST / TRUST   -> +3 / +3
 *   BETRAY / TRUST  -> +5 / -3
 *   TRUST / BETRAY  -> -3 / +5
 *   BETRAY / BETRAY -> -1 / -1
 * Round 5 (Conciliation):
 *   TRUST / TRUST   -> +5 / +5
 *   BETRAY / TRUST  -> +3 / -3
 *   TRUST / BETRAY  -> -3 / +3
 *   BETRAY / BETRAY -> -1 / -1
 */
export function scorePair(voteA, voteB, round) {
  const isConciliation = round === CONCILIATION_ROUND;

  if (voteA === VOTE.TRUST && voteB === VOTE.TRUST) {
    const pts = isConciliation ? 5 : 3;
    return { pointsA: pts, pointsB: pts };
  }

  if (voteA === VOTE.BETRAY && voteB === VOTE.BETRAY) {
    return { pointsA: -1, pointsB: -1 };
  }

  const betrayerPts = isConciliation ? 3 : 5;
  const victimPts = -3;

  if (voteA === VOTE.BETRAY && voteB === VOTE.TRUST) {
    return { pointsA: betrayerPts, pointsB: victimPts };
  }

  if (voteA === VOTE.TRUST && voteB === VOTE.BETRAY) {
    return { pointsA: victimPts, pointsB: betrayerPts };
  }

  throw new Error(`Invalid votes: ${voteA} vs ${voteB}`);
}

/**
 * Computes rotated turn order for a given round (1-indexed).
 * Rotates 1 position to the left each round:
 * roundStartIndex = (round - 1) % players.length
 */
export function getRoundTurnOrder(players, round) {
  if (!players.length) return [];
  const startIndex = (round - 1) % players.length;
  return players.map((_, idx) => players[(startIndex + idx) % players.length]);
}

/**
 * Computes full round results from all submitted votes.
 * votes shape: { [voterId]: { [targetId]: 'TRUST' | 'BETRAY' } }
 */
export function evaluateRound(players, votes, round) {
  const playerStats = {};
  for (const p of players) {
    playerStats[p.id] = {
      delta: 0,
      betrayalsMade: 0,
      betrayalsReceived: 0,
      trustsMade: 0,
      trustsReceived: 0,
    };
  }

  const pairs = [];
  let totalBetrayals = 0;

  for (let i = 0; i < players.length; i++) {
    for (let j = i + 1; j < players.length; j++) {
      const pA = players[i];
      const pB = players[j];
      const voteAB = votes[pA.id]?.[pB.id];
      const voteBA = votes[pB.id]?.[pA.id];

      const { pointsA, pointsB } = scorePair(voteAB, voteBA, round);

      pairs.push({
        playerAId: pA.id,
        playerBId: pB.id,
        voteAB,
        voteBA,
        pointsA,
        pointsB,
      });

      playerStats[pA.id].delta += pointsA;
      playerStats[pB.id].delta += pointsB;

      if (voteAB === VOTE.BETRAY) {
        playerStats[pA.id].betrayalsMade += 1;
        playerStats[pB.id].betrayalsReceived += 1;
        totalBetrayals += 1;
      } else {
        playerStats[pA.id].trustsMade += 1;
        playerStats[pB.id].trustsReceived += 1;
      }

      if (voteBA === VOTE.BETRAY) {
        playerStats[pB.id].betrayalsMade += 1;
        playerStats[pA.id].betrayalsReceived += 1;
        totalBetrayals += 1;
      } else {
        playerStats[pB.id].trustsMade += 1;
        playerStats[pA.id].trustsReceived += 1;
      }
    }
  }

  return {
    round,
    isConciliation: round === CONCILIATION_ROUND,
    votes,
    pairs,
    playerStats,
    totalBetrayals,
    totalVotes: players.length * (players.length - 1),
  };
}

/**
 * Returns global mood classification for RoundSummary without leaking any individual data.
 */
export function getRoundClimate(totalBetrayals, totalVotes) {
  if (totalBetrayals === 0) {
    return {
      level: 'peace',
      badge: 'PAZ ABSOLUTA',
      headline: '¡Paz absoluta!',
      subline: 'Nadie traicionó esta ronda. ¿Alianza real o calma antes de la tormenta?',
    };
  }

  const ratio = totalVotes > 0 ? totalBetrayals / totalVotes : 0;

  if (totalBetrayals === 1) {
    return {
      level: 'low',
      badge: 'TENSIÓN LATENTE',
      headline: 'Hubo 1 traición en la mesa',
      subline: 'Alguien rompió su palabra en silencio. Nadie sabe todavía quién fue.',
    };
  }

  if (ratio <= 0.35) {
    return {
      level: 'low',
      badge: 'SOSPECHA EN EL AIRE',
      headline: `Hubo ${totalBetrayals} traiciones en la mesa`,
      subline: 'Las sonrisas siguen intactas, pero ya hay cuchillos escondidos bajo el mantel.',
    };
  }

  if (ratio <= 0.6) {
    return {
      level: 'medium',
      badge: 'TRAICIÓN ABIERTA',
      headline: `Hubo ${totalBetrayals} traiciones en la mesa`,
      subline: 'La confianza empieza a resquebrajarse. Cualquiera podría estar mintiendo.',
    };
  }

  return {
    level: 'chaos',
    badge: 'CAOS TOTAL',
    headline: `Hubo ${totalBetrayals} traiciones en la mesa`,
    subline: 'Nadie cree en nadie. La mesa se convirtió en una emboscada total.',
  };
}

/**
 * Aggregates cumulative player totals across all completed rounds in history.
 */
export function computeCumulativeStats(players, history) {
  const totals = {};
  for (const p of players) {
    totals[p.id] = {
      player: p,
      score: 0,
      betrayalsMade: 0,
      betrayalsReceived: 0,
      trustsMade: 0,
      trustsReceived: 0,
    };
  }

  for (const roundData of history) {
    for (const p of players) {
      const st = roundData.playerStats[p.id];
      if (!st) continue;
      totals[p.id].score += st.delta;
      totals[p.id].betrayalsMade += st.betrayalsMade;
      totals[p.id].betrayalsReceived += st.betrayalsReceived;
      totals[p.id].trustsMade += st.trustsMade;
      totals[p.id].trustsReceived += st.trustsReceived;
    }
  }

  return totals;
}

/**
 * Computes final ranking (with competition ranks and tie detection) and automatic table titles.
 */
export function computeFinalVerdict(players, history) {
  const totalsMap = computeCumulativeStats(players, history);
  const list = Object.values(totalsMap);

  const sorted = [...list].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.player.name.localeCompare(b.player.name, 'es');
  });

  // Assign standard competition ranks (1, 1, 3...) and tie flags
  const scoreCounts = {};
  for (const item of sorted) {
    scoreCounts[item.score] = (scoreCounts[item.score] || 0) + 1;
  }

  const ranking = sorted.map((item, idx) => {
    let rank = idx + 1;
    if (idx > 0 && sorted[idx - 1].score === item.score) {
      // Find first occurrence rank
      const firstIdx = sorted.findIndex((x) => x.score === item.score);
      rank = firstIdx + 1;
    }
    return {
      ...item,
      rank,
      isTied: scoreCounts[item.score] > 1,
    };
  });

  const winners = ranking.filter((r) => r.rank === 1);

  const getMaxLeaders = (selector, minValue = 1) => {
    const maxVal = Math.max(...list.map(selector), 0);
    if (maxVal < minValue) return { value: 0, players: [] };
    return {
      value: maxVal,
      players: list.filter((item) => selector(item) === maxVal).map((item) => item.player),
    };
  };

  const judas = getMaxLeaders((x) => x.betrayalsMade, 1);
  const noble = getMaxLeaders((x) => x.trustsMade, 1);
  const magnet = getMaxLeaders((x) => x.betrayalsReceived, 1);

  const awards = [
    {
      id: 'mastermind',
      title: 'Mente Maestra',
      subtitle: winners.length > 1 ? 'Empate en la cima' : 'Ganador de la mesa',
      valueLabel: `${winners[0]?.score ?? 0} pts`,
      players: winners.map((w) => w.player),
      emptyText: 'Sin ganador',
    },
    {
      id: 'judas',
      title: 'El Judas',
      subtitle: 'Más traiciones cometidas',
      valueLabel: judas.value > 0 ? `${judas.value} ${judas.value === 1 ? 'vez' : 'veces'}` : '0 veces',
      players: judas.players,
      emptyText: 'Nadie traicionó',
    },
    {
      id: 'noble',
      title: 'Alma Noble',
      subtitle: 'Más veces confió',
      valueLabel: noble.value > 0 ? `${noble.value} ${noble.value === 1 ? 'vez' : 'veces'}` : '0 veces',
      players: noble.players,
      emptyText: 'Nadie confió',
    },
    {
      id: 'magnet',
      title: 'Imán de Puñaladas',
      subtitle: 'Más traiciones recibidas',
      valueLabel: magnet.value > 0 ? `${magnet.value} ${magnet.value === 1 ? 'vez' : 'veces'}` : '0 veces',
      players: magnet.players,
      emptyText: 'Mesa sin víctimas',
    },
  ];

  return {
    ranking,
    winners,
    awards,
  };
}

export function formatSignedPoints(pts) {
  if (pts > 0) return `+${pts}`;
  return `${pts}`;
}

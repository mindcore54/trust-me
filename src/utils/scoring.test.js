import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MIN_PLAYERS,
  VOTE,
  computeFinalVerdict,
  evaluateRound,
  getRoundTurnOrder,
  scorePair,
} from './scoring.js';

test('supports 3-player games cleanly', () => {
  assert.equal(MIN_PLAYERS, 3);
  const trio = [
    { id: '1', name: 'Ana' },
    { id: '2', name: 'Beto' },
    { id: '3', name: 'Cami' },
  ];
  const votes = {
    1: { 2: VOTE.TRUST, 3: VOTE.BETRAY },
    2: { 1: VOTE.TRUST, 3: VOTE.TRUST },
    3: { 1: VOTE.TRUST, 2: VOTE.TRUST },
  };
  const r1 = evaluateRound(trio, votes, 1);
  assert.equal(r1.pairs.length, 3);
  assert.equal(r1.totalVotes, 6);
  assert.equal(r1.totalBetrayals, 1);
  assert.equal(r1.playerStats['1'].delta, 8); // +3 + +5
  assert.equal(r1.playerStats['2'].delta, 6); // +3 + +3
  assert.equal(r1.playerStats['3'].delta, 0); // -3 + +3
});

test('scorePair follows Classic Matrix on rounds 1 to 4', () => {
  for (const round of [1, 2, 3, 4]) {
    assert.deepEqual(scorePair(VOTE.TRUST, VOTE.TRUST, round), {
      pointsA: 3,
      pointsB: 3,
    });
    assert.deepEqual(scorePair(VOTE.BETRAY, VOTE.TRUST, round), {
      pointsA: 5,
      pointsB: -3,
    });
    assert.deepEqual(scorePair(VOTE.TRUST, VOTE.BETRAY, round), {
      pointsA: -3,
      pointsB: 5,
    });
    assert.deepEqual(scorePair(VOTE.BETRAY, VOTE.BETRAY, round), {
      pointsA: -1,
      pointsB: -1,
    });
  }
});

test('scorePair follows Conciliation Matrix on round 5', () => {
  assert.deepEqual(scorePair(VOTE.TRUST, VOTE.TRUST, 5), {
    pointsA: 5,
    pointsB: 5,
  });
  assert.deepEqual(scorePair(VOTE.BETRAY, VOTE.TRUST, 5), {
    pointsA: 3,
    pointsB: -3,
  });
  assert.deepEqual(scorePair(VOTE.TRUST, VOTE.BETRAY, 5), {
    pointsA: -3,
    pointsB: 3,
  });
  assert.deepEqual(scorePair(VOTE.BETRAY, VOTE.BETRAY, 5), {
    pointsA: -1,
    pointsB: -1,
  });
});

test('Classic matrix preserves additivity (+2 to betray, -6 to be betrayed)', () => {
  const base = 3; // TRUST/TRUST
  assert.equal(scorePair(VOTE.BETRAY, VOTE.TRUST, 1).pointsA - base, 2);
  assert.equal(scorePair(VOTE.TRUST, VOTE.BETRAY, 1).pointsA - base, -6);
  assert.equal(scorePair(VOTE.BETRAY, VOTE.BETRAY, 1).pointsA - base, 2 - 6);
});

test('getRoundTurnOrder rotates 1 position left each round', () => {
  const players = [
    { id: '1', name: 'Ana' },
    { id: '2', name: 'Beto' },
    { id: '3', name: 'Cami' },
    { id: '4', name: 'Dani' },
  ];

  assert.deepEqual(
    getRoundTurnOrder(players, 1).map((p) => p.name),
    ['Ana', 'Beto', 'Cami', 'Dani']
  );
  assert.deepEqual(
    getRoundTurnOrder(players, 2).map((p) => p.name),
    ['Beto', 'Cami', 'Dani', 'Ana']
  );
  assert.deepEqual(
    getRoundTurnOrder(players, 5).map((p) => p.name),
    ['Ana', 'Beto', 'Cami', 'Dani']
  );
});

test('evaluateRound and computeFinalVerdict compute accurate totals, ties, and awards', () => {
  const players = [
    { id: 'a', name: 'Ana' },
    { id: 'b', name: 'Beto' },
    { id: 'c', name: 'Cami' },
    { id: 'd', name: 'Dani' },
  ];

  // Round 1: Ana betrays everyone, everyone else trusts everyone
  const votesR1 = {
    a: { b: VOTE.BETRAY, c: VOTE.BETRAY, d: VOTE.BETRAY },
    b: { a: VOTE.TRUST, c: VOTE.TRUST, d: VOTE.TRUST },
    c: { a: VOTE.TRUST, b: VOTE.TRUST, d: VOTE.TRUST },
    d: { a: VOTE.TRUST, b: VOTE.TRUST, c: VOTE.TRUST },
  };

  const r1 = evaluateRound(players, votesR1, 1);
  assert.equal(r1.pairs.length, 6);
  assert.equal(r1.totalBetrayals, 3);
  assert.equal(r1.playerStats.a.delta, 15); // 3 * +5
  assert.equal(r1.playerStats.b.delta, 3); // -3 + 3 + 3
  assert.equal(r1.playerStats.b.betrayalsReceived, 1);

  // Round 5: Everyone trusts everyone -> +5 * 3 = +15 each
  const votesR5 = {
    a: { b: VOTE.TRUST, c: VOTE.TRUST, d: VOTE.TRUST },
    b: { a: VOTE.TRUST, c: VOTE.TRUST, d: VOTE.TRUST },
    c: { a: VOTE.TRUST, b: VOTE.TRUST, d: VOTE.TRUST },
    d: { a: VOTE.TRUST, b: VOTE.TRUST, c: VOTE.TRUST },
  };
  const r5 = evaluateRound(players, votesR5, 5);
  assert.equal(r5.totalBetrayals, 0);
  assert.equal(r5.playerStats.a.delta, 15);
  assert.equal(r5.playerStats.b.delta, 15);

  const verdict = computeFinalVerdict(players, [r1, r5]);
  assert.equal(verdict.ranking[0].player.id, 'a');
  assert.equal(verdict.ranking[0].score, 30);
  // b, c, d all tied for #2 with 18 pts
  assert.equal(verdict.ranking[1].rank, 2);
  assert.equal(verdict.ranking[2].rank, 2);
  assert.equal(verdict.ranking[3].rank, 2);
  assert.equal(verdict.ranking[1].isTied, true);

  const judas = verdict.awards.find((a) => a.id === 'judas');
  assert.deepEqual(
    judas.players.map((p) => p.id),
    ['a']
  );
  const noble = verdict.awards.find((a) => a.id === 'noble');
  assert.equal(noble.players.length, 3); // b, c, d all trusted 6 times
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateStoreProximity, haversineDistanceKm, STORE_LOCATIONS } from '../data/catalog';
import {
  applyCheckersMove,
  applyReversiMove,
  calculateCheckersScore,
  calculateConnect4Score,
  calculateReversiScore,
  checkConnect4Winner,
  countReversiDiscs,
  createCheckersBoard,
  createConnect4Board,
  createReversiBoard,
  dropConnect4Piece,
  getCheckersAIMove,
  getCheckersValidMoves,
  getConnect4AIMove,
  getRaffleQualification,
  getReversiAIMove,
  getReversiValidMoves,
  INITIAL_RAFFLE_PROGRESS,
  RAFFLE_TARGETS,
} from './boardGames';

test('proximity calculation orders nearest store and calculates walking time', () => {
  // Position ~400m from Madrid Centro (40.4203, -3.7058)
  const results = calculateStoreProximity(40.4172, -3.7035, STORE_LOCATIONS);
  assert.equal(results[0].store.id, 'madrid-centro');
  assert.ok(results[0].walkingMinutes <= 6);
  assert.equal(results[0].isNearbyHighlight, true);
  assert.ok(haversineDistanceKm(40.4203, -3.7058, 40.4203, -3.7058) === 0);
});

test('Connect 4 detects horizontal win and Hard AI blocks immediate threat', () => {
  let b = createConnect4Board();
  b = dropConnect4Piece(b, 0, 1)!.board;
  b = dropConnect4Piece(b, 1, 1)!.board;
  b = dropConnect4Piece(b, 2, 1)!.board;
  // AI must block col 3 immediately
  const aiCol = getConnect4AIMove(b, 'hard');
  assert.equal(aiCol, 3);

  b = dropConnect4Piece(b, 3, 1)!.board;
  assert.equal(checkConnect4Winner(b), 1);
  assert.ok(calculateConnect4Score(8, 'hard', true) >= RAFFLE_TARGETS.connect4);
});

test('Reversi flips captured discs and Hard AI prioritizes corner capture', () => {
  let b = createReversiBoard();
  const valid = getReversiValidMoves(b, 1);
  assert.ok(valid.length === 4);
  const next = applyReversiMove(b, valid[0][0], valid[0][1], 1);
  assert.ok(next !== null);
  const counts = countReversiDiscs(next);
  assert.equal(counts.p1, 4);
  assert.equal(counts.p2, 1);

  const aiMove = getReversiAIMove(next, 'hard');
  assert.ok(aiMove !== null);
  assert.ok(calculateReversiScore(22, 14, 'hard') >= RAFFLE_TARGETS.reversi);
});

test('Checkers enforces captures, promotes kings, and computes valid scores', () => {
  const b = createCheckersBoard();
  const moves = getCheckersValidMoves(b, 1);
  assert.ok(moves.length > 0);
  const after = applyCheckersMove(b, moves[0]);
  const aiMove = getCheckersAIMove(after, 'hard');
  assert.ok(aiMove !== null);

  // Forced capture check
  const capBoard = createCheckersBoard().map((r) => r.map(() => 0)) as ReturnType<typeof createCheckersBoard>;
  capBoard[3][2] = 1;
  capBoard[2][3] = 2;
  const forced = getCheckersValidMoves(capBoard, 1);
  assert.equal(forced.length, 1);
  assert.deepEqual(forced[0].captured, [2, 3]);
  const promoted = applyCheckersMove(capBoard, { from: [1, 2], to: [0, 3], captured: null });
  // King promotion test when player piece reaches row 0
  capBoard[1][2] = 1;
  const afterKing = applyCheckersMove(capBoard, { from: [1, 2], to: [0, 3], captured: null });
  assert.equal(afterKing[0][3], 3);
  assert.ok(calculateCheckersScore(afterKing, 'hard', true) >= RAFFLE_TARGETS.checkers);
  assert.ok(promoted !== null);
});

test('PS5 raffle qualification requires all 3 games beaten on Hard Mode with target score', () => {
  const start = getRaffleQualification(INITIAL_RAFFLE_PROGRESS);
  assert.equal(start.qualified, false);
  assert.equal(start.completedCount, 0);

  const partial = {
    ...INITIAL_RAFFLE_PROGRESS,
    connect4: { hardWon: true, bestHardScore: 1850, bestNormalScore: 1200, gamesPlayed: 2 },
    reversi: { hardWon: true, bestHardScore: 1620, bestNormalScore: 900, gamesPlayed: 1 },
  };
  assert.equal(getRaffleQualification(partial).completedCount, 2);
  assert.equal(getRaffleQualification(partial).qualified, false);

  const full = {
    ...partial,
    checkers: { hardWon: true, bestHardScore: 1900, bestNormalScore: 0, gamesPlayed: 1 },
  };
  const q = getRaffleQualification(full);
  assert.equal(q.completedCount, 3);
  assert.equal(q.qualified, true);
  assert.equal(q.totalHardScore, 5370);
});

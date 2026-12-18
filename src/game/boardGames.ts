export type Difficulty = 'normal' | 'hard';
export type BoardGameId = 'connect4' | 'reversi' | 'checkers';

export interface GameProgressRecord {
  hardWon: boolean;
  bestHardScore: number;
  bestNormalScore: number;
  gamesPlayed: number;
}

export type RaffleProgressMap = Record<BoardGameId, GameProgressRecord>;

export const RAFFLE_TARGETS: Record<BoardGameId, number> = {
  connect4: 1500,
  reversi: 1400,
  checkers: 1600,
};

export const INITIAL_RAFFLE_PROGRESS: RaffleProgressMap = {
  connect4: { hardWon: false, bestHardScore: 0, bestNormalScore: 0, gamesPlayed: 0 },
  reversi: { hardWon: false, bestHardScore: 0, bestNormalScore: 0, gamesPlayed: 0 },
  checkers: { hardWon: false, bestHardScore: 0, bestNormalScore: 0, gamesPlayed: 0 },
};

export function getRaffleQualification(progress: RaffleProgressMap) {
  const ids: BoardGameId[] = ['connect4', 'reversi', 'checkers'];
  const completedCount = ids.filter(
    (id) => progress[id].hardWon && progress[id].bestHardScore >= RAFFLE_TARGETS[id]
  ).length;
  const totalHardScore = ids.reduce((acc, id) => acc + progress[id].bestHardScore, 0);
  return {
    qualified: completedCount === 3,
    completedCount,
    totalRequired: 3,
    totalHardScore,
  };
}

/* ============================================================================
 * 1. CONECTA 4 TÁCTICO (6x7)
 * 0 = vacío, 1 = Jugador, 2 = IA
 * ==========================================================================*/
export const C4_ROWS = 6;
export const C4_COLS = 7;
export type C4Cell = 0 | 1 | 2;
export type C4Board = C4Cell[][];

export function createConnect4Board(): C4Board {
  return Array.from({ length: C4_ROWS }, () => Array<C4Cell>(C4_COLS).fill(0));
}

export function getConnect4ValidCols(board: C4Board): number[] {
  const cols: number[] = [];
  // Order from center outwards for better alpha-beta pruning
  const order = [3, 2, 4, 1, 5, 0, 6];
  for (const c of order) {
    if (board[0][c] === 0) cols.push(c);
  }
  return cols;
}

export function dropConnect4Piece(
  board: C4Board,
  col: number,
  player: 1 | 2
): { board: C4Board; row: number } | null {
  if (col < 0 || col >= C4_COLS || board[0][col] !== 0) return null;
  const next = board.map((r) => [...r]);
  for (let r = C4_ROWS - 1; r >= 0; r--) {
    if (next[r][col] === 0) {
      next[r][col] = player;
      return { board: next, row: r };
    }
  }
  return null;
}

export function checkConnect4Winner(board: C4Board): 0 | 1 | 2 | 'draw' {
  const dirs = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (let r = 0; r < C4_ROWS; r++) {
    for (let c = 0; c < C4_COLS; c++) {
      const p = board[r][c];
      if (p === 0) continue;
      for (const [dr, dc] of dirs) {
        let count = 1;
        for (let k = 1; k < 4; k++) {
          const nr = r + dr * k;
          const nc = c + dc * k;
          if (nr < 0 || nr >= C4_ROWS || nc < 0 || nc >= C4_COLS || board[nr][nc] !== p) {
            break;
          }
          count++;
        }
        if (count === 4) return p;
      }
    }
  }
  if (getConnect4ValidCols(board).length === 0) return 'draw';
  return 0;
}

function evaluateC4Window(window: C4Cell[], aiPlayer: 1 | 2): number {
  const human: 1 | 2 = aiPlayer === 2 ? 1 : 2;
  let aiCount = 0;
  let humanCount = 0;
  let emptyCount = 0;
  for (const cell of window) {
    if (cell === aiPlayer) aiCount++;
    else if (cell === human) humanCount++;
    else emptyCount++;
  }
  if (aiCount === 4) return 10000;
  if (humanCount === 4) return -10000;
  let score = 0;
  if (aiCount === 3 && emptyCount === 1) score += 28;
  else if (aiCount === 2 && emptyCount === 2) score += 6;
  if (humanCount === 3 && emptyCount === 1) score -= 42;
  else if (humanCount === 2 && emptyCount === 2) score -= 5;
  return score;
}

function scoreConnect4Position(board: C4Board, aiPlayer: 1 | 2): number {
  let score = 0;
  // Center preference
  const centerCol = Math.floor(C4_COLS / 2);
  let centerCount = 0;
  for (let r = 0; r < C4_ROWS; r++) {
    if (board[r][centerCol] === aiPlayer) centerCount++;
  }
  score += centerCount * 8;

  // Horizontal
  for (let r = 0; r < C4_ROWS; r++) {
    for (let c = 0; c <= C4_COLS - 4; c++) {
      score += evaluateC4Window(
        [board[r][c], board[r][c + 1], board[r][c + 2], board[r][c + 3]],
        aiPlayer
      );
    }
  }
  // Vertical
  for (let c = 0; c < C4_COLS; c++) {
    for (let r = 0; r <= C4_ROWS - 4; r++) {
      score += evaluateC4Window(
        [board[r][c], board[r + 1][c], board[r + 2][c], board[r + 3][c]],
        aiPlayer
      );
    }
  }
  // Diagonals
  for (let r = 0; r <= C4_ROWS - 4; r++) {
    for (let c = 0; c <= C4_COLS - 4; c++) {
      score += evaluateC4Window(
        [board[r][c], board[r + 1][c + 1], board[r + 2][c + 2], board[r + 3][c + 3]],
        aiPlayer
      );
      score += evaluateC4Window(
        [board[r + 3][c], board[r + 2][c + 1], board[r + 1][c + 2], board[r][c + 3]],
        aiPlayer
      );
    }
  }
  return score;
}

function minimaxC4(
  board: C4Board,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean
): { col: number; score: number } {
  const validCols = getConnect4ValidCols(board);
  const winner = checkConnect4Winner(board);
  if (winner === 2) return { col: -1, score: 100000 + depth * 100 };
  if (winner === 1) return { col: -1, score: -100000 - depth * 100 };
  if (winner === 'draw' || depth === 0) {
    return { col: -1, score: winner === 'draw' ? 0 : scoreConnect4Position(board, 2) };
  }

  if (maximizing) {
    let bestScore = -Infinity;
    let bestCol = validCols[0];
    for (const col of validCols) {
      const res = dropConnect4Piece(board, col, 2);
      if (!res) continue;
      const evalScore = minimaxC4(res.board, depth - 1, alpha, beta, false).score;
      if (evalScore > bestScore) {
        bestScore = evalScore;
        bestCol = col;
      }
      alpha = Math.max(alpha, bestScore);
      if (alpha >= beta) break;
    }
    return { col: bestCol, score: bestScore };
  } else {
    let bestScore = Infinity;
    let bestCol = validCols[0];
    for (const col of validCols) {
      const res = dropConnect4Piece(board, col, 1);
      if (!res) continue;
      const evalScore = minimaxC4(res.board, depth - 1, alpha, beta, true).score;
      if (evalScore < bestScore) {
        bestScore = evalScore;
        bestCol = col;
      }
      beta = Math.min(beta, bestScore);
      if (alpha >= beta) break;
    }
    return { col: bestCol, score: bestScore };
  }
}

export function getConnect4AIMove(board: C4Board, difficulty: Difficulty): number {
  const valid = getConnect4ValidCols(board);
  if (valid.length === 0) return -1;

  // Immediate win or block check regardless of depth
  for (const col of valid) {
    const res = dropConnect4Piece(board, col, 2);
    if (res && checkConnect4Winner(res.board) === 2) return col;
  }
  for (const col of valid) {
    const res = dropConnect4Piece(board, col, 1);
    if (res && checkConnect4Winner(res.board) === 1) return col;
  }

  const depth = difficulty === 'hard' ? 5 : 2;
  return minimaxC4(board, depth, -Infinity, Infinity, true).col;
}

export function calculateConnect4Score(
  playerMoves: number,
  difficulty: Difficulty,
  won: boolean
): number {
  if (!won) return Math.max(200, playerMoves * 35);
  const efficiencyBonus = Math.max(0, (21 - playerMoves) * 65);
  const base = 1100 + efficiencyBonus;
  return Math.round(difficulty === 'hard' ? base * 1.45 : base);
}

/* ============================================================================
 * 2. REVERSI / OTHELLO TÁCTICO (6x6 para partidas ágiles e intensas)
 * 0 = vacío, 1 = Jugador (Ámbar), 2 = IA (Obsidiana)
 * ==========================================================================*/
export const REV_SIZE = 6;
export type RevCell = 0 | 1 | 2;
export type RevBoard = RevCell[][];

const REV_DIRS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1],
];

const REV_WEIGHTS = [
  [120, -20, 20, 20, -20, 120],
  [-20, -40, -5, -5, -40, -20],
  [20,  -5,  15, 15, -5,  20],
  [20,  -5,  15, 15, -5,  20],
  [-20, -40, -5, -5, -40, -20],
  [120, -20, 20, 20, -20, 120],
];

export function createReversiBoard(): RevBoard {
  const b: RevBoard = Array.from({ length: REV_SIZE }, () =>
    Array<RevCell>(REV_SIZE).fill(0)
  );
  b[2][2] = 2;
  b[2][3] = 1;
  b[3][2] = 1;
  b[3][3] = 2;
  return b;
}

export function getReversiFlips(
  board: RevBoard,
  r: number,
  c: number,
  player: 1 | 2
): [number, number][] {
  if (board[r][c] !== 0) return [];
  const opp: 1 | 2 = player === 1 ? 2 : 1;
  const allFlips: [number, number][] = [];

  for (const [dr, dc] of REV_DIRS) {
    const line: [number, number][] = [];
    let nr = r + dr;
    let nc = c + dc;
    while (nr >= 0 && nr < REV_SIZE && nc >= 0 && nc < REV_SIZE && board[nr][nc] === opp) {
      line.push([nr, nc]);
      nr += dr;
      nc += dc;
    }
    if (
      line.length > 0 &&
      nr >= 0 &&
      nr < REV_SIZE &&
      nc >= 0 &&
      nc < REV_SIZE &&
      board[nr][nc] === player
    ) {
      allFlips.push(...line);
    }
  }
  return allFlips;
}

export function getReversiValidMoves(board: RevBoard, player: 1 | 2): [number, number][] {
  const moves: [number, number][] = [];
  for (let r = 0; r < REV_SIZE; r++) {
    for (let c = 0; c < REV_SIZE; c++) {
      if (getReversiFlips(board, r, c, player).length > 0) {
        moves.push([r, c]);
      }
    }
  }
  return moves;
}

export function applyReversiMove(
  board: RevBoard,
  r: number,
  c: number,
  player: 1 | 2
): RevBoard | null {
  const flips = getReversiFlips(board, r, c, player);
  if (flips.length === 0) return null;
  const next = board.map((row) => [...row]);
  next[r][c] = player;
  for (const [fr, fc] of flips) {
    next[fr][fc] = player;
  }
  return next;
}

export function countReversiDiscs(board: RevBoard): { p1: number; p2: number } {
  let p1 = 0;
  let p2 = 0;
  for (let r = 0; r < REV_SIZE; r++) {
    for (let c = 0; c < REV_SIZE; c++) {
      if (board[r][c] === 1) p1++;
      else if (board[r][c] === 2) p2++;
    }
  }
  return { p1, p2 };
}

function evaluateReversiBoard(board: RevBoard): number {
  let score = 0;
  for (let r = 0; r < REV_SIZE; r++) {
    for (let c = 0; c < REV_SIZE; c++) {
      if (board[r][c] === 2) score += REV_WEIGHTS[r][c];
      else if (board[r][c] === 1) score -= REV_WEIGHTS[r][c];
    }
  }
  const aiMob = getReversiValidMoves(board, 2).length;
  const p1Mob = getReversiValidMoves(board, 1).length;
  score += (aiMob - p1Mob) * 12;
  return score;
}

function minimaxReversi(
  board: RevBoard,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean
): { move: [number, number] | null; score: number } {
  const player: 1 | 2 = maximizing ? 2 : 1;
  const moves = getReversiValidMoves(board, player);
  const oppMoves = getReversiValidMoves(board, maximizing ? 1 : 2);

  if (depth === 0 || (moves.length === 0 && oppMoves.length === 0)) {
    return { move: null, score: evaluateReversiBoard(board) };
  }

  if (moves.length === 0) {
    return minimaxReversi(board, depth - 1, alpha, beta, !maximizing);
  }

  let bestMove = moves[0];
  if (maximizing) {
    let bestScore = -Infinity;
    for (const [r, c] of moves) {
      const next = applyReversiMove(board, r, c, 2)!;
      const res = minimaxReversi(next, depth - 1, alpha, beta, false).score;
      if (res > bestScore) {
        bestScore = res;
        bestMove = [r, c];
      }
      alpha = Math.max(alpha, bestScore);
      if (alpha >= beta) break;
    }
    return { move: bestMove, score: bestScore };
  } else {
    let bestScore = Infinity;
    for (const [r, c] of moves) {
      const next = applyReversiMove(board, r, c, 1)!;
      const res = minimaxReversi(next, depth - 1, alpha, beta, true).score;
      if (res < bestScore) {
        bestScore = res;
        bestMove = [r, c];
      }
      beta = Math.min(beta, bestScore);
      if (alpha >= beta) break;
    }
    return { move: bestMove, score: bestScore };
  }
}

export function getReversiAIMove(
  board: RevBoard,
  difficulty: Difficulty
): [number, number] | null {
  const moves = getReversiValidMoves(board, 2);
  if (moves.length === 0) return null;
  if (difficulty === 'normal') {
    // Pick move with most flips (greedy)
    let best = moves[0];
    let bestFlips = -1;
    for (const [r, c] of moves) {
      const count = getReversiFlips(board, r, c, 2).length;
      if (count > bestFlips) {
        bestFlips = count;
        best = [r, c];
      }
    }
    return best;
  }
  return minimaxReversi(board, 4, -Infinity, Infinity, true).move;
}

export function calculateReversiScore(
  p1: number,
  p2: number,
  difficulty: Difficulty
): number {
  const won = p1 > p2;
  if (!won) return Math.max(150, p1 * 30);
  const diffBonus = (p1 - p2) * 55;
  const base = 950 + p1 * 35 + diffBonus;
  return Math.round(difficulty === 'hard' ? base + 550 : base);
}

/* ============================================================================
 * 3. DAMAS TÁCTICAS (6x6 rápidas con capturas forzadas y coronación)
 * 0 = vacío, 1 = Jugador, 2 = IA, 3 = Dama Jugador, 4 = Dama IA
 * ==========================================================================*/
export const CHK_SIZE = 6;
export type ChkCell = 0 | 1 | 2 | 3 | 4;
export type ChkBoard = ChkCell[][];

export interface ChkMove {
  from: [number, number];
  to: [number, number];
  captured: [number, number] | null;
}

export function createCheckersBoard(): ChkBoard {
  const b: ChkBoard = Array.from({ length: CHK_SIZE }, () =>
    Array<ChkCell>(CHK_SIZE).fill(0)
  );
  for (let r = 0; r < CHK_SIZE; r++) {
    for (let c = 0; c < CHK_SIZE; c++) {
      if ((r + c) % 2 === 1) {
        if (r < 2) b[r][c] = 2; // IA top
        else if (r >= 4) b[r][c] = 1; // Player bottom
      }
    }
  }
  return b;
}

export function isChkPlayerPiece(cell: ChkCell, player: 1 | 2): boolean {
  if (player === 1) return cell === 1 || cell === 3;
  return cell === 2 || cell === 4;
}

export function getCheckersValidMoves(board: ChkBoard, player: 1 | 2): ChkMove[] {
  const captures: ChkMove[] = [];
  const steps: ChkMove[] = [];

  for (let r = 0; r < CHK_SIZE; r++) {
    for (let c = 0; c < CHK_SIZE; c++) {
      const piece = board[r][c];
      if (!isChkPlayerPiece(piece, player)) continue;
      const isKing = piece === 3 || piece === 4;
      const rowDirs = isKing ? [-1, 1] : player === 1 ? [-1] : [1];

      for (const dr of rowDirs) {
        for (const dc of [-1, 1]) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr < 0 || nr >= CHK_SIZE || nc < 0 || nc >= CHK_SIZE) continue;

          if (board[nr][nc] === 0) {
            steps.push({ from: [r, c], to: [nr, nc], captured: null });
          } else if (isChkPlayerPiece(board[nr][nc], player === 1 ? 2 : 1)) {
            const jr = nr + dr;
            const jc = nc + dc;
            if (
              jr >= 0 &&
              jr < CHK_SIZE &&
              jc >= 0 &&
              jc < CHK_SIZE &&
              board[jr][jc] === 0
            ) {
              captures.push({ from: [r, c], to: [jr, jc], captured: [nr, nc] });
            }
          }
        }
      }
    }
  }

  return captures.length > 0 ? captures : steps;
}

export function applyCheckersMove(board: ChkBoard, move: ChkMove): ChkBoard {
  const next = board.map((row) => [...row]);
  const [fr, fc] = move.from;
  const [tr, tc] = move.to;
  let piece = next[fr][fc];
  next[fr][fc] = 0;
  if (move.captured) {
    next[move.captured[0]][move.captured[1]] = 0;
  }
  if (piece === 1 && tr === 0) piece = 3;
  if (piece === 2 && tr === CHK_SIZE - 1) piece = 4;
  next[tr][tc] = piece;
  return next;
}

export function checkCheckersWinner(board: ChkBoard): 0 | 1 | 2 {
  const p1Moves = getCheckersValidMoves(board, 1);
  const p2Moves = getCheckersValidMoves(board, 2);
  let p1Count = 0;
  let p2Count = 0;
  for (let r = 0; r < CHK_SIZE; r++) {
    for (let c = 0; c < CHK_SIZE; c++) {
      if (isChkPlayerPiece(board[r][c], 1)) p1Count++;
      if (isChkPlayerPiece(board[r][c], 2)) p2Count++;
    }
  }
  if (p2Count === 0 || p2Moves.length === 0) return 1;
  if (p1Count === 0 || p1Moves.length === 0) return 2;
  return 0;
}

function evaluateCheckersBoard(board: ChkBoard): number {
  let score = 0;
  for (let r = 0; r < CHK_SIZE; r++) {
    for (let c = 0; c < CHK_SIZE; c++) {
      const cell = board[r][c];
      if (cell === 2) score += 100 + r * 8;
      else if (cell === 4) score += 220;
      else if (cell === 1) score -= 100 + (CHK_SIZE - 1 - r) * 8;
      else if (cell === 3) score -= 220;
    }
  }
  return score;
}

function minimaxCheckers(
  board: ChkBoard,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean
): { move: ChkMove | null; score: number } {
  const winner = checkCheckersWinner(board);
  if (winner === 2) return { move: null, score: 10000 + depth * 50 };
  if (winner === 1) return { move: null, score: -10000 - depth * 50 };
  if (depth === 0) return { move: null, score: evaluateCheckersBoard(board) };

  const moves = getCheckersValidMoves(board, maximizing ? 2 : 1);
  if (moves.length === 0) {
    return { move: null, score: maximizing ? -9000 : 9000 };
  }

  let bestMove = moves[0];
  if (maximizing) {
    let bestScore = -Infinity;
    for (const m of moves) {
      const next = applyCheckersMove(board, m);
      const val = minimaxCheckers(next, depth - 1, alpha, beta, false).score;
      if (val > bestScore) {
        bestScore = val;
        bestMove = m;
      }
      alpha = Math.max(alpha, bestScore);
      if (alpha >= beta) break;
    }
    return { move: bestMove, score: bestScore };
  } else {
    let bestScore = Infinity;
    for (const m of moves) {
      const next = applyCheckersMove(board, m);
      const val = minimaxCheckers(next, depth - 1, alpha, beta, true).score;
      if (val < bestScore) {
        bestScore = val;
        bestMove = m;
      }
      beta = Math.min(beta, bestScore);
      if (alpha >= beta) break;
    }
    return { move: bestMove, score: bestScore };
  }
}

export function getCheckersAIMove(
  board: ChkBoard,
  difficulty: Difficulty
): ChkMove | null {
  const moves = getCheckersValidMoves(board, 2);
  if (moves.length === 0) return null;
  const depth = difficulty === 'hard' ? 4 : 2;
  return minimaxCheckers(board, depth, -Infinity, Infinity, true).move;
}

export function calculateCheckersScore(
  board: ChkBoard,
  difficulty: Difficulty,
  won: boolean
): number {
  let pieces = 0;
  let kings = 0;
  for (let r = 0; r < CHK_SIZE; r++) {
    for (let c = 0; c < CHK_SIZE; c++) {
      if (board[r][c] === 1) pieces++;
      if (board[r][c] === 3) {
        pieces++;
        kings++;
      }
    }
  }
  if (!won) return Math.max(200, pieces * 70);
  const base = 1050 + pieces * 130 + kings * 160;
  return Math.round(difficulty === 'hard' ? base + 550 : base);
}

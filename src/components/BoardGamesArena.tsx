import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Crown, RotateCcw, Trophy } from 'lucide-react';
import {
  applyCheckersMove,
  applyReversiMove,
  BoardGameId,
  calculateCheckersScore,
  calculateConnect4Score,
  calculateReversiScore,
  checkCheckersWinner,
  checkConnect4Winner,
  CHK_SIZE,
  ChkBoard,
  ChkMove,
  countReversiDiscs,
  createCheckersBoard,
  createConnect4Board,
  createReversiBoard,
  Difficulty,
  dropConnect4Piece,
  getCheckersAIMove,
  getCheckersValidMoves,
  getConnect4AIMove,
  getRaffleQualification,
  getReversiAIMove,
  getReversiValidMoves,
  RAFFLE_TARGETS,
  RaffleProgressMap,
} from '../game/boardGames';
import { STORE_LOCATIONS } from '../data/catalog';
import { playBoardMoveSound, playVictoryFanfare } from '../utils/sound';

interface BoardGamesArenaProps {
  progress: RaffleProgressMap;
  onRecordGameResult: (
    gameId: BoardGameId,
    difficulty: Difficulty,
    won: boolean,
    score: number
  ) => void;
  raffleTicket: string | null;
  onSubmitRaffle: (name: string, email: string, storeId: string) => void;
}

const GAME_META: Record<
  BoardGameId,
  { title: string; subtitle: string; rules: string }
> = {
  connect4: {
    title: '01. Conecta 4 Táctico',
    subtitle: 'Alinea 4 fichas antes que la IA Minimax',
    rules: 'Pulsa cualquier columna para soltar tu ficha ámbar. Gana en modo Difícil en pocas jugadas para superar los 1.500 pts.',
  },
  reversi: {
    title: '02. Reversi / Othello',
    subtitle: 'Controla las esquinas y voltea el tablero 6×6',
    rules: 'Coloca tu ficha rodeando fichas rivales para capturarlas. Supera los 1.400 pts en Difícil para sellar este reto.',
  },
  checkers: {
    title: '03. Damas Tácticas',
    subtitle: 'Capturas forzadas y coronación de damas',
    rules: 'Selecciona una ficha ámbar y muévela en diagonal. Las capturas son obligatorias. Gana en Difícil con ≥ 1.600 pts.',
  },
};

export const BoardGamesArena: React.FC<BoardGamesArenaProps> = ({
  progress,
  onRecordGameResult,
  raffleTicket,
  onSubmitRaffle,
}) => {
  const [activeGame, setActiveGame] = useState<BoardGameId>('connect4');
  const [difficulty, setDifficulty] = useState<Difficulty>('hard');
  const [turn, setTurn] = useState<'player' | 'ai' | 'done'>('player');
  const [resultInfo, setResultInfo] = useState<{
    won: boolean;
    draw?: boolean;
    score: number;
    message: string;
  } | null>(null);

  // Game states
  const [c4Board, setC4Board] = useState(createConnect4Board);
  const [c4Moves, setC4Moves] = useState(0);

  const [revBoard, setRevBoard] = useState(createReversiBoard);

  const [chkBoard, setChkBoard] = useState<ChkBoard>(createCheckersBoard);
  const [chkSelected, setChkSelected] = useState<[number, number] | null>(null);

  // Raffle registration form
  const [playerName, setPlayerName] = useState('');
  const [playerEmail, setPlayerEmail] = useState('');
  const [preferredStore, setPreferredStore] = useState(STORE_LOCATIONS[0].id);
  const [formError, setFormError] = useState('');

  const qualification = getRaffleQualification(progress);

  const resetActiveGame = (targetGame: BoardGameId = activeGame) => {
    setTurn('player');
    setResultInfo(null);
    setChkSelected(null);
    if (targetGame === 'connect4') {
      setC4Board(createConnect4Board());
      setC4Moves(0);
    } else if (targetGame === 'reversi') {
      setRevBoard(createReversiBoard());
    } else {
      setChkBoard(createCheckersBoard());
    }
  };

  const handleSelectGame = (id: BoardGameId) => {
    setActiveGame(id);
    resetActiveGame(id);
  };

  const finishMatch = (
    gameId: BoardGameId,
    won: boolean,
    score: number,
    message: string,
    draw = false
  ) => {
    setTurn('done');
    setResultInfo({ won, draw, score, message });
    onRecordGameResult(gameId, difficulty, won, score);
    if (won) playVictoryFanfare();
  };

  /* ---- CONNECT 4 HANDLER ---- */
  const handleC4Click = (col: number) => {
    if (turn !== 'player' || activeGame !== 'connect4') return;
    const drop = dropConnect4Piece(c4Board, col, 1);
    if (!drop) return;
    playBoardMoveSound();
    const nextMoves = c4Moves + 1;
    setC4Board(drop.board);
    setC4Moves(nextMoves);

    const w = checkConnect4Winner(drop.board);
    if (w === 1) {
      const score = calculateConnect4Score(nextMoves, difficulty, true);
      finishMatch('connect4', true, score, '¡Victoria en Conecta 4!');
      return;
    }
    if (w === 'draw') {
      finishMatch('connect4', false, 400, 'Empate táctico. Inténtalo de nuevo.', true);
      return;
    }
    setTurn('ai');
  };

  useEffect(() => {
    if (activeGame !== 'connect4' || turn !== 'ai') return;
    const timer = setTimeout(() => {
      const aiCol = getConnect4AIMove(c4Board, difficulty);
      if (aiCol === -1) {
        finishMatch('connect4', false, 400, 'Tablero completo. Empate.', true);
        return;
      }
      const res = dropConnect4Piece(c4Board, aiCol, 2);
      if (!res) return;
      playBoardMoveSound();
      setC4Board(res.board);
      const w = checkConnect4Winner(res.board);
      if (w === 2) {
        const score = calculateConnect4Score(c4Moves, difficulty, false);
        finishMatch('connect4', false, score, 'La IA completó 4 en raya.');
      } else if (w === 'draw') {
        finishMatch('connect4', false, 400, 'Empate táctico.', true);
      } else {
        setTurn('player');
      }
    }, 420);
    return () => clearTimeout(timer);
  }, [activeGame, turn, c4Board, difficulty, c4Moves]);

  /* ---- REVERSI HANDLER ---- */
  const revValidMoves =
    activeGame === 'reversi' && turn === 'player'
      ? getReversiValidMoves(revBoard, 1)
      : [];

  const handleRevClick = (r: number, c: number) => {
    if (turn !== 'player' || activeGame !== 'reversi') return;
    const next = applyReversiMove(revBoard, r, c, 1);
    if (!next) return;
    playBoardMoveSound();
    setRevBoard(next);

    const aiMoves = getReversiValidMoves(next, 2);
    const pMoves = getReversiValidMoves(next, 1);
    if (aiMoves.length === 0 && pMoves.length === 0) {
      const { p1, p2 } = countReversiDiscs(next);
      const won = p1 > p2;
      const score = calculateReversiScore(p1, p2, difficulty);
      finishMatch(
        'reversi',
        won,
        score,
        won ? `Victoria ${p1} a ${p2} en Reversi.` : `Derrota ${p1} a ${p2}.`,
        p1 === p2
      );
      return;
    }
    if (aiMoves.length > 0) {
      setTurn('ai');
    }
  };

  useEffect(() => {
    if (activeGame !== 'reversi' || turn !== 'ai') return;
    const timer = setTimeout(() => {
      let currentBoard = revBoard;
      const aiMove = getReversiAIMove(currentBoard, difficulty);
      if (aiMove) {
        currentBoard = applyReversiMove(currentBoard, aiMove[0], aiMove[1], 2)!;
        playBoardMoveSound();
        setRevBoard(currentBoard);
      }

      const nextPlayerMoves = getReversiValidMoves(currentBoard, 1);
      const nextAiMoves = getReversiValidMoves(currentBoard, 2);
      if (nextPlayerMoves.length === 0 && nextAiMoves.length === 0) {
        const { p1, p2 } = countReversiDiscs(currentBoard);
        const won = p1 > p2;
        const score = calculateReversiScore(p1, p2, difficulty);
        finishMatch(
          'reversi',
          won,
          score,
          won ? `Victoria ${p1} a ${p2} en Reversi.` : `Derrota ${p1} a ${p2}.`,
          p1 === p2
        );
      } else if (nextPlayerMoves.length === 0) {
        // Player has no move; AI plays again next tick
        setTurn('ai');
      } else {
        setTurn('player');
      }
    }, 450);
    return () => clearTimeout(timer);
  }, [activeGame, turn, revBoard, difficulty]);

  /* ---- CHECKERS HANDLER ---- */
  const chkValidMoves =
    activeGame === 'checkers' && turn === 'player'
      ? getCheckersValidMoves(chkBoard, 1)
      : [];

  const handleChkSquareClick = (r: number, c: number) => {
    if (turn !== 'player' || activeGame !== 'checkers') return;
    if (chkSelected) {
      const matchedMove = chkValidMoves.find(
        (m) =>
          m.from[0] === chkSelected[0] &&
          m.from[1] === chkSelected[1] &&
          m.to[0] === r &&
          m.to[1] === c
      );
      if (matchedMove) {
        playBoardMoveSound();
        const next = applyCheckersMove(chkBoard, matchedMove);
        setChkBoard(next);
        setChkSelected(null);
        const w = checkCheckersWinner(next);
        if (w === 1) {
          const score = calculateCheckersScore(next, difficulty, true);
          finishMatch('checkers', true, score, '¡Victoria en Damas Tácticas!');
          return;
        }
        setTurn('ai');
        return;
      }
    }

    const canSelect = chkValidMoves.some((m) => m.from[0] === r && m.from[1] === c);
    setChkSelected(canSelect ? [r, c] : null);
  };

  useEffect(() => {
    if (activeGame !== 'checkers' || turn !== 'ai') return;
    const timer = setTimeout(() => {
      const aiMove: ChkMove | null = getCheckersAIMove(chkBoard, difficulty);
      if (!aiMove) {
        const score = calculateCheckersScore(chkBoard, difficulty, true);
        finishMatch('checkers', true, score, '¡Sin movimientos para la IA! Victoria.');
        return;
      }
      const next = applyCheckersMove(chkBoard, aiMove);
      playBoardMoveSound();
      setChkBoard(next);
      const w = checkCheckersWinner(next);
      if (w === 2) {
        const score = calculateCheckersScore(next, difficulty, false);
        finishMatch('checkers', false, score, 'La IA capturó tus piezas.');
      } else {
        setTurn('player');
      }
    }, 450);
    return () => clearTimeout(timer);
  }, [activeGame, turn, chkBoard, difficulty]);

  const handleRaffleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerName.trim() || !playerEmail.includes('@')) {
      setFormError('Introduce tu nombre completo y un correo electrónico válido.');
      return;
    }
    setFormError('');
    onSubmitRaffle(playerName.trim(), playerEmail.trim(), preferredStore);
  };

  const revCounts = countReversiDiscs(revBoard);

  return (
    <section
      id="sorteo-ps5"
      aria-labelledby="sorteo-heading"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <div className="rounded-xl border border-zinc-800 bg-[#121419]/95 p-6 sm:p-8">
        {/* Header & Raffle Progress Strip */}
        <div className="flex flex-col gap-6 border-b border-zinc-800 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider text-amber-400 uppercase">
              Sorteo PS5 Pro · Reto Online
            </p>
            <h2
              id="sorteo-heading"
              className="mt-2 font-display text-4xl font-bold tracking-tight text-zinc-50 sm:text-5xl"
            >
              Supera los 3 juegos de mesa en modo difícil
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              Vence a la IA en <strong className="text-zinc-200">Modo Difícil</strong> alcanzando la puntuación objetivo en los tres tableros para desbloquear tu participación directa en el sorteo de una PlayStation 5.
            </p>
          </div>

          <div className="flex items-center gap-6 rounded-lg border border-zinc-800 bg-[#0B0C0F] px-5 py-3.5">
            <div>
              <p className="text-xs text-zinc-400">Sellos Modo Difícil</p>
              <p className="font-mono-tabular text-2xl font-bold text-amber-400">
                {qualification.completedCount} / {qualification.totalRequired}
              </p>
            </div>
            <div className="h-9 w-px bg-zinc-800" aria-hidden="true" />
            <div>
              <p className="text-xs text-zinc-400">Puntuación Total</p>
              <p className="font-mono-tabular text-2xl font-bold text-zinc-100">
                {qualification.totalHardScore}
              </p>
            </div>
          </div>
        </div>

        {/* 3 Board Game Selector Cards */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {(['connect4', 'reversi', 'checkers'] as BoardGameId[]).map((id) => {
            const rec = progress[id];
            const target = RAFFLE_TARGETS[id];
            const passed = rec.hardWon && rec.bestHardScore >= target;
            const active = activeGame === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectGame(id)}
                className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-amber-500 bg-amber-500/10'
                    : 'border-zinc-800 bg-[#0B0C0F]/80 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-zinc-100">
                      {GAME_META[id].title}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      {GAME_META[id].subtitle}
                    </p>
                  </div>
                  {passed ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" aria-label="Superado en difícil" />
                  ) : (
                    <Trophy className="h-4 w-4 text-zinc-500 shrink-0" aria-hidden="true" />
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-zinc-800/80 pt-3 font-mono-tabular text-xs">
                  <span className={passed ? 'text-emerald-400' : 'text-zinc-400'}>
                    {passed ? 'Sello desbloqueado' : `Meta Difícil: ${target} pts`}
                  </span>
                  <span className="text-zinc-200">Récord: {rec.bestHardScore}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive Board Arena */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Board Surface */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-800 bg-[#0B0C0F] p-5 lg:col-span-7">
            <div className="mb-4 flex w-full flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold text-zinc-200">
                  {turn === 'player'
                    ? 'Tu turno (Fichas Ámbar)'
                    : turn === 'ai'
                    ? 'Turno de la IA...'
                    : 'Partida finalizada'}
                </span>
                {activeGame === 'reversi' && (
                  <span className="font-mono-tabular text-zinc-400">
                    · Tú {revCounts.p1} — IA {revCounts.p2}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <div className="flex rounded-lg border border-zinc-800 bg-[#121419] p-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setDifficulty('normal');
                      resetActiveGame();
                    }}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                      difficulty === 'normal'
                        ? 'bg-zinc-700 text-zinc-100'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    Normal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDifficulty('hard');
                      resetActiveGame();
                    }}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                      difficulty === 'hard'
                        ? 'bg-amber-500 text-zinc-950 font-semibold'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    Difícil (PS5)
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => resetActiveGame()}
                  aria-label="Reiniciar tablero"
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 px-2.5 py-1.5 text-xs text-zinc-300 hover:border-amber-500 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reiniciar
                </button>
              </div>
            </div>

            {/* CONNECT 4 BOARD */}
            {activeGame === 'connect4' && (
              <div
                data-testid="board-connect4"
                className="w-full max-w-md rounded-xl border border-zinc-800 bg-[#161A23] p-3"
              >
                <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                  {c4Board.map((row, rIdx) =>
                    row.map((cell, cIdx) => (
                      <button
                        key={`${rIdx}-${cIdx}`}
                        type="button"
                        onClick={() => handleC4Click(cIdx)}
                        disabled={turn !== 'player'}
                        aria-label={`Columna ${cIdx + 1}, fila ${rIdx + 1}`}
                        className="flex aspect-square items-center justify-center rounded-full border border-zinc-800 bg-[#0B0C0F] transition-transform hover:scale-105 cursor-pointer disabled:cursor-default"
                      >
                        {cell === 1 && (
                          <span className="h-4/5 w-4/5 rounded-full bg-amber-400 shadow-inner" />
                        )}
                        {cell === 2 && (
                          <span className="h-4/5 w-4/5 rounded-full bg-rose-500 shadow-inner" />
                        )}
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* REVERSI BOARD */}
            {activeGame === 'reversi' && (
              <div
                data-testid="board-reversi"
                className="w-full max-w-sm rounded-xl border border-zinc-800 bg-[#0F3D2E] p-3"
              >
                <div className="grid grid-cols-6 gap-1.5">
                  {revBoard.map((row, rIdx) =>
                    row.map((cell, cIdx) => {
                      const isLegal = revValidMoves.some(
                        ([vr, vc]) => vr === rIdx && vc === cIdx
                      );
                      return (
                        <button
                          key={`${rIdx}-${cIdx}`}
                          type="button"
                          onClick={() => handleRevClick(rIdx, cIdx)}
                          disabled={!isLegal || turn !== 'player'}
                          aria-label={`Casilla ${rIdx + 1},${cIdx + 1}`}
                          className={`flex aspect-square items-center justify-center rounded-md border transition-colors ${
                            isLegal
                              ? 'border-amber-400/70 bg-emerald-900/80 hover:bg-emerald-800 cursor-pointer'
                              : 'border-emerald-950/80 bg-emerald-950/50 cursor-default'
                          }`}
                        >
                          {cell === 1 && (
                            <span className="h-4/5 w-4/5 rounded-full bg-amber-400 shadow" />
                          )}
                          {cell === 2 && (
                            <span className="h-4/5 w-4/5 rounded-full bg-zinc-950 border border-zinc-700 shadow" />
                          )}
                          {cell === 0 && isLegal && (
                            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/50" />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* CHECKERS BOARD */}
            {activeGame === 'checkers' && (
              <div
                data-testid="board-checkers"
                className="w-full max-w-sm rounded-xl border border-zinc-800 bg-[#1B1714] p-3"
              >
                <div className="grid grid-cols-6 gap-1">
                  {chkBoard.map((row, rIdx) =>
                    row.map((cell, cIdx) => {
                      const isDarkSquare = (rIdx + cIdx) % 2 === 1;
                      const isSelected =
                        chkSelected?.[0] === rIdx && chkSelected?.[1] === cIdx;
                      const isDest =
                        chkSelected &&
                        chkValidMoves.some(
                          (m) =>
                            m.from[0] === chkSelected[0] &&
                            m.from[1] === chkSelected[1] &&
                            m.to[0] === rIdx &&
                            m.to[1] === cIdx
                        );
                      const isSelectable = chkValidMoves.some(
                        (m) => m.from[0] === rIdx && m.from[1] === cIdx
                      );

                      return (
                        <button
                          key={`${rIdx}-${cIdx}`}
                          type="button"
                          onClick={() => handleChkSquareClick(rIdx, cIdx)}
                          disabled={!isDarkSquare || turn !== 'player'}
                          aria-label={`Damas fila ${rIdx + 1} columna ${cIdx + 1}`}
                          className={`flex aspect-square items-center justify-center rounded-sm transition-colors ${
                            !isDarkSquare
                              ? 'bg-[#352C24]'
                              : isSelected
                              ? 'bg-amber-500/35 ring-2 ring-amber-400 cursor-pointer'
                              : isDest
                              ? 'bg-emerald-700/60 ring-2 ring-emerald-400 cursor-pointer'
                              : isSelectable
                              ? 'bg-[#171310] hover:bg-zinc-800 cursor-pointer'
                              : 'bg-[#171310]'
                          }`}
                        >
                          {(cell === 1 || cell === 3) && (
                            <span className="flex h-3/4 w-3/4 items-center justify-center rounded-full bg-amber-400 text-zinc-950 shadow">
                              {cell === 3 && <Crown className="h-3.5 w-3.5" />}
                            </span>
                          )}
                          {(cell === 2 || cell === 4) && (
                            <span className="flex h-3/4 w-3/4 items-center justify-center rounded-full bg-rose-600 text-white shadow">
                              {cell === 4 && <Crown className="h-3.5 w-3.5" />}
                            </span>
                          )}
                          {cell === 0 && isDest && (
                            <span className="h-3 w-3 rounded-full bg-emerald-400" />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
                <p className="mt-2 text-center text-[11px] text-zinc-400">
                  {CHK_SIZE}×{CHK_SIZE} · Pulsa tu ficha resaltada y luego la casilla verde de destino.
                </p>
              </div>
            )}

            {/* Result Banner inside Board */}
            {resultInfo && (
              <div
                role="status"
                className={`mt-4 flex w-full flex-wrap items-center justify-between gap-3 rounded-lg border p-3.5 text-sm ${
                  resultInfo.won
                    ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                    : 'border-zinc-700 bg-zinc-900 text-zinc-200'
                }`}
              >
                <div>
                  <p className="font-semibold">{resultInfo.message}</p>
                  <p className="font-mono-tabular text-xs text-zinc-300">
                    Puntuación obtenida: {resultInfo.score} pts ({difficulty === 'hard' ? 'Difícil' : 'Normal'})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => resetActiveGame()}
                  className="rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-amber-400 cursor-pointer"
                >
                  Jugar de nuevo
                </button>
              </div>
            )}
          </div>

          {/* Right Panel: Rules + PS5 Raffle Registration */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <div className="rounded-xl border border-zinc-800 bg-[#0B0C0F]/90 p-5">
              <h3 className="text-base font-semibold text-zinc-100">
                {GAME_META[activeGame].title}
              </h3>
              <p className="mt-2 text-sm text-zinc-400">
                {GAME_META[activeGame].rules}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-zinc-800 pt-3 font-mono-tabular text-xs text-zinc-300">
                <span>Objetivo sorteo PS5:</span>
                <span className="text-amber-400 font-semibold">
                  ≥ {RAFFLE_TARGETS[activeGame]} pts en Difícil
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-[#0B0C0F]/90 p-5">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-amber-400" aria-hidden="true" />
                <h3 className="text-base font-semibold text-zinc-100">
                  Boleto Sorteo PlayStation 5 Pro
                </h3>
              </div>

              {raffleTicket ? (
                <div className="mt-4 rounded-lg border border-emerald-500/40 bg-emerald-950/30 p-4 text-sm text-emerald-200">
                  <p className="font-semibold">Participación confirmada</p>
                  <p className="mt-1 text-xs text-emerald-300/90">
                    Tu boleto oficial ha quedado registrado con {qualification.totalHardScore} puntos en modo difícil:
                  </p>
                  <p className="mt-2 font-mono-tabular text-lg font-bold text-emerald-300">
                    {raffleTicket}
                  </p>
                </div>
              ) : qualification.qualified ? (
                <form onSubmit={handleRaffleSubmit} className="mt-4 space-y-3">
                  <p className="text-xs text-emerald-400">
                    ¡Has superado los 3 juegos en modo difícil! Completa tu registro para emitir tu boleto oficial.
                  </p>
                  <div>
                    <label htmlFor="raffle-name" className="block text-xs text-zinc-400">
                      Nombre completo
                    </label>
                    <input
                      id="raffle-name"
                      type="text"
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)}
                      placeholder="Ej. Carlos Mendoza"
                      className="mt-1 w-full rounded-lg border border-zinc-800 bg-[#121419] px-3 py-2 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="raffle-email" className="block text-xs text-zinc-400">
                      Correo electrónico
                    </label>
                    <input
                      id="raffle-email"
                      type="email"
                      value={playerEmail}
                      onChange={(e) => setPlayerEmail(e.target.value)}
                      placeholder="jugador@ejemplo.com"
                      className="mt-1 w-full rounded-lg border border-zinc-800 bg-[#121419] px-3 py-2 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="raffle-store" className="block text-xs text-zinc-400">
                      Tienda de recogida en caso de premio
                    </label>
                    <select
                      id="raffle-store"
                      value={preferredStore}
                      onChange={(e) => setPreferredStore(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-zinc-800 bg-[#121419] px-3 py-2 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
                    >
                      {STORE_LOCATIONS.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.city})
                        </option>
                      ))}
                    </select>
                  </div>
                  {formError && <p className="text-xs text-rose-400">{formError}</p>}
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-amber-500 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-amber-400 transition-colors cursor-pointer"
                  >
                    Registrar participación PS5
                  </button>
                </form>
              ) : (
                <div className="mt-3 space-y-2 text-xs text-zinc-400">
                  <p>
                    Completa los 3 sellos en modo <strong className="text-zinc-200">Difícil</strong> para desbloquear el formulario del sorteo:
                  </p>
                  <ul className="space-y-1.5 font-mono-tabular">
                    {(['connect4', 'reversi', 'checkers'] as BoardGameId[]).map((id) => {
                      const done =
                        progress[id].hardWon &&
                        progress[id].bestHardScore >= RAFFLE_TARGETS[id];
                      return (
                        <li key={id} className="flex items-center justify-between">
                          <span>{GAME_META[id].title}</span>
                          <span className={done ? 'text-emerald-400' : 'text-zinc-500'}>
                            {done ? 'Completado' : `Falta (≥ ${RAFFLE_TARGETS[id]})`}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import styles from "./TetrisGame.module.css";

const ROWS = 20;
const COLS = 10;
const INITIAL_DROP_INTERVAL = 950;
const SOFT_DROP_INTERVAL = 50;
const LINE_SCORES = [0, 100, 300, 500, 800];
const TSPIN_SCORES = {
  0: 400,
  1: 800,
  2: 1200,
  3: 1600
};

const TETROMINOES = {
  I: [
    [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ],
    [
      [0, 0, 1, 0],
      [0, 0, 1, 0],
      [0, 0, 1, 0],
      [0, 0, 1, 0]
    ],
    [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0]
    ],
    [
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 1, 0, 0]
    ]
  ],
  J: [
    [
      [1, 0, 0, 0],
      [1, 1, 1, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ],
    [
      [0, 1, 1, 0],
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 0, 0, 0]
    ],
    [
      [0, 0, 0, 0],
      [1, 1, 1, 0],
      [0, 0, 1, 0],
      [0, 0, 0, 0]
    ],
    [
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [1, 1, 0, 0],
      [0, 0, 0, 0]
    ]
  ],
  L: [
    [
      [0, 0, 1, 0],
      [1, 1, 1, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ],
    [
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 1, 1, 0],
      [0, 0, 0, 0]
    ],
    [
      [0, 0, 0, 0],
      [1, 1, 1, 0],
      [1, 0, 0, 0],
      [0, 0, 0, 0]
    ],
    [
      [1, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 0, 0, 0]
    ]
  ],
  O: [
    [
      [0, 1, 1, 0],
      [0, 1, 1, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ],
    [
      [0, 1, 1, 0],
      [0, 1, 1, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ],
    [
      [0, 1, 1, 0],
      [0, 1, 1, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ],
    [
      [0, 1, 1, 0],
      [0, 1, 1, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ]
  ],
  S: [
    [
      [0, 1, 1, 0],
      [1, 1, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ],
    [
      [0, 1, 0, 0],
      [0, 1, 1, 0],
      [0, 0, 1, 0],
      [0, 0, 0, 0]
    ],
    [
      [0, 0, 0, 0],
      [0, 1, 1, 0],
      [1, 1, 0, 0],
      [0, 0, 0, 0]
    ],
    [
      [1, 0, 0, 0],
      [1, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 0, 0, 0]
    ]
  ],
  T: [
    [
      [0, 1, 0, 0],
      [1, 1, 1, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ],
    [
      [0, 1, 0, 0],
      [0, 1, 1, 0],
      [0, 1, 0, 0],
      [0, 0, 0, 0]
    ],
    [
      [0, 0, 0, 0],
      [1, 1, 1, 0],
      [0, 1, 0, 0],
      [0, 0, 0, 0]
    ],
    [
      [0, 1, 0, 0],
      [1, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 0, 0, 0]
    ]
  ],
  Z: [
    [
      [1, 1, 0, 0],
      [0, 1, 1, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ],
    [
      [0, 0, 1, 0],
      [0, 1, 1, 0],
      [0, 1, 0, 0],
      [0, 0, 0, 0]
    ],
    [
      [0, 0, 0, 0],
      [1, 1, 0, 0],
      [0, 1, 1, 0],
      [0, 0, 0, 0]
    ],
    [
      [0, 1, 0, 0],
      [1, 1, 0, 0],
      [1, 0, 0, 0],
      [0, 0, 0, 0]
    ]
  ]
};

const COLOR_MAP = {
  I: "#4df6ff",
  J: "#7db2ff",
  L: "#ff9c5b",
  O: "#ffe066",
  S: "#5dff9c",
  T: "#c96bff",
  Z: "#ff6b8b"
};

const SPAWN_POSITIONS = {
  I: { row: -1, col: 3 },
  O: { row: -1, col: 4 }
};

const createEmptyBoard = () =>
  Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => null));

const createBag = () => {
  const pieces = Object.keys(TETROMINOES);
  for (let i = pieces.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pieces[i], pieces[j]] = [pieces[j], pieces[i]];
  }
  return pieces;
};

const ensureQueue = (queue) => {
  const result = [...queue];
  while (result.length < 12) {
    result.push(...createBag());
  }
  return result;
};

const getSpawnPosition = (type) => {
  const fallback = { row: -1, col: 3 };
  return SPAWN_POSITIONS[type] ?? fallback;
};

const getShape = (piece) => TETROMINOES[piece.type][piece.rotation];

const checkCollision = (board, piece, position) => {
  const shape = getShape(piece);
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      if (!shape[r][c]) continue;
      const boardRow = position.row + r;
      const boardCol = position.col + c;
      if (boardCol < 0 || boardCol >= COLS || boardRow >= ROWS) return true;
      if (boardRow >= 0 && board[boardRow][boardCol]) return true;
    }
  }
  return false;
};

const mergePiece = (board, piece, position) => {
  const nextBoard = board.map((row) => row.slice());
  const shape = getShape(piece);
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      if (!shape[r][c]) continue;
      const boardRow = position.row + r;
      const boardCol = position.col + c;
      if (boardRow < 0) continue;
      nextBoard[boardRow][boardCol] = {
        color: COLOR_MAP[piece.type],
        type: piece.type,
        locked: true
      };
    }
  }
  return nextBoard;
};

const clearLines = (board) => {
  const newBoard = [];
  let cleared = 0;
  for (let r = 0; r < ROWS; r += 1) {
    const isFull = board[r].every((cell) => cell);
    if (isFull) {
      cleared += 1;
    } else {
      newBoard.push(board[r]);
    }
  }
  while (newBoard.length < ROWS) {
    newBoard.unshift(Array.from({ length: COLS }, () => null));
  }
  return { board: newBoard, clearedLines: cleared };
};

const calculateDropInterval = (level) => Math.max(70, INITIAL_DROP_INTERVAL * Math.pow(0.85, level - 1));

const detectTSpin = (board, piece, position, lastMove) => {
  if (piece.type !== "T" || lastMove !== "rotate") return { isTSpin: false, isMini: false };
  const centerRow = position.row + 1;
  const centerCol = position.col + 1;
  const corners = [
    [centerRow - 1, centerCol - 1],
    [centerRow - 1, centerCol + 1],
    [centerRow + 1, centerCol - 1],
    [centerRow + 1, centerCol + 1]
  ];
  let occupied = 0;
  corners.forEach(([row, col]) => {
    if (row < 0 || row >= ROWS || col < 0 || col >= COLS) {
      occupied += 1;
    } else if (board[row][col]) {
      occupied += 1;
    }
  });
  const isMini = occupied === 3;
  return { isTSpin: occupied >= 3, isMini };
};

const getGhostPosition = (board, piece, position) => {
  let ghostRow = position.row;
  while (!checkCollision(board, piece, { row: ghostRow + 1, col: position.col })) {
    ghostRow += 1;
  }
  return { row: ghostRow, col: position.col };
};

const mapMiniGrid = (type) => {
  const piece = { type, rotation: 0 };
  const shape = getShape(piece);
  const mini = Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => 0));
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      mini[r][c] = shape[r][c];
    }
  }
  return mini;
};

const useInterval = (callback, delay, active = true) => {
  const savedCallback = useRef();
  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!active || delay === null) return undefined;
    const tick = () => savedCallback.current?.();
    const id = setInterval(tick, delay);
    return () => clearInterval(id);
  }, [delay, active]);
};

const formatElapsed = (ms) => {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
};

const INITIAL_STATS = {
  score: 0,
  lines: 0,
  level: 1,
  combo: -1,
  maxCombo: 0,
  backToBackChain: 0,
  backToBackMax: 0,
  tspins: 0,
  tetris: 0,
  piecesPlaced: 0,
  hardDrops: 0,
  softDrops: 0
};

function TetrisGame() {
  const [board, setBoard] = useState(createEmptyBoard);
  const [activePiece, setActivePiece] = useState(null);
  const [position, setPosition] = useState({ row: 0, col: 0 });
  const [queue, setQueue] = useState(() => ensureQueue([]));
  const [holdPiece, setHoldPiece] = useState(null);
  const [canHold, setCanHold] = useState(true);
  const [stats, setStats] = useState(INITIAL_STATS);
  const [gameStatus, setGameStatus] = useState("idle");
  const [dropInterval, setDropInterval] = useState(INITIAL_DROP_INTERVAL);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [softDropActive, setSoftDropActive] = useState(false);
  const [b2bActive, setB2bActive] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  const queueRef = useRef(queue);
  const boardRef = useRef(board);
  const activePieceRef = useRef(activePiece);
  const positionRef = useRef(position);
  const statsRef = useRef(stats);
  const gameStatusRef = useRef(gameStatus);

  const startTimeRef = useRef(null);
  const pauseTimeRef = useRef(null);
  const lastMoveRef = useRef(null);

  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);

  useEffect(() => {
    boardRef.current = board;
  }, [board]);

  useEffect(() => {
    activePieceRef.current = activePiece;
  }, [activePiece]);

  useEffect(() => {
    positionRef.current = position;
  }, [position]);

  useEffect(() => {
    statsRef.current = stats;
  }, [stats]);

  useEffect(() => {
    gameStatusRef.current = gameStatus;
  }, [gameStatus]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const touchCapable = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    setIsTouchDevice(touchCapable);
  }, []);

  const spawnNextPiece = useCallback(
    (overrideBoard) => {
      const currentBoard = overrideBoard ?? boardRef.current;
      const hydratedQueue = ensureQueue(queueRef.current);
      const [nextType, ...rest] = hydratedQueue;
      const nextPiece = { type: nextType, rotation: 0 };
      const spawnPos = getSpawnPosition(nextType);
      if (checkCollision(currentBoard, nextPiece, spawnPos)) {
        setBoard(currentBoard);
        setActivePiece(null);
        setQueue(rest);
        setGameStatus("gameover");
        return;
      }
      setBoard(currentBoard);
      setQueue(rest);
      setActivePiece(nextPiece);
      setPosition(spawnPos);
      setCanHold(true);
      lastMoveRef.current = null;
    },
    []
  );

  const resetGame = useCallback(() => {
    const freshQueue = ensureQueue([]);
    const [nextType, ...rest] = freshQueue;
    const initialPiece = { type: nextType, rotation: 0 };
    const spawnPos = getSpawnPosition(nextType);
    const freshBoard = createEmptyBoard();
    setBoard(freshBoard);
    setQueue(rest);
    setActivePiece(initialPiece);
    setPosition(spawnPos);
    setHoldPiece(null);
    setCanHold(true);
    setStats(INITIAL_STATS);
    setDropInterval(INITIAL_DROP_INTERVAL);
    setSoftDropActive(false);
    setB2bActive(false);
    setGameStatus("playing");
    setElapsedMs(0);
    startTimeRef.current = Date.now();
    pauseTimeRef.current = null;
    lastMoveRef.current = null;
  }, []);

  const togglePause = useCallback(() => {
    if (gameStatusRef.current === "playing") {
      pauseTimeRef.current = Date.now();
      setGameStatus("paused");
    } else if (gameStatusRef.current === "paused") {
      if (pauseTimeRef.current && startTimeRef.current) {
        const pausedDuration = Date.now() - pauseTimeRef.current;
        startTimeRef.current += pausedDuration;
      }
      setGameStatus("playing");
    }
  }, []);

  useEffect(() => {
    if (gameStatus === "playing") {
      if (!startTimeRef.current) {
        startTimeRef.current = Date.now();
      }
      const timer = setInterval(() => {
        if (startTimeRef.current) {
          setElapsedMs(Date.now() - startTimeRef.current);
        }
      }, 250);
      return () => clearInterval(timer);
    }
    return undefined;
  }, [gameStatus]);

  useEffect(() => {
    setDropInterval(calculateDropInterval(stats.level));
  }, [stats.level]);

  useEffect(() => {
    if (gameStatus !== "playing" && softDropActive) {
      setSoftDropActive(false);
    }
  }, [gameStatus, softDropActive]);

  const attemptMove = useCallback((deltaRow, deltaCol) => {
    const piece = activePieceRef.current;
    if (!piece) return false;
    const newPosition = {
      row: positionRef.current.row + deltaRow,
      col: positionRef.current.col + deltaCol
    };
    if (checkCollision(boardRef.current, piece, newPosition)) {
      return false;
    }
    setPosition(newPosition);
    if (deltaRow !== 0 || deltaCol !== 0) {
      lastMoveRef.current = deltaRow !== 0 ? "drop" : "move";
    }
    return true;
  }, []);

  const lockPiece = useCallback(() => {
    const piece = activePieceRef.current;
    const pos = positionRef.current;
    if (!piece) return;
    const mergedBoard = mergePiece(boardRef.current, piece, pos);
    const { isTSpin, isMini } = detectTSpin(mergedBoard, piece, pos, lastMoveRef.current);
    const { board: clearedBoard, clearedLines } = clearLines(mergedBoard);
    const hadB2b = b2bActive;
    const b2bEligible = clearedLines > 0 && (clearedLines === 4 || isTSpin);
    let nextB2bActive = b2bActive;
    if (clearedLines > 0) {
      nextB2bActive = b2bEligible;
    }

    setB2bActive(nextB2bActive);
    setStats((prev) => {
      const newLines = prev.lines + clearedLines;
      const newLevel = Math.floor(newLines / 10) + 1;
      const newCombo = clearedLines > 0 ? prev.combo + 1 : -1;
      const comboBonus = clearedLines > 0 && newCombo > 0 ? 50 * newCombo * newLevel : 0;

      let baseScore = 0;
      if (isTSpin) {
        const tspinKey = Math.min(clearedLines, 3);
        baseScore = (isMini && clearedLines === 1 ? 200 : TSPIN_SCORES[tspinKey] ?? 0) * newLevel;
      } else {
        baseScore = (LINE_SCORES[clearedLines] ?? 0) * newLevel;
      }
      if (hadB2b && (isTSpin || clearedLines === 4)) {
        baseScore = Math.floor(baseScore * 1.5);
      }

      const updated = {
        ...prev,
        score: prev.score + baseScore + comboBonus,
        lines: newLines,
        level: Math.max(newLevel, 1),
        combo: newCombo,
        maxCombo: Math.max(prev.maxCombo, newCombo),
        backToBackChain: b2bEligible ? prev.backToBackChain + 1 : clearedLines > 0 ? 0 : prev.backToBackChain,
        backToBackMax: b2bEligible
          ? Math.max(prev.backToBackMax, prev.backToBackChain + 1)
          : prev.backToBackMax,
        tspins: isTSpin ? prev.tspins + 1 : prev.tspins,
        tetris: clearedLines === 4 ? prev.tetris + 1 : prev.tetris,
        piecesPlaced: prev.piecesPlaced + 1
      };
      return updated;
    });

    spawnNextPiece(clearedBoard);
  }, [b2bActive, spawnNextPiece]);

  const hardDrop = useCallback(() => {
    const piece = activePieceRef.current;
    if (!piece) return;
    let dropDistance = 0;
    while (attemptMove(1, 0)) {
      dropDistance += 1;
    }
    if (dropDistance > 0) {
      setStats((prev) => ({
        ...prev,
        score: prev.score + dropDistance * 2,
        hardDrops: prev.hardDrops + 1
      }));
    }
    lastMoveRef.current = "hardDrop";
    lockPiece();
  }, [attemptMove, lockPiece]);

  const softDrop = useCallback(() => {
    const moved = attemptMove(1, 0);
    if (moved) {
      setStats((prev) => ({
        ...prev,
        score: prev.score + 1,
        softDrops: prev.softDrops + 1
      }));
    } else {
      lockPiece();
    }
  }, [attemptMove, lockPiece]);

  const rotatePiece = useCallback(
    (direction = 1) => {
      const piece = activePieceRef.current;
      if (!piece) return;
      const nextRotation = (piece.rotation + direction + 4) % 4;
      const rotatedPiece = { ...piece, rotation: nextRotation };
      const kicks =
        piece.type === "I"
          ? [
              { row: 0, col: 0 },
              { row: 0, col: -1 },
              { row: 0, col: 1 },
              { row: -1, col: 0 },
              { row: 1, col: 0 }
            ]
          : [
              { row: 0, col: 0 },
              { row: 0, col: -1 },
              { row: 0, col: 1 },
              { row: -1, col: 0 },
              { row: 1, col: 0 }
            ];
      const currentBoard = boardRef.current;
      for (const kick of kicks) {
        const testPos = {
          row: positionRef.current.row + kick.row,
          col: positionRef.current.col + kick.col
        };
        if (!checkCollision(currentBoard, rotatedPiece, testPos)) {
          setActivePiece(rotatedPiece);
          setPosition(testPos);
          lastMoveRef.current = "rotate";
          return;
        }
      }
    },
    []
  );

  const holdCurrent = useCallback(() => {
    const piece = activePieceRef.current;
    if (!piece || !canHold) return;
    if (holdPiece) {
      const swappedPiece = { type: holdPiece, rotation: 0 };
      const spawnPos = getSpawnPosition(holdPiece);
      if (checkCollision(boardRef.current, swappedPiece, spawnPos)) {
        setGameStatus("gameover");
        return;
      }
      setActivePiece(swappedPiece);
      setPosition(spawnPos);
    } else {
      spawnNextPiece();
    }
    setHoldPiece(piece.type);
    setCanHold(false);
    lastMoveRef.current = "hold";
  }, [canHold, holdPiece, spawnNextPiece]);

  const dropTick = useCallback(() => {
    if (softDropActive) {
      softDrop();
    } else if (!attemptMove(1, 0)) {
      lockPiece();
    }
  }, [softDropActive, softDrop, attemptMove, lockPiece]);

  useInterval(dropTick, softDropActive ? SOFT_DROP_INTERVAL : dropInterval, gameStatus === "playing");

  const handleKeyDown = useCallback(
    (event) => {
      if (!["playing", "paused"].includes(gameStatusRef.current)) return;
      if (gameStatusRef.current === "paused" && event.code !== "Escape" && event.code !== "KeyP") return;
      switch (event.code) {
        case "ArrowLeft":
        case "KeyA":
          event.preventDefault();
          attemptMove(0, -1);
          break;
        case "ArrowRight":
        case "KeyD":
          event.preventDefault();
          attemptMove(0, 1);
          break;
        case "ArrowDown":
        case "KeyS":
          event.preventDefault();
          setSoftDropActive(true);
          softDrop();
          break;
        case "ArrowUp":
        case "KeyX":
          event.preventDefault();
          rotatePiece(1);
          break;
        case "KeyZ":
          event.preventDefault();
          rotatePiece(-1);
          break;
        case "Space":
          event.preventDefault();
          hardDrop();
          break;
        case "ShiftLeft":
        case "ShiftRight":
        case "KeyC":
          event.preventDefault();
          holdCurrent();
          break;
        case "KeyP":
        case "Escape":
          event.preventDefault();
          togglePause();
          break;
        default:
          break;
      }
    },
    [attemptMove, hardDrop, holdCurrent, rotatePiece, softDrop, togglePause]
  );

  const handleKeyUp = useCallback((event) => {
    if (event.code === "ArrowDown" || event.code === "KeyS") {
      setSoftDropActive(false);
    }
  }, []);

  useEffect(() => {
    const downListener = (event) => handleKeyDown(event);
    const upListener = (event) => handleKeyUp(event);
    window.addEventListener("keydown", downListener);
    window.addEventListener("keyup", upListener);
    return () => {
      window.removeEventListener("keydown", downListener);
      window.removeEventListener("keyup", upListener);
    };
  }, [handleKeyDown, handleKeyUp]);

  const renderedBoard = useMemo(() => {
    const draft = board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
    if (!activePiece) return draft;
    const ghostPos = getGhostPosition(board, activePiece, position);
    const activeShape = getShape(activePiece);

    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        if (!activeShape[r][c]) continue;
        const ghostRow = ghostPos.row + r;
        const ghostCol = ghostPos.col + c;
        if (ghostRow >= 0 && ghostRow < ROWS && ghostCol >= 0 && ghostCol < COLS) {
          if (!draft[ghostRow][ghostCol]) {
            draft[ghostRow][ghostCol] = {
              color: COLOR_MAP[activePiece.type],
              type: activePiece.type,
              ghost: true
            };
          }
        }
      }
    }

    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        if (!activeShape[r][c]) continue;
        const boardRow = position.row + r;
        const boardCol = position.col + c;
        if (boardRow >= 0 && boardRow < ROWS && boardCol >= 0 && boardCol < COLS) {
          draft[boardRow][boardCol] = {
            color: COLOR_MAP[activePiece.type],
            type: activePiece.type,
            active: true
          };
        }
      }
    }
    return draft;
  }, [board, activePiece, position]);

  const displayedQueue = useMemo(() => queue.slice(0, 5), [queue]);

  const apm = useMemo(() => {
    if (elapsedMs === 0) return 0;
    const minutes = elapsedMs / 60000;
    return minutes > 0 ? Math.round((stats.piecesPlaced / minutes) * 10) / 10 : 0;
  }, [elapsedMs, stats.piecesPlaced]);

  const pps = useMemo(() => {
    if (elapsedMs === 0) return 0;
    const seconds = elapsedMs / 1000;
    return seconds > 0 ? Math.round((stats.piecesPlaced / seconds) * 100) / 100 : 0;
  }, [elapsedMs, stats.piecesPlaced]);

  const comboText = stats.combo >= 0 ? `${stats.combo}x` : "—";

  const statusLabel = useMemo(() => {
    switch (gameStatus) {
      case "idle":
        return "Ready up";
      case "playing":
        return "Live";
      case "paused":
        return "Paused";
      case "gameover":
        return "Game Over";
      default:
        return "";
    }
  }, [gameStatus]);

  const startOrRestart = useCallback(() => {
    if (gameStatus === "idle") {
      resetGame();
    } else {
      resetGame();
    }
  }, [gameStatus, resetGame]);

  return (
    <div className={clsx(styles.wrapper, isTouchDevice && styles.compact)}>
      <div className={styles.stage}>
        <div className={styles.board}>
          <div className={styles.boardGrid} />
          {renderedBoard.map((row, rowIndex) =>
            row.map((cell, colIndex) => (
              <div
                key={`${rowIndex}-${colIndex}`}
                className={clsx(
                  styles.cell,
                  cell && !cell.ghost && styles.filled,
                  cell?.ghost && styles.ghost,
                  statusLabel === "Game Over" && styles.pulse
                )}
                style={cell ? { "--cell-color": cell.color } : undefined}
              />
            ))
          )}
        </div>
        <div className={styles.status}>
          <strong>{statusLabel}</strong>
          <span>{elapsedMs ? formatElapsed(elapsedMs) : "00:00"}</span>
        </div>
        {isTouchDevice && (
          <div className={styles.touchControls}>
            <div className={styles.touchRow}>
              <button type="button" className={styles.touchBtn} onClick={() => attemptMove(0, -1)}>
                Left
              </button>
              <button type="button" className={styles.touchBtn} onClick={() => rotatePiece(1)}>
                Spin
              </button>
              <button type="button" className={styles.touchBtn} onClick={() => attemptMove(0, 1)}>
                Right
              </button>
            </div>
            <div className={styles.touchRow}>
              <button type="button" className={styles.touchBtn} onClick={() => holdCurrent()}>
                Hold
              </button>
              <button type="button" className={clsx(styles.touchBtn, styles.touchWide)} onClick={() => hardDrop()}>
                Hard Drop
              </button>
            </div>
            <div className={styles.touchRow}>
              <button
                type="button"
                className={styles.touchBtn}
                onPointerDown={() => setSoftDropActive(true)}
                onPointerUp={() => setSoftDropActive(false)}
              >
                Soft
              </button>
              <button type="button" className={styles.touchBtn} onClick={() => togglePause()}>
                {gameStatus === "paused" ? "Resume" : "Pause"}
              </button>
              <button type="button" className={styles.touchBtn} onClick={() => startOrRestart()}>
                Reset
              </button>
            </div>
          </div>
        )}
      </div>

      <aside className={styles.sidebar}>
        <section className={styles.panel}>
          <h3>Score</h3>
          <strong>{stats.score.toLocaleString()}</strong>
          <div className={styles.statsGrid}>
            <div className={styles.stat}>
              <span>Level</span>
              <strong>{stats.level}</strong>
            </div>
            <div className={styles.stat}>
              <span>Lines</span>
              <strong>{stats.lines}</strong>
            </div>
            <div className={styles.stat}>
              <span>Combo</span>
              <strong>{comboText}</strong>
            </div>
            <div className={styles.stat}>
              <span>B2B Chain</span>
              <strong>{stats.backToBackChain}</strong>
            </div>
            <div className={styles.stat}>
              <span>T-Spins</span>
              <strong>{stats.tspins}</strong>
            </div>
            <div className={styles.stat}>
              <span>Tetrises</span>
              <strong>{stats.tetris}</strong>
            </div>
            <div className={styles.stat}>
              <span>APM</span>
              <strong>{apm}</strong>
            </div>
            <div className={styles.stat}>
              <span>PPS</span>
              <strong>{pps}</strong>
            </div>
          </div>
        </section>

        <section className={styles.panel}>
          <h3>Next Queue</h3>
          <div className={styles.queue}>
            {displayedQueue.map((type, index) => {
              const grid = mapMiniGrid(type);
              return (
                <div key={`${type}-${index}`} className={styles.miniBoard}>
                  {grid.flat().map((cell, idx) => (
                    <div
                      key={idx}
                      className={styles.miniCell}
                      style={cell ? { "--cell-color": COLOR_MAP[type] } : { opacity: 0 }}
                    />
                  ))}
                </div>
              );
            })}
          </div>
        </section>

        <section className={styles.panel}>
          <h3>Hold Piece</h3>
          <div className={styles.queue}>
            <div className={styles.miniBoard}>
              {(holdPiece ? mapMiniGrid(holdPiece) : Array.from({ length: 4 }, () => Array(4).fill(0)))
                .flat()
                .map((cell, idx) => (
                  <div
                    key={idx}
                    className={styles.miniCell}
                    style={
                      holdPiece && cell
                        ? { "--cell-color": COLOR_MAP[holdPiece] }
                        : { opacity: holdPiece ? 0.08 : 0 }
                    }
                  />
                ))}
            </div>
          </div>
          <div className={styles.status}>
            <span>{canHold ? "Hold Available" : "Hold Locked"}</span>
          </div>
        </section>

        <section className={styles.panel}>
          <h3>Controls</h3>
          <div className={styles.actions}>
            <button type="button" className={styles.actionButton} onClick={() => startOrRestart()}>
              {gameStatus === "idle" ? "Start Game" : "Restart"}
            </button>
            <button type="button" className={styles.actionButton} onClick={() => togglePause()}>
              {gameStatus === "paused" ? "Resume" : "Pause"}
            </button>
            <button type="button" className={styles.actionButton} onClick={() => hardDrop()}>
              Hard Drop
            </button>
            <button type="button" className={styles.actionButton} onClick={() => holdCurrent()}>
              Hold Piece
            </button>
          </div>
        </section>
      </aside>
    </div>
  );
}

export default TetrisGame;

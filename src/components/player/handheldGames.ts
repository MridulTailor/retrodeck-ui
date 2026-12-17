export const GAME_COLS = 20;
export const GAME_ROWS = 10;

export type HandheldCartridgeId = 'viper' | 'brick' | 'meteor';
export type GameDirection = 'up' | 'down' | 'left' | 'right';
/** 0 = off/ghost, 1 = dim pixel, 2 = bright active pixel */
export type PixelLevel = 0 | 1 | 2;

export interface CartridgeMeta {
  id: HandheldCartridgeId;
  code: string;
  title: string;
  hint: string;
  tickMs: number;
}

export const HANDHELD_CARTRIDGES: readonly CartridgeMeta[] = [
  { id: 'viper', code: 'VIPER-89', title: 'VIPER', hint: 'D-PAD STEER · A START', tickMs: 170 },
  { id: 'brick', code: 'BRICK-92', title: 'BRICKS', hint: '◀ ▶ PADDLE · A LAUNCH', tickMs: 145 },
  { id: 'meteor', code: 'METEOR-94', title: 'METEOR', hint: 'D-PAD DODGE · A LASER', tickMs: 150 },
] as const;

interface Point {
  x: number;
  y: number;
}

export interface HandheldGameState {
  cartridge: HandheldCartridgeId;
  running: boolean;
  over: boolean;
  score: number;
  tick: number;
  // Snake
  snake: Point[];
  dir: GameDirection;
  nextDir: GameDirection;
  food: Point;
  // Brick breaker
  paddleX: number;
  ball: { x: number; y: number; dx: number; dy: number };
  bricks: Point[];
  // Meteor dodge
  ship: Point;
  meteors: Point[];
  lasers: Point[];
}

function samePoint(a: Point, b: Point): boolean {
  return a.x === b.x && a.y === b.y;
}

function spawnFood(occupied: Point[], seed: number): Point {
  const free: Point[] = [];
  for (let y = 0; y < GAME_ROWS; y++) {
    for (let x = 0; x < GAME_COLS; x++) {
      if (!occupied.some((p) => p.x === x && p.y === y)) {
        free.push({ x, y });
      }
    }
  }
  if (free.length === 0) return { x: 0, y: 0 };
  return free[Math.abs(seed * 7 + 13) % free.length];
}

function buildBrickWall(): Point[] {
  const bricks: Point[] = [];
  for (let y = 0; y <= 2; y++) {
    for (let x = 1; x < GAME_COLS - 1; x += 2) {
      bricks.push({ x, y });
      bricks.push({ x: x + 1, y });
    }
  }
  return bricks;
}

export function createInitialGameState(cartridge: HandheldCartridgeId): HandheldGameState {
  const initialSnake: Point[] = [
    { x: 6, y: 5 },
    { x: 5, y: 5 },
    { x: 4, y: 5 },
  ];
  return {
    cartridge,
    running: false,
    over: false,
    score: 0,
    tick: 0,
    snake: initialSnake,
    dir: 'right',
    nextDir: 'right',
    food: { x: 14, y: 5 },
    paddleX: 8,
    ball: { x: 10, y: 7, dx: 1, dy: -1 },
    bricks: buildBrickWall(),
    ship: { x: 9, y: 9 },
    meteors: [
      { x: 3, y: 1 },
      { x: 10, y: 0 },
      { x: 16, y: 2 },
    ],
    lasers: [],
  };
}

export function handleGameDirection(
  state: HandheldGameState,
  dir: GameDirection
): HandheldGameState {
  if (state.over) return state;

  if (state.cartridge === 'viper') {
    const opposite: Record<GameDirection, GameDirection> = {
      up: 'down',
      down: 'up',
      left: 'right',
      right: 'left',
    };
    const nextDir = opposite[state.dir] === dir ? state.nextDir : dir;
    return { ...state, running: true, nextDir };
  }

  if (state.cartridge === 'brick') {
    if (dir !== 'left' && dir !== 'right') return state;
    const delta = dir === 'left' ? -2 : 2;
    const paddleX = Math.max(0, Math.min(GAME_COLS - 4, state.paddleX + delta));
    return { ...state, running: true, paddleX };
  }

  // meteor
  const dx = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
  const dy = dir === 'up' ? -1 : dir === 'down' ? 1 : 0;
  const ship = {
    x: Math.max(0, Math.min(GAME_COLS - 1, state.ship.x + dx)),
    y: Math.max(6, Math.min(GAME_ROWS - 1, state.ship.y + dy)),
  };
  return { ...state, running: true, ship };
}

export function handleGameActionA(state: HandheldGameState): HandheldGameState {
  if (state.over) {
    return { ...createInitialGameState(state.cartridge), running: true };
  }
  if (!state.running) {
    return { ...state, running: true };
  }
  if (state.cartridge === 'meteor') {
    const bolt = { x: state.ship.x, y: Math.max(0, state.ship.y - 1) };
    return { ...state, lasers: [...state.lasers.slice(-3), bolt] };
  }
  return stepHandheldGame(state);
}

export function stepHandheldGame(state: HandheldGameState): HandheldGameState {
  if (!state.running || state.over) return state;
  const nextTick = state.tick + 1;

  if (state.cartridge === 'viper') {
    const dir = state.nextDir;
    const head = state.snake[0];
    const nextHead: Point = {
      x: head.x + (dir === 'right' ? 1 : dir === 'left' ? -1 : 0),
      y: head.y + (dir === 'down' ? 1 : dir === 'up' ? -1 : 0),
    };
    const outOfBounds =
      nextHead.x < 0 || nextHead.x >= GAME_COLS || nextHead.y < 0 || nextHead.y >= GAME_ROWS;
    const hitSelf = state.snake.some((seg) => samePoint(seg, nextHead));
    if (outOfBounds || hitSelf) {
      return { ...state, running: false, over: true, tick: nextTick };
    }

    const ate = samePoint(nextHead, state.food);
    const nextSnake = ate ? [nextHead, ...state.snake] : [nextHead, ...state.snake.slice(0, -1)];
    return {
      ...state,
      dir,
      tick: nextTick,
      snake: nextSnake,
      score: ate ? state.score + 10 : state.score,
      food: ate ? spawnFood(nextSnake, nextTick + state.score) : state.food,
    };
  }

  if (state.cartridge === 'brick') {
    let { x, y, dx, dy } = state.ball;
    let bricks = state.bricks;
    let score = state.score;

    let nx = x + dx;
    let ny = y + dy;

    if (nx < 0 || nx >= GAME_COLS) {
      dx = -dx;
      nx = Math.max(0, Math.min(GAME_COLS - 1, nx));
    }
    if (ny < 0) {
      dy = 1;
      ny = 0;
    }

    // Check brick hit
    const hitIdx = bricks.findIndex((b) => b.x === nx && b.y === ny);
    if (hitIdx !== -1) {
      bricks = bricks.filter((_, idx) => idx !== hitIdx);
      dy = -dy;
      score += 10;
      if (bricks.length === 0) {
        bricks = buildBrickWall();
        score += 50;
      }
    }

    // Check paddle hit
    if (ny === GAME_ROWS - 1 && dy > 0) {
      if (nx >= state.paddleX && nx <= state.paddleX + 3) {
        dy = -1;
        ny = GAME_ROWS - 2;
        dx = nx < state.paddleX + 2 ? -1 : 1;
      } else {
        return { ...state, running: false, over: true, tick: nextTick, bricks, score };
      }
    }

    return {
      ...state,
      tick: nextTick,
      bricks,
      score,
      ball: { x: nx, y: ny, dx, dy },
    };
  }

  // meteor
  let score = state.score;
  let lasers = state.lasers
    .map((l) => ({ x: l.x, y: l.y - 1 }))
    .filter((l) => l.y >= 0);

  let meteors =
    nextTick % 2 === 0
      ? state.meteors
          .map((m) => ({ x: m.x, y: m.y + 1 }))
          .filter((m) => m.y < GAME_ROWS)
      : [...state.meteors];

  // Laser vs meteor collisions
  const survivedLasers: Point[] = [];
  for (const l of lasers) {
    const mIdx = meteors.findIndex((m) => m.x === l.x && m.y === l.y);
    if (mIdx !== -1) {
      meteors.splice(mIdx, 1);
      score += 15;
    } else {
      survivedLasers.push(l);
    }
  }
  lasers = survivedLasers;

  if (nextTick % 2 === 0) {
    score += 2;
    if (meteors.length < 5) {
      const col = Math.abs(nextTick * 11 + state.ship.x * 3) % GAME_COLS;
      if (!meteors.some((m) => m.x === col && m.y === 0)) {
        meteors.push({ x: col, y: 0 });
      }
    }
  }

  if (meteors.some((m) => samePoint(m, state.ship))) {
    return { ...state, running: false, over: true, tick: nextTick, meteors, lasers, score };
  }

  return { ...state, tick: nextTick, meteors, lasers, score };
}

export function renderHandheldGrid(state: HandheldGameState): PixelLevel[] {
  const grid: PixelLevel[] = new Array(GAME_COLS * GAME_ROWS).fill(0);
  const setPx = (x: number, y: number, lvl: PixelLevel) => {
    if (x < 0 || x >= GAME_COLS || y < 0 || y >= GAME_ROWS) return;
    grid[y * GAME_COLS + x] = lvl;
  };

  if (state.cartridge === 'viper') {
    state.snake.forEach((seg, idx) => setPx(seg.x, seg.y, idx === 0 ? 2 : 1));
    setPx(state.food.x, state.food.y, 2);
    return grid;
  }

  if (state.cartridge === 'brick') {
    state.bricks.forEach((b) => setPx(b.x, b.y, b.y === 0 ? 2 : 1));
    for (let i = 0; i < 4; i++) {
      setPx(state.paddleX + i, GAME_ROWS - 1, 2);
    }
    setPx(state.ball.x, state.ball.y, 2);
    return grid;
  }

  // meteor
  state.meteors.forEach((m) => setPx(m.x, m.y, 1));
  state.lasers.forEach((l) => setPx(l.x, l.y, 2));
  setPx(state.ship.x, state.ship.y, 2);
  if (state.ship.x > 0) setPx(state.ship.x - 1, state.ship.y, 1);
  if (state.ship.x < GAME_COLS - 1) setPx(state.ship.x + 1, state.ship.y, 1);
  return grid;
}

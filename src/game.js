export const GRID_SIZE = 20;
export const POINTS_PER_FOOD = 10;
export const INITIAL_LENGTH = 3;

const DIFFICULTY_INTERVAL = {
  slow: 170,
  normal: 130,
  fast: 95,
};

const MIN_INTERVAL = 60;
const SPEED_STEP_FOODS = 5;
const SPEED_STEP_MS = 5;

export const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITE = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

export function createInitialState(options = {}) {
  const settings = {
    wallMode: options.wallMode === "wrap" ? "wrap" : "solid",
    difficulty: ["slow", "normal", "fast"].includes(options.difficulty) ? options.difficulty : "normal",
    sound: options.sound !== false,
  };
  const gridSize = Number.isInteger(options.gridSize) && options.gridSize >= 2 ? options.gridSize : GRID_SIZE;
  const centerY = Math.floor(gridSize / 2);
  const headX = Math.floor(gridSize / 2);
  const snake = [];
  for (let i = 0; i < INITIAL_LENGTH; i += 1) {
    snake.push({ x: headX - i, y: centerY });
  }
  const state = {
    status: "ready", // ready | playing | paused | gameover
    gridSize,
    snake,
    direction: "right",
    pendingDirections: [],
    food: null,
    score: 0,
    highScore: Math.max(0, Math.floor(options.highScore || 0)),
    foodsEaten: 0,
    settings,
    tickInterval: DIFFICULTY_INTERVAL[settings.difficulty],
    newHighScore: false,
  };
  state.food = spawnFood(state);
  return state;
}

export function getTickInterval(state) {
  const base = DIFFICULTY_INTERVAL[state.settings.difficulty] ?? DIFFICULTY_INTERVAL.normal;
  const reduction = Math.floor(state.foodsEaten / SPEED_STEP_FOODS) * SPEED_STEP_MS;
  return Math.max(MIN_INTERVAL, base - reduction);
}

export function queueDirection(state, dir) {
  if (!DIRECTIONS[dir]) return state;
  if (state.status === "gameover") return state;
  const lastQueued = state.pendingDirections[state.pendingDirections.length - 1] || state.direction;
  if (dir === lastQueued) return state;
  if (OPPOSITE[dir] === lastQueued) return state;
  if (state.pendingDirections.length >= 2) return state;
  state.pendingDirections.push(dir);
  return state;
}

export function startGame(state) {
  if (state.status === "playing") return state;
  if (state.status === "gameover") {
    const fresh = createInitialState({
      gridSize: state.gridSize,
      highScore: state.highScore,
      ...state.settings,
    });
    fresh.status = "playing";
    return fresh;
  }
  state.status = "playing";
  return state;
}

export function togglePause(state) {
  if (state.status === "playing") state.status = "paused";
  else if (state.status === "paused") state.status = "playing";
  return state;
}

export function pauseGame(state) {
  if (state.status === "playing") state.status = "paused";
  return state;
}

export function step(state) {
  if (state.status !== "playing") return state;

  if (state.pendingDirections.length > 0) {
    const next = state.pendingDirections.shift();
    if (next && OPPOSITE[next] !== state.direction) {
      state.direction = next;
    }
  }

  const vector = DIRECTIONS[state.direction];
  const head = state.snake[0];
  let nextHead = { x: head.x + vector.x, y: head.y + vector.y };

  if (state.settings.wallMode === "wrap") {
    nextHead = wrapPoint(nextHead, state.gridSize);
  } else if (isOutOfBounds(nextHead, state.gridSize)) {
    return endGame(state);
  }

  const willEat = state.food && nextHead.x === state.food.x && nextHead.y === state.food.y;
  const bodyToCheck = willEat ? state.snake : state.snake.slice(0, -1);
  if (occupies(bodyToCheck, nextHead)) {
    return endGame(state);
  }

  state.snake.unshift(nextHead);
  if (willEat) {
    state.score += POINTS_PER_FOOD;
    state.foodsEaten += 1;
    state.tickInterval = getTickInterval(state);
    if (state.score > state.highScore) {
      state.highScore = state.score;
      state.newHighScore = true;
    }
    state.food = spawnFood(state);
  } else {
    state.snake.pop();
  }

  return state;
}

function endGame(state) {
  state.status = "gameover";
  return state;
}

export function spawnFood(state, rng = Math.random) {
  const occupied = new Set(state.snake.map((p) => `${p.x},${p.y}`));
  const empty = [];
  for (let y = 0; y < state.gridSize; y += 1) {
    for (let x = 0; x < state.gridSize; x += 1) {
      const key = `${x},${y}`;
      if (!occupied.has(key)) empty.push({ x, y });
    }
  }
  if (empty.length === 0) return null;
  const idx = Math.floor(clamp(rng(), 0, 0.999999) * empty.length);
  return empty[idx];
}

export function isOutOfBounds(point, gridSize) {
  return point.x < 0 || point.y < 0 || point.x >= gridSize || point.y >= gridSize;
}

export function wrapPoint(point, gridSize) {
  return {
    x: (point.x + gridSize) % gridSize,
    y: (point.y + gridSize) % gridSize,
  };
}

export function occupies(points, point) {
  return points.some((p) => p.x === point.x && p.y === point.y);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function applySettings(state, settings) {
  const next = { ...state.settings, ...settings };
  state.settings = {
    wallMode: next.wallMode === "wrap" ? "wrap" : "solid",
    sound: next.sound !== false,
    difficulty: ["slow", "normal", "fast"].includes(next.difficulty) ? next.difficulty : "normal",
  };
  state.tickInterval = getTickInterval(state);
  return state;
}

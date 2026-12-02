import test from "node:test";
import assert from "node:assert/strict";
import {
  createInitialState,
  queueDirection,
  step,
  spawnFood,
  startGame,
  POINTS_PER_FOOD,
} from "../src/game.js";

test("initial state has length 3 centered moving right", () => {
  const state = createInitialState({ gridSize: 20 });
  assert.equal(state.snake.length, 3);
  assert.equal(state.direction, "right");
  assert.deepEqual(state.snake[0], { x: 10, y: 10 });
  assert.deepEqual(state.snake[1], { x: 9, y: 10 });
  assert.deepEqual(state.snake[2], { x: 8, y: 10 });
});

test("snake moves one cell per tick", () => {
  const state = createInitialState({ gridSize: 20 });
  state.status = "playing";
  const head = { ...state.snake[0] };
  step(state);
  assert.deepEqual(state.snake[0], { x: head.x + 1, y: head.y });
  assert.equal(state.snake.length, 3);
});

test("cannot reverse directly into itself", () => {
  const state = createInitialState({ gridSize: 20 });
  state.status = "playing";
  queueDirection(state, "left");
  step(state);
  assert.equal(state.direction, "right");
  assert.equal(state.status, "playing");
});

test("input queue buffers up to two direction changes", () => {
  const state = createInitialState({ gridSize: 20 });
  state.status = "playing";
  queueDirection(state, "up");
  queueDirection(state, "left");
  queueDirection(state, "down"); // should be ignored (queue full)
  assert.deepEqual(state.pendingDirections, ["up", "left"]);
  step(state);
  assert.equal(state.direction, "up");
  step(state);
  assert.equal(state.direction, "left");
});

test("eating food grows snake and increases score", () => {
  const state = createInitialState({ gridSize: 20 });
  state.status = "playing";
  state.food = { x: state.snake[0].x + 1, y: state.snake[0].y };
  step(state);
  assert.equal(state.score, POINTS_PER_FOOD);
  assert.equal(state.snake.length, 4);
  assert.ok(state.food);
});

test("food spawns on an empty cell", () => {
  const state = createInitialState({ gridSize: 4 });
  state.snake = [
    { x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 },
    { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 3, y: 1 },
    { x: 0, y: 2 }, { x: 1, y: 2 }, { x: 2, y: 2 }, { x: 3, y: 2 },
    { x: 0, y: 3 }, { x: 1, y: 3 }, { x: 2, y: 3 },
  ];
  const food = spawnFood(state, () => 0);
  assert.deepEqual(food, { x: 3, y: 3 });
  assert.equal(state.snake.some((s) => s.x === food.x && s.y === food.y), false);
});

test("wall collision ends game in solid mode", () => {
  const state = createInitialState({ gridSize: 5, wallMode: "solid" });
  state.status = "playing";
  state.snake = [{ x: 4, y: 2 }, { x: 3, y: 2 }, { x: 2, y: 2 }];
  state.direction = "right";
  step(state);
  assert.equal(state.status, "gameover");
});

test("wrap mode wraps through edge", () => {
  const state = createInitialState({ gridSize: 5, wallMode: "wrap" });
  state.status = "playing";
  state.snake = [{ x: 4, y: 2 }, { x: 3, y: 2 }, { x: 2, y: 2 }];
  state.direction = "right";
  state.food = { x: 0, y: 0 };
  step(state);
  assert.equal(state.status, "playing");
  assert.deepEqual(state.snake[0], { x: 0, y: 2 });
});

test("self collision ends game", () => {
  const state = createInitialState({ gridSize: 6, wallMode: "solid" });
  state.status = "playing";
  state.snake = [
    { x: 2, y: 2 },
    { x: 3, y: 2 },
    { x: 3, y: 3 },
    { x: 2, y: 3 },
    { x: 1, y: 3 },
  ];
  state.direction = "down";
  state.food = { x: 0, y: 0 };
  step(state);
  assert.equal(state.status, "gameover");
});

test("restart after gameover resets board but keeps high score", () => {
  const state = createInitialState({ gridSize: 20, highScore: 50 });
  state.status = "gameover";
  state.score = 40;
  const restarted = startGame(state);
  assert.equal(restarted.status, "playing");
  assert.equal(restarted.score, 0);
  assert.equal(restarted.highScore, 50);
  assert.equal(restarted.snake.length, 3);
});

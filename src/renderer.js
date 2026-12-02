const COLORS = {
  bg: "#111827",
  grid: "rgba(255,255,255,0.04)",
  snake: "#34d399",
  snakeHead: "#6ee7b7",
  snakeEye: "#0f172a",
  food: "#f97316",
  foodGlow: "rgba(249,115,22,0.35)",
  text: "#e5e7eb",
  muted: "#9ca3af",
  overlay: "rgba(2,6,23,0.62)",
  accent: "#22d3ee",
};

export function createRenderer(canvas) {
  const ctx = canvas.getContext("2d");
  let cellSize = 20;
  let pulse = 0;
  let shake = 0;
  let lastNow = 0;

  function resize(gridSize) {
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    const rect = canvas.getBoundingClientRect();
    const size = Math.floor(rect.width);
    canvas.width = Math.floor(size * dpr);
    canvas.height = Math.floor(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cellSize = size / gridSize;
    return size;
  }

  function triggerPulse() {
    pulse = 1;
  }

  function triggerShake() {
    shake = 1;
  }

  function render(state, now = performance.now()) {
    const dt = lastNow ? Math.min(0.05, (now - lastNow) / 1000) : 0;
    lastNow = now;
    pulse = Math.max(0, pulse - dt * 3.5);
    shake = Math.max(0, shake - dt * 5);

    const size = resize(state.gridSize);
    ctx.save();
    if (shake > 0 && !prefersReducedMotion()) {
      const mag = shake * 4;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    drawBoard(size, state.gridSize);
    drawFood(state.food, now);
    drawSnake(state.snake, state.direction);
    ctx.restore();

    return { pulse, shake };
  }

  function drawBoard(size, gridSize) {
    ctx.fillStyle = COLORS.bg;
    roundRect(0, 0, size, size, 12);
    ctx.fill();

    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 1;
    for (let i = 1; i < gridSize; i += 1) {
      const p = Math.floor(i * cellSize) + 0.5;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }
  }

  function drawFood(food, now) {
    if (!food) return;
    const cx = food.x * cellSize + cellSize / 2;
    const cy = food.y * cellSize + cellSize / 2;
    const base = cellSize * 0.32;
    const anim = prefersReducedMotion() ? 0 : Math.sin(now / 180) * 0.08;
    const p = prefersReducedMotion() ? 0 : pulse * 0.35;
    const r = base * (1 + anim + p);

    ctx.save();
    ctx.fillStyle = COLORS.foodGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.food;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.beginPath();
    ctx.arc(cx - r * 0.25, cy - r * 0.25, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSnake(snake, direction) {
    snake.forEach((segment, index) => {
      const x = segment.x * cellSize;
      const y = segment.y * cellSize;
      const pad = Math.max(1, cellSize * 0.08);
      const w = cellSize - pad * 2;
      const h = cellSize - pad * 2;
      const radius = Math.min(8, cellSize * 0.28);
      ctx.fillStyle = index === 0 ? COLORS.snakeHead : COLORS.snake;
      roundRect(x + pad, y + pad, w, h, radius);
      ctx.fill();

      if (index === 0) {
        drawEyes(x, y, direction);
      }
    });
  }

  function drawEyes(x, y, direction) {
    const cx = x + cellSize / 2;
    const cy = y + cellSize / 2;
    const offset = cellSize * 0.16;
    const eyeR = Math.max(1.5, cellSize * 0.06);
    let eyes;
    if (direction === "left" || direction === "right") {
      const dx = direction === "right" ? offset : -offset;
      eyes = [
        { x: cx + dx, y: cy - offset },
        { x: cx + dx, y: cy + offset },
      ];
    } else {
      const dy = direction === "down" ? offset : -offset;
      eyes = [
        { x: cx - offset, y: cy + dy },
        { x: cx + offset, y: cy + dy },
      ];
    }
    ctx.fillStyle = COLORS.snakeEye;
    for (const eye of eyes) {
      ctx.beginPath();
      ctx.arc(eye.x, eye.y, eyeR, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  return { render, resize, triggerPulse, triggerShake };
}

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const HIGH_SCORE_KEY = "snake.highScore";
const SETTINGS_KEY = "snake.settings";

const DEFAULT_SETTINGS = {
  wallMode: "solid", // "solid" | "wrap"
  sound: true,
  difficulty: "normal", // "slow" | "normal" | "fast"
};

function available() {
  try {
    const k = "__snake_test__";
    localStorage.setItem(k, "1");
    localStorage.removeItem(k);
    return true;
  } catch {
    return false;
  }
}

const hasStorage = available();

export function loadHighScore() {
  if (!hasStorage) return 0;
  try {
    const raw = localStorage.getItem(HIGH_SCORE_KEY);
    const value = Number(raw);
    return Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;
  } catch {
    return 0;
  }
}

export function saveHighScore(score) {
  if (!hasStorage) return;
  try {
    localStorage.setItem(HIGH_SCORE_KEY, String(Math.max(0, Math.floor(score))));
  } catch {
    // ignore storage failures
  }
}

export function loadSettings() {
  if (!hasStorage) return { ...DEFAULT_SETTINGS };
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    return sanitizeSettings(parsed);
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings) {
  if (!hasStorage) return;
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(sanitizeSettings(settings)));
  } catch {
    // ignore storage failures
  }
}

export function sanitizeSettings(settings) {
  const s = settings && typeof settings === "object" ? settings : {};
  return {
    wallMode: s.wallMode === "wrap" ? "wrap" : "solid",
    sound: s.sound !== false,
    difficulty: ["slow", "normal", "fast"].includes(s.difficulty) ? s.difficulty : "normal",
  };
}

export function getDefaultSettings() {
  return { ...DEFAULT_SETTINGS };
}

import {
  createInitialState,
  startGame,
  step,
  queueDirection,
  togglePause,
  pauseGame,
  applySettings,
} from "./game.js";
import { createRenderer } from "./renderer.js";
import { createInput } from "./input.js";
import { loadHighScore, saveHighScore, loadSettings, saveSettings } from "./storage.js";
import { setAudioEnabled, unlockAudio, playEat, playGameOver, playMenu } from "./audio.js";

const canvas = document.getElementById("board");
const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("highScore");
const overlay = document.getElementById("overlay");
const overlayEyebrow = document.getElementById("overlayEyebrow");
const overlayTitle = document.getElementById("overlayTitle");
const overlayMessage = document.getElementById("overlayMessage");
const overlaySubtext = document.getElementById("overlaySubtext");
const newHighScoreEl = document.getElementById("newHighScore");
const primaryAction = document.getElementById("primaryAction");
const pauseBtn = document.getElementById("pauseBtn");
const settingsBtn = document.getElementById("settingsBtn");
const settingsPanel = document.getElementById("settingsPanel");
const wallModeEl = document.getElementById("wallMode");
const difficultyEl = document.getElementById("difficulty");
const soundToggleEl = document.getElementById("soundToggle");

const renderer = createRenderer(canvas);

let settings = loadSettings();
let state = createInitialState({ ...settings, highScore: loadHighScore() });
let lastTime = 0;
let accumulator = 0;
let previousScore = 0;
let previousStatus = state.status;

syncSettingsUI();
setAudioEnabled(settings.sound);
updateHUD();
renderOverlay();
renderer.render(state);

const input = createInput({
  getStatus: () => state.status,
  onDirection: (dir) => {
    if (state.status === "playing") queueDirection(state, dir);
  },
  onStart: () => beginPlaying(),
  onRestart: () => beginPlaying(),
  onPauseToggle: () => togglePauseAction(),
});
input.attach(window, canvas);

primaryAction.addEventListener("click", async () => {
  await unlockAudio();
  playMenu();
  if (state.status === "ready" || state.status === "gameover") beginPlaying();
  else if (state.status === "paused") togglePauseAction();
  else if (state.status === "playing") togglePauseAction();
});

pauseBtn.addEventListener("click", async () => {
  await unlockAudio();
  if (state.status === "playing" || state.status === "paused") {
    togglePauseAction();
    playMenu();
  }
});

settingsBtn.addEventListener("click", () => {
  const open = settingsPanel.classList.toggle("hidden") === false;
  settingsBtn.setAttribute("aria-expanded", String(open));
});

wallModeEl.addEventListener("change", onSettingsChange);
difficultyEl.addEventListener("change", onSettingsChange);
soundToggleEl.addEventListener("change", onSettingsChange);

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    pauseGame(state);
    renderOverlay();
    updateHUD();
  }
});

window.addEventListener("resize", () => {
  renderer.render(state);
});

function onSettingsChange() {
  settings = {
    wallMode: wallModeEl.value,
    difficulty: difficultyEl.value,
    sound: soundToggleEl.checked,
  };
  settings = saveAndNormalize(settings);
  setAudioEnabled(settings.sound);
  // Wall mode/difficulty apply on next game; sound applies immediately.
  if (state.status === "ready" || state.status === "gameover") {
    applySettings(state, settings);
  }
  renderOverlay();
}

function saveAndNormalize(next) {
  saveSettings(next);
  return loadSettings();
}

function syncSettingsUI() {
  wallModeEl.value = settings.wallMode;
  difficultyEl.value = settings.difficulty;
  soundToggleEl.checked = settings.sound;
}

function beginPlaying() {
  // Apply current settings for a fresh run; mid-run changes apply next game.
  if (state.status === "gameover" || state.status === "ready") {
    const highScore = loadHighScore();
    state = createInitialState({ ...settings, highScore });
  } else {
    applySettings(state, settings);
  }
  state = startGame(state);
  previousScore = state.score;
  previousStatus = state.status;
  accumulator = 0;
  lastTime = 0;
  renderOverlay();
  updateHUD();
}

function togglePauseAction() {
  togglePause(state);
  renderOverlay();
  updateHUD();
}

function updateHUD() {
  scoreEl.textContent = String(state.score);
  highScoreEl.textContent = String(state.highScore);
  pauseBtn.textContent = state.status === "paused" ? "Resume" : "Pause";
  pauseBtn.disabled = !(state.status === "playing" || state.status === "paused");
}

function renderOverlay() {
  newHighScoreEl.classList.add("hidden");
  if (state.status === "playing") {
    overlay.classList.add("hidden");
    return;
  }

  overlay.classList.remove("hidden");
  if (state.status === "ready") {
    overlayEyebrow.textContent = "Ready?";
    overlayTitle.textContent = "Snake";
    overlayMessage.textContent = "Press Space / Tap to Start";
    overlaySubtext.textContent = "Arrow keys or WASD to move. Swipe on mobile. P or Esc to pause.";
    primaryAction.textContent = "Play";
  } else if (state.status === "paused") {
    overlayEyebrow.textContent = "Paused";
    overlayTitle.textContent = "Take a breather";
    overlayMessage.textContent = "Press P, Esc, or Resume to continue";
    overlaySubtext.textContent = "The game auto-pauses when you leave the tab.";
    primaryAction.textContent = "Resume";
  } else if (state.status === "gameover") {
    overlayEyebrow.textContent = "Game over";
    overlayTitle.textContent = "You crashed!";
    overlayMessage.textContent = `Final score: ${state.score}`;
    overlaySubtext.textContent = "Press Space / Enter / Tap to play again.";
    primaryAction.textContent = "Play Again";
    if (state.newHighScore) newHighScoreEl.classList.remove("hidden");
  }
}

function frame(now) {
  if (!lastTime) lastTime = now;
  const delta = Math.min(100, now - lastTime);
  lastTime = now;

  if (state.status === "playing") {
    accumulator += delta;
    let guard = 0;
    while (accumulator >= state.tickInterval && guard < 10) {
      state = step(state);
      accumulator -= state.tickInterval;
      guard += 1;
    }
  } else {
    accumulator = 0;
  }

  if (state.score !== previousScore) {
    renderer.triggerPulse();
    playEat();
    previousScore = state.score;
    updateHUD();
  }
  if (state.status !== previousStatus) {
    if (state.status === "gameover") {
      renderer.triggerShake();
      playGameOver();
      saveHighScore(state.highScore);
    }
    renderOverlay();
    updateHUD();
    previousStatus = state.status;
  }

  renderer.render(state, now);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

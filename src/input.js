import { playMenu, unlockAudio } from "./audio.js";

const KEY_DIR = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  a: "left",
  s: "down",
  d: "right",
  W: "up",
  A: "left",
  S: "down",
  D: "right",
};

export function createInput({ onDirection, onStart, onPauseToggle, onRestart, getStatus }) {
  let touchStart = null;
  const swipeThreshold = 24;

  function handleKeydown(e) {
    const dir = KEY_DIR[e.key];
    if (dir) {
      e.preventDefault();
      unlockAudio();
      onDirection(dir);
      return;
    }

    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      unlockAudio();
      const status = getStatus();
      if (status === "ready") onStart();
      else if (status === "gameover") onRestart();
      else if (status === "paused" && e.key === " ") onPauseToggle();
      return;
    }

    if (e.key === "p" || e.key === "P" || e.key === "Escape") {
      e.preventDefault();
      unlockAudio();
      const status = getStatus();
      if (status === "playing" || status === "paused") {
        onPauseToggle();
        playMenu();
      }
    }
  }

  function handleTouchStart(e) {
    if (!e.changedTouches || e.changedTouches.length === 0) return;
    const t = e.changedTouches[0];
    touchStart = { x: t.clientX, y: t.clientY };
  }

  function handleTouchEnd(e) {
    if (!touchStart || !e.changedTouches || e.changedTouches.length === 0) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.x;
    const dy = t.clientY - touchStart.y;
    touchStart = null;
    unlockAudio();

    const status = getStatus();
    if (Math.abs(dx) < swipeThreshold && Math.abs(dy) < swipeThreshold) {
      if (status === "ready") onStart();
      else if (status === "gameover") onRestart();
      return;
    }

    if (Math.abs(dx) > Math.abs(dy)) {
      onDirection(dx > 0 ? "right" : "left");
    } else {
      onDirection(dy > 0 ? "down" : "up");
    }
  }

  function attach(target = window, canvas = null) {
    window.addEventListener("keydown", handleKeydown, { passive: false });
    const touchTarget = canvas || window;
    touchTarget.addEventListener("touchstart", handleTouchStart, { passive: true });
    touchTarget.addEventListener("touchend", handleTouchEnd, { passive: true });
  }

  function detach(canvas = null) {
    window.removeEventListener("keydown", handleKeydown);
    const touchTarget = canvas || window;
    touchTarget.removeEventListener("touchstart", handleTouchStart);
    touchTarget.removeEventListener("touchend", handleTouchEnd);
  }

  return { attach, detach };
}

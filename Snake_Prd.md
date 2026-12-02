# Product Requirements Document: Snake Game

**Version:** 1.0
**Status:** Draft
**Build environment:** Google Antigravity (agent-driven development)
**Platform:** Web browser (desktop and mobile)

---

## 1. Overview

A modern, polished take on the classic Snake game that runs in any browser with no install. The player steers a growing snake around a grid, eats food to grow and score, and avoids hitting walls or its own body. The project is intentionally small so it can be built, tested, and verified end to end by Antigravity agents.

## 2. Goals and Non-Goals

### Goals
- Deliver a smooth, responsive, fun Snake game playable in under 5 seconds from page load.
- Support keyboard (desktop) and touch/swipe (mobile) controls.
- Persist the player's high score locally.
- Keep the codebase small, readable, and easy for agents to extend.

### Non-Goals (v1)
- Online multiplayer or global leaderboards.
- User accounts or backend services.
- Native mobile apps.
- Monetization or ads.

## 3. Target Users

| User | Need |
|---|---|
| Casual players | Quick, nostalgic game with zero setup |
| Mobile players | Comfortable swipe controls on small screens |
| Developers / learners | Clean reference project for agent-assisted development |

## 4. Tech Stack

- **Language:** HTML5, CSS3, vanilla JavaScript (ES modules)
- **Rendering:** HTML5 Canvas 2D
- **Storage:** `localStorage` for high score and settings
- **Build tooling:** None required (static files); optional Vite for dev server
- **Testing:** Browser-based verification by the Antigravity browser agent, plus lightweight unit tests for game logic (Vitest or plain Node assertions)

## 5. Functional Requirements

### 5.1 Core Gameplay

| ID | Requirement | Priority |
|---|---|---|
| FR-1 | Game board is a grid (default 20 x 20 cells) rendered on a canvas | Must |
| FR-2 | Snake starts with length 3, centered, moving right | Must |
| FR-3 | Snake moves one cell per tick at a constant interval | Must |
| FR-4 | Player changes direction with Arrow keys or WASD | Must |
| FR-5 | Snake cannot reverse directly into itself (e.g., left while moving right) | Must |
| FR-6 | One food item spawns at a random empty cell at all times | Must |
| FR-7 | Eating food grows the snake by 1 cell and adds 10 points | Must |
| FR-8 | Game ends on collision with a wall or the snake's own body | Must |
| FR-9 | Speed increases gradually as score rises (e.g., -5 ms per 5 foods, with a minimum tick interval) | Should |
| FR-10 | Input buffering: queue up to 2 direction changes per tick so quick turns are not dropped | Should |

### 5.2 Game States and Flow

1. **Start screen:** title, "Press Space / Tap to Start", high score shown.
2. **Playing:** live score and high score displayed.
3. **Paused:** toggled with `P` / `Esc` or a pause button; board dims, "Paused" overlay.
4. **Game over:** shows final score, high score, "New High Score!" badge if applicable, and a "Play Again" action (`Space`/`Enter`/tap).

### 5.3 Controls

| Input | Action |
|---|---|
| Arrow keys / WASD | Change direction |
| Space / Enter | Start or restart |
| P / Esc | Pause or resume |
| Swipe (touch) | Change direction |
| On-screen pause button | Pause or resume |

### 5.4 Scoring and Persistence

- +10 points per food item.
- High score saved to `localStorage` under key `snake.highScore`.
- Settings (sound on/off, wall mode) saved under `snake.settings`.
- App must handle missing or unavailable storage without crashing.

### 5.5 Settings (Should have)

- **Wall mode:** Solid walls (die on hit) or Wrap-around.
- **Sound:** On/off toggle.
- **Difficulty:** Slow / Normal / Fast starting speed.

### 5.6 Audio (Could have)

- Short sound effects for eating, game over, and a menu click.
- Sounds generated with the Web Audio API or small bundled files.
- Audio only starts after a user interaction (browser autoplay policy).

## 6. Non-Functional Requirements

| Category | Requirement |
|---|---|
| Performance | Stable 60 FPS rendering; game logic decoupled from render rate via fixed-step tick |
| Responsiveness | Canvas scales to fit viewport; playable from 320 px wide up to desktop |
| Input latency | Direction change reflected on the very next tick |
| Compatibility | Latest two versions of Chrome, Firefox, Safari, Edge; iOS Safari and Android Chrome |
| Accessibility | Keyboard-only playable; sufficient color contrast; respects `prefers-reduced-motion`; colorblind-safe snake/food colors |
| Reliability | No crashes on rapid key mashing, tab blur, or window resize |
| Size | Total payload under 200 KB with no external runtime dependencies |

## 7. UX and Visual Design

- **Style:** Clean, modern, slightly retro. Dark background, high-contrast snake and food.
- **Snake:** Head visually distinct from body (different shade or eyes). Rounded segments.
- **Food:** Clearly distinct color and shape from the snake.
- **HUD:** Score and high score above the board, readable on mobile.
- **Feedback:** Brief visual pulse when eating food; subtle shake or flash on game over.
- **Tab blur:** Game auto-pauses when the tab loses focus.
- **Layout:** Single centered column; board is always square.

## 8. Architecture

Suggested file structure:

```
snake-game/
├── index.html
├── css/
│   └── styles.css
├── src/
│   ├── main.js          # bootstrap, game loop, state machine
│   ├── game.js          # pure game logic (snake, food, collisions, score)
│   ├── renderer.js      # canvas drawing
│   ├── input.js         # keyboard + touch handling
│   ├── storage.js       # safe localStorage wrapper
│   └── audio.js         # optional sound effects
├── tests/
│   └── game.test.js
├── PRD.md
└── README.md
```

**Design principles**
- `game.js` is pure logic with no DOM access, so it is trivially testable.
- Rendering reads state and never mutates it.
- Single source of truth for state; the loop calls `update()` then `render()`.

## 9. Acceptance Criteria

- [ ] Game loads and shows the start screen with no console errors.
- [ ] Snake moves, turns, and cannot reverse into itself.
- [ ] Eating food grows the snake, increases score by 10, and spawns new food on an empty cell (never on the snake).
- [ ] Hitting a wall (solid mode) or the snake body ends the game.
- [ ] Wrap mode lets the snake pass through edges and still dies on self-collision.
- [ ] High score persists after page reload.
- [ ] Pause and resume work, and tab blur auto-pauses.
- [ ] Swipe controls work on a mobile viewport.
- [ ] Game remains playable and legible at 320 px width.
- [ ] Unit tests for movement, growth, collision, and food spawning pass.

## 10. Milestones

| Phase | Deliverable |
|---|---|
| 1. Scaffold | Project structure, canvas rendering, empty board |
| 2. Core loop | Movement, input, food, growth, collisions, scoring |
| 3. Game flow | Start, pause, game over, restart, high score persistence |
| 4. Polish | Responsive layout, touch controls, visual effects, settings |
| 5. QA | Unit tests, cross-browser and mobile verification, README |

## 11. Antigravity Workflow Notes

Suggested way to run this in Antigravity:

1. Add this `PRD.md` to the workspace so agents can reference it as the source of truth.
2. **Planning mode:** Ask the agent to produce an implementation plan from the PRD and review it before any code is written.
3. **Agent tasks:** Split work into parallel agents, for example:
   - *Logic agent:* `game.js` and unit tests
   - *UI agent:* `renderer.js`, `styles.css`, HUD and overlays
   - *Input agent:* keyboard, touch, and pause handling
4. **Browser agent verification:** Have the browser agent open the game, play it, and confirm each item in Section 9, capturing screenshots or recordings as artifacts.
5. **Review:** Check the agent's task list, diffs, and verification artifacts before merging changes.

## 12. Risks and Open Questions

| Risk / Question | Mitigation |
|---|---|
| Fast input causes missed or reversed turns | Input queue and direction lock per tick |
| Mobile swipes conflict with page scrolling | `touch-action: none` on canvas and `preventDefault` on touch events |
| Audio blocked by autoplay policy | Initialize audio on first user interaction |
| Should obstacles or power-ups be included? | Deferred to v2 |

## 13. Future Ideas (v2+)

- Obstacles and level maps
- Power-ups (speed boost, slow-mo, double points)
- Online leaderboard
- Themes and skins
- Two-player local mode

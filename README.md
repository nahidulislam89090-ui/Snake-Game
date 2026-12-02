<<<<<<< HEAD
# Snake Game

A modern, polished browser Snake game built with vanilla HTML, CSS, and JavaScript (ES modules). No build step or runtime dependencies required.

## Features

- Classic Snake gameplay on a 20x20 canvas grid
- Keyboard controls (Arrow keys / WASD) and mobile swipe controls
- Start, pause/resume, and game-over flow
- High score persistence via `localStorage`
- Settings: wall mode (solid/wrap), difficulty, sound on/off
- Fixed-step game logic decoupled from rendering
- Lightweight unit tests for core game logic

## Run

Because the app uses ES modules, serve it over HTTP (opening `index.html` directly may be blocked by browser module/CORS rules).

### Option 1: Python

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

### Option 2: Node static server (if installed)

```bash
npx serve .
```

## Test

```bash
npm test
```

This runs Node's built-in test runner against `tests/game.test.js`.

## Controls

- **Arrow keys / WASD**: Move
- **Space / Enter**: Start or restart
- **P / Esc**: Pause/resume
- **Swipe**: Move on touch devices
- **Pause button**: Pause/resume

## Project Structure

```text
.
├── index.html
├── css/
│   └── styles.css
├── src/
│   ├── main.js       # bootstrap, loop, state machine
│   ├── game.js       # pure game logic
│   ├── renderer.js   # canvas rendering
│   ├── input.js      # keyboard + touch
│   ├── storage.js    # safe localStorage wrapper
│   └── audio.js      # Web Audio SFX
├── tests/
│   └── game.test.js
├── Snake_Prd.md
└── README.md
```

## Notes

- Audio is initialized after user interaction to comply with browser autoplay policies.
- The game auto-pauses when the tab loses focus.
- Storage access is guarded so the game still runs if `localStorage` is unavailable.
=======
# Snake-Game
>>>>>>> fd16874fdef5119ad5ef46645c038801b942dfab

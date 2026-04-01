# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Goal

An interactive **top-down view portfolio experience** built in Three.js — styled like a game where visitors explore a developer's room/workbench. Interactive objects (PCs, workbench, etc.) trigger portfolio content (projects, skills, experience) when clicked or approached. Target audience: technical interviewers and code reviewers, so code quality, documentation, and testability matter as much as the visual result.

**Code quality expectations:**
- JSDoc comments on all exported functions and classes
- Inline comments for non-obvious logic
- Unit/integration tests for systems and components (add a test runner when introducing tests)
- Readable, reviewable code over clever brevity

## Commands

```bash
# Start development server (opens browser automatically)
npm run dev

# Build for production (outputs to ../dist)
npm run build

# Preview production build
npm run preview
```

No linting or test scripts are configured yet — set these up when introducing the first tests.

## Architecture

This is a **Three.js 3D app** built with Vite. The Vite root is `src/`, so `index.html` lives at `src/index.html`.

The app follows a **World pattern** — a single `World` class (`src/World/World.js`) orchestrates all 3D subsystems:

- **`systems/`** — Core infrastructure: `camera.js`, `renderer.js`, `Loop.js`, `Resizer.js`
- **`components/`** — 3D scene objects (e.g., interactive furniture, PC stations, workbench)
- **`World.js`** — Wires everything together; owns the animation loop

**Key patterns:**
- Factory functions (`createCamera`, `createRenderer`, `createScene`) return configured Three.js objects
- The **tick loop** (`Loop.js`) calls `tick(delta)` on every object in `loop.updatables` each frame — add a `tick` method to any object and push it to `updatables` to animate it
- `Resizer.js` handles camera aspect ratio and renderer size on window resize
- Interactive objects should implement a consistent interface (e.g., `onInteract()`) and register themselves with an input/interaction system rather than handling raw events internally

**Entry flow:** `src/index.js` → selects `#scene-container` → `new World(container)` → `world.start()`

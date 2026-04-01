# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Goal

An interactive **top-down view portfolio experience** built in Three.js — styled like a game where visitors explore a developer's room/workbench. Interactive objects (PCs, workbench, etc.) trigger portfolio content (projects, skills, experience) when clicked or approached. Target audience: technical interviewers and code reviewers, so code quality, documentation, and testability matter as much as the visual result.

**Code quality expectations:**
- JSDoc comments on all exported functions and classes
- Inline comments for non-obvious logic
- Unit/integration tests for systems and components (add a test runner when introducing tests)
- Readable, reviewable code over clever brevity
- Create a new branch before code changes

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

## Dependencies

- **three** `^0.172.0` — 3D rendering engine
- **cannon-es** `^0.20.0` — Physics engine (maintained Cannon.js fork, pure JS, no WASM)
- **lil-gui** `^0.21.0` — Debug GUI panel
- **vite** `^6.0.7` — Build tool / dev server
- **vite-plugin-restart** `^0.4.2` — HMR for static assets

## Architecture

This is a **Three.js 3D app** built with Vite. The Vite root is `src/`, so `index.html` lives at `src/index.html`.

### Directory Structure

```
src/
├── index.html                 # Minimal HTML — just <div id="scene-container">
├── index.js                   # Entry: selects container → new World(container) → world.start()
├── styles/main.css            # Fullscreen canvas styles, hidden overflow
└── World/
    ├── World.js               # Top-level orchestrator (see below)
    ├── systems/
    │   ├── Loop.js            # Animation loop — drives tick(delta) on updatables
    │   ├── Resizer.js         # Viewport resize → updates camera aspect + renderer size
    │   ├── Physics.js         # cannon-es world wrapper — steps simulation each frame
    │   ├── InputManager.js    # Keyboard state tracker (keydown/keyup → Map)
    │   ├── ThirdPersonCamera.js # Angled follow camera with exponential lerp smoothing
    │   ├── camera.js          # Factory: PerspectiveCamera (FOV 35, pos 10,10,10)
    │   └── renderer.js        # Factory: WebGLRenderer (antialiased, PCFSoftShadowMap)
    └── components/
        ├── scene.js           # Factory: Scene (sky-blue bg 0x87ceeb, FogExp2 density 0.04)
        ├── lights.js          # Factory: HemisphereLight + DirectionalLight with 2048² shadows
        ├── ground.js          # Factory: 30×30 green plane at y=-1, receives shadows
        ├── player.js          # Factory: WASD/Space/Shift player cube — cannon-es dynamic body, fixedRotation
        ├── fallingCube.js     # Factory: physics-driven falling cube (cannon-es rigid body)
        └── exampleCube.js     # Factory: 2×2×2 rotating cube — placeholder interactive object
```

### World Pattern

A single `World` class (`src/World/World.js`) orchestrates all 3D subsystems using private fields (`#camera`, `#scene`, `#renderer`, `#loop`, `#resizer`).

**Entry flow:** `src/index.js` → selects `#scene-container` → `new World(container)` → `world.start()`

**World.js constructor does:**
1. Creates camera, renderer, scene via factory functions
2. Appends renderer DOM element to `container`
3. Instantiates `Resizer(container, camera, renderer)` and `Loop(camera, scene, renderer)`
4. Instantiates `Physics` (cannon-es world) and pushes it to `loop.updatables` first
5. Creates `InputManager`, lights, ground, player (`physics.groundMaterial` passed for ContactMaterial) → adds to scene
6. Sets up `ThirdPersonCamera` (follow) and `OrbitControls` (debug) — mutually exclusive via GUI
7. Registers `physics`, `player`, `followCam`, `orbitControls` as updatables in the loop

**World public methods:** `start()`, `stop()`, `render()` (single-frame manual render)

### Key Patterns

- **Factory functions** — All components and some systems export a single `createX()` function that returns a configured Three.js object (or plain object with `{ mesh, body, tick }`). Config is internal; dependencies are passed as parameters.
- **Tick loop** — `Loop.js` uses `renderer.setAnimationLoop()` and `THREE.Clock`. Each frame it calls `object.tick(delta)` on every entry in `loop.updatables[]`. Delta is in **seconds** (not ms).
- **Physics sync** — `Physics.js` steps the cannon-es world first in `updatables`, then each physics-driven component copies `body.position/quaternion → mesh.position/quaternion` in its own `tick()`. Order in `updatables` matters.
- **Player physics** — The player is a cannon-es dynamic body (`mass: 1`, `fixedRotation: true`, `allowSleep: false`). Horizontal velocity is overridden directly from input each frame; cannon-es owns gravity and vertical motion. A `ContactMaterial(playerMaterial, physics.groundMaterial, { friction: 0 })` prevents ground friction from resisting the velocity overrides. Ground detection reads `physicsWorld.contacts` each frame (the `collide` event only fires on contact creation, not while it persists). Mesh rotation is driven manually via slerp — not copied from the body.
- **Resizer** — Constructor calls `setSize()` immediately + on `window.resize`. Has an empty `onResize()` hook for subclass overrides.

### Scene Conventions

- **Coordinate system:** Y is up. Ground sits at `y = -1`, objects rest at `y = 0` or above.
- **Shadows:** Renderer uses `PCFSoftShadowMap`. Directional light shadow frustum spans -15 to 15 on X/Y, near 0.5, far 50, map size 2048². Components should set `castShadow`/`receiveShadow` as needed.
- **Fog:** Exponential fog (`FogExp2`) at density 0.04 with color `0xb0d8f0`.
- **Lighting:** HemisphereLight (sky `0x87ceeb`, ground `0x4a7c59`, intensity 0.6) + DirectionalLight (warm white `0xfff4e0`, intensity 2.0, position 8,12,5).

## How To: Add a New Component

**Visual-only (no physics):**
1. Create `src/World/components/myThing.js` exporting a `createMyThing()` factory
2. Inside: build geometry + material → create mesh → set position, shadow flags → return mesh
3. If animated: attach a `tick(delta)` method to the mesh before returning
4. In `World.js`: import factory, call it in constructor, add result to scene and optionally to `this.#loop.updatables`

**Physics-driven:**
1. Create the factory accepting `physicsWorld` as a parameter
2. Create a Three.js mesh and a matching `Body` (with shape and mass)
3. Add the body to `physicsWorld` via `physicsWorld.addBody(body)`
4. In `tick()`, copy `body.position/quaternion → mesh.position/quaternion`
5. Return `{ mesh, body, tick }` so the caller can add `mesh` to the scene and the object to `loop.updatables`
6. `Physics` must already be in `loop.updatables` before any physics-driven components (it steps the world first)
7. If the body needs custom friction against the ground, pass `physics.groundMaterial` to the factory and create a `ContactMaterial` — cannon-es looks up ContactMaterial by exact material pair, so `null ≠ defaultMaterial`

## How To: Add a New System

1. Create `src/World/systems/MySystem.js` exporting a class
2. Constructor should accept `(camera, scene, renderer)` or whichever subset it needs
3. In `World.js`: import, instantiate as a private field, wire it up

## Not Yet Implemented

- **Input/interaction system** — No raycasting or click handling exists yet. Interactive objects should implement `onInteract()` and register with a future interaction manager.
- **Physics body cleanup** — Spawned falling cubes currently accumulate indefinitely. A future task should remove bodies from `physicsWorld` and meshes from the scene when they are no longer needed.
- **Test runner** — No test framework configured. Set one up when adding the first test.
- **Linting** — No ESLint or similar configured yet.

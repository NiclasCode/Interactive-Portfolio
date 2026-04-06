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
npx vite

# Build for production (outputs to ../dist)
npx vite build

# Preview production build
npx vite preview
```

No linting or test scripts are configured yet — set these up when introducing the first tests.

## Dependencies

- **three** `^0.172.0` — 3D rendering engine
- **@dimforge/rapier3d-compat** — Physics engine (Rapier, WASM-based, fast and actively maintained; `-compat` bundles WASM as base64 so no extra Vite config is needed)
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
    │   ├── Physics.js         # Rapier world wrapper — steps simulation each frame
    │   ├── InputManager.js    # Keyboard state tracker (keydown/keyup → Map)
    │   ├── ThirdPersonCamera.js # Angled follow camera with exponential lerp smoothing
    │   ├── camera.js          # Factory: PerspectiveCamera (FOV 35, pos 10,10,10)
    │   └── renderer.js        # Factory: WebGLRenderer (antialiased, PCFSoftShadowMap)
    └── components/
        ├── scene.js           # Factory: Scene (sky-blue bg 0x87ceeb, FogExp2 density 0.04)
        ├── lights.js          # Factory: HemisphereLight + DirectionalLight with 2048² shadows
        ├── ground.js          # Factory: 30×30 green plane at y=-1, receives shadows
        ├── player.js          # Factory: WASD/Space/Shift player cube — Rapier dynamic body, lockRotations
        ├── fallingCube.js     # Factory: physics-driven falling cube (Rapier dynamic body)
        └── exampleCube.js     # Factory: 2×2×2 rotating cube — placeholder interactive object
```

### World Pattern

A single `World` class (`src/World/World.js`) orchestrates all 3D subsystems using private fields (`#camera`, `#scene`, `#renderer`, `#loop`, `#resizer`).

**Entry flow:** `src/index.js` → selects `#scene-container` → `new World(container)` → `world.start()`

**Entry flow:** `src/index.js` awaits `RAPIER.init()`, then `new World(container, RAPIER)` → `world.start()`

**World.js constructor does:**

1. Creates camera, renderer, scene via factory functions
2. Appends renderer DOM element to `container`
3. Instantiates `Resizer(container, camera, renderer)` and `Loop(camera, scene, renderer)`
4. Instantiates `Physics(RAPIER)` (Rapier world) and pushes it to `loop.updatables` first
5. Creates `InputManager`, lights, ground, player (`physics.groundCollider` passed for contact detection) → adds to scene
6. Sets up `ThirdPersonCamera` (follow) and `OrbitControls` (debug) — mutually exclusive via GUI
7. Registers `physics`, `player`, `followCam`, `orbitControls` as updatables in the loop

**World public methods:** `start()`, `stop()`, `render()` (single-frame manual render)

### Key Patterns

- **Factory functions** — All components and some systems export a single `createX()` function that returns a configured Three.js object (or plain object with `{ mesh, body, tick }`). Config is internal; dependencies are passed as parameters.
- **Tick loop** — `Loop.js` uses `renderer.setAnimationLoop()` and `THREE.Clock`. Each frame it calls `object.tick(delta)` on every entry in `loop.updatables[]`. Delta is in **seconds** (not ms).
- **Physics sync** — `Physics.js` steps the Rapier world first in `updatables`, then each physics-driven component copies `body.translation()/rotation() → mesh.position/quaternion` in its own `tick()`. Order in `updatables` matters.
- **Async init** — Rapier uses WASM. `index.js` calls `await RAPIER.init()` before constructing `World`. The initialised module is threaded as a parameter (`RAPIER`) through `World → Physics`, `createPlayer`, `createFallingCube` so every factory that creates physics objects uses the same live module.
- **Player physics** — The player is a Rapier dynamic body with `lockRotations()`. Horizontal velocity is overridden each frame via `body.setLinvel(..., true)`; Rapier owns gravity and vertical motion. Friction on the player collider is set to 0 so Rapier doesn't apply friction impulses that would resist the velocity overrides. Ground detection uses `world.contactPairsWith` + `world.contactPair` each frame to read live contact normals (`localNormal1`/`localNormal2` depending on the `flipped` flag). Since the player has locked rotations its local space equals world space, so the Y component of the normal is reliable. Mesh rotation is driven manually via slerp — not copied from the body.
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

1. Create the factory accepting `(physicsWorld, RAPIER)` as parameters
2. Create a Three.js mesh and a Rapier body: `physicsWorld.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, y, z))`
3. Create a collider: `physicsWorld.createCollider(RAPIER.ColliderDesc.cuboid(hx, hy, hz), body)`
4. In `tick()`, copy `body.translation()/rotation() → mesh.position/quaternion`
5. Return `{ mesh, body, tick }` so the caller can add `mesh` to the scene and the object to `loop.updatables`
6. `Physics` must already be in `loop.updatables` before any physics-driven components (it steps the world first)
7. To disable friction on a collider, chain `.setFriction(0)` on the `ColliderDesc` — no separate ContactMaterial needed

## How To: Add a New System

1. Create `src/World/systems/MySystem.js` exporting a class
2. Constructor should accept `(camera, scene, renderer)` or whichever subset it needs
3. In `World.js`: import, instantiate as a private field, wire it up

## Testing with Chrome DevTools MCP

Runtime/visual testing is done via the `chrome-devtools-mcp` skill. This covers things unit tests cannot — WebGL rendering, physics simulation, player input, and console errors.

### Setup

1. Start the dev server: `npx vite` (port 5173 by default)
2. Invoke the skill: `/chrome-devtools-mcp:chrome-devtools`
3. Navigate to the app: `navigate_page` → `http://localhost:5173`

### Standard test checklist

Run these checks after any change to physics, rendering, or player behaviour:

| Check | Tool | Pass condition |
|---|---|---|
| No console errors | `list_console_messages` with `types: ["error"]` | Empty result (favicon 404 is harmless) |
| Scene renders | `take_screenshot` | Ground plane and player cube visible |
| Physics initialises | `list_console_messages` with `types: ["error"]` | No crash in `Physics.js` or `World.js` |
| Player movement | `press_key` (WASD) + `take_screenshot` | Player cube changes position each frame |
| Jump | `press_key` (Space) + `take_screenshot` | Player cube leaves the ground |
| Spawned cubes land | GUI "Spawn cube" button via `click` + wait + `take_screenshot` | Falling cube settles on ground |

### Workflow pattern

```
navigate_page (or reload)
  → list_console_messages (errors only) — catch startup crashes
  → take_screenshot                      — confirm scene rendered
  → [interact: press_key / click]
  → take_screenshot                      — confirm expected visual change
```

- Use `wait_for` after interactions that trigger async work (e.g. texture loads).
- Use `evaluate_script` to read Three.js or Rapier state not visible in the UI, e.g.:
  ```js
  // Read player body position from the exposed world object (if added to window)
  window.__world?.playerBody?.translation()
  ```

### Known Rapier API notes

The installed `@dimforge/rapier3d-compat` version does not include every API described in older docs:

| Missing | Replacement used |
|---|---|
| `ColliderDesc.halfSpace(normal)` | `ColliderDesc.cuboid(500, 0.5, 500)` — large thin slab as infinite ground |
| `world.contactsWith(collider, cb)` | `world.contactPairsWith(collider, cb)` |

Verify available methods with `node -e "require('./node_modules/@dimforge/rapier3d-compat').init().then(r => ...)"` before adding new physics API calls.

## Not Yet Implemented

- **Input/interaction system** — No raycasting or click handling exists yet. Interactive objects should implement `onInteract()` and register with a future interaction manager.
- **Physics body cleanup** — Spawned falling cubes currently accumulate indefinitely. A future task should remove bodies from `physicsWorld` and meshes from the scene when they are no longer needed.
- **Test runner** — No test framework configured. Set one up when adding the first test.
- **Linting** — No ESLint or similar configured yet.

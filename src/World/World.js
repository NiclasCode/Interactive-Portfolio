import GUI from 'lil-gui';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createCamera }      from './systems/camera';
import { createRenderer }    from './systems/renderer';
import { Resizer }           from './systems/Resizer';
import { Loop }              from './systems/Loop';
import { Physics }           from './systems/Physics';
import { InputManager }      from './systems/InputManager';
import { ThirdPersonCamera } from './systems/ThirdPersonCamera';
import { createScene }       from './components/scene';
import { createLights }      from './components/lights';
import { createGround }      from './components/ground';
import { createPlayer }      from './components/player';
import { createFallingCube } from './components/fallingCube';

/**
 * Top-level orchestrator for the 3D world.
 * Owns the render loop, camera, scene, and all subsystems.
 */
class World {
    #camera;
    #scene;
    #renderer;
    #loop;
    #resizer;

    /**
     * @param {HTMLElement} container
     * @param {typeof import('@dimforge/rapier3d-compat')} RAPIER
     *   The already-initialised Rapier module. WASM init must have completed
     *   (via `await RAPIER.init()`) before constructing World.
     */
    constructor(container, RAPIER) {
        this.#camera   = createCamera();
        this.#renderer = createRenderer();
        this.#scene    = createScene();
        this.#resizer  = new Resizer(container, this.#camera, this.#renderer);
        this.#loop     = new Loop(this.#camera, this.#scene, this.#renderer);

        this.#scene.add(this.#camera);
        container.append(this.#renderer.domElement);

        // Input
        const inputManager = new InputManager();

        // Lighting
        const { sun, ambient } = createLights();
        this.#scene.add(sun, ambient);

        // Environment
        const ground = createGround();
        this.#scene.add(ground);

        // Physics world — must tick before any bodies are synced to meshes
        const physics = new Physics(RAPIER);
        this.#loop.updatables.push(physics);

        // Player cube — controlled via WASD / Space / Shift
        const player = createPlayer(inputManager, physics.world, physics.groundCollider, RAPIER);
        this.#scene.add(player.mesh);

        // Follow camera — must tick after player so it reads the updated position
        const followCam = new ThirdPersonCamera(this.#camera, player.mesh);

        // Orbit controls — disabled by default, used for debug inspection
        const orbitControls = new OrbitControls(this.#camera, this.#renderer.domElement);
        orbitControls.enabled = false;
        orbitControls.enableDamping = true;
        // Only call update() when enabled — calling it while disabled can cause
        // residual damping to drift the camera while the follow cam is active.
        orbitControls.tick = () => { if (orbitControls.enabled) orbitControls.update(); };

        this.#loop.updatables.push(player, followCam, orbitControls);

        this.#buildGui(followCam, orbitControls, player.mesh, physics);
    }

    /**
     * Creates the debug GUI panel with camera mode toggles and a cube spawner.
     * Enabling orbit controls disables the follow camera, and vice-versa.
     *
     * @param {ThirdPersonCamera} followCam
     * @param {OrbitControls} orbitControls
     * @param {import('three').Mesh} player
     * @param {Physics} physics
     */
    #buildGui(followCam, orbitControls, player, physics) {
        const gui = new GUI({ title: 'Debug' });

        const state = {
            followPlayer:  true,
            orbitControls: false,
        };

        const followCtrl = gui.add(state, 'followPlayer').name('Follow player').onChange((value) => {
            followCam.enabled = value;
            if (value) {
                // Disable orbit so the two don't fight over the camera
                orbitControls.enabled = false;
                state.orbitControls   = false;
                orbitCtrl.updateDisplay();
            }
        });

        const orbitCtrl = gui.add(state, 'orbitControls').name('Orbit controls').onChange((value) => {
            orbitControls.enabled = value;
            if (value) {
                // Point orbit at the player's current position so it feels anchored
                orbitControls.target.copy(player.position);
                orbitControls.update();

                followCam.enabled  = false;
                state.followPlayer = false;
                followCtrl.updateDisplay();
            }
        });

        // Cube spawner — each click drops a new physics-driven cube from a random height
        const actions = {
            spawnCube: () => {
                const cube = createFallingCube(physics.world, RAPIER);
                this.#scene.add(cube.mesh);
                this.#loop.updatables.push(cube);
            },
        };
        gui.add(actions, 'spawnCube').name('Spawn cube');
    }

    /** Render a single frame (used before the loop starts). */
    render() {
        this.#renderer.render(this.#scene, this.#camera);
    }

    /** Start the animation loop. */
    start() {
        this.#loop.start();
    }

    /** Stop the animation loop. */
    stop() {
        this.#loop.stop();
    }
}

export { World };

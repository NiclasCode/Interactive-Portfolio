import { createCamera } from "./systems/camera";
import { createRenderer } from "./systems/renderer";
import { Resizer } from "./systems/Resizer";
import { Loop } from "./systems/Loop";
import { createScene } from "./components/scene";
import { createExampleCube } from "./components/exampleCube";
import { createLights } from "./components/lights";
import { createGround } from "./components/ground";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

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

    /** @param {HTMLElement} container */
    constructor(container) {
        this.#camera = createCamera();
        this.#renderer = createRenderer();
        this.#scene = createScene();
        this.#resizer = new Resizer(container, this.#camera, this.#renderer);
        this.#loop = new Loop(this.#camera, this.#scene, this.#renderer);

        this.#scene.add(this.#camera);
        container.append(this.#renderer.domElement);

        // Orbit controls — let users freely inspect the scene
        const controls = new OrbitControls(this.#camera, this.#renderer.domElement);
        controls.tick = () => controls.update();

        // Lighting
        const { sun, ambient } = createLights();
        this.#scene.add(sun, ambient);

        // Environment
        const ground = createGround();
        this.#scene.add(ground);

        // Placeholder interactive object
        const cube = createExampleCube();
        this.#scene.add(cube);

        this.#loop.updatables.push(controls, cube);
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

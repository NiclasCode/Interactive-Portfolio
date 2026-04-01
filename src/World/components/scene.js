import { Color, FogExp2, Scene } from "three";

/**
 * Creates and configures the Three.js scene with a sky background and
 * exponential distance fog to give depth to the environment.
 *
 * @returns {Scene}
 */
function createScene() {
    const scene = new Scene();

    scene.background = new Color(0x87ceeb); // sky blue
    // Exponential fog that thickens gently toward the horizon
    scene.fog = new FogExp2(0xb0d8f0, 0.04);

    return scene;
}

export { createScene };

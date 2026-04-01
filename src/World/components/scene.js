import { Color, FogExp2, Scene } from "three";
import { SCENE } from '../constants.js';

/**
 * Creates and configures the Three.js scene with a sky background and
 * exponential distance fog to give depth to the environment.
 *
 * @returns {Scene}
 */
function createScene() {
    const scene = new Scene();

    scene.background = new Color(SCENE.BG_COLOR);
    // Exponential fog that thickens gently toward the horizon
    scene.fog = new FogExp2(SCENE.FOG_COLOR, SCENE.FOG_DENSITY);

    return scene;
}

export { createScene };

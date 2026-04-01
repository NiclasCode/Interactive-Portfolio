import { DirectionalLight, AmbientLight, HemisphereLight } from "three";

/**
 * Creates the scene lighting: a hemisphere sky/ground light for ambient fill
 * and a directional "sun" light with shadows.
 *
 * @returns {{ sun: DirectionalLight, ambient: HemisphereLight }}
 */
function createLights() {
    // Soft sky-to-ground ambient so shadowed areas aren't pitch-black
    const ambient = new HemisphereLight(
        0x87ceeb, // sky color (light blue)
        0x4a7c59, // ground color (muted green)
        0.6
    );

    // Directional sun light — positioned high and to the side for angled shadows
    const sun = new DirectionalLight(0xfff4e0, 2.0);
    sun.position.set(8, 12, 5);
    sun.castShadow = true;

    // Shadow camera frustum — sized to cover the visible ground area
    sun.shadow.camera.near = 0.5;
    sun.shadow.camera.far = 50;
    sun.shadow.camera.left = -15;
    sun.shadow.camera.right = 15;
    sun.shadow.camera.top = 15;
    sun.shadow.camera.bottom = -15;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;

    return { sun, ambient };
}

export { createLights };

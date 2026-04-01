import { DirectionalLight, AmbientLight, HemisphereLight } from "three";
import { LIGHTS } from '../constants.js';

/**
 * Creates the scene lighting: a hemisphere sky/ground light for ambient fill
 * and a directional "sun" light with shadows.
 *
 * @returns {{ sun: DirectionalLight, ambient: HemisphereLight }}
 */
function createLights() {
    // Soft sky-to-ground ambient so shadowed areas aren't pitch-black
    const ambient = new HemisphereLight(
        LIGHTS.AMBIENT_SKY_COLOR,
        LIGHTS.AMBIENT_GROUND_COLOR,
        LIGHTS.AMBIENT_INTENSITY
    );

    // Directional sun light — positioned high and to the side for angled shadows
    const sun = new DirectionalLight(LIGHTS.SUN_COLOR, LIGHTS.SUN_INTENSITY);
    sun.position.set(LIGHTS.SUN_X, LIGHTS.SUN_Y, LIGHTS.SUN_Z);
    sun.castShadow = true;

    // Shadow camera frustum — sized to cover the visible ground area
    sun.shadow.camera.near   = LIGHTS.SHADOW_NEAR;
    sun.shadow.camera.far    = LIGHTS.SHADOW_FAR;
    sun.shadow.camera.left   = -LIGHTS.SHADOW_FRUSTUM;
    sun.shadow.camera.right  =  LIGHTS.SHADOW_FRUSTUM;
    sun.shadow.camera.top    =  LIGHTS.SHADOW_FRUSTUM;
    sun.shadow.camera.bottom = -LIGHTS.SHADOW_FRUSTUM;
    sun.shadow.mapSize.width  = LIGHTS.SHADOW_MAP_SIZE;
    sun.shadow.mapSize.height = LIGHTS.SHADOW_MAP_SIZE;

    return { sun, ambient };
}

export { createLights };

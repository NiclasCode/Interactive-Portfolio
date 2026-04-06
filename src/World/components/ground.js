import {
    Mesh,
    PlaneGeometry,
    MeshStandardMaterial,
    TextureLoader,
    RepeatWrapping,
    SRGBColorSpace,
    Vector2,
} from "three";
import { GROUND } from '../constants.js';

/**
 * Loads a texture, configures repeat-wrapping, and sets UV tiling.
 *
 * @param {TextureLoader} loader
 * @param {string} path
 * @param {boolean} [srgb=false] - Pass true for albedo/color maps; all other
 *   PBR maps (normal, roughness, AO, displacement) must stay in linear space.
 * @returns {import('three').Texture}
 */
function loadTex(loader, path, srgb = false) {
    const tex = loader.load(
        path,
        undefined,
        () => console.error(`[ground] Failed to load texture: ${path}`),
    );
    tex.wrapS = RepeatWrapping;
    tex.wrapT = RepeatWrapping;
    tex.repeat.set(GROUND.UV_REPEAT, GROUND.UV_REPEAT);
    if (srgb) tex.colorSpace = SRGBColorSpace;
    return tex;
}

/**
 * Creates a flat ground plane with a PBR grass material (AmbientCG Grass005).
 *
 * Textures are loaded asynchronously via TextureLoader — the plane renders
 * immediately and updates once each map arrives from the server.
 *
 * @returns {Mesh}
 */
function createGround() {
    const loader = new TextureLoader();

    const colorMap        = loadTex(loader, GROUND.TEX_COLOR,        true);
    const normalMap       = loadTex(loader, GROUND.TEX_NORMAL);
    const roughnessMap    = loadTex(loader, GROUND.TEX_ROUGHNESS);
    const aoMap           = loadTex(loader, GROUND.TEX_AO);
    const displacementMap = loadTex(loader, GROUND.TEX_DISPLACEMENT);

    // Subdivided geometry is required for the displacement map to move vertices.
    const geo = new PlaneGeometry(
        GROUND.SIZE, GROUND.SIZE,
        GROUND.DISPLACEMENT_SEGMENTS, GROUND.DISPLACEMENT_SEGMENTS,
    );

    const mat = new MeshStandardMaterial({
        map:          colorMap,
        normalMap,
        // normalScale drives how strongly the normal map perturbs surface shading.
        normalScale:  new Vector2(GROUND.NORMAL_SCALE, GROUND.NORMAL_SCALE),
        roughnessMap,
        // roughness multiplies per-texel roughness — keep high so grass never looks shiny.
        roughness:    GROUND.ROUGHNESS,
        metalness:    GROUND.METALNESS,
        aoMap,
        aoMapIntensity: 1.0,
        displacementMap,
        displacementScale: GROUND.DISPLACEMENT_SCALE,
        // Bias shifts the displaced surface down by half the scale so the average
        // height stays at the configured Y position rather than drifting upward.
        displacementBias: -GROUND.DISPLACEMENT_SCALE / 2,
    });

    const ground = new Mesh(geo, mat);

    // PlaneGeometry is XY-plane by default; rotate to lie flat on XZ.
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = GROUND.Y;
    ground.receiveShadow = true;

    return ground;
}

export { createGround };

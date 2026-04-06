import {
    Mesh,
    PlaneGeometry,
    MeshStandardMaterial,
    TextureLoader,
    RepeatWrapping,
    SRGBColorSpace,
    Vector2,
    Float32BufferAttribute,
} from "three";
import { GROUND } from '../constants.js';

/**
 * Loads a texture, configures repeat-wrapping, UV tiling, and optional rotation.
 *
 * @param {TextureLoader} loader
 * @param {string} path
 * @param {boolean} [srgb=false] - Pass true for albedo/color maps; all other
 *   PBR maps (normal, roughness, AO, displacement) must stay in linear space.
 * @param {number} [repeat=GROUND.UV_REPEAT_COLOR] - How many times the texture
 *   tiles across the plane. Use different values per map to break tiling grid alignment.
 * @param {number} [rotation=0] - Rotation in radians applied around the tile
 *   centre (0.5, 0.5). Misaligning maps' rotation axes further destroys visible tiling.
 * @returns {import('three').Texture}
 */
function loadTex(loader, path, srgb = false, repeat = GROUND.UV_REPEAT_COLOR, rotation = 0) {
    const tex = loader.load(
        path,
        undefined,
        () => console.error(`[ground] Failed to load texture: ${path}`),
    );
    tex.wrapS = RepeatWrapping;
    tex.wrapT = RepeatWrapping;
    tex.repeat.set(repeat, repeat);
    // Rotate around the tile centre so each tile spins in place rather than
    // the entire texture smearing diagonally (the default pivot is corner (0,0)).
    tex.center.set(0.5, 0.5);
    tex.rotation = rotation;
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

    // Derive actual repeat counts from the desired tile size.
    // GRASS_TILE_SIZE is the world-space size of one grass tile — larger = bigger
    // grass blades, fewer tiles. The base UV_REPEAT_* values encode relative ratios
    // assuming GRASS_TILE_SIZE = 2.5 wu (the original 30 wu ground / 12 repeats).
    // Dividing by GRASS_TILE_SIZE re-scales all counts uniformly, so their ratios —
    // and the anti-tiling mismatch between maps — are fully preserved.
    const repeatColor     = GROUND.UV_REPEAT_COLOR     / GROUND.GRASS_TILE_SIZE;
    const repeatNormal    = GROUND.UV_REPEAT_NORMAL    / GROUND.GRASS_TILE_SIZE;
    const repeatRoughness = GROUND.UV_REPEAT_ROUGHNESS / GROUND.GRASS_TILE_SIZE;
    const repeatAo        = GROUND.UV_REPEAT_AO        / GROUND.GRASS_TILE_SIZE;

    // Each map uses a different repeat count and/or rotation so their tiling grids
    // never align. When all grids share the same cell, the eye locks on to the
    // repeating pattern; mismatched grids make any repeat sub-perceptual.
    const colorMap        = loadTex(loader, GROUND.TEX_COLOR,        true,  repeatColor,     0);
    const normalMap       = loadTex(loader, GROUND.TEX_NORMAL,        false, repeatNormal,    GROUND.NORMAL_ROTATION);
    const roughnessMap    = loadTex(loader, GROUND.TEX_ROUGHNESS,     false, repeatRoughness, GROUND.ROUGHNESS_ROTATION);
    const aoMap           = loadTex(loader, GROUND.TEX_AO,            false, repeatAo,        GROUND.AO_ROTATION);
    // Displacement shares repeat+rotation with the colour map so terrain bumps
    // correlate with albedo grass blades (tall grass → lush/darker colour patch).
    const displacementMap = loadTex(loader, GROUND.TEX_DISPLACEMENT,  false, repeatColor,    0);

    // Subdivided geometry is required for the displacement map to move vertices.
    const geo = new PlaneGeometry(
        GROUND.SIZE, GROUND.SIZE,
        GROUND.DISPLACEMENT_SEGMENTS, GROUND.DISPLACEMENT_SEGMENTS,
    );

    // Bake random per-vertex colour variation into the geometry. With
    // vertexColors: true the material multiplies the interpolated vertex colour
    // into the final albedo, producing smooth patches of lighter, darker, and
    // yellower grass that break up the otherwise uniform tiling.
    // This runs once at init — zero per-frame cost.
    const vertexCount = geo.attributes.position.count; // (segments+1)² = 16 641
    const colors = new Float32Array(vertexCount * 3);
    for (let i = 0; i < vertexCount; i++) {
        colors[i * 3]     = GROUND.VERTEX_COLOR_RED_MIN   + Math.random() * (GROUND.VERTEX_COLOR_RED_MAX   - GROUND.VERTEX_COLOR_RED_MIN);
        colors[i * 3 + 1] = GROUND.VERTEX_COLOR_GREEN_MIN + Math.random() * (GROUND.VERTEX_COLOR_GREEN_MAX - GROUND.VERTEX_COLOR_GREEN_MIN);
        colors[i * 3 + 2] = GROUND.VERTEX_COLOR_BLUE_MIN  + Math.random() * (GROUND.VERTEX_COLOR_BLUE_MAX  - GROUND.VERTEX_COLOR_BLUE_MIN);
    }
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3));

    const mat = new MeshStandardMaterial({
        // Multiply interpolated per-vertex colours into the albedo for natural
        // grass colour variation without any custom shader code.
        vertexColors: true,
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

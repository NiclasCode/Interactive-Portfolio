/**
 * @file constants.js
 * Central configuration for all scene, physics, and component constants.
 * Grouped by the system or component they belong to.
 *
 * Import the relevant group object in each file, e.g.:
 *   import { PLAYER, PHYSICS } from '../constants.js';
 */

// ---------------------------------------------------------------------------
// Scene
// ---------------------------------------------------------------------------

export const SCENE = {
    /** Sky-blue background colour (hex). */
    BG_COLOR: 0x87ceeb,
    /** Exponential fog colour (hex) — slightly cooler blue than the sky. */
    FOG_COLOR: 0xb0d8f0,
    /** FogExp2 density coefficient; higher = denser fog. */
    FOG_DENSITY: 0.04,
};

// ---------------------------------------------------------------------------
// Camera
// ---------------------------------------------------------------------------

export const CAMERA = {
    /** Vertical field of view in degrees. */
    FOV: 35,
    /** Near clipping plane distance. */
    NEAR: 0.1,
    /** Far clipping plane distance. */
    FAR: 1000,
    /** Initial world-space position. */
    INITIAL_X: 10,
    INITIAL_Y: 10,
    INITIAL_Z: 10,
};

// ---------------------------------------------------------------------------
// Lights
// ---------------------------------------------------------------------------

export const LIGHTS = {
    // HemisphereLight (ambient fill)
    AMBIENT_SKY_COLOR:    0x87ceeb,
    AMBIENT_GROUND_COLOR: 0x4a7c59,
    AMBIENT_INTENSITY:    0.6,

    // DirectionalLight (sun)
    SUN_COLOR:     0xfff4e0,
    SUN_INTENSITY: 2.0,
    SUN_X: 8,
    SUN_Y: 12,
    SUN_Z: 5,

    // Shadow frustum (±SHADOW_FRUSTUM on all sides)
    SHADOW_NEAR:     0.5,
    SHADOW_FAR:      50,
    SHADOW_FRUSTUM:  15,
    SHADOW_MAP_SIZE: 2048,
};

// ---------------------------------------------------------------------------
// Ground
// ---------------------------------------------------------------------------

export const GROUND = {
    SIZE:      30,
    COLOR:     0x567d46,
    ROUGHNESS: 0.95,
    METALNESS: 0.0,
    /** World-space Y position; physics ground body must match. */
    Y: -1,

    // PBR texture paths (relative to Vite static root)
    TEX_COLOR:        '/files/Grass/Grass005_4K-JPG_Color.jpg',
    TEX_NORMAL:       '/files/Grass/Grass005_4K-JPG_NormalGL.jpg',
    TEX_ROUGHNESS:    '/files/Grass/Grass005_4K-JPG_Roughness.jpg',
    TEX_AO:           '/files/Grass/Grass005_4K-JPG_AmbientOcclusion.jpg',
    TEX_DISPLACEMENT: '/files/Grass/Grass005_4K-JPG_Displacement.jpg',

    /**
     * World-space size of a single grass tile in world units.
     * Increase to make individual grass blades appear larger (fewer tiles across
     * the ground); decrease to make them smaller (more tiles). All per-map repeat
     * counts are divided by this value, so their relative ratios — and therefore
     * the anti-tiling effect — are fully preserved at any scale.
     */
    GRASS_TILE_SIZE: 5,

    /**
     * Per-map UV repeat counts — intentionally mismatched so each map's tiling
     * grid does not align with the others, eliminating the visible repeating cell.
     * LCM(12, 10) = 60 → combined colour+normal pattern repeats every 0.5 wu,
     * which is well below the viewer's perception threshold.
     * These base values are divided by GRASS_TILE_SIZE at runtime to get the
     * actual repeat counts.
     */
    UV_REPEAT_COLOR:     12,  // albedo tile ≈ 2.5 wu — smaller, less obvious
    UV_REPEAT_NORMAL:    10,  // mismatched from colour to destroy shared grid
    UV_REPEAT_ROUGHNESS:  9,  // gloss cells ≈ 3.33 wu — another mismatch
    UV_REPEAT_AO:         5,  // large 6 wu patches → reads as natural density variation

    /**
     * Per-map texture rotation in radians. Each map is rotated around the tile
     * centre (0.5, 0.5) so individual tiles spin in place without smearing.
     * Colour and displacement maps stay at 0 to keep grass blades axis-aligned.
     */
    NORMAL_ROTATION:    Math.PI / 6,   // 30° — diagonal normal grid
    ROUGHNESS_ROTATION: Math.PI / 4,   // 45° — maximum misalignment for gloss
    AO_ROTATION:        Math.PI / 12,  // 15° — gentle tilt on large AO patches

    /**
     * Per-vertex colour variation baked into the geometry at creation time.
     * MeshStandardMaterial multiplies these into the albedo, breaking uniform
     * tiling with smooth random patches of lighter/darker/yellower grass.
     * Ranges are in linear [0, 1]; green channel spans dry-yellow to lush-green.
     */
    VERTEX_COLOR_RED_MIN:   0.28,
    VERTEX_COLOR_RED_MAX:   0.50,
    VERTEX_COLOR_GREEN_MIN: 0.55,
    VERTEX_COLOR_GREEN_MAX: 0.80,
    VERTEX_COLOR_BLUE_MIN:  0.14,
    VERTEX_COLOR_BLUE_MAX:  0.25,

    /** Strength of the normal map effect (XY scale). */
    NORMAL_SCALE: 10.0,
    /**
     * Displacement height in world units.
     * Keep small (<0.15) to avoid visible surface popping near physics colliders.
     */
    DISPLACEMENT_SCALE: 0.05,
    /** Geometry subdivisions per side — required for displacement to have vertices to move. */
    DISPLACEMENT_SEGMENTS: 128,
};

// ---------------------------------------------------------------------------
// Player
// ---------------------------------------------------------------------------

export const PLAYER = {
    // Movement
    WALK_SPEED:   5,
    SPRINT_SPEED: 10,
    JUMP_FORCE:   8,
    /** Slerp factor for rotating the mesh to face the direction of travel. */
    ROTATION_SPEED: 10,
    /** Minimum lengthSq() of the move vector before rotation is applied. */
    ROTATION_THRESHOLD: 0.001,

    // Geometry / material
    HALF_EXTENT: 1,
    COLOR:       0xe8c872,
    ROUGHNESS:   0.4,
    METALNESS:   0.1,

    // Physics body
    MASS:                1,
    CONTACT_FRICTION:    0,
    CONTACT_RESTITUTION: 0,
    /** Min Y-component of a contact normal to count as ground-beneath-player. */
    GROUND_NORMAL_THRESHOLD: 0.5,
};

// ---------------------------------------------------------------------------
// Falling Cube
// ---------------------------------------------------------------------------

export const FALLING_CUBE = {
    HALF_EXTENT: 0.5,
    MASS:        1,

    // Spawn area (XZ radius, Y above ground)
    SPAWN_RADIUS: 8,
    SPAWN_Y_MIN:  7,
    SPAWN_Y_MAX:  17,

    // Random HSL colour per cube
    COLOR_SATURATION: 0.8,
    COLOR_LIGHTNESS:  0.55,

    ROUGHNESS: 0.5,
    METALNESS: 0.1,
};

// ---------------------------------------------------------------------------
// Example Cube
// ---------------------------------------------------------------------------

export const EXAMPLE_CUBE = {
    SIZE:      2,
    COLOR:     0xe8c872,
    ROUGHNESS: 0.4,
    METALNESS: 0.1,
    /** Rotation speed in radians per second (Math.PI / 4 = quarter-turn/s). */
    ROTATION_SPEED: Math.PI / 4,
};

// ---------------------------------------------------------------------------
// Physics
// ---------------------------------------------------------------------------

export const PHYSICS = {
    /** Fixed integration timestep in seconds (Rapier advances by this each step). */
    FIXED_STEP: 1 / 60,
    /** World gravity (Y component; X and Z are always 0). */
    GRAVITY_Y: -20,
};

// ---------------------------------------------------------------------------
// Follow Camera (ThirdPersonCamera)
// ---------------------------------------------------------------------------

export const FOLLOW_CAM = {
    /** World-space offset from the player mesh to the camera. */
    OFFSET_X: 0,
    OFFSET_Y: 16,
    OFFSET_Z: 7,
    /**
     * Exponential lerp factor: `t = 1 - exp(-k * dt)`.
     * k = 5 → ~63 % of the way in 0.2 s, ~95 % in 0.6 s.
     */
    LERP_FACTOR: 5,
};

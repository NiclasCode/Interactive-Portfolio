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
    ROUGHNESS: 0.9,
    METALNESS: 0.0,
    /** World-space Y position; physics ground body must match. */
    Y: -1,

    // PBR texture paths (relative to Vite static root)
    TEX_COLOR:        '/files/Grass/Grass005_4K-JPG_Color.jpg',
    TEX_NORMAL:       '/files/Grass/Grass005_4K-JPG_NormalGL.jpg',
    TEX_ROUGHNESS:    '/files/Grass/Grass005_4K-JPG_Roughness.jpg',
    TEX_AO:           '/files/Grass/Grass005_4K-JPG_AmbientOcclusion.jpg',
    TEX_DISPLACEMENT: '/files/Grass/Grass005_4K-JPG_Displacement.jpg',

    /** How many times the texture tiles across the ground plane. */
    UV_REPEAT: 8,
    /** Strength of the normal map effect (XY scale). */
    NORMAL_SCALE: 1.5,
    /**
     * Displacement height in world units.
     * Keep small (<0.15) to avoid visible surface popping near physics colliders.
     */
    DISPLACEMENT_SCALE: 0.08,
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
    /** Fixed timestep in seconds for cannon-es integration. */
    FIXED_STEP:   1 / 60,
    /** Maximum sub-steps per frame — prevents spiral-of-death on slow frames. */
    MAX_SUBSTEPS: 3,
    /** World gravity (Y component; X and Z are always 0). */
    GRAVITY_Y:    -20,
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

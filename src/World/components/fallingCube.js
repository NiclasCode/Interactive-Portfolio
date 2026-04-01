import { BoxGeometry, Color, Mesh, MeshStandardMaterial, Quaternion, Vector3 } from 'three';
import { Body, Box, Vec3 } from 'cannon-es';
import { FALLING_CUBE } from '../constants.js';

/** Full edge length of the cube, derived from the half-extent. */
const CUBE_SIZE = FALLING_CUBE.HALF_EXTENT * 2;

/** Reusable Three.js objects for copying cannon-es transforms each tick. */
const _pos = new Vector3();
const _quat = new Quaternion();

/**
 * Returns a random float in [min, max).
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function rand(min, max) {
    return Math.random() * (max - min) + min;
}

/**
 * Creates a falling cube with a cannon-es rigid body and a matching Three.js mesh.
 *
 * The returned object exposes a `tick(delta)` method (compatible with {@link Loop})
 * that syncs the mesh transform from the physics body each frame.
 *
 * @param {import('cannon-es').World} physicsWorld — the cannon-es world to add the body to
 * @returns {{ mesh: import('three').Mesh, body: import('cannon-es').Body, tick: (delta: number) => void }}
 */
function createFallingCube(physicsWorld) {
    // --- Spawn position ---
    const spawnX = rand(-FALLING_CUBE.SPAWN_RADIUS, FALLING_CUBE.SPAWN_RADIUS);
    const spawnZ = rand(-FALLING_CUBE.SPAWN_RADIUS, FALLING_CUBE.SPAWN_RADIUS);
    // Ground is at y=-1; add SPAWN_Y_MIN..MAX above it
    const spawnY = -1 + rand(FALLING_CUBE.SPAWN_Y_MIN, FALLING_CUBE.SPAWN_Y_MAX);

    // --- Three.js mesh ---
    const geo = new BoxGeometry(CUBE_SIZE, CUBE_SIZE, CUBE_SIZE);
    const mat = new MeshStandardMaterial({
        // Random fully-saturated hue so each cube looks distinct
        color: new Color().setHSL(Math.random(), FALLING_CUBE.COLOR_SATURATION, FALLING_CUBE.COLOR_LIGHTNESS),
        roughness: FALLING_CUBE.ROUGHNESS,
        metalness: FALLING_CUBE.METALNESS,
    });
    const mesh = new Mesh(geo, mat);
    mesh.castShadow    = true;
    mesh.receiveShadow = true;
    // Start at spawn position; tick() will take over immediately
    mesh.position.set(spawnX, spawnY, spawnZ);

    // --- cannon-es rigid body ---
    const shape = new Box(new Vec3(FALLING_CUBE.HALF_EXTENT, FALLING_CUBE.HALF_EXTENT, FALLING_CUBE.HALF_EXTENT));
    const body  = new Body({
        mass: FALLING_CUBE.MASS,
        shape,
        position: new Vec3(spawnX, spawnY, spawnZ),
    });
    physicsWorld.addBody(body);

    /**
     * Sync the Three.js mesh transform from the cannon-es body.
     * Called every frame by {@link Loop}.
     * @param {number} _delta — unused here; physics stepping is done by Physics.tick()
     */
    function tick(_delta) {
        // Copy cannon-es Vec3 / Quaternion into Three.js equivalents
        _pos.set(body.position.x, body.position.y, body.position.z);
        _quat.set(body.quaternion.x, body.quaternion.y, body.quaternion.z, body.quaternion.w);

        mesh.position.copy(_pos);
        mesh.quaternion.copy(_quat);
    }

    return { mesh, body, tick };
}

export { createFallingCube };

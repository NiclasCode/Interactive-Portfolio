import { BoxGeometry, Color, Mesh, MeshStandardMaterial } from 'three';
import { FALLING_CUBE } from '../constants.js';

/** Full edge length of the cube, derived from the half-extent. */
const CUBE_SIZE = FALLING_CUBE.HALF_EXTENT * 2;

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
 * Creates a falling cube with a Rapier rigid body and a matching Three.js mesh.
 *
 * The returned object exposes a `tick()` method (compatible with {@link Loop})
 * that syncs the mesh transform from the physics body each frame.
 *
 * @param {import('@dimforge/rapier3d-compat').World} physicsWorld
 * @param {typeof import('@dimforge/rapier3d-compat')} RAPIER
 * @returns {{ mesh: import('three').Mesh, body: import('@dimforge/rapier3d-compat').RigidBody, tick: (delta: number) => void }}
 */
function createFallingCube(physicsWorld, RAPIER) {
    // --- Spawn position ---
    const spawnX = rand(-FALLING_CUBE.SPAWN_RADIUS, FALLING_CUBE.SPAWN_RADIUS);
    const spawnZ = rand(-FALLING_CUBE.SPAWN_RADIUS, FALLING_CUBE.SPAWN_RADIUS);
    // Ground is at y=-1; add SPAWN_Y_MIN..MAX above it.
    const spawnY = -1 + rand(FALLING_CUBE.SPAWN_Y_MIN, FALLING_CUBE.SPAWN_Y_MAX);

    // --- Three.js mesh ---
    const geo = new BoxGeometry(CUBE_SIZE, CUBE_SIZE, CUBE_SIZE);
    const mat = new MeshStandardMaterial({
        // Random fully-saturated hue so each cube looks distinct.
        color:     new Color().setHSL(Math.random(), FALLING_CUBE.COLOR_SATURATION, FALLING_CUBE.COLOR_LIGHTNESS),
        roughness: FALLING_CUBE.ROUGHNESS,
        metalness: FALLING_CUBE.METALNESS,
    });
    const mesh = new Mesh(geo, mat);
    mesh.castShadow    = true;
    mesh.receiveShadow = true;
    mesh.position.set(spawnX, spawnY, spawnZ);

    // --- Rapier rigid body ---
    const bodyDesc = RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(spawnX, spawnY, spawnZ);
    const body = physicsWorld.createRigidBody(bodyDesc);

    physicsWorld.createCollider(
        RAPIER.ColliderDesc.cuboid(
            FALLING_CUBE.HALF_EXTENT,
            FALLING_CUBE.HALF_EXTENT,
            FALLING_CUBE.HALF_EXTENT,
        ),
        body,
    );

    /**
     * Sync the Three.js mesh transform from the Rapier body.
     * Called every frame by {@link Loop}.
     * @param {number} _delta — unused; physics stepping is done by Physics.tick()
     */
    function tick(_delta) {
        const pos = body.translation();
        const rot = body.rotation();

        mesh.position.set(pos.x, pos.y, pos.z);
        mesh.quaternion.set(rot.x, rot.y, rot.z, rot.w);
    }

    return { mesh, body, tick };
}

export { createFallingCube };

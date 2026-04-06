import { PHYSICS, GROUND } from '../constants.js';

/**
 * Wraps a Rapier physics world and exposes a `tick()` interface so it
 * integrates with the existing {@link Loop} updatables pattern.
 *
 * Includes a static infinite ground half-space matching the Three.js ground
 * mesh (y = GROUND.Y, normal facing up).
 */
class Physics {
    /**
     * The underlying Rapier world.
     * @type {import('@dimforge/rapier3d-compat').World}
     */
    world;

    /**
     * Collider for the static ground plane. Exposed so physics-driven
     * components (e.g. the player) can identify ground contacts by collider
     * handle rather than by geometry heuristics.
     * @type {import('@dimforge/rapier3d-compat').Collider}
     */
    groundCollider;

    /**
     * @param {typeof import('@dimforge/rapier3d-compat')} RAPIER
     *   The already-initialised Rapier module (WASM init must have completed
     *   before this constructor is called).
     */
    constructor(RAPIER) {
        this.world = new RAPIER.World({ x: 0.0, y: PHYSICS.GRAVITY_Y, z: 0.0 });

        // Use a fixed integration timestep so physics is frame-rate independent.
        // world.step() advances exactly this many seconds per call.
        this.world.timestep = PHYSICS.FIXED_STEP;

        // Static ground — a very large thin cuboid acting as the ground plane.
        // Half-extent Y = 0.5, so body is placed 0.5 below GROUND.Y so the top
        // surface lands exactly at GROUND.Y, matching the Three.js ground mesh.
        const groundBodyDesc = RAPIER.RigidBodyDesc.fixed()
            .setTranslation(0, GROUND.Y - 0.5, 0);
        const groundBody = this.world.createRigidBody(groundBodyDesc);

        // 500×1×500 cuboid — large enough that objects never fall off the edge.
        const groundColliderDesc = RAPIER.ColliderDesc.cuboid(500, 0.5, 500);
        this.groundCollider = this.world.createCollider(groundColliderDesc, groundBody);
    }

    /**
     * Advance the physics simulation by one fixed timestep.
     * Called each frame by {@link Loop} — must run before any bodies are
     * synced to meshes.
     *
     * @param {number} _delta — provided by Loop but unused; Rapier steps by
     *   the fixed `world.timestep` set in the constructor.
     */
    tick(_delta) {
        this.world.step();
    }
}

export { Physics };

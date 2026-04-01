import { World, Body, Plane, Vec3, SAPBroadphase } from 'cannon-es';

/**
 * Fixed timestep used for cannon-es integration.
 * Keeps simulation deterministic regardless of render frame rate.
 * @type {number}
 */
const FIXED_STEP = 1 / 60;

/**
 * Maximum number of sub-steps per frame.
 * Prevents the "spiral of death" when a frame takes longer than FIXED_STEP.
 * @type {number}
 */
const MAX_SUBSTEPS = 3;

/**
 * Wraps a cannon-es physics world and exposes a `tick(delta)` interface
 * so it integrates with the existing {@link Loop} updatables pattern.
 *
 * Includes a static infinite ground plane matching the Three.js ground mesh
 * (y = -1, rotated to face up).
 */
class Physics {
    /** @type {World} The underlying cannon-es world. */
    world;

    constructor() {
        this.world = new World({
            gravity: new Vec3(0, -20, 0),
        });

        // SAP broadphase is more efficient than the default NaiveBroadphase
        // for scenes with many bodies spread across a large area.
        this.world.broadphase = new SAPBroadphase(this.world);

        // Static ground plane — mass 0 = immovable
        const groundBody = new Body({ mass: 0 });
        groundBody.addShape(new Plane());
        // PlaneGeometry in Three.js is XZ; cannon-es Plane is XY — rotate to match
        groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
        // Match the Three.js ground mesh position (y = -1)
        groundBody.position.set(0, -1, 0);
        this.world.addBody(groundBody);
    }

    /**
     * Advance the physics simulation by `delta` seconds.
     * Called each frame by {@link Loop}.
     * @param {number} delta — seconds since the last frame
     */
    tick(delta) {
        this.world.step(FIXED_STEP, delta, MAX_SUBSTEPS);
    }
}

export { Physics };

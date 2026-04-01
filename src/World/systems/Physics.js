import { World, Body, Plane, Vec3, SAPBroadphase, Material } from 'cannon-es';
import { PHYSICS, GROUND } from '../constants.js';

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

    /**
     * Shared material for the static ground plane.
     * Expose it so other bodies (e.g. the player) can create a
     * {@link https://pmndrs.github.io/cannon-es/docs/classes/ContactMaterial.html ContactMaterial}
     * against the ground with custom friction/restitution values.
     * @type {import('cannon-es').Material}
     */
    groundMaterial;

    constructor() {
        this.world = new World({
            gravity: new Vec3(0, PHYSICS.GRAVITY_Y, 0),
        });

        // SAP broadphase is more efficient than the default NaiveBroadphase
        // for scenes with many bodies spread across a large area.
        this.world.broadphase = new SAPBroadphase(this.world);

        // Static ground plane — mass 0 = immovable
        this.groundMaterial = new Material('ground');
        const groundBody = new Body({ mass: 0, material: this.groundMaterial });
        groundBody.addShape(new Plane());
        // PlaneGeometry in Three.js is XZ; cannon-es Plane is XY — rotate to match
        groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
        // Match the Three.js ground mesh position (y = -1)
        groundBody.position.set(0, GROUND.Y, 0);
        this.world.addBody(groundBody);
    }

    /**
     * Advance the physics simulation by `delta` seconds.
     * Called each frame by {@link Loop}.
     * @param {number} delta — seconds since the last frame
     */
    tick(delta) {
        this.world.step(PHYSICS.FIXED_STEP, delta, PHYSICS.MAX_SUBSTEPS);
    }
}

export { Physics };

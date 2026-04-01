import {
    BoxGeometry,
    Color,
    Mesh,
    MeshStandardMaterial,
    Quaternion,
    Vector3,
} from 'three';
import { Body, Box, ContactMaterial, Material, Vec3 } from 'cannon-es';
import { PLAYER } from '../constants.js';

/** Reusable up axis — never mutated. */
const Y_UP = new Vector3(0, 1, 0);

/**
 * Creates the player-controlled cube backed by a cannon-es rigid body.
 *
 * The physics world handles gravity and collisions. Horizontal velocity is
 * overridden each frame from input so movement feels responsive.
 * `fixedRotation` on the body prevents physics from tumbling the cube;
 * the mesh quaternion is driven manually to face the direction of travel.
 *
 * Ground detection reads `physicsWorld.contacts` each frame (not the `collide` event,
 * which only fires on contact creation, not while it persists). A contact is considered
 * "ground" when its normal's Y component exceeds {@link PLAYER.GROUND_NORMAL_THRESHOLD}.
 *
 * @param {import('../systems/InputManager').InputManager} inputManager
 * @param {import('cannon-es').World} physicsWorld
 * @param {import('cannon-es').Material} groundMaterial — used to build a zero-friction ContactMaterial
 * @returns {{ mesh: import('three').Mesh, body: import('cannon-es').Body, tick: (delta: number) => void }}
 */
function createPlayer(inputManager, physicsWorld, groundMaterial) {
    // --- Three.js mesh ---
    const size = PLAYER.HALF_EXTENT * 2;
    const geo = new BoxGeometry(size, size, size);
    const mat = new MeshStandardMaterial({
        color:     new Color(PLAYER.COLOR),
        roughness: PLAYER.ROUGHNESS,
        metalness: PLAYER.METALNESS,
    });
    const mesh = new Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    // --- cannon-es body ---
    // Zero-friction ContactMaterial against the ground so cannon-es doesn't apply
    // friction impulses during world.step() that would fight our per-frame velocity
    // overrides. Without this the player moves slower on the ground than in the air.
    // groundMaterial must match the material set on the ground Body in Physics.js —
    // cannon-es looks up ContactMaterial by exact material pair, so null ≠ defaultMaterial.
    const playerMaterial = new Material('player');
    const contactMaterial = new ContactMaterial(playerMaterial, groundMaterial, {
        friction:    PLAYER.CONTACT_FRICTION,
        restitution: PLAYER.CONTACT_RESTITUTION,
    });
    physicsWorld.addContactMaterial(contactMaterial);

    const shape = new Box(new Vec3(PLAYER.HALF_EXTENT, PLAYER.HALF_EXTENT, PLAYER.HALF_EXTENT));
    const body = new Body({
        mass: PLAYER.MASS,
        shape,
        material: playerMaterial,
        // Ground is at y=-1; player half-height is 1 → rest position centre at y=0
        position: new Vec3(0, 0, 0),
        fixedRotation: true, // physics must not tumble the player
        allowSleep: false, // always active so velocity overrides take effect
    });
    physicsWorld.addBody(body);

    // Scratch objects — allocated once, reused every tick
    const _targetQuat = new Quaternion();
    const _worldMove = new Vector3();

    /**
     * Apply input to the physics body and sync the mesh transform.
     * Called every frame by {@link Loop} — must run AFTER Physics.tick().
     * @param {number} delta — seconds since last frame
     */
    function tick(delta) {
        // 1. Build a normalised input vector in world-space XZ.
        let inputX = 0;
        let inputZ = 0;
        if (inputManager.isPressed('w')) inputZ -= 1;
        if (inputManager.isPressed('s')) inputZ += 1;
        if (inputManager.isPressed('a')) inputX -= 1;
        if (inputManager.isPressed('d')) inputX += 1;

        // Normalise diagonal movement
        const inputLen = Math.sqrt(inputX * inputX + inputZ * inputZ);
        if (inputLen > 0) { inputX /= inputLen; inputZ /= inputLen; }

        _worldMove.set(inputX, 0, inputZ);

        // 2. Override horizontal velocity — lets us set exact speed without
        //    fighting friction or damping from the physics engine.
        const speed = inputManager.isPressed('shift') ? PLAYER.SPRINT_SPEED : PLAYER.WALK_SPEED;
        body.velocity.x = _worldMove.x * speed;
        body.velocity.z = _worldMove.z * speed;

        // 3. Jump — only from confirmed ground contact.
        //    Checked against live contacts each frame because cannon-es only fires
        //    the `collide` event when a contact is first created, not while it persists.
        //    contact.ni points from bi → bj; flip when our body is bi so normalY is
        //    always "how much does this contact push the player upward".
        const isOnGround = physicsWorld.contacts.some((contact) => {
            if (contact.bi !== body && contact.bj !== body) return false;
            const normalY = contact.bi === body ? -contact.ni.y : contact.ni.y;
            return normalY > PLAYER.GROUND_NORMAL_THRESHOLD;
        });

        if (inputManager.isPressed(' ') && isOnGround) {
            body.velocity.y = PLAYER.JUMP_FORCE;
        }

        // 4. Sync mesh position from the physics body.
        //    Rotation is NOT copied from the body (fixedRotation=true keeps it at
        //    identity); the mesh quaternion is driven by step 5 instead.
        mesh.position.set(body.position.x, body.position.y, body.position.z);

        // 5. Rotate mesh to face the direction of movement (skip when stationary)
        if (_worldMove.lengthSq() > PLAYER.ROTATION_THRESHOLD) {
            const targetAngle = Math.atan2(_worldMove.x, _worldMove.z);
            _targetQuat.setFromAxisAngle(Y_UP, targetAngle);
            mesh.quaternion.slerp(_targetQuat, Math.min(PLAYER.ROTATION_SPEED * delta, 1));
        }
    }

    return { mesh, body, tick };
}

export { createPlayer };

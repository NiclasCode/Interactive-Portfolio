import {
    BoxGeometry,
    Color,
    Mesh,
    MeshStandardMaterial,
    Quaternion,
    Vector3,
} from 'three';
import { PLAYER } from '../constants.js';

/** Reusable up axis — never mutated. */
const Y_UP = new Vector3(0, 1, 0);

/**
 * Creates the player-controlled cube backed by a Rapier rigid body.
 *
 * The physics world handles gravity and collisions. Horizontal velocity is
 * overridden each frame from input so movement feels responsive. Rotations
 * are locked on the body (`lockRotations`) so physics never tumbles the cube;
 * the mesh quaternion is driven manually via slerp to face the direction of travel.
 *
 * Friction is set to 0 on the player collider so Rapier's constraint solver
 * does not apply friction impulses that would fight the per-frame velocity
 * overrides (the player would otherwise move slower on the ground than in the air).
 *
 * Ground detection uses `world.contactsWith` + `world.contactPair` each frame
 * to read the live contact normal (not an event, which only fires on first contact).
 *
 * @param {import('../systems/InputManager').InputManager} inputManager
 * @param {import('@dimforge/rapier3d-compat').World} physicsWorld
 * @param {import('@dimforge/rapier3d-compat').Collider} groundCollider
 * @param {typeof import('@dimforge/rapier3d-compat')} RAPIER
 * @returns {{ mesh: import('three').Mesh, body: import('@dimforge/rapier3d-compat').RigidBody, tick: (delta: number) => void }}
 */
function createPlayer(inputManager, physicsWorld, groundCollider, RAPIER) {
    // --- Three.js mesh ---
    const size = PLAYER.HALF_EXTENT * 2;
    const geo = new BoxGeometry(size, size, size);
    const mat = new MeshStandardMaterial({
        color:     new Color(PLAYER.COLOR),
        roughness: PLAYER.ROUGHNESS,
        metalness: PLAYER.METALNESS,
    });
    const mesh = new Mesh(geo, mat);
    mesh.castShadow    = true;
    mesh.receiveShadow = true;

    // --- Rapier rigid body ---
    const bodyDesc = RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(0, 0, 0)
        // Prevent physics from tumbling the cube; mesh rotation is driven manually.
        .lockRotations();
    const body = physicsWorld.createRigidBody(bodyDesc);

    // Zero friction on the collider so Rapier doesn't apply friction impulses
    // that would resist the per-frame velocity overrides below.
    const colliderDesc = RAPIER.ColliderDesc
        .cuboid(PLAYER.HALF_EXTENT, PLAYER.HALF_EXTENT, PLAYER.HALF_EXTENT)
        .setFriction(PLAYER.CONTACT_FRICTION)
        .setRestitution(PLAYER.CONTACT_RESTITUTION);
    const collider = physicsWorld.createCollider(colliderDesc, body);

    // Scratch objects — allocated once, reused every tick.
    const _targetQuat = new Quaternion();
    const _worldMove  = new Vector3();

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

        // Normalise diagonal movement so diagonals aren't faster.
        const inputLen = Math.sqrt(inputX * inputX + inputZ * inputZ);
        if (inputLen > 0) { inputX /= inputLen; inputZ /= inputLen; }

        _worldMove.set(inputX, 0, inputZ);

        // 2. Override horizontal velocity — sets exact speed without fighting
        //    friction or damping from the physics engine.
        //    Y is preserved so gravity and jump are unaffected.
        //    Passing `true` wakes the body if it was sleeping.
        const speed  = inputManager.isPressed('shift') ? PLAYER.SPRINT_SPEED : PLAYER.WALK_SPEED;
        const curVel = body.linvel();
        body.setLinvel(
            { x: _worldMove.x * speed, y: curVel.y, z: _worldMove.z * speed },
            true,
        );

        // 3. Ground detection — checked live each frame via contact manifolds.
        //    `localNormal1` / `localNormal2` are in the collider's local space.
        //    Since the player has lockRotations (identity quaternion), its local
        //    space equals world space, so a positive Y component means "up".
        //
        //    The `flipped` flag indicates which collider Rapier treats as #1
        //    in the manifold; we pick the normal expressed in the player's frame.
        let isOnGround = false;
        physicsWorld.contactPairsWith(collider, (otherCollider) => {
            physicsWorld.contactPair(collider, otherCollider, (manifold, flipped) => {
                // localNormal1 points from collider2 toward collider1 in collider1's
                // local space. When not flipped: collider1 = player → normal points
                // away from ground → y ≈ +1 on ground contact.
                // When flipped:     collider1 = other  → use localNormal2 (in
                // player's local space) which also points away from ground.
                const n = flipped ? manifold.localNormal2() : manifold.localNormal1();
                if (n.y > PLAYER.GROUND_NORMAL_THRESHOLD) {
                    isOnGround = true;
                }
            });
        });

        // 4. Jump — only when confirmed on ground.
        if (inputManager.isPressed(' ') && isOnGround) {
            const vel = body.linvel();
            body.setLinvel({ x: vel.x, y: PLAYER.JUMP_FORCE, z: vel.z }, true);
        }

        // 5. Sync mesh position from the physics body.
        //    Rotation is NOT copied from the body (lockRotations keeps it at
        //    identity); the mesh quaternion is driven by step 6 instead.
        const pos = body.translation();
        mesh.position.set(pos.x, pos.y, pos.z);

        // 6. Rotate mesh to face the direction of movement (skip when stationary).
        if (_worldMove.lengthSq() > PLAYER.ROTATION_THRESHOLD) {
            const targetAngle = Math.atan2(_worldMove.x, _worldMove.z);
            _targetQuat.setFromAxisAngle(Y_UP, targetAngle);
            mesh.quaternion.slerp(_targetQuat, Math.min(PLAYER.ROTATION_SPEED * delta, 1));
        }
    }

    return { mesh, body, tick };
}

export { createPlayer };

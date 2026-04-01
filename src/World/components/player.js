import {
    BoxGeometry,
    Color,
    Mesh,
    MeshStandardMaterial,
    Quaternion,
    Vector3,
} from 'three';

/** @type {number} Walking speed in units per second. */
const WALK_SPEED = 5;

/** @type {number} Sprinting speed (Shift held) in units per second. */
const SPRINT_SPEED = 10;

/** @type {number} Initial upward velocity applied when the player jumps. */
const JUMP_FORCE = 8;

/** @type {number} Downward acceleration in units per second squared. */
const GRAVITY = -20;

/** @type {number} Y position of the player mesh centre when resting on the ground. */
const GROUND_Y = 0;

/**
 * Slerp factor for rotating the player mesh to face the direction of movement.
 * Higher values = snappier turning.
 * @type {number}
 */
const ROTATION_SPEED = 10;

/** Reusable up axis — never mutated. */
const Y_UP = new Vector3(0, 1, 0);

/**
 * Creates the player-controlled cube.
 * Returns a {@link Mesh} with a `tick(delta)` method attached.
 * Movement uses fixed world-space axes to match the top-down camera orientation:
 * W = -Z (screen up), S = +Z, A = -X (screen left), D = +X.
 * Space jumps, Shift sprints.
 *
 * @param {import('../systems/InputManager').InputManager} inputManager
 * @returns {Mesh}
 */
function createPlayer(inputManager) {
    const geo = new BoxGeometry(2, 2, 2);
    const mat = new MeshStandardMaterial({
        color: new Color(0xe8c872), // warm yellow, matches placeholder cube
        roughness: 0.4,
        metalness: 0.1,
    });

    const mesh = new Mesh(geo, mat);
    mesh.position.y = GROUND_Y; // sits on ground (ground is at y=-1, half-height=1)
    mesh.castShadow    = true;
    mesh.receiveShadow = true;

    // --- Physics state (closure) ---
    const velocity = new Vector3();
    let isOnGround = true;

    // Scratch vectors — allocated once and reused each tick to avoid GC pressure
    const _worldMove  = new Vector3();
    const _targetQuat = new Quaternion();

    /**
     * Advance player physics and respond to input.
     * @param {number} delta — seconds since last frame
     */
    mesh.tick = (delta) => {
        // 1. Build a normalised input vector mapped to world-space XZ axes.
        //    W/-Z is "up" on screen (world -Z), D/+X is "right".
        let inputX = 0;
        let inputZ = 0;
        if (inputManager.isPressed('w')) inputZ -= 1;
        if (inputManager.isPressed('s')) inputZ += 1;
        if (inputManager.isPressed('a')) inputX -= 1;
        if (inputManager.isPressed('d')) inputX += 1;

        // Normalise so diagonal movement isn't faster than cardinal
        const inputLen = Math.sqrt(inputX * inputX + inputZ * inputZ);
        if (inputLen > 0) { inputX /= inputLen; inputZ /= inputLen; }

        _worldMove.set(inputX, 0, inputZ);

        // 2. Scale by speed
        const speed = inputManager.isPressed('shift') ? SPRINT_SPEED : WALK_SPEED;
        velocity.x = _worldMove.x * speed;
        velocity.z = _worldMove.z * speed;

        // 3. Jump — only from the ground
        if (inputManager.isPressed(' ') && isOnGround) {
            velocity.y = JUMP_FORCE;
            isOnGround = false;
        }

        // 4. Apply gravity every frame (even while grounded, so velocity.y stays
        //    negative and the ground clamp below fires correctly next frame)
        velocity.y += GRAVITY * delta;

        // 5. Integrate position
        mesh.position.addScaledVector(velocity, delta);

        // 6. Ground clamp
        if (mesh.position.y <= GROUND_Y) {
            mesh.position.y = GROUND_Y;
            velocity.y      = 0;
            isOnGround      = true;
        }

        // 7. Rotate mesh to face direction of movement (skip when stationary)
        if (_worldMove.lengthSq() > 0.001) {
            // atan2 gives the Y-rotation angle for the movement direction
            const targetAngle = Math.atan2(_worldMove.x, _worldMove.z);
            _targetQuat.setFromAxisAngle(Y_UP, targetAngle);
            // Slerp factor: clamped to 1 so it never overshoots at low frame rates
            mesh.quaternion.slerp(_targetQuat, Math.min(ROTATION_SPEED * delta, 1));
        }
    };

    return mesh;
}

export { createPlayer };

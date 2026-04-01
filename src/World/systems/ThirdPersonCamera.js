import { Vector3 } from 'three';

/**
 * World-space offset from the player to the camera.
 * Mostly upward with a slight backward Z component for a gentle top-down angle
 * (~25° from vertical), giving depth cues without losing the overhead perspective.
 */
const CAMERA_OFFSET = new Vector3(0, 16, 7);

/**
 * Controls how quickly the camera closes the gap to its ideal position.
 * Used in a frame-rate-independent exponential lerp: `t = 1 - exp(-k * dt)`.
 * k = 5 → ~63 % of the way in 0.2 s, ~95 % in 0.6 s.
 * @type {number}
 */
const LERP_FACTOR = 5;

/**
 * Angled top-down follow camera.
 * Positions the camera above and slightly behind the player (+Z offset), looking
 * down at them. The default `camera.up = (0,1,0)` is preserved so that
 * OrbitControls behaves correctly when handed control.
 *
 * Set `enabled = false` to stop following (e.g. when handing control to OrbitControls).
 *
 * Register an instance in `loop.updatables` — its `tick(delta)` signature
 * matches what {@link Loop} expects.
 */
class ThirdPersonCamera {
    /** @type {import('three').PerspectiveCamera} */
    #camera;

    /** @type {import('three').Mesh} */
    #player;

    /** Smoothed camera world position. */
    #currentPosition = new Vector3();

    /**
     * When false, tick() is a no-op so another system (e.g. OrbitControls) can
     * drive the camera without interference.
     * @type {boolean}
     */
    enabled = true;

    /**
     * @param {import('three').PerspectiveCamera} camera
     * @param {import('three').Mesh} player — the player mesh
     */
    constructor(camera, player) {
        this.#camera = camera;
        this.#player = player;

        // Prime the smoothed position so there's no startup snap.
        this.#currentPosition.copy(player.position).add(CAMERA_OFFSET);
    }

    /**
     * Update the camera position and look-at each frame.
     * Skipped when `enabled` is false.
     * @param {number} delta — seconds since last frame
     */
    tick(delta) {
        if (!this.enabled) return;

        const idealPosition = this.#player.position.clone().add(CAMERA_OFFSET);

        // Frame-rate-independent exponential lerp
        // (naive `lerp(target, factor * delta)` varies with frame rate)
        const t = 1 - Math.exp(-LERP_FACTOR * delta);
        this.#currentPosition.lerp(idealPosition, t);

        this.#camera.position.copy(this.#currentPosition);
        this.#camera.lookAt(this.#player.position);
    }
}

export { ThirdPersonCamera };

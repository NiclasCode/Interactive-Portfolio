/**
 * Tracks keyboard input state for game controls.
 * Listens to keydown/keyup on the window and exposes {@link InputManager#isPressed}.
 */
class InputManager {
    /** @type {Map<string, boolean>} */
    #keys = new Map();

    /** @type {(e: KeyboardEvent) => void} */
    #boundKeyDown;

    /** @type {(e: KeyboardEvent) => void} */
    #boundKeyUp;

    constructor() {
        this.#boundKeyDown = (e) => this.#onKeyDown(e);
        this.#boundKeyUp   = (e) => this.#onKeyUp(e);
        window.addEventListener('keydown', this.#boundKeyDown);
        window.addEventListener('keyup',   this.#boundKeyUp);
    }

    /**
     * Returns true if the given key is currently held down.
     * @param {string} key — `e.key` value, lowercased (e.g. `'w'`, `' '`, `'shift'`)
     * @returns {boolean}
     */
    isPressed(key) {
        return this.#keys.get(key) ?? false;
    }

    /**
     * Removes all event listeners. Call when the World is torn down.
     */
    dispose() {
        window.removeEventListener('keydown', this.#boundKeyDown);
        window.removeEventListener('keyup',   this.#boundKeyUp);
    }

    /** @param {KeyboardEvent} e */
    #onKeyDown(e) {
        // Prevent browser-default scroll/zoom behaviour for keys we handle
        if (e.key === ' ' || e.key.toLowerCase() === 'shift') {
            e.preventDefault();
        }
        this.#keys.set(e.key.toLowerCase(), true);
    }

    /** @param {KeyboardEvent} e */
    #onKeyUp(e) {
        this.#keys.set(e.key.toLowerCase(), false);
    }
}

export { InputManager };

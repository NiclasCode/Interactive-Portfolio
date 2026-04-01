import { WebGLRenderer, PCFSoftShadowMap } from "three";

/**
 * Creates a WebGL renderer with antialiasing and soft shadow support.
 *
 * @returns {WebGLRenderer}
 */
function createRenderer() {
    const renderer = new WebGLRenderer({ antialias: true });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFSoftShadowMap;
    return renderer;
}

export { createRenderer };
import { BoxGeometry, Mesh, MeshStandardMaterial, Color } from "three";
import { EXAMPLE_CUBE } from '../constants.js';

/**
 * Creates a lit, slowly-rotating placeholder cube.
 * Uses MeshStandardMaterial so it responds to scene lights.
 *
 * @returns {Mesh}
 */
function createExampleCube() {
    const geo = new BoxGeometry(EXAMPLE_CUBE.SIZE, EXAMPLE_CUBE.SIZE, EXAMPLE_CUBE.SIZE);
    const mat = new MeshStandardMaterial({
        color:     new Color(EXAMPLE_CUBE.COLOR),
        roughness: EXAMPLE_CUBE.ROUGHNESS,
        metalness: EXAMPLE_CUBE.METALNESS,
    });

    const mesh = new Mesh(geo, mat);
    mesh.position.y = 0; // sits on ground (ground is at y = -1, cube half-height = 1)
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    /** @param {number} delta — seconds since last frame */
    mesh.tick = (delta) => {
        mesh.rotation.y += delta * EXAMPLE_CUBE.ROTATION_SPEED;
    };

    return mesh;
}

export { createExampleCube };

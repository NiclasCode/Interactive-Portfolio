import { BoxGeometry, Mesh, MeshStandardMaterial, Color } from "three";

/**
 * Creates a lit, slowly-rotating placeholder cube.
 * Uses MeshStandardMaterial so it responds to scene lights.
 *
 * @returns {Mesh}
 */
function createExampleCube() {
    const geo = new BoxGeometry(2, 2, 2);
    const mat = new MeshStandardMaterial({
        color: new Color(0xe8c872), // warm yellow
        roughness: 0.4,
        metalness: 0.1,
    });

    const mesh = new Mesh(geo, mat);
    mesh.position.y = 0; // sits on ground (ground is at y = -1, cube half-height = 1)
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    /** @param {number} delta — seconds since last frame */
    mesh.tick = (delta) => {
        mesh.rotation.y += delta * (Math.PI / 4); // quarter-turn per second
    };

    return mesh;
}

export { createExampleCube };

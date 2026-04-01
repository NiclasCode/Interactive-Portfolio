import { Mesh, PlaneGeometry, MeshStandardMaterial, Color } from "three";

/**
 * Creates a flat ground plane that receives shadows.
 *
 * @returns {Mesh}
 */
function createGround() {
    const geo = new PlaneGeometry(30, 30);
    const mat = new MeshStandardMaterial({
        color: new Color(0x567d46), // muted grass green
        roughness: 0.9,
        metalness: 0.0,
    });

    const ground = new Mesh(geo, mat);

    // PlaneGeometry is XY-plane by default; rotate to lie flat on XZ
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -1; // sit just below the cube
    ground.receiveShadow = true;

    return ground;
}

export { createGround };

import { Mesh, PlaneGeometry, MeshStandardMaterial, Color } from "three";
import { GROUND } from '../constants.js';

/**
 * Creates a flat ground plane that receives shadows.
 *
 * @returns {Mesh}
 */
function createGround() {
    const geo = new PlaneGeometry(GROUND.SIZE, GROUND.SIZE);
    const mat = new MeshStandardMaterial({
        color:     new Color(GROUND.COLOR),
        roughness: GROUND.ROUGHNESS,
        metalness: GROUND.METALNESS,
    });

    const ground = new Mesh(geo, mat);

    // PlaneGeometry is XY-plane by default; rotate to lie flat on XZ
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = GROUND.Y;
    ground.receiveShadow = true;

    return ground;
}

export { createGround };

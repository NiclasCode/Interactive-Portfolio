import { PerspectiveCamera } from "three";
import { CAMERA } from '../constants.js';

export function createCamera() {
    const camera = new PerspectiveCamera(CAMERA.FOV, window.innerWidth / window.innerHeight, CAMERA.NEAR, CAMERA.FAR);
    camera.position.set(CAMERA.INITIAL_X, CAMERA.INITIAL_Y, CAMERA.INITIAL_Z);
    return camera;
}
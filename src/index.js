import RAPIER from '@dimforge/rapier3d-compat';
import { World } from './World/World';

/**
 * Entry point. Rapier uses WASM which must be initialised asynchronously
 * before any physics objects can be created. Once ready, the World is
 * constructed synchronously as normal.
 */
async function main() {
    await RAPIER.init();

    const container = document.getElementById('scene-container');
    const world = new World(container, RAPIER);
    world.start();
}

main();

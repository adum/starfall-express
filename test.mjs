import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';

// The static viewer loads the Three.js bundle before booting the ride.
globalThis.Rail3D = await import('./src/engine.js');
const { circuit, biomeAt, voxel } = await import('./src/line.js');
const { Route, follow, timeline, SECONDS, SURFACE, SPEED } = await import('./src/track.js');

const root = new URL('starfall-express/', import.meta.url);
const manifest = JSON.parse(readFileSync(new URL('version.json', root)));
const html = readFileSync(new URL(manifest.entry, root), 'utf8');
const resources = [...html.matchAll(/(?:src=|srcset=|href=|url\()"([^"]+)"/g)]
  .map(match => match[1]).filter(path => !path.startsWith('data:'));

assert.equal(manifest.entry, 'index.html');
assert.equal(manifest.preview, 'preview.jpg');
assert(resources.includes('./assets/voxel.webp'));
for (const path of ['./' + manifest.preview, ...resources]) {
  const asset = new URL(path, root);
  assert(path.startsWith('./') && asset.href.startsWith(root.href), path);
  assert(statSync(asset).size > 0, path);
}
console.log('Verified local gallery assets');

const expected = Array.from({length: circuit}, (_, i) => i);
for (let lap = 0; lap < 5; lap++) {
  const stops = expected.map(i => biomeAt(lap * circuit + i));
  assert.deepEqual(stops.slice().sort((a, b) => a - b), expected);
  assert.equal(stops.at(-1), voxel);
}
console.log('Verified five complete circuits of', circuit, 'worlds');

// Sample both sky variants and the transitions at either end of Voxel
// Vale. The rear passenger and the locomotive must both stay in frame.
const camera = new Rail3D.PerspectiveCamera(52, 1, .26, 2100);
let frames = 0;
for (const index of [voxel, voxel + circuit]) {
  const route = new Route(index);
  const time = index * SECONDS;
  assert(route.vale);
  assert.equal(timeline(time).v, SPEED);
  assert.equal(timeline(time + SURFACE).s, SPEED * SURFACE);
  assert.equal(timeline(time + SECONDS).world, index + 1);
  for (let step = -30; step <= 270; step++) {
    const state = timeline(time + step / 10);
    assert.equal(state.world, index);
    assert(state.v > 0);
    for (const aspect of [9 / 20, 1, 4 / 3, 16 / 9, 21 / 9]) {
      follow(camera, route, state, aspect);
      assert(Math.abs(camera.position.distanceTo(route.at(state.s)) - 16.7) < 1e-6);
      for (const [offset, height] of [[.58, 2.93], [15, 4.4], [31.45, 4.34], [38.42, 2.19]]) {
        const point = route.frame(state.s + offset).xyz(0, height).project(camera);
        assert(Math.max(Math.abs(point.x), Math.abs(point.y), Math.abs(point.z)) <= 1,
          'Lost sight of train at ' + state.age + ' seconds, aspect ' + aspect);
      }
      frames++;
    }
  }
}
console.log('Verified', frames, 'camera positions in Voxel Vale');

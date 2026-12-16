import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';

// The static viewer loads the Three.js bundle before booting the ride.
globalThis.Rail3D = await import('./src/engine.js');
const { circuit, biomeAt, voxel, seafloor, piano, rumble } = await import('./src/line.js');
const { Route, follow, timeline, SECONDS, SURFACE, SPEED } = await import('./src/track.js');
const { duet, score, harmony, grandKeys } = await import('./src/piano-score.js');
const { ivories } = await import('./src/ivories.js');
const { miso } = await import('./src/miso.js');
const { shortcuts } = await import('./src/piano-input.js');
const { beat } = await import('./src/resonance.js');
const { rng } = await import('./src/math.js');
const { ranks, melee, bounce } = await import('./src/rift-armies.js');
const { cast } = await import('./src/rift-cast.js');
const { impacts } = await import('./src/rift-impact.js');
const { champions } = await import('./src/rift-champions.js');
const { leaps, leapsOverhead } = await import('./src/rift-leaps.js');
const { riftTerrain } = await import('./src/rift-terrain.js');
const { standards } = await import('./src/rift-banners.js');

const root = new URL('starfall-express/', import.meta.url);
const manifest = JSON.parse(readFileSync(new URL('version.json', root)));
const html = readFileSync(new URL(manifest.entry, root), 'utf8');
const resources = [...html.matchAll(/(?:src=|srcset=|href=|url\()"([^"]+)"/g)]
  .map(match => match[1]).filter(path => !path.startsWith('data:'));

assert.equal(manifest.entry, 'index.html');
assert.equal(manifest.preview, 'preview.jpg');
assert(resources.includes('./assets/voxel.webp'));
assert(resources.includes('./assets/seafloor.webp'));
assert(resources.includes('./assets/piano.webp'));
assert(resources.includes('./assets/rumble.webp'));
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
  assert.deepEqual(stops.slice(-4), [voxel, seafloor, piano, rumble]);
}
console.log('Verified five complete circuits of', circuit, 'worlds');

// Every strike belongs to exactly one audio step and one visual cue.
assert.equal(harmony.length * 8 * beat, SURFACE);
assert.equal(duet.length * beat, SURFACE);
assert.deepEqual(duet.flat().sort((a, b) => a.at - b.at), score);
for (const [step, notes] of duet.entries()) {
  for (const {pitch, at, delay, duration, gain} of notes) {
    assert(Number.isInteger(pitch) && pitch >= 21 && pitch <= 108);
    assert(at === step * beat + delay && delay >= 0 && delay < beat);
    assert(duration > 0 && gain > 0);
  }
}
assert.equal(grandKeys.length, 52);
assert.equal(grandKeys.filter(Boolean).length, 36);
assert.deepEqual(grandKeys.slice(2, 9), [true, true, false, true, true, true, false]);
console.log('Verified', score.length, 'piano notes and the 88-key layout');

// Sample both lighting variants and the transitions at either end of
// each stop. The rear passenger and locomotive must both stay in frame.
const camera = new Rail3D.PerspectiveCamera(52, 1, .26, 2100);
let frames = 0;
for (const index of [voxel, voxel + circuit, seafloor, seafloor + circuit, piano, piano + circuit, rumble, rumble + circuit]) {
  const route = new Route(index);
  const time = index * SECONDS;
  const diving = biomeAt(index) === seafloor;
  assert.equal(route.reef, diving);
  assert.equal(route.vale, biomeAt(index) === voxel);
  assert.equal(route.piano, biomeAt(index) === piano);
  assert.equal(route.rumble, biomeAt(index) === rumble);
  assert.equal(timeline(time).v, SPEED);
  assert.equal(timeline(time + SURFACE).s, SPEED * SURFACE);
  assert.equal(timeline(time + SECONDS).world, index + 1);
  for (let step = -30; step <= 270; step++) {
    const state = timeline(time + step / 10);
    assert.equal(state.world, index);
    assert(state.v > 0);
    if (diving) {
      assert.equal(state.seal, 1);
      assert.equal(state.deploy, 1);
      if (state.age >= -2 && state.age <= SURFACE) assert.equal(state.fire, 0);
    }
    if (diving || route.piano || route.rumble) {
      const t = time + step / 10;
      const velocity = (timeline(t + .001).s - timeline(t - .001).s) / .002;
      assert(Math.abs(velocity - state.v) < .0001);
    }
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
console.log('Verified', frames, 'camera positions in Voxel Vale, Pearl Reef, Piano Palace and Rumble Rift');

// Exercise both instruments without a browser. A lit key must stay in
// the scene's disposal tree even after the last note has been released.
const route = new Route(piano);
const ground = new Rail3D.Group();
const view = { camera, surface: new Rail3D.MeshBasicMaterial(), w: 1280, h: 720 };
const land = {
  view, route, ground, updaters: [],
  actor(name, build, position) {
    const mesh = build().mesh(view.surface, ground);
    mesh.position.copy(position);
    return mesh;
  }
};
const { keyboard } = ivories(land);
miso(land, keyboard);
const geometries = new Set();
function playAt(age) {
  const state = timeline(piano * SECONDS + age);
  follow(camera, route, state, view.w / view.h);
  for (const update of land.updaters) update({...state, wave: age - 11});
  ground.updateMatrixWorld(true);
  ground.traverse(node => {
    if (node.geometry) geometries.add(node.geometry);
    if (node.isInstancedMesh) assert(node.count <= node.instanceMatrix.count);
  });
}
playAt(12);
assert.equal(view.keyboard, keyboard);
assert.equal(shortcuts, 'a2s3df5g6h7jk');
for (let i = 0; i < shortcuts.length; i++) assert.equal(keyboard.play(60 + i), 60 + i);
assert.equal(keyboard.live.length, 13);
playAt(12.1);
const point = route.frame(212.4).xyz(6, -1.44).project(camera);
assert.equal(keyboard.hit((1 + point.x) * view.w / 2, (1 - point.y) * view.h / 2)?.pitch, 67);
playAt(14);
assert.equal(keyboard.live.length, 0);
const attached = new Set();
ground.traverse(node => { if (node.geometry) attached.add(node.geometry) });
assert.deepEqual(attached, geometries);
console.log('Verified the playable octave, track picking and key geometry lifetime');

// Exercise the animation and the real instance buffers without WebGL.
// A wave must launch a crowd, return them to the same timeline, and
// leave both giant targets available during the chase.
assert.equal(bounce(0), 0);
assert.equal(bounce(.5), 1);
assert.equal(bounce(1), 0);
assert(bounce(1.15) > 0 && bounce(1.15) < .11);
assert.equal(bounce(1.4), 0);
for (const [at] of leaps) assert(Math.abs(at - Math.round(at / beat) * beat) < 1e-8);
for (const index of [rumble, rumble + circuit]) {
  const route = new Route(index);
  const seed = 42565 + index * 124321;
  const field = {
    route, view, seed, rand: rng(seed), put() {},
    ground: new Rail3D.Group(), atmos: new Rail3D.Group()
  };
  // Terrain and troops consume the same random stream on a real visit.
  view.terrain = view.surface;
  for (const stage of riftTerrain(field)) {}
  const files = [];
  for (const stage of ranks(field, files)) {}
  const perSide = files.reduce((count, file) => count + file.rows, 0);
  assert(perSide > 5000);
  const actors = cast(field);
  const effects = impacts(field, actors);
  const battle = melee(field, actors, files, effects);
  const giants = champions(field, actors, effects);
  const overhead = leapsOverhead(field, actors, effects);
  const banners = standards(field, actors);
  const batches = [...field.ground.children, ...field.atmos.children].filter(mesh => mesh.isInstancedMesh);
  let totals, flying;
  const draw = actors.fighter;
  actors.fighter = (team, distance, x, y, z, ...pose) => {
    totals[team]++;
    if (y > 10 && distance < 60 ** 2) flying++;
    draw(team, distance, x, y, z, ...pose);
  };
  function fight(age, wave = Infinity, aspect = 16 / 9) {
    const state = {...timeline(index * SECONDS + age), wave};
    follow(camera, route, state, aspect);
    totals = [0, 0];
    flying = 0;
    view.keeperTarget = null;
    actors.begin();
    effects.begin();
    giants(state);
    overhead(state);
    banners(state);
    battle(state);
    actors.end();
    for (const mesh of batches) {
      assert(mesh.count <= mesh.instanceMatrix.count);
      assert(mesh.instanceMatrix.array.subarray(0, 16 * mesh.count).every(Number.isFinite));
    }
    return flying;
  }
  const normal = fight(5.4);
  assert(totals.every(count => count > 1000));
  assert(fight(5.4, .91) > normal + 40);
  assert.equal(fight(5.4, 4), normal);
  for (const ratio of [9 / 20, 4 / 3, 21 / 9]) {
    fight(12.96, .52, ratio);
    assert.equal(view.keeperTarget.length, 2);
    for (const target of view.keeperTarget) {
      const p = target.node.position.clone().project(camera);
      assert(Math.abs(p.x) < 1 && Math.abs(p.y) < 1 && Math.abs(p.z) < 1);
    }
    for (const age of [16.7, 18.6, 21.2, 23.47]) fight(age, .95, ratio);
    assert.equal(view.keeperTarget, null);
  }
  console.log('Verified the Rumble Rift formations, leaps and crowd wave for', 2 * perSide, 'creatures');
}

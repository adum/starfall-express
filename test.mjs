import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';

// The static viewer loads the Three.js bundle before booting the ride.
globalThis.Rail3D = await import('./src/engine.js');
const { circuit, biomeAt, voxel, seafloor, piano, rumble, maw } = await import('./src/line.js');
const { Route, follow, timeline, SECONDS, SURFACE, SPEED, LEG, HALFWAY } = await import('./src/track.js');
const { encounter, wormhole, entry, exit, tourLength, palettes } = await import('./src/starline.js');
const { whales } = await import('./src/reef-whales.js');
const { shrine } = await import('./src/pearl-shrine.js');
const { guardians } = await import('./src/reef-guardians.js');
const { silverRun } = await import('./src/reef-life.js');
const { Soundtrack } = await import('./src/music.js');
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
const { axisHeight, station, strike, retry } = await import('./src/maw-line.js');
const { guard, enclosure, shields, pitch, offset, radius, leaves, lockAt, retractAt } = await import('./src/maw-guard.js');
const { beast } = await import('./src/blackjaw-beast.js');
const { impacts: toothStrikes } = await import('./src/maw-impact.js');
const { fogBank } = await import('./src/maw-crags.js');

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
assert(resources.includes('./assets/maw.webp'));
for (const path of ['./' + manifest.preview, './assets/wormhole.webp', './assets/maw-arrival.webp', ...resources]) {
  const asset = new URL(path, root);
  assert(path.startsWith('./') && asset.href.startsWith(root.href), path);
  assert(statSync(asset).size > 0, path);
}
console.log('Verified local gallery assets');

const expected = Array.from({length: circuit}, (_, i) => i);
for (let lap = 0; lap < 5; lap++) {
  const stops = expected.map(i => biomeAt(lap * circuit + i));
  assert.deepEqual(stops.slice().sort((a, b) => a - b), expected);
  assert.deepEqual(stops.slice(-5), [voxel, seafloor, piano, rumble, maw]);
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
for (const index of [voxel, seafloor, piano, rumble, maw].flatMap(i => [i, i + circuit])) {
  const route = new Route(index);
  const time = index * SECONDS;
  const diving = biomeAt(index) === seafloor;
  assert.equal(route.reef, diving);
  assert.equal(route.vale, biomeAt(index) === voxel);
  assert.equal(route.piano, biomeAt(index) === piano);
  assert.equal(route.rumble, biomeAt(index) === rumble);
  assert.equal(route.maw, biomeAt(index) === maw);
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
    if (diving || route.piano || route.rumble || route.maw) {
      const t = time + step / 10;
      const velocity = (timeline(t + .001).s - timeline(t - .001).s) / .002;
      assert(Math.abs(velocity - state.v) < .0001);
    }
    for (const aspect of [9 / 20, 1, 4 / 3, 16 / 9, 21 / 9]) {
      follow(camera, route, state, aspect);
      const arm = camera.position.distanceTo(route.at(state.s));
      if (route.maw) assert(arm > 13 && arm < 84);
      else assert(Math.abs(arm - 16.7) < 1e-6);
      for (const [offset, height] of [[.58, 2.93], [15, 4.4], [31.45, 4.34], [38.42, 2.19]]) {
        const point = route.frame(state.s + offset).xyz(0, height).project(camera);
        assert(Math.max(Math.abs(point.x), Math.abs(point.y), Math.abs(point.z)) <= 1,
          'Lost sight of train at ' + state.age + ' seconds, aspect ' + aspect);
      }
      frames++;
    }
  }
}
console.log('Verified', frames, 'camera positions in Voxel Vale, Pearl Reef, Piano Palace, Rumble Rift and Blackjaw Pass');

// Each group of orbital encounters uses every passage once. The same
// departure can have a different crossing next time around the railway.
assert.equal(tourLength, palettes.length);
assert.equal(encounter(seafloor), wormhole);
assert.notEqual(encounter(seafloor + circuit), wormhole);
const crossings = [];
for (let tour = 0; tour < 36; tour++) {
  const flights = palettes.map((_, i) => tour * tourLength + i);
  assert.deepEqual(flights.map(encounter).sort((a, b) => a - b), palettes.map((_, i) => i));
  for (const i of flights) {
    const inside = encounter(i) === wormhole;
    assert.equal(timeline(i * SECONDS + 30).tunnel, Number(inside));
    if (inside) crossings.push(i);
  }
}
assert(entry < HALFWAY && exit > HALFWAY);
for (const flight of crossings) {
  const outbound = new Route(flight), inbound = new Route(flight + 1);
  // The rail and the axis of the tunnel must coincide in both local
  // coordinate systems, including the aprons beyond the two mouths.
  const offset = outbound.at(HALFWAY).sub(inbound.at(HALFWAY - LEG));
  for (let s = entry - 16; s <= exit + 16; s += 2) {
    const a = outbound.frame(s), b = inbound.frame(s - LEG);
    assert(a.p.sub(b.p).distanceTo(offset) < 1e-8);
    assert(a.f.distanceTo(b.f) < 1e-8 && a.u.distanceTo(b.u) < 1e-8);
  }
  for (let step = 270; step <= 330; step++) {
    const state = timeline(flight * SECONDS + step / 10);
    const route = state.world === flight ? outbound : inbound;
    assert.equal(state.flight, flight);
    assert(state.tunnel >= 0 && state.tunnel <= 1);
    if (step === 270 || step === 330) assert.equal(state.tunnel, 0);
    for (const aspect of [.45, 1, 4 / 3, 16 / 9, 21 / 9]) {
      follow(camera, route, state, aspect);
      assert(Math.abs(camera.position.distanceTo(route.at(state.s)) - 16.7) < 1e-6);
      for (const [s, h] of [[.58, 2.93], [15, 4.4], [31.45, 4.34], [38.42, 2.19]]) {
        const pt = route.frame(state.s + s).xyz(0, h).project(camera);
        assert(Math.max(Math.abs(pt.x), Math.abs(pt.y), Math.abs(pt.z)) <= 1);
      }
    }
  }
}
console.log('Verified the orbital timetable, track alignment and camera through', crossings.length, 'wormholes');

// Schedule the actual score with silent instruments. A missing arpeggio
// or invalid pitch can otherwise go undetected on a muted flight.
{
  const music = Object.create(Soundtrack.prototype);
  const pitches = [];
  music.hiss = music.tap = music.bell = () => {};
  music.note = pitch => pitches.push(pitch);
  music.glide = (t, duration, hz) => assert(hz.every(f => Number.isFinite(f) && f > 0));
  for (let flight = 0; flight < tourLength; flight++) {
    for (let i = 90; i < 108; i++) music.step(flight * 120 + i, i * beat);
  }
  for (let i = 0; i < 120; i++) music.step(seafloor * 120 + i, i * beat);
  const catches = [], voices = [];
  music.catchPlate = (t, gain, rate) => { assert(gain > 0 && rate > 0); catches.push(t); };
  music.growl = (t, duration, hz) => { assert(duration > 0 && hz > 0); voices.push(t); };
  music.whistle = () => {};
  for (let i = 0; i < 120; i++) music.step(maw * 120 + i, i * beat);
  assert.equal(catches.length, shields * 2 + 2);
  for (let i = 0; i < shields; i++) {
    assert(catches.includes(lockAt(i)) && catches.includes(retractAt(i)));
  }
  for (const time of [strike, retry]) assert(catches.some(t => Math.abs(t - time) < 1e-6));
  assert(voices.some(t => t < strike) && voices.some(t => t > retry));
  assert(pitches.length > 0 && pitches.every(Number.isFinite));
  console.log('Verified the Pearl Reef and Blackjaw scores and all', tourLength, 'orbital arrangements');
}

// Exercise both instruments without a browser. A lit key must stay in
// the scene's disposal tree even after the last note has been released.
const route = new Route(piano);
const ground = new Rail3D.Group();
const view = { camera, surface: new Rail3D.MeshBasicMaterial(), w: 1280, h: 720 };
{
  const pearl = new Rail3D.Vector4();
  const field = {
    route: new Route(seafloor), view: { ...view, u: { pearl: { value: pearl } } },
    ground: new Rail3D.Group(), updaters: []
  };
  const gardens = { coral() {}, kelp() {}, rock() {} };
  const build = generator => {
    let step;
    do step = generator.next(); while (!step.done);
    return step.value;
  };
  build(whales(field));
  silverRun(field);
  build(shrine(field, gardens));
  const blow = build(guardians(field, () => -6, gardens));
  const update = (age, wave = 10) => {
    const state = { ...timeline(seafloor * SECONDS + age), wave };
    for (const fn of field.updaters) fn(state);
    field.ground.updateMatrixWorld(true);
    field.ground.traverseVisible(node => {
      assert(node.matrixWorld.elements.every(Number.isFinite));
      if (node.isInstancedMesh) assert(node.instanceMatrix.array.every(Number.isFinite));
      if (!node.geometry) return;
      for (const attr of Object.values(node.geometry.attributes)) assert(attr.array.every(Number.isFinite));
    });
    return state;
  };
  update(1);
  for (const name of ['Humpback', 'Humpback calf']) {
    const animal = field.ground.getObjectByName(name);
    const tail = animal.geometry.attributes.position;
    const start = tail.getY(0);
    update(2.7);
    assert(animal.visible && Math.abs(tail.getY(0) - start) > .1);
    update(1);
    assert.equal(tail.getY(0), start);
  }
  update(12);
  const resting = pearl.y;
  update(12, 1);
  assert(pearl.y > resting + 3 && pearl.w === 1);
  update(12, 5);
  assert.equal(pearl.y, resting);
  update(18);
  assert(field.ground.getObjectByName('Silver current').count > 500);
  const bubbles = new Set();
  blow(update(24, .96), { add() {} }, {
    add(p, w, h, color, alpha) {
      assert(p.toArray().every(Number.isFinite) && w > 0 && h > 0);
      if (alpha > 0) bubbles.add(color);
    }
  });
  assert.equal(bubbles.size, 2);
  console.log('Verified the swimming whales, silver shoal, pearl greeting and seahorse bubbles');
}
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

// Exercise the actual jaw meshes and the runner transforms, including
// the sideways pull between bites. A tip can touch a lock but cannot
// go through the skin of the shell on either strike or on withdrawal.
{
  const line = new Route(maw);
  const land = { route: line, view, ground: new Rail3D.Group(), atmos: new Rail3D.Group() };
  function finish(stages) {
    let r;
    do { r = stages.next(); } while (!r.done);
    return r.value;
  }
  const monster = finish(beast(land)), steel = finish(guard(land));
  const mist = fogBank(land), hits = toothStrikes(land);
  const center = line.frame(station).xyz(0, axisHeight);
  function pose(age, wave = 90) {
    const state = { ...timeline(maw * SECONDS + age), wave };
    view.keeperTarget = null;
    const head = monster.update(state);
    hits.update(state, head);
    steel.update(state);
    land.ground.updateMatrixWorld(true);
    return { ...state, head };
  }
  pose(3);
  assert(!monster.root.visible && !steel.group.visible && !view.keeperTarget);
  pose(9.42);
  const eye = view.keeperTarget[1].node, open = eye.scale.y;
  pose(9.42, .25);
  assert(eye.scale.y < open);
  assert(offset(0) - pitch / 2 < 0 && offset(shields - 1) + pitch / 2 > 38.42);
  assert(lockAt(0) < strike && retry < retractAt(shields - 1));
  assert(enclosure(12.47, 0) === 0 && enclosure(12.47, shields - 1) === 1);
  const pt = new Rail3D.Vector3(), matrix = new Rail3D.Matrix4();
  for (let tick = 7 * 60; tick <= 17 * 60; tick++) {
    const t = tick / 60, state = pose(t);
    for (const jaw of [monster.upper, monster.lower]) {
      const vertices = jaw.geometry.attributes.position;
      let closest = Infinity;
      for (let i = 0; i < vertices.count; i++) {
        pt.fromBufferAttribute(vertices, i).applyMatrix4(jaw.matrixWorld).sub(center);
        const distance = pt.x * pt.x + pt.y * pt.y;
        if (distance > 25) continue;
        const angle = Math.atan2(Math.abs(pt.x), -pt.y);
        const leaf = Math.min(leaves - 1, Math.floor(angle * leaves / Math.PI));
        closest = Math.min(closest, Math.sqrt(distance) - radius(leaf));
      }
      assert(closest >= 0, 'Jaw crossed the steel at ' + t);
      if (t === strike || t === retry) assert(closest < .06);
    }
    if (t >= strike && t <= 15.4) {
      for (let i = 0; i < shields; i++) {
        assert.equal(enclosure(t, i), 1);
        steel.panels.at(-1).getMatrixAt(i * 2, matrix);
        pt.setFromMatrixPosition(matrix).applyMatrix4(steel.group.matrixWorld);
        assert(pt.distanceTo(line.frame(state.s + offset(i)).xyz(0, axisHeight)) < .00001);
      }
    }
    if (t < 16.5 && tick % 3 === 0) {
      for (const aspect of [9 / 20, 1, 16 / 9, 21 / 9]) {
        follow(camera, line, state, aspect);
        for (const node of [eye, monster.upper, monster.lower]) {
          pt.set(node === eye ? 0 : 38, 0, 0).applyMatrix4(node.matrixWorld).project(camera);
          assert(Math.max(Math.abs(pt.x), Math.abs(pt.y), Math.abs(pt.z)) <= 1);
        }
      }
    }
  }
  pose(19.52);
  assert(!monster.root.visible && !steel.group.visible && !view.keeperTarget);
  // A whistle adds extra steam even when the jaws are grinding on the
  // train. Leave space for the chimney's 19 pairs of puffs in the shared
  // 224-sprite steam pool, including on very wide displays.
  const lights = { add() {} };
  const steam = { add(p, w, h, color, alpha) { if (alpha >= .001) this.count++; } };
  for (let i = 50; i <= 198; i++) {
    const state = pose(i / 10, .25);
    for (const aspect of [9 / 20, 16 / 9, 32 / 9]) {
      follow(camera, line, state, aspect);
      steam.count = 0;
      monster.effects(state, lights, steam);
      hits.effects(state, state.head, lights, steam);
      steel.effects(state, lights, steam);
      mist(state, lights, steam);
      assert(steam.count + 38 <= 224, 'Steam limit at ' + state.age + ' seconds, aspect ' + aspect);
    }
  }
  console.log('Verified Blackjaw Pass framing, whistle response, steel locks and clearance through both bites');
}

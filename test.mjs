import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';

// The static viewer loads the Three.js bundle before booting the ride.
globalThis.Rail3D = await import('./src/engine.js');
const { circuit, biomeAt, voxel, seafloor, piano, rumble, maw, castle, embers, sun, moon, junction, laundry, jungle, caverns, oilfield, library, magitech, mountain, arcade, skywhale, lanterns, petri, canyon } = await import('./src/line.js');
const { Route, follow, timeline, SECONDS, SURFACE, SPEED, LEG, HALFWAY } = await import('./src/track.js');
const { nucleus, release, fissures } = await import('./src/comet/path.js');
const { breakup } = await import('./src/comet/crust.js');
const { encounter, wormhole, fold, greatComet, entry, exit, tourLength, palettes } = await import('./src/starline.js');
const { branch } = await import('./src/fold-line.js');
const { cars } = await import('./src/locomotive.js');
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
const { rng, turn, v } = await import('./src/math.js');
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
const { battlePlan, rams, ladders, cycle, lever, cradle } = await import('./src/siege-plan.js');
const { ramStroke, towers } = await import('./src/siege-gate.js');
const { bowmen, arrowFlight } = await import('./src/siege-assault.js');
const { stonePath } = await import('./src/siege-engine.js');
const { siegeCues } = await import('./src/castle-score.js');
const { ground: pasture } = await import('./src/castle-country.js');
const { castleFrame, station: gate, bridge } = await import('./src/castle-line.js');
const { moonbase } = await import('./src/moon.js');
const { pads, gardens, apron } = await import('./src/moon-plan.js');
const { flight: lunarFlight } = await import('./src/moon-flight.js');
const { liftCycle, seatTime, frame: building } = await import('./src/moon-crane.js');
const { pilot } = await import('./src/moon-jetpack.js');
const { alignment, freightLine } = await import('./src/moon-tracks.js');
const { trains, wagon, wagonOffset, chute, passingTime } = await import('./src/moon-trains.js');
const { driveTime, drives } = await import('./src/moon-rover.js');
const { photosphere } = await import('./src/sun.js');
const { arches, magneticArch, solarFloor, activeRegions, activity, bursts, boils, boilSites } = await import('./src/sun-cycle.js');
const { lastFires, campsites } = await import('./src/embers.js');
const { emberPlan } = await import('./src/embers-plan.js');
const { fireCount, perFire, hollow } = await import('./src/embers-light.js');
const { Shape, Instances } = await import('./src/shape.js');
const { kingsmere } = await import('./src/kingsmere.js');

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
assert(resources.includes('./assets/castle.webp'));
assert(resources.includes('./assets/embers.webp'));
assert(resources.includes('./assets/sun.webp'));
assert(resources.includes('./assets/moon.webp'));
assert(resources.includes('./assets/junction.webp'));
assert(resources.includes('./assets/jungle.webp'));
assert(resources.includes('./assets/caverns.webp'));
assert(resources.includes('./assets/oilfield.webp'));
assert(resources.includes('./assets/library.webp'));
assert(resources.includes('./assets/magitech.webp'));
assert(resources.includes('./assets/mountain.webp'));
assert(resources.includes('./assets/arcade.webp'));
assert(resources.includes('./assets/skywhale.webp'));
assert(resources.includes('./assets/lanterns.webp'));
assert(resources.includes('./assets/petri.webp'));
assert(resources.includes('./assets/canyon.webp'));
assert(resources.includes('./assets/laundry.webp'));
for (const path of ['./' + manifest.preview, './assets/wormhole.webp', './assets/fold.webp', './assets/comet.webp', './assets/comet-portrait.webp', './assets/maw-arrival.webp', './assets/castle-arrival.webp', './assets/moon-arrival.webp', './assets/junction-arrival.webp', './assets/junction-portrait.webp', './assets/laundry-arrival.webp', './assets/jungle-arrival.webp', './assets/laundry-portrait.webp', './assets/jungle-portrait.webp', './assets/caverns-arrival.webp', './assets/caverns-portrait.webp', './assets/oilfield-arrival.webp', './assets/oilfield-portrait.webp', './assets/library-arrival.webp', './assets/library-portrait.webp', './assets/magitech-arrival.webp', './assets/magitech-portrait.webp', './assets/mountain-arrival.webp', './assets/mountain-portrait.webp', './assets/arcade-arrival.webp', './assets/arcade-portrait.webp', './assets/skywhale-arrival.webp', './assets/skywhale-portrait.webp', './assets/skywhale-moonlight.webp', './assets/skywhale-moonlight-portrait.webp',
  './assets/lanterns-arrival.webp', './assets/lanterns-portrait.webp', './assets/lanterns-dawn.webp', './assets/lanterns-dawn-portrait.webp',
  './assets/petri-arrival.webp', './assets/petri-portrait.webp', './assets/petri-violet.webp', './assets/petri-violet-portrait.webp',
  './assets/canyon-arrival.webp', './assets/canyon-portrait.webp', './assets/canyon-sunset.webp', './assets/canyon-sunset-portrait.webp', ...resources]) {
  const asset = new URL(path, root);
  assert(path.startsWith('./') && asset.href.startsWith(root.href), path);
  assert(statSync(asset).size > 0, path);
}
console.log('Verified local gallery assets');

// Dense crowds use the same ellipsoids as the rest of the railway.
// Check the index seam, both pole fans and the flat-shaded alternative.
for (const smooth of [true, false]) {
  const b = new Shape(), n = 11, m = 7, center = v(.3, -1, 2);
  b.orb(center, .7, 1.8, 1.1, 0x44ddff, n, m, .31, smooth);
  assert.equal(b.idx.length, 6 * n * (m - 1));
  if (smooth) assert.equal(b.count, n * (m - 1) + 2);
  const position = i => v().fromArray(b.pos, 3 * i).sub(center);
  for (let i = 0; i < b.idx.length; i += 3) {
    const [a, p, q] = b.idx.slice(i, i + 3).map(position);
    assert(p.sub(a).cross(q.sub(a)).dot(a) > 0);
  }
  for (let i = 0; i < b.count; i++) {
    const normal = v().fromArray(b.norm, 3 * i);
    assert(Math.abs(normal.length() - 1) < 1e-6 && normal.dot(position(i)) > 0);
  }
}

const expected = Array.from({length: circuit}, (_, i) => i);
for (let lap = 0; lap < 5; lap++) {
  const stops = expected.map(i => biomeAt(lap * circuit + i));
  assert.deepEqual(stops.slice().sort((a, b) => a - b), expected);
  assert.deepEqual(stops.slice(voxel), [voxel, seafloor, piano, rumble, maw, castle, embers, sun, moon, junction, laundry, jungle, caverns, oilfield, library, magitech, mountain, arcade, skywhale, lanterns, petri, canyon]);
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
for (const index of [voxel, seafloor, piano, rumble, maw, castle, embers, sun, moon, junction, laundry, jungle, caverns, oilfield, library, magitech, mountain, arcade, skywhale, lanterns, petri, canyon].flatMap(i => [i, i + circuit])) {
  const route = new Route(index);
  const time = index * SECONDS;
  const diving = biomeAt(index) === seafloor;
  assert.equal(route.reef, diving);
  assert.equal(route.vale, biomeAt(index) === voxel);
  assert.equal(route.piano, biomeAt(index) === piano);
  assert.equal(route.rumble, biomeAt(index) === rumble);
  assert.equal(route.maw, biomeAt(index) === maw);
  assert.equal(route.castle, biomeAt(index) === castle);
  assert.equal(route.embers, biomeAt(index) === embers);
  assert.equal(route.sun, biomeAt(index) === sun);
  assert.equal(route.moon, biomeAt(index) === moon);
  assert.equal(route.junction, biomeAt(index) === junction);
  assert.equal(route.laundry, biomeAt(index) === laundry);
  assert.equal(route.jungle, biomeAt(index) === jungle);
  assert.equal(route.caverns, biomeAt(index) === caverns);
  assert.equal(route.oilfield, biomeAt(index) === oilfield);
  assert.equal(route.library, biomeAt(index) === library);
  assert.equal(route.magitech, biomeAt(index) === magitech);
  assert.equal(route.mountain, biomeAt(index) === mountain);
  assert.equal(route.arcade, biomeAt(index) === arcade);
  assert.equal(route.skywhale, biomeAt(index) === skywhale);
  assert.equal(route.lanterns, biomeAt(index) === lanterns);
  assert.equal(route.petri, biomeAt(index) === petri);
  assert.equal(route.canyon, biomeAt(index) === canyon);
  assert.equal(timeline(time).v, SPEED);
  assert.equal(timeline(time + SURFACE).s, SPEED * SURFACE);
  assert.equal(timeline(time + SECONDS).world, index + 1);
  for (let step = -30; step <= 270; step++) {
    const state = timeline(time + step / 10);
    assert.equal(state.world, index);
    assert(state.v > 0);
    if (diving || route.petri || route.junction || route.moon || route.sun) {
      assert.equal(state.seal, 1);
      assert.equal(state.deploy, 1);
      if ((diving || route.petri) && state.age >= -2 && state.age <= SURFACE) assert.equal(state.fire, 0);
    }
    if ((route.canyon || route.petri || route.lanterns || route.skywhale || route.arcade || route.mountain || route.magitech || route.library || route.oilfield || route.caverns || route.jungle || route.laundry || route.castle || route.embers || route.sun || route.moon) && state.age >= 0 && state.age <= SURFACE) assert.equal(state.v, SPEED);
    const inJunction = route.junction && state.age >= 0 && state.age <= SURFACE;
    if (inJunction) assert(state.v >= 14 && state.v <= 22, 'Excessive speed change in Elsewhere Junction');
    if (diving || route.canyon || route.petri || route.lanterns || route.skywhale || route.laundry || route.arcade || route.mountain || route.magitech || route.library || route.oilfield || route.caverns || route.jungle || route.junction || route.moon || route.sun || route.embers || route.piano || route.rumble || route.maw || route.castle) {
      const t = time + step / 10;
      const velocity = (timeline(t + .001).s - timeline(t - .001).s) / .002;
      assert(Math.abs(velocity - state.v) < .0001);
    }
    const line = state.ferry ? route.aboard(state.ferry) : route;
    for (const aspect of [9 / 20, 1, 4 / 3, 16 / 9, 21 / 9]) {
      follow(camera, line, state, aspect);
      const arm = camera.position.distanceTo(line.at(state.s));
      if (route.castle && state.age >= 0 && state.age <= 21) {
        assert(Math.abs(camera.getWorldDirection(v()).y + .041) < .001, 'Camera pitched during the siege');
      }
      if (route.magitech && state.age >= 0 && state.age <= 22.25) {
        const x = .89 * (1 - Math.min(1, Math.max(0, (.985 - aspect) / .52)));
        assert(Math.abs(camera.position.x - x) < .0001, 'Camera drifted in The Mural Engine');
        assert(Math.abs(camera.matrixWorld.elements[1]) < 1e-6, 'Camera banked in The Mural Engine');
      }
      if (inJunction) {
        assert(Math.abs(camera.position.x) < 1e-6, 'Camera drifted across the Junction');
        assert(Math.abs(camera.getWorldDirection(v()).x) < 1e-6, 'Camera panned at the Junction');
        assert(Math.abs(camera.matrixWorld.elements[1]) < 1e-6, 'Camera banked at the Junction');
      }
      if (route.skywhale) assert(arm > 13 && arm < 196);
      else if (route.canyon || route.laundry || route.arcade || route.mountain || route.magitech || route.library || route.oilfield || route.caverns || route.jungle || route.junction || route.moon || route.sun || route.embers || route.maw || route.castle) assert(arm > 13 && arm < 84);
      else assert(Math.abs(arm - 16.7) < 1e-6);
      for (const [offset, height] of [[.58, 2.93], [15, 4.4], [31.45, 4.34], [38.42, 2.19]]) {
        const point = line.frame(state.s + offset).xyz(0, height).project(camera);
        assert(Math.max(Math.abs(point.x), Math.abs(point.y), Math.abs(point.z)) <= 1,
          'Lost sight of train at ' + state.age + ' seconds, aspect ' + aspect);
      }
      frames++;
    }
  }
}
console.log('Verified', frames, 'camera positions in Voxel Vale, Pearl Reef, Piano Palace, Rumble Rift, Blackjaw Pass, Kingsmere Castle, The Last Fires, The Sun, Moonbase Selene, Elsewhere Junction, The Star Laundry, The Sleeping Court, Glimmergill Caverns, Redrock Oilfield, The Infinite Library, The Mural Engine, Mount Larkspur, Quarter Moon Arcade, Cloudback Crossing, A Thousand Lanterns, Petri Passage and Grand Canyon');

// Each group of orbital encounters uses every passage once. The same
// departure can have a different crossing next time around the railway.
assert.equal(tourLength, palettes.length);
assert.equal(encounter(seafloor), wormhole);
assert.notEqual(encounter(seafloor + circuit), wormhole);
const crossings = [], folds = [], cometFlights = [];
for (let tour = 0; tour < 36; tour++) {
  const flights = palettes.map((_, i) => tour * tourLength + i);
  assert.deepEqual(flights.map(encounter).sort((a, b) => a - b), palettes.map((_, i) => i));
  for (const i of flights) {
    const inside = encounter(i) === wormhole;
    const crest = timeline(i * SECONDS + 30);
    assert.equal(crest.tunnel, Number(inside));
    assert.equal(crest.fold, Number(encounter(i) === fold));
    if (crest.fold) folds.push(i);
    if (inside) crossings.push(i);
    if (encounter(i) === greatComet) cometFlights.push(i);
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

// The live image must stay in the lens across the coordinate swap.
// Distortion fades before either landing and never affects a wormhole.
assert.equal(folds.length, 36);
for (const flight of folds) {
  let last = 0;
  for (let i = 265; i <= 335; i++) {
    const state = timeline(flight * SECONDS + i / 10);
    assert.equal(state.tunnel, 0);
    assert(state.fold >= 0 && state.fold <= 1 && Math.abs(last - state.fold) < .14);
    if (i <= 273 || i >= 327) assert.equal(state.fold, 0);
    if (i >= 290 && i <= 312) assert.equal(state.fold, 1);
    last = state.fold;
  }
}
for (const flight of folds.slice(0, 3)) {
  const outgoing = new Route(flight), incoming = new Route(flight + 1);
  const twist = [1, -.81, -1.1][folds.indexOf(flight)];
  const line = branch(outgoing, 0, 0, twist);
  const inbound = branch(incoming, -LEG, 0, twist);
  let previous;
  for (let i = 275; i <= 325; i++) {
    const state = timeline(flight * SECONDS + i / 10);
    const route = state.world === flight ? outgoing : incoming;
    const center = route.at(state.s - state.raw + HALFWAY);
    const relative = [];
    for (const aspect of [.45, 1, 16 / 9, 21 / 9]) {
      follow(camera, route, state, aspect);
      for (const [offset, height] of [[1, 2.6], [36, 2.6]]) {
        const p = route.frame(state.s + offset).xyz(0, height).project(camera);
        assert(Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)) <= 1);
      }
      for (const car of cars) {
        const t = state.sec - 30;
        const { p, f, x, y } = line.echo(t, car.z, car.span * .5);
        assert(p.distanceTo(inbound.echo(t, car.z, car.span * .5).p) < 1e-7);
        assert(Math.abs(x.dot(y)) + Math.abs(x.dot(f)) + Math.abs(y.dot(f)) < 1e-7);
        p.add(center);
        assert(p.distanceTo(camera.position) > 7);
        relative.push(p.sub(route.at(state.s)));
      }
    }
    if (previous) relative.forEach((p, j) => assert(p.distanceTo(previous[j]) < 11));
    previous = relative;
  }
}
console.log('Verified the lens timing, inverted train and rail handoff through The Fold');

// Each close pass keeps its point of reference over the world swap.
// Even on narrow screens, follow the core through all three breakups.
assert.equal(cometFlights.length, 36);
assert.equal(cometFlights[0], 8);
for (const [index, flight] of cometFlights.entries()) {
  if (index) assert(flight - cometFlights[index - 1] >= 5);
  const outgoing = new Route(flight), incoming = new Route(flight + 1);
  for (const aspect of [.42, .7, 1, 16 / 9, 21 / 9]) {
    let last;
    for (let j = 277; j <= 304; j++) {
      const state = timeline(flight * SECONDS + j / 10);
      const route = state.world === flight ? outgoing : incoming;
      follow(camera, route, state, aspect);
      const center = route.at(state.s - state.raw + HALFWAY);
      const p = nucleus(state.sec - 30, aspect).add(center).project(camera);
      assert(Math.abs(p.x) < .9 && Math.abs(p.y) < .9 && Math.abs(p.z) < 1);
      if (last) assert(p.distanceTo(last) < .15);
      last = p;
    }
  }
}
// Cut and release the actual plates. Every vertex must line up before
// the break, then move continuously away. Seeking back must reassemble it.
{
  const jobs = [], head = new Rail3D.Group();
  const pass = { rand: rng(96273 + cometFlights[0] * 37873), animate: fn => jobs.push(fn) };
  const build = breakup(pass, head, (parent, geometry) => {
    const piece = new Rail3D.Mesh(geometry);
    parent.add(piece);
    return piece;
  });
  for (const _ of build) { /* finish the staged model before sampling it */ }
  const [core, ...pieces] = head.children;
  const update = t => jobs.forEach(fn => fn(t));
  assert(pieces.length >= fissures.length * 2);
  assert(core.geometry.getAttribute('position').count > 1000);
  for (const vent of fissures) {
    const t = release(vent);
    update(t);
    const group = pieces.filter(m => Math.abs(m.geometry.attributes.crust.getZ(0) - t) < .001);
    assert(group.length >= 2);
    const starts = group.map(m => m.position.clone());
    for (const m of group) {
      const { position, stonePoint } = m.geometry.attributes;
      for (let i = 0; i < position.count; i++) {
        const p = v().fromBufferAttribute(position, i).applyQuaternion(m.quaternion).add(m.position);
        const original = v().fromBufferAttribute(stonePoint, i).applyQuaternion(core.quaternion);
        assert(p.distanceTo(original) < 1e-4);
      }
    }
    for (const [dt, low, high] of [[.0001, 0, .02], [.56, 8, 56], [0, 0, 1e-6]]) {
      update(t + dt);
      for (const [i, piece] of group.entries()) {
        const travel = piece.position.distanceTo(starts[i]);
        assert(travel >= low && travel < high);
      }
    }
  }
  // The last burst points toward the coaches on the way down.
  const flight = cometFlights[0], inbound = new Route(flight + 1);
  for (const m of pieces) m.geometry.computeBoundingSphere();
  for (let step = 0; step <= 30; step++) {
    const t = step / 20, state = timeline(flight * SECONDS + 30 + t);
    const cars = Array.from({ length: 11 }, (_, i) => inbound.frame(state.s + 4 * i).xyz(0, 2.6));
    update(t);
    for (const aspect of [.42, .9, 16 / 9]) {
      follow(camera, inbound, state, aspect);
      const offset = nucleus(t, aspect).add(inbound.at(HALFWAY - LEG));
      for (const m of pieces) {
        const { center, radius } = m.geometry.boundingSphere;
        const p = center.clone().applyQuaternion(m.quaternion).add(m.position).add(offset);
        assert(p.distanceTo(camera.position) > radius + 5);
        assert(cars.every(car => p.distanceTo(car) > radius + 4));
      }
    }
  }
}
console.log('Verified Great Comet framing on', cometFlights.length, 'flights, crust breakup, clearance and replay');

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
  const before = catches.length;
  music.siege = battlePlan(72);
  for (let i = 0; i < 120; i++) music.step(castle * 120 + i, i * beat);
  assert(catches.length > before);
  const fires = [], bells = [];
  music.hiss = (at, gain, hz, duration, pan) => {
    assert(gain > 0 && hz > 0 && duration > 0);
    if (duration < .1) fires.push(pan);
  };
  music.bell = (at, hz, gain) => { assert(gain > 0 && hz > 0); bells.push(at); };
  for (let i = -8; i < 80; i++) music.step(embers * 120 + i, i * beat);
  assert(fires.some(pan => pan < 0) && fires.some(pan => pan > 0));
  assert(bells.length >= 3);
  const blasts = [], pops = [];
  music.hiss = (at, gain, hz, duration, pan) => {
    assert(gain >= 0 && hz > 0 && duration > 0 && Math.abs(pan) <= 1);
    if (gain > .7) blasts.push([at, Math.sign(pan)]);
    if (hz === 695 && duration === .95) pops.push([at, Math.sign(pan)]);
  };
  for (let i = -8; i < 80; i++) music.step(sun * 120 + i, i * beat);
  assert.equal(blasts.length, bursts.length);
  for (const [i, {start, duration, x}] of bursts.entries()) {
    assert(Math.abs(blasts[i][0] - (start + .291 * duration)) < 1e-6);
    assert.equal(blasts[i][1], Math.sign(x));
  }
  assert.equal(pops.length, boils.length);
  for (const [i, {pop, x}] of boils.entries()) {
    assert(Math.abs(pops[i][0] - pop - .022) < 1e-6);
    assert.equal(pops[i][1], Math.sign(x));
  }
  const contacts = [];
  music.tap = at => contacts.push(at);
  for (let i = -8; i < 80; i++) music.step(moon * 120 + i, i * beat);
  for (const time of [...pads.map(p => p.land || p.launch), seatTime, ...trains.map(t => t.pass)]) {
    assert.equal(contacts.filter(at => Math.abs(at - time) < 1e-6).length, 1, 'Missing or duplicate lunar cue');
  }
  assert(pitches.length > 0 && pitches.every(Number.isFinite));
  console.log('Verified the Pearl Reef, Blackjaw, Kingsmere, Last Fires, Sun and Moon scores and all', tourLength, 'orbital arrangements');
}

// Check the clock shared by the pen lettering and the four sound effects,
// including pickup notes in the preceding orbit and both interactive replies.
{
  const { beats } = await import('./src/laundry/lettering.js');
  const music = Object.create(Soundtrack.prototype);
  const notes = [], cues = [];
  music.note = (pitch, time, level, duration, instrument, pan) => {
    assert(Number.isFinite(pitch) && level > 0 && duration > 0 && Math.abs(pan) <= 1);
    notes.push({time, instrument});
  };
  music.tap = music.hiss = time => cues.push(time);
  music.glide = (time, duration, frequencies, level, from, to) => {
    assert(duration > 0 && level > 0 && Math.max(Math.abs(from), Math.abs(to)) <= 1);
    assert(frequencies.every(hz => Number.isFinite(hz) && hz > 0));
    cues.push(time);
  };
  for (const index of [laundry, jungle, circuit + laundry, circuit + jungle]) {
    notes.length = cues.length = 0;
    for (let i = -8; i < 80; i++) music.step(index * 120 + i, i * beat);
    assert(notes.some(n => n.time < 0) && notes.some(n => n.time > 22));
    if (biomeAt(index) === laundry) {
      for (const t of beats) assert(cues.some(cue => Math.abs(cue - t) < 1e-6));
    } else assert(notes.some(n => n.instrument === 'wire'));
    music.enabled = music.active = true;
    music.ctx = {currentTime: 1, state: 'running'};
    music.elapsed = index * SECONDS + 10;
    notes.length = 0;
    music.greeting(false);
    assert(notes.length >= 6 && notes.every(n => n.time >= 1 && n.time < 3));
  }
  console.log('Verified The Star Laundry lettering and foley, The Sleeping Court score and both wave replies');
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

// A battle stays consistent on rewind. A new plan must still launch
// stones from the sling, clear the train and sound the right impacts.
{
  const line = new Route(castle), {world, local} = castleFrame(line);
  assert(local(line.at(gate)).distanceTo(v(0, 0, bridge)) < 1e-7);
  assert(line.at(0).distanceTo(world(0, 0, 0)) > 320);
  const defenders = bowmen();
  assert(defenders.length >= 60 && ladders.length >= 12 && towers.length >= 2 && rams.length >= 3);
  const releaseTimes = new Set(), hits = new Set();
  function clear(p) {
    const q = world(p.x, p.y, p.z);
    assert(q.toArray().every(Number.isFinite));
    const rail = line.atZ(q.z);
    if (Math.abs(q.x - rail.x) > 9 || q.y > rail.y + 6 || q.y < rail.y - 1.4) return;
    const frame = line.frame(rail.s);
    assert(Math.abs(q.sub(frame.p).dot(frame.r)) > 3.6, 'Projectile crossed the train at ' + p.toArray());
  }
  for (let seed = 1; seed <= 12; seed++) {
    const plan = battlePlan(seed);
    assert.deepEqual(battlePlan(seed), plan);
    releaseTimes.add(plan.shots[0].fire);
    assert(plan.shots.some(s => s.heavy) && plan.shots.some(s => !s.heavy));
    for (const shot of plan.shots) {
      const {x, z, size, heavy, yaw, duration, fire, period} = shot;
      assert(period > duration && Math.abs(cycle(fire, shot)) < 1e-9);
      const base = v(x, pasture(x,z) - .151, z);
      const release = turn(cradle(heavy, lever(0, heavy)).multiplyScalar(size), yaw).add(base);
      for (let t = fire; t < SURFACE; t += period) {
        const {at, end} = stonePath(shot, base, t);
        hits.add(end.x);
        assert(at(0).distanceTo(release) < 1e-8 && at(duration).distanceTo(end) < 1e-8);
        assert(at(duration / 2).y > Math.max(release.y, end.y));
        for (let j = 0; j <= 60; j++) clear(at(j * duration / 60));
      }
    }
    for (const bow of defenders) {
      for (let t = plan.volleys[bow.bank] + bow.lag; t < SURFACE; t += plan.interval) {
        const arrow = arrowFlight(bow, t + .001, plan);
        assert(arrow.phase < .002 && arrow.travel < plan.interval);
        assert(arrow.at(0).y > bow.y && arrow.at(1).y < 0);
        for (let j = 0; j <= 40; j++) clear(arrow.at(j / 40));
      }
    }
    const cues = new Set();
    for (let i = 0; i < SURFACE / beat; i++) {
      siegeCues(plan, i, (kind, delay, j) => {
        assert(delay >= 0 && delay < beat);
        const t = i * beat + delay;
        if (kind === 'gate') {
          assert(ramStroke(t, j, plan).travel < .001);
          assert(ramStroke(t + .9, j, plan).travel > 3);
        } else if (kind !== 'bow') {
          const shot = plan.shots[j];
          assert(Math.abs(cycle(t, shot) - (kind === 'fling' ? 0 : shot.duration)) < 1e-8);
        }
        cues.add(kind);
      });
    }
    assert.deepEqual(cues, new Set(['gate', 'bow', 'fling', 'wall']));
  }
  assert(releaseTimes.size > 1 && hits.size > 100);
  console.log('Verified Kingsmere attack variations, siege engines, volleys, train clearance and sound cues');
}

// Exercise the animated siege using real geometry and instance buffers.
// Include the windmill on departure, where the camera swings towards the sails.
{
  const route = new Route(castle), models = new Map();
  const field = {
    view, route, seed: 42565 + castle * 124321, updaters: [],
    ground: new Rail3D.Group(), atmos: new Rail3D.Group(), put() {}, props: { put() {} },
    model(name, make) {
      if (!models.has(name)) models.set(name, make().geometry());
      return models.get(name);
    }
  };
  for (const stage of kingsmere(field)) {}
  const batches = [], mills = [];
  for (const root of [field.ground, field.atmos]) {
    root.updateMatrixWorld(true);
    root.traverse(node => {
      if (node.isInstancedMesh) batches.push(node);
      if (node.geometry === models.get('sails')) {
        mills.push(node.geometry.boundingSphere.clone().applyMatrix4(node.matrixWorld));
      }
    });
  }
  assert(mills.length > 0 && batches.length > 0);
  for (const aspect of [.45, 1, 16 / 9, 21 / 9]) {
    for (let j = -25; j <= 270; j++) {
      const state = timeline(castle * SECONDS + j / 10);
      follow(camera, route, state, aspect);
      for (const sails of mills) assert(sails.distanceToPoint(camera.position) > 2, 'Windmill crossed the lens');
      if (j % 20 !== 0) continue;
      view.keeperTarget = null;
      for (const update of field.updaters) update({ ...state, wave: .73 });
      assert.equal(!!view.keeperTarget, state.age < 23.7);
      for (const mesh of batches) {
        assert(mesh.count <= mesh.instanceMatrix.count);
        assert(mesh.instanceMatrix.array.subarray(0, 16 * mesh.count).every(Number.isFinite));
      }
    }
    field.replay();
  }
  console.log('Verified Kingsmere crowd buffers, castle interaction targets and windmill clearance');
}

// Reselecting the stop must change all five views, even at the end
// of a permutation. No group of live coals can overflow the light pool.
{
  const landmarks = new Set(), fires = new Set(), counts = new Set();
  let previous = emberPlan(0);
  for (let seed = 1; seed <= 512; seed++) {
    const plan = emberPlan(seed);
    const { districts, sites } = plan;
    assert.equal(new Set(districts).size, 5);
    districts.forEach((name, i) => {
      assert.notEqual(previous.districts[i], name);
      landmarks.add(name);
    });
    assert.equal(sites.filter(c => c.pier).length, 2);
    assert(sites.filter(c => Math.abs(c.x) < 16 && c.count).length >= 5);
    assert(sites.filter(c => Math.abs(c.x) >= 18 && Math.abs(c.x) < 35).length >= 2);
    assert(sites.filter(c => Math.abs(c.x) > 35 && c.count).length >= 4);
    assert(sites.some(c => c.x > 44) && sites.some(c => c.x < -35));
    if (plan.boat) {
      for (const site of sites.filter(c => c.s > 118 && c.s < 367)) {
        assert(sites.filter(c => c.s >= site.s && c.s < site.s + 138).length < fireCount);
      }
    }
    counts.add(sites.length);
    sites.forEach((c, j) => {
      assert(c.count >= 0 && c.count <= perFire);
      assert(Math.abs(c.x) > 9 && c.size > 0);
      if (j) assert(c.s > sites[j - 1].s + 8);
      if (j >= fireCount) assert(c.s - sites[j - fireCount].s >= 138);
      fires.add(c.kind);
    });
    previous = plan;
  }
  assert.equal(landmarks.size, 12);
  assert.equal(fires.size, 6);
  assert.equal(counts.size, 5);
  assert.deepEqual(emberPlan(512), previous);
  console.log('Verified 512 changing Last Fires layouts and their lighting budgets');
}

// Run the procedural street and its live lights on multiple visits.
// No loading of browser-only textures or rendering context is required.
for (const index of [embers, embers + circuit]) {
  const route = new Route(index), seed = 42565 + index * 124321;
  const vectors = count => ({ value: Array.from({ length: count }, () => new Rail3D.Vector4()) });
  const u = { hearths: vectors(fireCount), hems: vectors(fireCount * perFire), ashes: { value: new Rail3D.Vector4() } };
  const street = {
    seed, route, view: { ...view, u, terrain: view.surface }, updaters: [], models: new Map(),
    ground: new Rail3D.Group(), atmos: new Rail3D.Group(),
    model(key, make) {
      if (!this.models.has(key)) this.models.set(key, make().geometry());
      return this.models.get(key);
    },
    put(key, make, ...args) { this.props.put(this.model(key, make), ...args); },
    actor(key, make, position, scale, yaw) {
      const mesh = new Rail3D.Mesh(this.model(key, make), this.view.surface);
      mesh.position.copy(position);
      mesh.scale.setScalar(scale);
      mesh.rotation.y = yaw;
      this.ground.add(mesh);
      return mesh;
    }
  };
  street.props = new Instances(street.ground, view.surface);
  for (const stage of lastFires(street)) {}
  const camps = campsites(route, seed);
  const watchers = camps.reduce((n, c) => n + c.count, 0);
  assert(watchers >= 40 && camps.every(c => c.count <= perFire));
  let heads = 0;
  for (const [key, geometry] of street.models) {
    assert(geometry.attributes.position.array.every(Number.isFinite));
    if (!key.startsWith('cowl')) continue;
    const { ink } = geometry.attributes;
    let black = 0;
    for (let j = 0; j < ink.array.length; j += 4) {
      if (ink.array[j + 3] !== 128 + Math.round(hollow * 127)) continue;
      assert.equal(ink.array[j] + ink.array[j + 1] + ink.array[j + 2], 0);
      black++;
    }
    assert(black > 0);
    heads += street.ground.children.filter(m => m.geometry === geometry).length;
  }
  assert.equal(heads, watchers);
  const tick = (time, wave) => {
    const state = { ...timeline(index * SECONDS + time), wave };
    follow(camera, route, state, 16 / 9);
    for (const update of street.updaters) update(state);
    return state;
  };
  const particles = () => ({ count: 0, add(pt, ...values) {
    assert([...pt.toArray(), ...values].every(Number.isFinite));
    this.count++;
  } });
  for (let k = -25; k < 261; k++) {
    const state = tick(k / 10, 8);
    assert.equal(state.ashes.seed, seed);
    assert(u.ashes.value.toArray().every(Number.isFinite));
    if (k === 110) assert.equal(u.ashes.value.y, 1);
    const fires = camps.filter(c => c.s - state.s > -31 && c.s - state.s < 107);
    const lantern = state.ashes.boat && state.s > 149 && state.s < 260;
    assert.equal(u.hearths.value.filter(p => p.w > 0).length, fires.length + Number(lantern));
    assert([...u.hearths.value, ...u.hems.value].every(q => q.toArray().every(Number.isFinite)));
    const sparks = particles(), smoke = particles();
    street.particles(state, sparks, smoke);
    assert(sparks.count <= 540 && smoke.count <= 180);
    if (state.age >= 0 && state.age < 23.7) {
      assert(sparks.count > 0 && smoke.count > 0 && street.view.keeperTarget.length);
    }
  }
  const near = camps.find(c => c.count >= 4 && c.s > 100 && Math.abs(c.x) < 16);
  const when = near.s / SPEED;
  tick(when, 8);
  const target = street.view.keeperTarget.find(({ node }) => node.position.x === near.p.x && node.position.z === near.p.z);
  assert(target);
  const low = target.node.scale.y;
  const before = street.ground.children.map(m => m.quaternion.clone());
  tick(when, .95);
  assert(target.node.scale.y > low);
  assert(street.ground.children.some((m, j) => before[j].angleTo(m.quaternion) > .19));
  const far = camps.find(c => Math.abs(c.x) > 40 && !c.pier && c.s > 136 && c.s < 400);
  assert(far && far.p.y > 0);
  tick((far.s - 55) / SPEED, .95);
  assert(street.view.keeperTarget.some(({ node }) => node.position.x === far.p.x));
  console.log('Verified', camps.length, 'fires,', heads, 'dark hoods, particle budgets and camp greetings');
}

// The same surface anchors the track, loops, sunspots and ejection
// fronts. Test their actual buffers and clocks without a WebGL context.
{
  const line = new Route(sun);
  for (let s = -44; s <= 480; s += .5) {
    const p = line.at(s);
    // Allow for the rolling surface, the wave from a burst and the track.
    assert(p.y - solarFloor(p.x, p.z) > 8);
  }
  for (const arch of arches) {
    const field = magneticArch(line, ...arch);
    for (const p of [field(0), field(1)]) assert(p.y < solarFloor(p.x, p.z) - 4);
    assert(field(.5).y > line.at(arch[0]).y + 21);
  }
  const vector = () => new Rail3D.Vector4();
  const u = {
    flowMap: { value: null }, solar: { value: vector() }, flare: { value: v() }, ripple: { value: vector() },
    spots: { value: [] }, shock: { value: bursts.map(vector) },
    boil: { value: vector() }, swell: { value: vector() }, boilLight: { value: vector() }
  };
  const capMaterial = {}, sprayMaterial = {};
  const disk = {
    route: line, view: { camera, compileSun() {}, sunFX: { surface: { uniforms: u }, cap: capMaterial, spray: sprayMaterial } },
    updaters: [], seed: 42565 + sun * 124321, atmos: new Rail3D.Group()
  };
  for (const stage of photosphere(disk)) {}
  let bytes = 0, faces = 0;
  for (const { geometry: g } of disk.atmos.children) {
    if (!g) continue;
    for (const a of Object.values(g.attributes)) {
      assert(a.array.every(Number.isFinite));
      assert.equal(a.count, a.isInstancedBufferAttribute ? g.instanceCount : g.attributes.position.count);
      bytes += a.array.byteLength;
    }
    assert(g.index.array.every(k => k < g.attributes.position.count));
    bytes += g.index.array.byteLength;
    faces += g.index.count / 3 * (g.instanceCount || 1);
  }
  assert(bytes < 24 * 1024 * 1024 && faces < 500000);
  assert(u.flowMap.value?.isDataTexture);
  // The two flow components should vary across the map without jumps
  // between neighbouring samples, including across the repeat seam.
  const { image: { data, width, height }, wrapS, wrapT } = u.flowMap.value;
  assert.equal(wrapS, Rail3D.RepeatWrapping);
  assert.equal(wrapT, Rail3D.RepeatWrapping);
  for (const channel of [0, 1]) {
    let low = 255, high = 0, jump = 0;
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const k = 4 * (y * width + x) + channel;
      const a = data[k], right = data[k + (x + 1 === width ? 4 - 4 * width : 4)];
      const down = data[(k + 4 * width) % data.length];
      low = Math.min(low, a);
      high = Math.max(high, a);
      jump = Math.max(jump, Math.abs(a - right), Math.abs(a - down));
    }
    assert(high - low > 128 && jump < (high - low) / 4);
  }
  const tick = (age, wave = 8) => {
    const state = { ...timeline(sun * SECONDS + age), wave };
    follow(camera, line, state, 16 / 9);
    for (const update of disk.updaters) update(state);
    assert.equal(u.spots.value.length, bursts.length);
    assert([u.solar.value, u.ripple.value, u.boil.value, u.swell.value, ...u.shock.value].every(q => q.toArray().every(Number.isFinite)));
  };
  // A single dome and spray are reused at each site. Check their whole
  // cycle and seek backwards to catch state leaking between eruptions.
  const cap = disk.atmos.children.find(o => o.material === capMaterial);
  const drops = disk.atmos.children.find(o => o.material === sprayMaterial);
  const sites = boilSites(line);
  assert.equal(sites.length, 3);
  let end = 0;
  for (const {p, x, radius, height, rise, pop} of sites) {
    assert(pop - rise > end && pop < SURFACE);
    assert.equal(p.y, solarFloor(p.x, p.z));
    assert(radius > 12 && height > 15 && Math.abs(x) > radius + 4);
    tick(pop - rise / 2);
    assert(cap.visible && !drops.visible);
    assert(u.swell.value.y > .4 && u.swell.value.y < .6);
    tick(pop);
    assert.deepEqual(u.boil.value.toArray().slice(0, 3), [p.x, p.z, radius]);
    assert(Math.abs(u.boil.value.w) < 1e-6);
    assert.deepEqual(u.swell.value.toArray(), [height, 1, 1, 1]);
    assert(u.boilLight.value.w > 1 && u.boilLight.value.y > p.y);
    for (const aspect of [.45, 1, 16 / 9, 21 / 9]) {
      follow(camera, line, timeline(sun * SECONDS + pop), aspect);
      const center = p.clone().add(v(0, height * .56, 0)).project(camera);
      assert(Math.abs(center.x) < .78 && Math.abs(center.y) < .75 && Math.abs(center.z) < 1);
      assert.equal(Math.sign(center.x), Math.sign(x));
    }
    tick(pop + .28);
    assert(cap.visible && drops.visible);
    tick(pop + 1.36);
    assert(!cap.visible && drops.visible);
    end = pop + 2.66;
    tick(end);
    assert(!cap.visible && !drops.visible && u.swell.value.y === 0 && u.boilLight.value.w === 0);
    tick(pop - .05);
    assert(cap.visible && !drops.visible);
    tick(pop - rise - .01);
    assert(!cap.visible && !drops.visible);
  }
  for (const [i, {p, s, start, duration}] of activeRegions(line).entries()) {
    assert.equal(p.y, solarFloor(p.x, p.z));
    assert.equal(activity(start), 0);
    assert(activity(start + duration * .26) >= 1);
    tick(start + duration * .291);
    const flare = u.flare.value;
    assert(flare.x > 0 && flare.x < 1 && flare.y > 0 && flare.y < 1 && flare.z === 1);
    tick(start + duration * .45);
    const front = u.shock.value[i];
    assert.equal(front.x, p.x);
    assert.equal(front.y, p.z);
    assert(front.w > .9 && Math.abs(front.z - 216 * .45) < 1e-6);
    assert(disk.view.keeperTarget.length > 11 * arches.length);
    const spot = u.spots.value[i];
    assert.equal(spot.x, p.x);
    assert.equal(spot.y, p.z);
    const rail = line.at(s);
    assert(spot.z > 0 && 2 * spot.z < Math.hypot(spot.x - rail.x, spot.y - rail.z));
  }
  tick(13.4, .4);
  const wave = u.ripple.value.clone();
  tick(14.1, 1.1);
  assert(Math.hypot(wave.x - u.ripple.value.x, wave.y - u.ripple.value.y) < 1e-6);
  assert(u.ripple.value.z > wave.z && u.solar.value.z > 0);
  tick(16, 3);
  assert.equal(u.ripple.value.w, 0);
  assert.equal(u.solar.value.z, 0);
  console.log('Verified Sun track clearance, plasma loops, boils, eruption timing, waves and', faces, 'solar triangles');
}

// Check the independent rockets, lifting gear and vehicles at their actual
// contact times. Sampling between events catches clipping along the curves.
{
  const line = new Route(moon);
  for (const site of pads) {
    const when = site.launch || site.land, sign = site.launch ? 1 : -1;
    assert.equal(lunarFlight(site, when).height, 0);
    assert.equal(lunarFlight(site, when).gear, 1);
    assert.equal(lunarFlight(site, when - sign).power, 0);
    assert(lunarFlight(site, when + sign).height > 2);
    assert.equal(lunarFlight(site, when + sign * 4).gear, 0);
    for (const aspect of [.45, 1, 16 / 9, 21 / 9]) {
      follow(camera, line, timeline(moon * SECONDS + when), aspect);
      const body = v(site.x, 13 * site.size, -site.d).project(camera);
      assert(Math.abs(body.x) < .85 && Math.abs(body.y) < .65 && body.z < 1);
    }
  }
  const berth = v(building.x, apron + building.seat, -building.d);
  assert(liftCycle(seatTime - 1).load.y > berth.y + 3);
  assert(liftCycle(seatTime).load.equals(berth));
  assert(liftCycle(seatTime + 2).load.equals(berth));
  assert(liftCycle(seatTime + 2).lock.y > liftCycle(seatTime).lock.y);
  for (const car of drives) {
    assert(Math.abs(driveTime(car, car.a - 1) - car.a) < 1e-6);
    assert(Math.abs(driveTime(car, car.b + 1) - car.b) < 1e-6);
    assert(Math.abs(driveTime(car, car.at) - car.at) < 1e-6);
  }
  assert(trains.some(t => t.speed < 0) && trains.some(t => t.speed > 0));
  for (const train of trains) {
    const rail = alignment(train.line);
    const crossing = wagon(rail, train, train.pass, 0).p;
    const height = crossing.y - line.atZ(crossing.z).y;
    assert(train.line === freightLine ? height < -8 : height > 9);
    for (let i = 0; i < train.cars; i++) {
      const t = train.pass + wagonOffset(train, i) / Math.abs(train.speed);
      assert(wagon(rail, train, t, i).p.distanceTo(crossing) < .1);
      if (train.line === freightLine && i > 0) {
        const at = passingTime(rail, train, i, chute);
        assert(at > passingTime(rail, train, i - 1, chute));
        assert(wagon(rail, train, at, i).p.distanceTo(freightLine(chute)) < .02);
      }
    }
    for (let j = 0; j <= 240; j++) {
      for (let i = 1; i < train.cars; i++) {
        const a = wagon(rail, train, j / 10, i - 1), b = wagon(rail, train, j / 10, i);
        if (!a || !b) continue;
        const spacing = wagonOffset(train, i) - wagonOffset(train, i - 1);
        assert(Math.abs(a.p.distanceTo(b.p) - spacing) < .4);
      }
    }
  }
  for (const aspect of [.45, 1, 16 / 9, 21 / 9]) {
    for (let j = 90; j <= 160; j++) {
      const state = timeline(moon * SECONDS + j / 10);
      follow(camera, line, state, aspect);
      for (const wave of [.6, 1.1, 1.5, 2.3, 2.7]) {
        const {p, yaw, pitch, roll} = pilot(camera, state.age, wave);
        for (const {x, d, r} of gardens) {
          assert(p.distanceTo(v(x, apron + .12 * r, -d)) > r + 1.6, 'Pilot crossed a pressure dome');
        }
        if (wave >= 1 && wave <= 2) {
          const pose = new Rail3D.Matrix4().makeRotationFromEuler(new Rail3D.Euler(pitch, yaw, roll, 'YXZ'));
          for (const side of [-1, 1]) {
            const glove = v(1.62 * side, 1.355, .25).applyMatrix4(pose).add(p).project(camera);
            assert(Math.abs(glove.x) < 1, 'Waving hand out of frame');
          }
          p.project(camera);
          assert(Math.abs(p.x) < .85 && Math.abs(p.y) < .9 && p.z < 1);
        }
      }
    }
  }
  console.log('Verified Moonbase Selene landings, crane, rover travel, train crossings and pilot clearance');
}

// Exercise the actual model generator and the moving instance pools. The
// Moon has two separate render roots for opaque and translucent geometry.
{
  const route = new Route(moon), models = new Map(), batches = [];
  const ground = new Rail3D.Group(), atmos = new Rail3D.Group();
  const props = new Instances(ground, view.surface);
  const field = {
    route, ground, atmos, props, seed: 42565 + moon * 124321, updaters: [],
    view: {
      ...view, compileMoon() {}, moonFX: {exhaust: view.surface, glass: view.surface},
      u: {earthMap: {value: null}, engineLight: {value: new Rail3D.Vector4()}}
    },
    model(key, build) {
      if (!models.has(key)) models.set(key, build().geometry());
      return models.get(key);
    },
    put(key, build, ...args) { props.put(this.model(key, build), ...args); },
    actor(key, build, p, size = 1, yaw = 0) {
      const mesh = new Rail3D.Mesh(this.model(key, build), view.surface);
      mesh.position.copy(p);
      mesh.scale.setScalar(size);
      mesh.rotation.y = yaw;
      ground.add(mesh);
      return mesh;
    }
  };
  for (const stage of moonbase(field)) {}
  props.finish();
  const map = field.view.u.earthMap.value;
  assert(map.image.data.some(c => c === 255));
  for (const root of [ground, atmos]) root.traverse(node => {
    if (node.isInstancedMesh && node.userData.mobile) batches.push(node);
  });
  const particles = () => ({
    count: 0,
    add(p, ...args) {
      assert([p.x, p.y, p.z, ...args].every(Number.isFinite));
      this.count++;
    }
  });
  const tick = (age, wave) => {
    const state = {...timeline(moon * SECONDS + age), wave};
    follow(camera, route, state, 16 / 9);
    for (const update of field.updaters) update(state);
    for (const mesh of batches) {
      mesh.select?.({intersectsSphere(sphere) {
        assert([sphere.radius, ...sphere.center.toArray()].every(Number.isFinite));
        return true;
      }});
      assert(mesh.count <= mesh.instanceMatrix.count);
      assert(mesh.instanceMatrix.array.subarray(0, mesh.count * 16).every(Number.isFinite));
    }
    const lights = particles(), dust = particles();
    field.particles(state, lights, dust);
    assert(lights.count <= 700 && dust.count <= 224);
    return batches.reduce((n, mesh) => n + mesh.count, 0);
  };
  for (let j = -21; j <= 248; j++) tick(j / 10, j % 36 / 10);
  const still = tick(3.85, Infinity);
  assert(field.view.keeperTarget.some(target => models.get('ship0') === target.node.geometry));
  assert(tick(3.85, 1) > still);
  assert.equal(tick(3.85, Infinity), still);
  map.dispose();
  console.log('Verified Moonbase Selene interaction, particle limits and', batches.length, 'moving batches');
}

// All six services share their alignments with the rails and gates.
// Check the banked car frames, clearance and spacing through the bends.
{
  const { railMap, services, frame, level } = await import('./src/junction/map.js');
  const { timetable, carriage, openPetals } = await import('./src/junction/trips.js');
  const { gangplank } = await import('./src/junction/floris/petaldoors.js');
  const { freight, loading, landing, boom, jib, shoulder } = await import('./src/junction/basalt/freight.js');
  const route = new Route(junction), lines = railMap(), runs = timetable(lines);
  assert.deepEqual(new Set(runs.map(run => run.id)), new Set(Object.keys(services)));
  assert(frame(lines.halo, 0).u.y < 0 && frame(lines.halo, lines.halo.length / 2).u.y > 0);
  assert(lines.halo.at(0).distanceTo(lines.halo.at(lines.halo.length)) < 1e-7);
  for (const run of runs) {
    let seen = false;
    for (let j = -30; j <= 260; j++) {
      let previous;
      for (let i = 0; i < run.cars; i++) {
        const q = carriage(run, j / 10, i);
        if (!run.line.loop && (q.s < 0 || q.s > run.line.length)) continue;
        seen = true;
        assert(Math.abs(q.m.determinant() - 1) < 1e-7);
        assert(q.p.distanceTo(route.frame(-q.p.z).xyz(0, 2)) > 10);
        if (previous) {
          const gap = run.pitch + (i === 1 ? run.lead : 0);
          assert(Math.abs(previous.p.distanceTo(q.p) - gap) < .04 * gap);
          assert(previous.f.dot(q.f) > .8);
        }
        previous = q;
      }
    }
    assert(seen);
  }
  const flower = runs.find(run => run.id === 'bloom');
  const beetle = runs.find(run => run.id === 'march');
  assert(Math.abs(gangplank(8) - level) < .03);
  for (let i = 1; i < flower.cars; i++) {
    assert.equal(openPetals(10, i), 1);
    for (let t = 0; t < 24; t += .05) {
      if (openPetals(t, i)) assert(Math.abs(flower.position(t) - flower.position(10)) < .01);
    }
  }
  for (let t = loading; t <= landing; t += .013) {
    assert.equal(beetle.position(t), beetle.position(loading));
    for (const inward of [true, false]) {
      const { claw, elbow, center } = freight(t, inward);
      assert(Math.abs(elbow.distanceTo(shoulder) - boom) < 1e-6);
      assert(Math.abs(elbow.distanceTo(claw) - jib) < 1e-6);
      assert(center.y >= level);
    }
  }
  console.log('Verified Elsewhere Junction guideways, boarding ramps and luggage cranes');
}

// The cast changes each circuit. Their tickets must still identify a
// single traveller, and the moving queues must stay on their islands.
{
  const { lip, edge } = await import('./src/junction/map.js');
  const { travelers } = await import('./src/junction/passengers/costumes.js');
  const { passengers } = await import('./src/junction/passengers/visitors.js');
  const { location } = await import('./src/junction/passengers/passages.js');
  const { hail } = await import('./src/junction/hello.js');
  const casts = new Set();
  for (let lap = 0; lap < 8; lap++) {
    const seed = 42565 + (junction + circuit * lap) * 124321;
    const people = passengers(seed);
    casts.add(people.map(p => p.kind).join(','));
    assert.deepEqual(new Set(people.map(p => p.kind)), new Set(Object.keys(travelers)));
    assert.equal(new Set(people.map(p => p.ticket)).size, people.length);
    assert.deepEqual(people, passengers(seed));
    for (const actor of people) {
      if (actor.outer || actor.bridge) continue;
      for (const t of [0, 7.8, 12, 18, 24]) {
        const { p, speed } = location(actor, t);
        assert(Math.abs(p.x) > lip + 1 && Math.abs(p.x) < edge);
        assert(speed >= 0 && speed < 3);
      }
    }
  }
  assert.equal(casts.size, 8);
  // Further waves while a letter or a flock is in flight should leave
  // it airborne. The signature persists when a new passenger answers.
  const send = (prev, t, ticket) => hail(prev, junction * SECONDS + t, {ticket});
  let answer = send(null, -.25, 0);
  assert.equal(answer.ticket, 0);
  assert.deepEqual(answer.mail, [-.25, null]);
  answer = send(answer, 1, 3);
  assert.equal(answer.ticket, 3);
  assert.deepEqual(answer.mail, [-.25, null]);
  answer = send(answer, 3.5);
  assert.deepEqual(send(answer, 4).mail, [null, 3.5]);
  answer = send(answer, 14.5);
  assert.deepEqual(answer.mail, [null, null]);
  assert.equal(send(answer, 16.75).sign, 14.5);
  answer = send(answer, 19.5);
  assert.equal(send(answer, 21).flock, 19.5);
  assert.equal(send(answer, 23).flock, 23);
  console.log('Verified', casts.size, 'Junction casts, tickets and overlapping greetings');
}

// Check the punch against its actual ticket, the board mouths against
// the spoken notes, and the interactive replies in both stereo channels.
{
  const { conduct, punch, ring, go } = await import('./src/junction/sol/cues.js');
  const { check } = await import('./src/junction/sol/check.js');
  const { pivot } = await import('./src/junction/sol/punch.js');
  const { mark } = await import('./src/junction/sol/pass.js');
  const { shutter } = await import('./src/junction/photograph/shutter.js');
  const { boards, announcing } = await import('./src/junction/terminal/announcements.js');
  const { greetings } = await import('./src/junction/replies.js');
  const { ticket, beak, fish } = check(conduct(punch));
  const stamp = v(mark).applyMatrix4(ticket);
  assert(stamp.distanceTo(v(-pivot).applyMatrix4(beak)) < 1e-6);
  assert(stamp.distanceTo(v().applyMatrix4(fish)) < 1e-6);
  const music = Object.create(Soundtrack.prototype), events = [];
  const pans = {note: 5, tap: 3, catchPlate: 3, bell: 3, glide: 4, hiss: 4};
  for (const [kind, pan] of Object.entries(pans)) {
    music[kind] = (...args) => {
      const time = args[kind === 'note' ? 1 : 0];
      assert(Number.isFinite(time) && Math.abs(args[pan]) <= 1);
      if (kind === 'glide') assert(Math.abs(args[5]) <= 1 && args[2].every(n => n > 0));
      if (kind === 'note') assert(Number.isFinite(args[0]) && args[3] > 0);
      events.push({kind, time, args});
    };
  }
  for (let i = -8; i < 80; i++) music.step(junction * 120 + i, i * beat);
  const at = (type, t) => events.filter(e => e.kind === type && Math.abs(e.time - t) < 1e-6);
  for (const time of [punch, go, shutter]) assert.equal(at('catchPlate', time).length, 1);
  assert.equal(at('bell', ring).length, 1);
  for (const board of boards) {
    for (const [delay, duration, pitch] of board.words) {
      const t = board.time + delay;
      assert(announcing(board, t + duration / 2).open > 0);
      assert(at('note', t).some(e => e.args[0] === pitch && e.args[3] === duration));
    }
  }
  Object.assign(music, {enabled: true, active: true, ctx: {state: 'running', currentTime: 0}});
  for (const side of [-.87, .87]) {
    const phrases = new Set();
    music.elapsed = junction * SECONDS + 10;
    for (const voice of Object.keys(greetings)) {
      events.length = 0;
      music.greeting(false, voice, side);
      assert(events.length > 0);
      phrases.add(JSON.stringify(events));
    }
    assert.equal(phrases.size, Object.keys(greetings).length);
  }
  console.log('Verified Elsewhere Junction score, ticket punch, announcements and', Object.keys(greetings).length, 'replies');
}

// Render selection is shared between the eye, reflections, the rolling
// shadow map and an instant camera inside the scene. Exercise the actual
// geometry generator, including the colour attributes on the crowds.
{
  const { elsewhere } = await import('./src/junction.js');
  const { greetings } = await import('./src/junction/replies.js');
  const { hail, focus } = await import('./src/junction/hello.js');
  const { opening, departure } = await import('./src/junction/views/replay.js');
  const { shutter, reply, passenger, studio: tripod } = await import('./src/junction/photograph/shutter.js');
  const { punch } = await import('./src/junction/sol/cues.js');
  const { sneeze } = await import('./src/junction/vela/vela.js');
  const route = new Route(junction), models = new Map(), batches = [], voices = new Set();
  const ground = new Rail3D.Group(), atmos = new Rail3D.Group();
  const props = new Instances(ground, view.surface);
  const fx = {
    print: {uniforms: {develop: {value: 0}, shot: {value: null}}},
    thread: {uniforms: {span: {value: new Rail3D.Vector2()}}},
    gate: {uniforms: {flow: {value: v()}}}
  };
  const station = {
    route, ground, atmos, props, seed: 42565 + junction * 124321, updaters: [],
    view: {...view, compileJunction() {}, junctionFX: new Proxy(fx, {get: (o, k) => o[k] ?? view.surface})},
    model(key, build) {
      if (!models.has(key)) models.set(key, build().geometry());
      return models.get(key);
    }
  };
  for (const stage of elsewhere(station)) {}
  props.finish();
  for (const root of [ground, atmos]) root.traverse(mesh => {
    if (!mesh.isMesh) return;
    if (mesh.isInstancedMesh) batches.push(mesh);
    const g = mesh.geometry;
    for (const attr of Object.values(g.attributes)) assert(attr.array.every(Number.isFinite));
    assert(g.index.array.every(i => i < g.attributes.position.count));
  });
  const all = {intersectsSphere(s) {
    assert([s.radius, ...s.center.toArray()].every(Number.isFinite));
    return true;
  }};
  const pool = () => ({count: 0, add(p, ...args) {
    assert([p.x, p.y, p.z, ...args].every(Number.isFinite));
    this.count++;
  }});
  function tick(t, aspect, answer, mode) {
    const state = timeline(junction * SECONDS + t);
    state.hail = answer;
    state.wave = answer ? t - answer.age : Infinity;
    if (mode) assert(station.stationView(mode, state, aspect));
    else follow(camera, route, state, aspect);
    camera.updateMatrixWorld();
    for (const update of station.updaters) update(state);
    for (const {node, radius, voice} of station.view.keeperTarget) {
      assert(node.matrixWorld.elements.every(Number.isFinite) && radius > 0);
      assert(Object.hasOwn(greetings, voice));
      voices.add(voice);
    }
    const lights = pool(), dust = pool();
    station.particles(state, lights, dust);
    assert(lights.count <= 700 && dust.count <= 224);
    for (const pass of ['shadow', 'mirror', 'eye']) {
      const test = pass === 'shadow' && ground.userData.casters ? ground.userData.casters(all) : all;
      for (const mesh of batches) {
        mesh.select(test, camera.position, 723, pass);
        const n = mesh.count, colors = mesh.geometry.attributes.palette;
        assert(n <= mesh.instanceMatrix.count);
        assert(mesh.instanceMatrix.array.subarray(0, n * 16).every(Number.isFinite));
        if (colors) assert(colors.array.subarray(0, n * 3).every((c, i) => c >= (i % 3 === 2 ? 1 : 0) && c <= 0xffffff));
      }
    }
    return state;
  }
  let answer, contact = {};
  for (let j = -30; j <= 265; j++) {
    if ((j + 32) % 16 === 2) answer = hail(answer, junction * SECONDS + j / 10, contact);
    tick(j / 10, j % 2 ? 16 / 9 : .45, answer);
    const targets = station.view.keeperTarget;
    const pick = targets.find(q => Number.isInteger(q.ticket)) ?? targets.find(q => q.ticket);
    contact = {ticket: pick?.ticket, pan: -.5, rise: .2};
  }
  assert.deepEqual(voices, new Set(Object.keys(greetings)));
  function inFrame(q) {
    const p = v(0, q.y).applyMatrix4(q.node.matrixWorld).project(camera);
    return Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)) <= 1;
  }
  // Keep platform cues in view as the Express passes at speed. The
  // photographer should be beside the passenger at the instant of exposure.
  const seat = passenger(route, timeline(junction * SECONDS + shutter).s);
  assert(Math.abs(tripod.z - seat.z) < .6);
  for (const aspect of [.45, 1, 4 / 3, 16 / 9]) {
    for (const [t, voice] of [[punch, 'punch'], [shutter, 'crab'], [sneeze, 'vela'], [sneeze + .65, 'stars']]) {
      tick(t, aspect);
      assert(station.view.keeperTarget.some(q => q.voice === voice && inFrame(q)),
        'Lost sight of ' + voice + ' on the main ride at ' + aspect);
    }
  }
  // A replay follows the same actors and clock as the regular ride. Check
  // every camera move, including a portrait crop and the final handoff.
  const tours = {
    trains: [
      [-3.41, 'orbit'], [-1.1, 'orbit'], [.47, 'pelago'], [2.47, 'vespa'],
      [3.81, 'post'], [5.63, 'floris'], [7.38, 'seed'], [9.33, 'scarab'],
      [10.81, 'regent'], [12.45, 'fish'], [14.82, 'chest'], [18.49, 'chest'],
      [19.96, 'kite'], [22.16, 'kite'], [24.42, 'portal']
    ],
    locals: [
      [-3.37, 'atlas'], [-1.03, 'cab'], [.38, 'bags'], [2.07, 'village'],
      [4.38, 'horn'], [5.58, 'bell'], [7.31, 'speaker'], [9.63, 'letter'],
      [11.14, 'sol'], [13.41, 'vela'], [15.16, 'crab'], [15.87, 'stars'],
      [16.45, 'vela'], [17.92, 'stars'], [18.94, 'chorus'], [20.6, 'express'],
      [22.26, 'kite'], [24.96, 'express']
    ]
  };
  assert(!station.stationView('', {age: 1}, 1));
  assert(!station.stationView('unknown', {age: 1}, 1));
  for (const [mode, samples] of Object.entries(tours)) {
    assert(!station.stationView(mode, {age: opening - .01}, 1));
    assert(!station.stationView(mode, {age: departure}, 1));
    for (const aspect of [.45, 1, 16 / 9, 2.4]) {
      for (let i = 0; i < (departure - opening) * 30; i++) {
        const state = timeline(junction * SECONDS + opening + i / 30);
        state.wave = Infinity;
        assert(station.stationView(mode, state, aspect));
        assert(Object.hasOwn(greetings, state.stationVoice));
        assert(camera.matrixWorldInverse.elements.every(Number.isFinite));
        assert(camera.projectionMatrix.elements.every(Number.isFinite));
        assert(Math.abs(camera.quaternion.length() - 1) < 1e-6);
        assert(camera.fov > 25 && camera.fov < 120 && camera.aspect === aspect);
      }
      if (aspect === 1 || aspect === 2.4) continue;
      // Pressing W in each shot must reach a subject actually in frame.
      // A crowd portrait follows the featured passenger by ticket even
      // when a second member of the same species crosses behind them.
      for (const [t, voice] of samples) {
        const state = tick(t, aspect, null, mode);
        assert.equal(state.stationVoice, voice);
        const contact = focus(voice, station.view, state.stationPortrait);
        if (state.stationPortrait != null) assert.equal(contact.ticket, state.stationPortrait);
        assert(station.view.keeperTarget.some(q => q.voice === voice && q.ticket === contact.ticket && inFrame(q)),
          mode + ' ' + t + ' ' + voice + ' at ' + aspect);
        tick(t + .27, aspect, hail(null, state.t, contact), mode);
      }
    }
  }
  console.log('Verified both Junction tours and greetings in all', tours.trains.length + tours.locals.length, 'shots');
  // The flash must not be photographed, and neither the offscreen
  // buffer nor the previous visitor's picture survives a replay.
  const picture = ground.userData.picture, film = fx.print.uniforms;
  let takes = 0, buffer = null;
  const studio = {
    select() {}, u: {useMirror: {value: 1}},
    renderer: {
      getRenderTarget: () => buffer,
      setRenderTarget: target => { buffer = target; },
      render() { assert(buffer?.isWebGLRenderTarget); takes++; }
    }
  };
  assert(!picture.due(tick(shutter - .25, 1)));
  assert(picture.due(tick(shutter, 1)));
  assert.equal(ground.userData.casters, null);
  picture.expose(studio, tick(reply, 1));
  assert.equal(takes, 0);
  for (const dt of [.2, .3, .7]) picture.expose(studio, tick(reply + dt, 1));
  assert.equal(takes, 1);
  assert.equal(buffer, null);
  assert.equal(studio.u.useMirror.value, 1);
  assert(film.shot.value?.isTexture && film.develop.value === 1);
  picture.expose(studio, tick(0, 1));
  picture.expose(studio, tick(shutter, 1));
  assert.equal(takes, 2);
  picture.release();
  assert.equal(film.shot.value, null);
  console.log('Verified Elsewhere Junction meshes, targets, particles and', batches.length, 'instance batches');
}

// Run the real drawing callbacks in Node. The recorder checks coordinates
// and saved transforms, leaving pixel comparisons to the browser.
{
  const { starLaundry } = await import('./src/laundry.js');
  const { sleepingCourt } = await import('./src/jungle.js');
  const { disposeTree } = await import('./src/math.js');
  const { gates } = await import('./src/jungle/temple.js');
  const { crew } = await import('./src/laundry/company.js');
  const { beats } = await import('./src/laundry/lettering.js');
  const { swing } = await import('./src/jungle/gibbons.js');
  function coordinates(...args) { assert(args.every(Number.isFinite)); }
  const stack = [];
  let impressions = 0;
  const context = {
    globalAlpha: 1,
    save() { stack.push(this.globalAlpha); },
    restore() { assert(stack.length); this.globalAlpha = stack.pop(); },
    beginPath() {}, clip() {}, fill() { impressions++; }, stroke() { impressions++; },
    rect: coordinates, translate: coordinates, scale: coordinates, rotate: coordinates, transform: coordinates,
    moveTo: coordinates, lineTo: coordinates, arc: coordinates, bezierCurveTo: coordinates, quadraticCurveTo: coordinates,
    createLinearGradient(...args) {
      coordinates(...args);
      return { addColorStop(at, color) { assert(at >= 0 && at <= 1 && color); } };
    }
  };
  function build(land, generate) {
    impressions = 0;
    globalThis.Path2D = class {
      constructor(d = '') { assert(!/undefined|NaN|Infinity/.test(d)); }
      ellipse = coordinates;
      moveTo = coordinates;
      quadraticCurveTo = coordinates;
    };
    globalThis.document = {createElement(tag) {
      assert.equal(tag, 'canvas');
      return {getContext(type) { assert.equal(type, '2d'); return context; }};
    }};
    try {
      for (const step of generate(land)) {}
    } finally {
      delete globalThis.document;
      delete globalThis.Path2D;
    }
    assert(impressions > 10000 && !stack.length);
    land.props.finish();
  }
  function paint(index, generate, tile = false) {
    const ground = new Rail3D.Group(), atmos = new Rail3D.Group(), route = new Route(index);
    const props = new Instances(ground, view.surface);
    const models = new Map(), updaters = [];
    const land = {
      route, ground, atmos, props, models, updaters, level: -2.3, seed: 42565 + index * 124321,
      view: {...view, tile, u: {grain: {}, resolution: {value: {x: 720, y: 480}}}},
      clear(x, z) { return .874 * Math.abs(x - route.atZ(z).x); },
      model(key, fn) {
        if (!models.has(key)) models.set(key, fn().geometry());
        return models.get(key);
      },
      put(key, fn, p, ...args) { props.put(this.model(key, fn), p, ...args); }
    };
    build(land, generate);
    const textures = new Set(), prints = [], batches = [], seen = new Set();
    for (const tree of [ground, atmos]) tree.traverse(o => {
      if (o.material?.uniforms?.art) {
        prints.push(o);
        textures.add(o.material.uniforms.art.value);
      }
      if (o.isInstancedMesh) batches.push(o);
      const g = o.geometry;
      if (!g || seen.has(g)) return;
      seen.add(g);
      for (const a of Object.values(g.attributes)) assert(a.array.every(Number.isFinite));
      assert(!g.index || g.index.array.every(k => k < g.attributes.position.count));
    });
    assert.equal(textures.size, 1);
    const [atlas] = textures;
    assert(atlas.premultiplyAlpha && atlas.image.width <= 4096 && atlas.image.height <= 4096);
    if (tile) assert(Math.max(atlas.image.width, atlas.image.height) <= 1600);
    let disposed = 0;
    atlas.addEventListener('dispose', () => disposed++);
    function tick(t, wave = Infinity) {
      const state = timeline(index * SECONDS + t);
      state.wave = wave;
      land.view.keeperTarget = null;
      for (const update of updaters) update(state);
      ground.updateMatrixWorld(true);
      atmos.updateMatrixWorld(true);
      return state;
    }
    function release() {
      // A restored context can upload these same meshes again. Releasing
      // the old GPU copy must leave ownership intact for the final exit.
      prints[0].material.dispose();
      assert.equal(disposed, 1);
      ground.userData.printed?.dispose();
      disposeTree(ground);
      disposeTree(atmos);
      assert.equal(disposed, 2);
    }
    return {land, prints, batches, tick, release};
  }
  for (const index of [laundry, laundry + circuit]) {
    const {land, prints, tick, release} = paint(index, starLaundry, index >= circuit);
    assert.equal(prints.length, 1);
    const g = prints[0].geometry, buffer = g.attributes.position.data;
    let peak = 0;
    function cards() {
      const n = g.drawRange.count / 6;
      assert(n > 0 && n * 4 <= buffer.count);
      assert(buffer.array.subarray(0, n * 32).every(Number.isFinite));
      peak = Math.max(peak, n);
      return n;
    }
    for (let i = -14; i < 135; i++) {
      const t = i / 5;
      tick(t, (i + 16) % 16 / 5);
      cards();
      if (t > 24.4) assert.equal(land.view.keeperTarget, null);
    }
    for (const [i, {x,d}] of crew.entries()) {
      tick(beats[i] + .36);
      const targets = land.view.keeperTarget;
      assert(targets.some(({node}) => Math.abs(node.position.x - x) < 1 && Math.abs(node.position.z + d) < 1));
      const n = cards();
      tick(beats[i] + .36, 1);
      assert(cards() > n);
    }
    const page = land.ground.userData.printed;
    let target, draws = 0;
    const stage = {
      ...land.view, renderer: {
        setRenderTarget(t) { target = t; },
        render() { assert.equal(target, null); draws++; }
      }
    };
    assert(!page.start(stage, tick(-3.2)));
    assert(page.start(stage, tick(8)));
    assert.equal(target.width, 720);
    page.finish(stage);
    assert.equal(draws, 1);
    assert(!page.start(stage, tick(26.5)));
    release();
    console.log('Verified The Star Laundry artwork, four character cues, star shower and paper pass with', peak, 'prints');
  }
  const {land, tick, prints, batches, release} = paint(jungle, sleepingCourt);
  assert(land.faces.length >= 25 && prints.length > 25);
  const gateway = land.models.get('causeway gate').attributes.position;
  for (let i = 0; i < gateway.count; i++) {
    if (Math.abs(gateway.getX(i)) < 3) assert(gateway.getY(i) > 9);
  }
  const pair = batches.filter(o => o.parent === land.atmos);
  assert.equal(pair.length, 2);
  const arch = land.route.frame(gates[0]).p;
  for (const pass of ['eye', 'shadow', 'mirror', 'bake']) {
    const frustum = {intersectsSphere: sphere => Number.isFinite(sphere.radius)};
    for (const group of batches) group.select?.(frustum, arch, 295, pass);
    const [far, near] = land.reliefs.map(g => batches.find(b => b.geometry === g));
    assert(far.count > 0);
    assert.equal(near.count > 0, pass === 'eye');
  }
  const seenGibbons = new Set(), seenElephants = new Set();
  for (let i = -24; i < 261; i++) {
    const t = i / 10, wave = t - 8;
    const state = tick(t, wave);
    for (const b of batches) {
      assert(b.count >= 0 && b.count <= b.instanceMatrix.count);
      if (b.userData.mobile) assert(b.instanceMatrix.array.every(Number.isFinite));
    }
    assert.equal(pair[0].count, pair[1].count);
    if (wave < 0 || wave > 3.5) assert.equal(pair[0].count, 0);
    if (wave > 1 && wave < 2) assert.equal(pair[0].count, 118);
    if (t > 24.54) assert.equal(land.view.keeperTarget, null);
    for (const {node, s} of land.view.keeperTarget ?? []) {
      assert(node.visible && node.parent.visible);
      if (node.parent === land.atmos) {
        assert(Math.abs(state.s - s) < 190);
      } else if (node.parent === land.ground) {
        seenElephants.add(node);
      } else {
        seenGibbons.add(node.parent);
        for (const joint of node.parent.children) {
          assert(joint.matrixWorld.elements.every(Number.isFinite));
          assert(joint.matrixWorld.elements[13] > 7, 'Gibbon dropped into train clearance');
        }
      }
    }
  }
  assert.equal(seenElephants.size, 6);
  assert.equal(seenGibbons.size, 2);
  for (const k of [0,1]) {
    let last;
    for (let i = -240; i <= 240; i++) {
      const {hand} = swing(i / 120, k, 1);
      assert(hand.some(p => Math.abs(p.y) < 1e-6 && Math.abs(p.z) < 1e-6));
      if (last) {
        assert(hand.some((p,j) => p.distanceTo(last[j]) < 1e-6));
        assert(hand.every((p,j) => p.distanceTo(last[j]) < .2));
      }
      last = hand;
    }
  }
  release();
  console.log('Verified The Sleeping Court gates, face carvings, gibbon grips, butterfly greeting and', batches.length, 'instance batches');
}

// The cart hoist, drum strokes and offerings all use seconds on the
// railway clock. Check the off-beat cues as well as the downbeats.
{
  const {waterfalls, blows, lowered, drums, votives, firstLight, awakening} = await import('./src/caverns/cues.js');
  const {salute} = await import('./src/caverns/procession.js');
  const music = Object.create(Soundtrack.prototype);
  const taps = [], notes = [];
  music.note = (pitch, t, level, length, type, side) => {
    assert(Number.isFinite(pitch + t) && level > 0 && length > 0 && Math.abs(side) <= 1);
    notes.push({t, type, side});
  };
  music.tap = t => taps.push(t);
  music.hiss = () => {};
  music.glide = (t, length, tones) => assert(length > 0 && tones.every(hz => Number.isFinite(hz) && hz > 0));
  for (const i of [caverns, caverns + circuit]) {
    taps.length = notes.length = 0;
    for (let j = -8; j < 80; j++) music.step(i * 120 + j, j * beat);
    for (const cue of [...blows, lowered, ...drums, awakening]) {
      assert.equal(taps.filter(t => Math.abs(t - cue) < 1e-6).length, 1, 'Cavern percussion at ' + cue);
    }
    for (const gift of votives) {
      assert(notes.some(({t, type}) => type === 'pipe' && Math.abs(t - firstLight(...gift)) < 1e-6));
    }
    for (const [s, x] of waterfalls) {
      const start = (s - 18) / SPEED;
      assert(notes.some(({t, side, type}) => typeof type === 'function' &&
        Math.abs(t - start) < 1e-6 && Math.sign(side) === Math.sign(x)));
    }
    assert(notes.some(({type, t}) => typeof type === 'function' && Math.abs(t - 48 * beat) < 1e-6));
    assert(notes.some(({t}) => t < 0) && notes.some(({t}) => t > 22));
    assert(salute(17.76, 0, 0) > salute(17.76, 1, 0));
    music.enabled = music.active = true;
    music.ctx = {currentTime: 1, state: 'running'};
    for (const age of [1.44, 9.77, 19.13]) {
      notes.length = 0;
      music.elapsed = i * SECONDS + age;
      music.greeting(false);
      assert(notes.length >= 6 && notes.every(({t}) => t > 1 && t < 3));
    }
  }
  console.log('Verified Glimmergill Caverns waterfalls, hammer, hoist, offerings, drums, choir and all three greetings');
}

// Build a full-size grotto and a fresh, reduced gallery version. Walk
// the main right of way, then animate every work shift with repeated
// greetings, including the busiest moment of the lantern procession.
{
  const {glimmergill} = await import('./src/caverns.js');
  const {disposeTree} = await import('./src/math.js');
  const {lamps} = await import('./src/caverns/light.js');
  const {courierLine} = await import('./src/caverns/carts.js');
  const {bounds} = await import('./src/caverns/stone.js');
  const {Raycaster} = await import('three');
  function particles() {
    return {count: 0, add(p, w, h, color, alpha) {
      assert(Number.isFinite(p.x + p.y + p.z + w + h + color + alpha));
      assert(w >= 0 && h >= 0 && alpha >= 0);
      this.count++;
    }};
  }
  for (const index of [caverns, caverns + circuit]) {
    const route = new Route(index), ground = new Rail3D.Group(), atmos = new Rail3D.Group();
    const props = new Instances(ground, view.surface);
    const stone = new Rail3D.MeshBasicMaterial({side: Rail3D.DoubleSide});
    const u = {
      eye: {value: camera.position},
      lamps: {value: Array.from({length: lamps}, () => new Rail3D.Vector4())},
      lampTint: {value: Array.from({length: lamps}, () => v())},
      vigil: {value: new Rail3D.Vector4()}
    };
    const land = {
      route, ground, atmos, props, models: new Map(), updaters: [], seed: 42565 + index * 124321,
      level: -1.85, view: {...view, u, terrain: stone, flowstone: view.surface, compileCaverns() {}},
      put(key, build, p, ...args) {
        if (!this.models.has(key)) this.models.set(key, build().geometry());
        props.put(this.models.get(key), p, ...args);
      }
    };
    const tile = Shape.tile;
    try {
      Shape.tile = index >= circuit;
      for (const step of glimmergill(land)) {}
      props.finish();
    } finally { Shape.tile = tile; }
    for (const tree of [ground, atmos]) {
      tree.updateMatrixWorld(true);
      tree.traverse(o => {
        const g = o.geometry;
        if (!g) return;
        for (const a of Object.values(g.attributes)) assert(a.array.every(Number.isFinite));
        assert(!g.index || g.index.array.every(i => i < g.attributes.position.count));
      });
    }
    assert([42, 207, 365].every(s => bounds(s).height > 32));
    assert([129, 283].every(s => bounds(s).height < 21 && bounds(s).half < 18));
    // The camera is higher and farther back in orbit. It must still
    // see the carriage as it passes under both lips of the vault.
    const walls = ground.children.filter(o => o.material === stone);
    const ray = new Raycaster();
    assert(walls.length > 0);
    for (const aspect of [9 / 20, 16 / 9]) {
      for (const start of [-3.65, 24.36]) for (let k = 0; k < 36; k++) {
        const state = timeline(index * SECONDS + start + k * .09);
        follow(camera, route, state, aspect);
        const toCoach = route.frame(state.s + .6).xyz(0, 2.977).sub(camera.position);
        ray.far = toCoach.length();
        ray.set(camera.position, toCoach.normalize());
        assert.equal(ray.intersectObjects(walls, false).length, 0, 'Rock obscures train at ' + state.age);
      }
    }
    for (let s = 200; s <= 271; s += .5) {
      const p = courierLine(route, s);
      assert(p.distanceTo(courierLine(route, s + .5)) < .96);
      assert(Math.abs(p.x - route.atZ(p.z).x) > 6);
    }
    const m = new Rail3D.Matrix4(), p = v();
    const all = {intersectsSphere: () => true};
    for (const mesh of ground.children) {
      if (!mesh.geometry || mesh.userData.mobile) continue;
      const a = mesh.geometry.attributes.position;
      for (const s of mesh.isInstancedMesh ? [15, 214, 419] : [0]) {
        mesh.select?.(all, route.at(s), 3000, 'eye');
        for (let j = 0; j < (mesh.count ?? 1); j++) {
          if (mesh.isInstancedMesh) mesh.getMatrixAt(j, m);
          else m.copy(mesh.matrixWorld);
          for (let k = 0; k < a.count; k++) {
            p.fromBufferAttribute(a, k).applyMatrix4(m);
            if (p.y < 0 || p.y >= 8.4 || p.z > 86 || p.z < -483) continue;
            assert(Math.abs(p.x - route.atZ(p.z).x) > 2.4, 'Obstruction above the cavern rails');
          }
        }
      }
    }
    const lights = particles(), mist = particles(), times = new Set();
    const tick = (t, wave) => {
      const state = timeline(index * SECONDS + t);
      follow(camera, route, state, 16 / 9);
      state.wave = wave;
      for (const update of land.updaters) update(state);
      lights.count = mist.count = 0;
      land.particles(state, lights, mist);
      assert(lights.count <= 540 && mist.count <= 162);
      assert(u.vigil.value.toArray().every(Number.isFinite));
      let count = 0;
      for (const mesh of land.cast.meshes) {
        assert(mesh.count <= mesh.instanceMatrix.count);
        assert(mesh.instanceMatrix.array.subarray(0, mesh.count * 16).every(Number.isFinite));
        // Even a small falling drop can fill the screen on the bends.
        for (let j = 0; j < mesh.count; j++) {
          p.fromArray(mesh.instanceMatrix.array, j * 16 + 12);
          assert(p.distanceToSquared(camera.position) > 1.5 ** 2, 'Moving object too close to lens at ' + t);
        }
        count += mesh.count;
      }
      if (t >= 0 && t < 24 && land.view.keeperTarget?.length) times.add(Math.floor(t / 8));
      return count;
    };
    for (let i = -30; i <= 270; i++) tick(i / 10, (i + 30) % 29 / 10);
    assert.equal(times.size, 3);
    for (const t of [.53, 8.368, 18.5, 22.685]) {
      const still = tick(t, Infinity), greeting = tick(t, 1.061);
      assert(greeting > still && u.vigil.value.w > .99);
    }
    disposeTree(ground); disposeTree(atmos);
    stone.dispose();
    console.log('Verified Glimmergill Caverns clearance, entrance and exit views, interaction targets, particles and', land.cast.meshes.length, 'moving batches');
  }
}

// Check the four-bar dimensions, including reversals at both ends of
// the sucker rod's stroke. The polished rod must stay inside the gland.
{
  const {pumpPose, leases} = await import('./src/oilfield/pump.js');
  const {principal, hoist, discovery} = await import('./src/oilfield/derrick.js');
  const {strike, stream, pressure} = await import('./src/oilfield/gusher.js');
  const {truckAt} = await import('./src/oilfield/truck.js');
  const {flareSites, flash} = await import('./src/oilfield/flares.js');
  const heights = [];
  for (let j = 0; j <= 720; j++) {
    const phase = j * Math.PI / 360;
    const {x, y, tx, ty, rod} = pumpPose(phase);
    assert(Math.abs(Math.hypot(x - tx, y - ty) - 6.264) < 1e-7);
    assert(Math.abs(Math.hypot(tx, ty - 8.61) - 4.426) < 1e-7);
    assert(Math.abs(Math.hypot(x + 4.624, y - 2.335) - 1.365) < 1e-7);
    assert(Math.abs(rod - pumpPose(phase + Math.PI * 2).rod) < 1e-7);
    assert(rod > 2 && (!j || Math.abs(rod - heights[j-1]) < .1));
    heights.push(rod);
  }
  assert(Math.max(...heights) - Math.min(...heights) > 3.5);
  for (const [i, [, , , style]] of principal.entries()) {
    const levels = Array.from({length: 81}, (_, j) => hoist(j / 10, i, style).h);
    assert(Math.min(...levels) > 6 && Math.max(...levels) > 20);
  }
  assert(leases.every(([, x, k]) => Math.abs(x) - 6.512 * k > 4));
  assert(flareSites.every(([, x, h]) => Math.abs(x) > 12 && h > 13));
  assert(flash(Infinity) === 0 && flash(.78) === 1);
  assert(truckAt(1) > SPEED && truckAt(3) < 3 * SPEED);
  assert(pressure(strike - .3) === 0 && pressure(16) > .9 && pressure(21) === 0);
  const jet = dt => stream(strike + 2 + dt, dt, 3, 22, .628, 3);
  assert(discovery > strike * SPEED + 100 && jet(1).y > jet(0).y + 10);
  assert(jet(2).y < jet(1).y && jet(4).y < 0);
  console.log('Verified Redrock pump strokes, hoists, tanker pass, flare response and oil trajectories');

  const music = Object.create(Soundtrack.prototype);
  const notes = [], glides = [], gas = [];
  music.note = (pitch, t, level, length, type, side) => {
    assert(Number.isFinite(pitch + t) && level > 0 && length > 0 && Math.abs(side) <= 1);
    notes.push({t, type});
  };
  music.tap = (t, level, rate) => assert(Number.isFinite(t) && level > 0 && rate > 0);
  music.hiss = (t, level, pitch, length, side) => {
    assert(length > 0 && pitch > 0 && level > 0 && Math.abs(side) <= 1);
    gas.push(t);
  };
  music.glide = (t, length, tones) => {
    assert(length > 0 && tones.every(f => f > 0 && Number.isFinite(f)));
    glides.push(t);
  };
  for (const i of [oilfield, oilfield + circuit]) {
    gas.length = glides.length = notes.length = 0;
    for (let j = -8; j < 80; j++) music.step(i * 120 + j, j * beat);
    assert(notes.some(({t}) => t < 0) && notes.some(({t}) => t > 23));
    assert(notes.some(({t, type}) => typeof type === 'function' && Math.abs(t - strike) < 1e-7));
    for (const [s] of flareSites) {
      if (s < SURFACE * SPEED) assert(gas.some(t => Math.abs(t - (s / SPEED - .239)) < 1e-6));
    }
    music.enabled = music.active = true;
    music.ctx = {currentTime: 1, state: 'running'};
    for (const age of [2, 16]) {
      music.elapsed = i * SECONDS + age;
      gas.length = glides.length = notes.length = 0;
      music.greeting(false);
      assert(gas.length && (age === 2 ? glides.length : notes.length));
    }
  }
  console.log('Verified Redrock score, flare timing, oil strike and greetings');
}

// Sweep both the fixed structures and the moving crews, with a fresh
// seed and lower geometry budgets on return.
{
  const {redrock} = await import('./src/oilfield.js');
  const {disposeTree} = await import('./src/math.js');
  const {derrickSun} = await import('./src/oilfield/light.js');
  const all = {intersectsSphere: () => true};
  const p = v(), m = new Rail3D.Matrix4();
  const particles = () => ({count: 0, add(point, w, h, c, a) {
    assert(Number.isFinite(point.x + point.y + point.z + w + h + c + a));
    assert(w >= 0 && h >= 0 && a >= 0);
    this.count++;
  }});
  assert(derrickSun(oilfield).x * derrickSun(oilfield + circuit).x < 0);
  for (const index of [oilfield, oilfield + circuit]) {
    const route = new Route(index), lights = particles(), dust = particles();
    const u = {eye: {value: camera.position}, oil: {value: new Rail3D.Vector4()}};
    const ground = new Rail3D.Group(), props = new Instances(ground, view.surface);
    const land = {
      ground, route, props, atmos: new Rail3D.Group(), models: new Map(), updaters: [],
      seed: 42565 + index * 124321,
      view: {...view, u, terrain: view.surface, compileOilfield() {}, oilFX: {gas: view.surface, plume: view.surface}},
      model(key, build) {
        if (!this.models.has(key)) this.models.set(key, build().geometry());
        return this.models.get(key);
      },
      put(key, build, p, ...args) { props.put(this.model(key, build), p, ...args); }
    };
    const tile = Shape.tile;
    try {
      Shape.tile = index >= circuit;
      for (const step of redrock(land)) {}
      props.finish();
    } finally { Shape.tile = tile; }
    for (const tree of [land.ground, land.atmos]) {
      tree.updateMatrixWorld(true);
      for (const mesh of tree.children) {
        const g = mesh.geometry;
        if (!g) continue;
        const a = g.attributes.position;
        for (const attr of Object.values(g.attributes)) assert(attr.array.every(Number.isFinite));
        assert(!g.index || g.index.array.every(i => i < a.count));
        if (tree !== land.ground || mesh.userData.mobile) continue;
        mesh.select?.(all, route.at(200), 3000, 'eye');
        for (let j = 0; j < (mesh.count ?? 1); j++) {
          if (mesh.isInstancedMesh) mesh.getMatrixAt(j, m);
          else m.copy(mesh.matrixWorld);
          for (let k = 0; k < a.count; k++) {
            p.fromBufferAttribute(a, k).applyMatrix4(m);
            if (p.y < -.24 || p.y > 9.15 || p.z > 90 || p.z < -470) continue;
            assert(Math.abs(p.x - route.atZ(p.z).x) > 2.45, 'Obstruction on Redrock tracks at ' + p.toArray());
          }
        }
      }
    }
    for (const aspect of [.38, .56, .81, 1.21, 1.6, 2.6]) {
      for (let j = -348; j <= -36; j += 2) {
        follow(camera, route, timeline(index * SECONDS + j / 100), aspect);
        const eye = camera.position;
        assert(eye.y - route.atZ(eye.z).y > 6, 'Rails in front of camera during Redrock descent');
      }
    }
    const regions = new Set();
    const ribbons = land.ground.children.filter(mesh => mesh.userData.mobile && !mesh.isInstancedMesh);
    assert(ribbons.length);
    for (let j = -32; j <= 266; j++) {
      const state = timeline(index * SECONDS + j / 10);
      follow(camera, route, state, index >= circuit ? .51 : 16 / 9);
      state.wave = (j + 32) % 29 / 10;
      for (const update of land.updaters) update(state);
      lights.count = dust.count = 0;
      land.particles(state, lights, dust);
      assert(lights.count <= 540 && dust.count <= 162);
      assert(u.oil.value.toArray().every(Number.isFinite));
      if (j > 0 && j < 238 && land.view.keeperTarget?.length) regions.add(Math.floor(j / 60));
      for (const contact of land.targets) assert(contact.radius > 0 && Number.isFinite(contact.node.position.lengthSq()));
      for (const mesh of land.cast.meshes) {
        assert(mesh.count <= mesh.instanceMatrix.count);
        const data = mesh.instanceMatrix.array;
        assert(data.subarray(0, mesh.count * 16).every(Number.isFinite));
        for (let k = 0; k < mesh.count; k++) {
          p.fromArray(data, k * 16 + 12);
          if (p.y > -.48 && p.y < 8 && p.z < 78 && p.z > -454) {
            assert(Math.abs(p.x - route.atZ(p.z).x) > 2.45, 'Moving object on Redrock tracks at ' + state.age);
          }
          assert(p.distanceToSquared(camera.position) > 1.5 ** 2, 'Moving object close to lens at ' + state.age);
        }
      }
      if (j % 5 === 0 && j >= 100 && j <= 225) for (const mesh of ribbons) {
        mesh.select(all, camera.position, 3000, 'eye');
        if (j === 110) assert(!mesh.visible);
        if (j === 160) assert(mesh.visible);
        if (mesh.visible) {
          assert(mesh.geometry.attributes.position.array.every(Number.isFinite));
          assert(mesh.geometry.drawRange.count <= mesh.geometry.index.count);
        }
      }
    }
    assert.equal(regions.size, 4);
    assert.equal(land.view.keeperTarget, null);
    disposeTree(land.ground); disposeTree(land.atmos);
    console.log('Verified Redrock track clearance, crews, oil spray and particle limits on leg', index);
  }
}

// Library mechanisms use the same continuous distance as the train, even
// on approach. The page hinges and wings also work without a prior wave.
{
  const {doorAngle} = await import('./src/library/gates.js');
  const {ladderMotion, foothold} = await import('./src/library/stairs.js');
  const {titleLeaf} = await import('./src/library/pages.js');
  const {libraryCloud} = await import('./src/library/light.js');
  const {unfold} = await import('./src/library/story.js');
  const {orbitPoint} = await import('./src/library/atlas.js');
  const {spread} = await import('./src/library/keeper.js');
  const {dragonFlight} = await import('./src/library/dragon.js');
  // At the first visible frame for the landscape, cover the towers
  // with the same cloud as the sky. The book doors must be clear.
  const reveal = Array.from({length: 120}, (_, i) => timeline(library * SECONDS - 4 + i / 120))
    .find(state => state.high < .997);
  assert.equal(libraryCloud(reveal.age), 1);
  assert.equal(libraryCloud(-2.94), 0);
  assert.equal(doorAngle(-80), 0);
  assert(doorAngle(-52) > 0 && doorAngle(-52) < doorAngle(-30));
  for (let s = -39; s <= 30; s++) assert(8 * (1 - Math.cos(doorAngle(s))) > 5);
  assert.notEqual(ladderMotion(31, 1, Infinity), ladderMotion(31, 1, .9));
  // One paw stays planted while its partner crosses to the next rung.
  for (const hand of [-1, 1]) {
    for (let i = 1; i < 16; i++) {
      const side = i % 2 ? hand : -hand;
      const grip = t => foothold(i + t, side, hand);
      assert.equal(grip(.5).lift, 0);
      assert(Math.abs(grip(.1).y - grip(.9).y) < 1e-6);
      assert(grip(1.5).lift > .99 && grip(2).y > grip(.9).y);
      assert(foothold(i + .5, -side, hand).lift > .99);
    }
  }
  // The keeper's leaf carries the image on its reverse. Seeking back
  // to an earlier pose must restore both the sheet and the printed ink.
  let leaf, poses = 0;
  const turn = titleLeaf({
    piece(g) { return leaf = g; },
    stamp(sheet) { assert.equal(sheet, leaf); poses++; }
  });
  turn(null, 0);
  const start = leaf.attributes.position.array.slice();
  for (const phase of [.32, .5, .86, 1]) {
    turn(null, phase);
    assert(leaf.attributes.position.array.every(Number.isFinite));
    assert.notDeepEqual(leaf.attributes.position.array, start);
  }
  turn(null, 0);
  assert.equal(poses, 6);
  assert.deepEqual(leaf.attributes.position.array, start);
  leaf.dispose();
  assert(unfold(250) === 0 && unfold(268) > 0 && unfold(268) < 1 && unfold(286) === 1);
  assert(spread(360, Infinity) === 0 && spread(360, .95) === 1 && spread(400, Infinity) === 1);
  for (let i = 0; i < 4; i++) {
    const a = orbitPoint(9, i), b = orbitPoint(11, i);
    assert(a.distanceTo(b) > 1 && Math.abs(a.length() - b.length()) < 1e-8);
  }
  const early = dragonFlight(286, 286 / SPEED, Infinity);
  const late = dragonFlight(331, 331 / SPEED, Infinity);
  assert(early.head.x < -7 && late.head.x > 6);
  assert(early.back(0).distanceTo(late.back(0)) < 1e-6);
  for (let s = 263; s <= 350; s++) {
    const idle = dragonFlight(s, s / SPEED, Infinity);
    assert(dragonFlight(s, s / SPEED, .93).head.y > idle.head.y);
    for (let j = 0; j <= 25; j++) {
      const p = idle.back(j / 25);
      if (Math.abs(p.x) < 4) assert(p.y > 8.5);
    }
  }
  console.log('Verified library doors, ladders, orbits, folding castle, dragon flight and owl');
}

{
  const music = Object.create(Soundtrack.prototype);
  const notes = [], noise = [];
  music.note = (pitch, t, level, duration, type, side = 0) => {
    assert(Number.isFinite(t + pitch) && duration > 0 && level > 0 && Math.abs(side) <= 1);
    notes.push({pitch, t, type});
  };
  music.hiss = (t, level, pitch, duration, side) => {
    assert(Number.isFinite(t) && level > 0 && pitch > 0 && duration > 0 && Math.abs(side) <= 1);
    noise.push(t);
  };
  music.tap = (t, level, rate) => assert(Number.isFinite(t) && level > 0 && rate > 0);
  music.glide = (t, duration, tones) => assert(duration > 0 && tones.every(tone => tone > 0));
  for (const i of [library, library + circuit]) {
    notes.length = noise.length = 0;
    for (let j = -8; j < 80; j++) music.step(i * 120 + j, j * beat);
    assert(notes.some(n => n.t < 0) && notes.some(n => n.t > 23));
    assert(notes.some(n => typeof n.type === 'function') && notes.some(n => n.type === 'pipe'));
    assert(noise.some(t => t > 20 && t < 21));
    music.enabled = music.active = true;
    music.ctx = {currentTime: 1, state: 'running'};
    for (const age of [1, 11, 17, 22]) {
      notes.length = noise.length = 0;
      music.elapsed = i * SECONDS + age;
      music.greeting(false);
      assert(notes.length >= 5 && noise.length > 0);
    }
  }
  console.log('Verified library music, page turns and greetings');
}

{
  const {infiniteLibrary} = await import('./src/library.js');
  const {disposeTree} = await import('./src/math.js');
  const {lamps} = await import('./src/caverns/light.js');
  const p = v(), m = new Rail3D.Matrix4(), bounds = new Rail3D.Sphere();
  const nearTrain = (mesh, time) => {
    const g = mesh.geometry, positions = g.attributes.position;
    for (let i = 0; i < (mesh.count ?? 1); i++) {
      if (mesh.isInstancedMesh) mesh.getMatrixAt(i, m);
      else m.copy(mesh.matrixWorld);
      assert(m.elements.every(Number.isFinite));
      if (!g.boundingSphere) g.computeBoundingSphere();
      bounds.copy(g.boundingSphere).applyMatrix4(m);
      const {center, radius} = bounds, route = time.route;
      const mid = route.atZ(center.z);
      if (Math.abs(center.x - mid.x) > 2.55 + radius * 1.2 || center.y - 1.8 * radius > mid.y + 5) continue;
      for (let j = 0; j < positions.count; j++) {
        p.fromBufferAttribute(positions, j).applyMatrix4(m);
        const {x, y, s} = route.atZ(p.z);
        if (time.state && Math.abs(time.state.s + 19 - s) > 21.5) continue;
        if (p.y > y - .4 && p.y < y + 5) assert(Math.abs(p.x - x) > 2.5, 'Library obstruction at ' + p.toArray());
      }
    }
  };
  const motes = () => ({count: 0, add(point, w, h, color, alpha) {
    assert(Number.isFinite(point.x + point.y + point.z + w + h + alpha + color));
    assert(w >= 0 && h >= 0 && alpha >= 0);
    this.count++;
  }});
  for (const index of [library, library + circuit]) {
    const route = new Route(index), ground = new Rail3D.Group();
    const props = new Instances(ground, view.surface);
    const u = {eye: {value: camera.position}, folio: {value: new Rail3D.Vector4()},
      lamps: {value: Array.from({length: lamps}, () => new Rail3D.Vector4())},
      lampTint: {value: Array.from({length: lamps}, () => v())}};
    const libraryFX = {bindings: view.surface, carpet: view.surface, glass: view.surface, crystal: view.surface, pools: view.surface};
    const land = {route, ground, props, models: new Map(), atmos: new Rail3D.Group(), updaters: [],
      seed: 42565 + index * 124321,
      view: {...view, u, libraryFX, compileLibrary() {}},
      model(key, build) {
        if (!this.models.has(key)) this.models.set(key, build().geometry());
        return this.models.get(key);
      },
      put(key, build, p, ...args) { props.put(this.model(key, build), p, ...args); }
    };
    const tile = Shape.tile;
    try {
      Shape.tile = index >= circuit;
      for (const step of infiniteLibrary(land)) {}
      props.finish();
    } finally { Shape.tile = tile; }
    ground.updateMatrixWorld(true);
    let bindings = 0;
    const all = {intersectsSphere: () => true};
    for (const mesh of ground.children) {
      const g = mesh.geometry;
      if (!g) continue;
      for (const attr of Object.values(g.attributes)) {
        assert.equal(attr.count, g.attributes.position.count);
        assert(attr.array.every(Number.isFinite));
      }
      assert(!g.index || g.index.array.every(i => i < g.attributes.position.count));
      if (mesh.userData.mobile) continue;
      mesh.select?.(all, route.at(210), 3000, 'eye');
      if (g.attributes.tool) bindings += mesh.count * g.attributes.position.count / 16;
      if (mesh.visible) nearTrain(mesh, {route});
    }
    assert(bindings > 100000);
    const lights = motes(), dust = motes(), chapters = new Set();
    const tick = (age, wave) => {
      const state = timeline(index * SECONDS + age);
      state.wave = wave;
      follow(camera, route, state, index < circuit ? 16 / 9 : .46);
      for (const update of land.updaters) update(state);
      lights.count = dust.count = 0;
      land.particles(state, lights, dust);
      assert(lights.count < 620 && dust.count < 185);
      for (const mesh of land.cast.meshes) nearTrain(mesh, {route, state});
      if (land.view.keeperTarget?.length) chapters.add(Math.floor(age / 5));
      return land.cast.meshes.reduce((n, mesh) => n + mesh.count, 0);
    };
    for (let i = -32; i <= 261; i++) tick(i / 10, i % 2 ? Infinity : (i + 32) % 27 / 10);
    assert.equal(land.view.keeperTarget, null);
    for (const age of [1.3, 5.5, 11.2, 16.2, 21.8]) {
      assert(chapters.has(Math.floor(age / 5)));
      const before = tick(age, Infinity);
      assert.equal(u.folio.value.y, 0);
      assert(tick(age, .83) > before);
      assert.equal(u.folio.value.y, 1);
      assert.equal(u.folio.value.w, index < circuit ? 0 : 1);
    }
    disposeTree(land.ground); disposeTree(land.atmos);
    console.log('Verified', bindings, 'library books, track clearance, particle limits and replies on leg', index);
  }
}

// A mural has one outline in three states. The painted trace stays on
// the wall while the print rolls up, and the model fills the same cutout.
{
  const {gallery, escort, release, releaseAt, lift, plateScale} = await import('./src/magitech/motion.js');
  const {floorY} = await import('./src/magitech/kit.js');
  const {muralEngine} = await import('./src/magitech.js');
  const {disposeTree} = await import('./src/math.js');
  const first = gallery(0), second = gallery(1);
  assert.equal(first.length, 8);
  assert.equal(new Set(first.map(p => p.kind)).size, 7);
  assert.notDeepEqual(first.map(p => p.kind), second.map(p => p.kind));
  assert(first.every((p, i) => p.side === -second[i].side));
  assert.equal(first[6].start, first[7].start);
  for (const p of first) {
    const fold = release(.632, p.id);
    assert(Math.abs(releaseAt(fold.edge * fold.u, fold.edge * fold.v, fold) - .632) < 1e-7);
    assert.equal(fold.depth, 0);
    const project = x => lift(x * fold.u, x * fold.v, fold);
    const anchor = fold.edge - .572;
    assert(project(anchor).distanceTo(v(anchor * fold.u, anchor * fold.v)) < 1e-7);
    assert(project(fold.edge + 2.1).z > 1);
    // A piece of paper bends without stretching its surface.
    for (let j = 0; j < 80; j++) {
      const a = fold.edge + j * .08;
      assert(Math.abs(project(a).distanceTo(project(a + .005)) - .005) < 1e-6);
    }
  }

  for (const [lap, plates] of [first, second].entries()) {
    const index = magitech + circuit * lap, route = new Route(index);
    const ground = new Rail3D.Group(), atmos = new Rail3D.Group();
    const props = new Instances(ground, view.surface);
    const land = {
      route, ground, props, atmos, models: new Map(), updaters: [], seed: 671 + lap,
      view: {...view, u: {}, compileMagitech(programs) {
        this.magitechFX = {};
        for (const key of Object.keys(programs)) this.magitechFX[key] = new Rail3D.ShaderMaterial();
      }},
      model(key, build) {
        if (!this.models.has(key)) this.models.set(key, build().geometry());
        return this.models.get(key);
      }
    };
    const tile = Shape.tile;
    try {
      Shape.tile = !!lap;
      for (const step of muralEngine(land)) {}
      props.finish();
    } finally { Shape.tile = tile; }
    const art = new Map();
    let released = 0;
    for (const mesh of ground.children) {
      const g = mesh.geometry;
      if (!g) continue;
      for (const a of Object.values(g.attributes)) assert(a.array.every(Number.isFinite));
      assert(!g.index || g.index.array.every(i => i < g.attributes.position.count));
      const u = mesh.material.uniforms;
      if (!u?.printMap) continue;
      const map = u.printMap.value;
      if (!art.has(map)) {
        const {data, width, height} = map.image;
        assert.equal(width, lap ? 320 : 640);
        assert.equal(height * 4, width * 3);
        let filled = 0, rim = 0;
        for (let i = 3; i < data.length; i += 4) {
          if (data[i] === 255) filled++;
          if (data[i] === 115) rim++;
        }
        assert(filled > width * height * .075 && rim > width / 2);
        map.addEventListener('dispose', () => released++);
        art.set(map, []);
      }
      art.get(map)[u.layer.value + 1] = mesh;
    }
    const layers = Array.from(art.values());
    assert.equal(layers.length, plates.length);
    const lights = {count: 0, add(p, w, h, c, alpha) {
      assert(w > 0 && h > 0 && Number.isFinite(p.x + p.y + p.z + c + alpha));
      this.count++;
    }};
    const tick = (age, wave = Infinity) => {
      const state = timeline(index * SECONDS + age);
      state.wave = wave;
      for (const update of land.updaters) update(state);
      lights.count = 0;
      land.particles(state, lights);
      assert(lights.count < 620);
      return state;
    };
    for (const [i, plate] of plates.entries()) {
      const [trace, page, body] = layers[i];
      const {position, joint} = body.geometry.attributes;
      assert.equal(position.count, joint.count);
      assert(joint.array.every(x => x >= 0 && x < body.material.uniforms.joints.value.length));
      tick(plate.start - .08);
      assert(page.visible && !body.visible && !trace.visible);
      assert(land.view.keeperTarget.some(target => target.voice === plate.kind
        && target.node.position.distanceTo(plate.at(0, 0, .197)) < 1e-6));
      assert(v(1, 0).applyMatrix4(page.matrix).distanceTo(plate.at(plateScale, 0, .197)) < 1e-6);
      tick(plate.start + .649);
      assert(trace.visible && page.visible && !body.visible);
      assert(page.material.uniforms.fold.value.y > 0);
      const imprint = trace.matrix.clone();
      tick(plate.start + 1.617);
      assert(trace.visible && !page.visible && body.visible);
      assert(trace.matrix.equals(imprint));
      const start = plate.duet ? 1.94 : 2.11;
      for (const wave of [Infinity, .719]) {
        for (let t = start; t < (plate.duet ? 3 : 4.74); t += .187) {
          const state = tick(plate.start + t, wave);
          const pose = escort(route, plate, state);
          assert(body.visible && pose.fold.depth === 1);
          assert(body.matrix.equals(pose.basis));
          if (pose.leave < .5) assert(pose.p.x * plate.side > 6);
          else assert(pose.p.y > 9, 'Departing escort should be above the train');
          assert(land.view.keeperTarget.some(target => target.voice === plate.kind && target.node.position.distanceTo(pose.p) < 1e-6));
          if (t < 3.25) assert(Math.abs(pose.distance - state.s) < 8);
          const bones = body.material.uniforms.joints.value;
          const a = v(), b = v();
          for (let j = 0; j < position.count; j += 19) {
            const id = joint.getX(j), n = Math.floor(id);
            a.fromBufferAttribute(position, j).applyMatrix4(bones[n]);
            if (id > n) a.lerp(b.fromBufferAttribute(position, j).applyMatrix4(bones[n + 1]), id - n);
            a.applyMatrix4(body.matrix);
            assert(a.y > floorY);
            if (a.y < 5.15 && a.z > -432) assert(Math.abs(a.x) > 2.65, 'Mural escort hit the train');
          }
        }
      }
      tick(plate.start + 2.15);
      const rest = body.matrix.clone();
      tick(plate.start + 2.15, .67);
      assert(!body.matrix.equals(rest));
      tick(plate.start + 2.15);
      assert(body.matrix.equals(rest));
    }
    for (let j = -35; j <= 275; j++) tick(j / 10, j % 3 ? .694 : Infinity);
    assert.equal(land.view.keeperTarget, null);
    assert(layers.flat().every(mesh => !mesh.visible));
    disposeTree(ground);
    disposeTree(atmos);
    assert.equal(released, plates.length);
    console.log('Verified wall prints, rolling paper, escorts, waves, light limits and disposal on leg', index);
  }
}

{
  const {gallery} = await import('./src/magitech/motion.js');
  const music = Object.create(Soundtrack.prototype);
  Object.assign(music, {enabled: true, active: true, ctx: {currentTime: 0, state: 'running'}});
  const notes = [];
  const sweeps = [];
  music.note = (pitch, time, gain, duration, voice, pan) => {
    assert(Number.isFinite(pitch + time) && gain > 0 && duration > 0 && Math.abs(pan) <= 1);
    notes.push(pitch);
  };
  music.hiss = music.tap = (time, gain) => assert(Number.isFinite(time) && gain > 0);
  music.glide = (time, duration, tones, gain, pan) => {
    assert(duration > 0 && gain > 0 && tones.every(x => x > 0));
    sweeps.push({time, pan});
  };
  for (let lap = 0; lap < 2; lap++) {
    const index = magitech + lap * circuit, plates = gallery(lap);
    sweeps.length = 0;
    for (let j = -8; j < 80; j++) music.step(index * 120 + j, j * beat);
    assert.equal(sweeps.length, plates.length);
    for (const [j, {time, pan}] of sweeps.entries()) {
      const p = plates[j];
      assert(Math.sign(pan) === p.side && time > p.start && time < p.start + 1);
    }
    const calls = new Set();
    for (const p of plates) {
      // A direct tap can greet an earlier companion as well as the newest one.
      music.elapsed = index * SECONDS + 2;
      notes.length = 0;
      music.greeting(false, p.kind, p.side * .7);
      const tapped = notes.slice();
      assert(tapped.length >= 6);
      calls.add(tapped.join(','));
      music.elapsed = index * SECONDS + p.start + 1.9;
      notes.length = 0;
      music.greeting(false);
      assert.deepEqual(notes, tapped);
    }
    assert.equal(calls.size, 7);
  }
  console.log('Verified mural score, stereo cues and musical replies');
}

// The rack winds around a fixed peak. Test the sampled route, including
// its approach and departure tangents, independently of the camera.
{
  const { foot, climb, run, azimuth, radiusAt, chainage, polar } = await import('./src/mountain/line.js');
  const { Railway } = await import('./src/rail.js');
  const { gorge, cliff } = await import('./src/mountain/rock.js');
  const { fallsLevel } = await import('./src/mountain/score.js');
  const { disposeTree } = await import('./src/math.js');
  const route = new Route(mountain);
  let turn = 0;
  for (let s = 0; s <= run; s++) {
    const {p, f, u, r} = route.frame(s);
    const a = azimuth(s);
    assert(p.distanceTo(polar(a, radiusAt(s), climb*s)) < .004);
    assert(Math.abs(chainage(a) - s) < 1e-7);
    assert(Math.abs(u.dot(r)) < 1e-6 && Math.abs(u.dot(f)) < 1e-6);
    assert(f.y > .25 && f.y < .26);
    assert((p.x + foot)*r.x + p.z*r.z > 23);
    assert(cliff(a, p.y) < radiusAt(s) - 3.5);
    if (s === 0) continue;
    const prior = route.at(s - 1);
    assert(p.y > prior.y && Math.abs(p.distanceTo(prior) - 1) < 1e-7);
    const da = Math.atan2((p.x+foot)*prior.z - p.z*(prior.x+foot),
      (p.x+foot)*(prior.x+foot) + p.z*prior.z);
    assert(da > .02 && da < .043);
    turn += da;
    // Rolling stock is positioned on the chord through both axles.
    for (const {span} of cars) {
      const rear = route.at(s - span/2), front = route.at(s + span/2);
      assert(Math.abs(front.distanceTo(rear) - span) < .05);
      assert(p.distanceTo(rear.lerp(front, .5)) < .32);
    }
  }
  assert(Math.abs(turn - 4*Math.PI) < .001);
  assert(route.at(run).y > 108 && route.at(run).y < 109);
  for (let i = -80; i < 530; i++) assert(route.frame(i).f.dot(route.frame(i + 1).f) > .999);
  for (const a of [gorge, gorge + 2*Math.PI]) {
    const s = chainage(a);
    assert(fallsLevel(s - 19)[0] > .7);
    assert(fallsLevel(s - 97)[0] < .1);
  }
  for (const index of [mountain - 1, mountain, mountain + circuit - 1, mountain + circuit]) {
    const a = new Route(index), b = new Route(index + 1);
    const delta = a.at(HALFWAY).sub(b.at(HALFWAY - LEG));
    for (let i = HALFWAY - 142; i <= HALFWAY + 142; i += 2) {
      assert(a.at(i).sub(b.at(i - LEG)).distanceTo(delta) < 1e-7);
      assert(a.frame(i).f.distanceTo(b.frame(i - LEG).f) < 1e-7);
    }
  }
  const root = new Rail3D.Group();
  const track = new Railway(route, {rail: view.surface}, root);
  for (const step of track.build()) {}
  track.update(run - 16);
  assert(track.parts.every(([a, b, mesh]) => a >= run || b <= 0 || mesh.visible));
  disposeTree(root);
  console.log('Verified both turns, rack grade, car alignment and orbital handoffs on Mount Larkspur');
}

{
  const { mountLarkspur } = await import('./src/mountain.js');
  const { carriage, cable } = await import('./src/mountain/lift.js');
  const { eagleFlight } = await import('./src/mountain/eagles.js');
  const { disposeTree } = await import('./src/math.js');
  for (const lap of [0, 1]) {
    const index = mountain + circuit*lap, route = new Route(index);
    const ground = new Rail3D.Group(), atmos = new Rail3D.Group();
    const props = new Instances(ground, view.surface), models = new Map();
    const land = {
      route, ground, atmos, props, updaters: [], seed: 42565 + index*124321,
      view: {...view, terrain: view.surface, compileMountain(vs, fs) {
        assert(vs.includes('flow') && fs.includes('fogged'));
        this.waterfall = new Rail3D.ShaderMaterial();
      }},
      model(key, build) {
        if (!models.has(key)) models.set(key, build().geometry());
        return models.get(key);
      },
      put(key, build, p, size, angle) { props.put(this.model(key, build), p, size, angle); }
    };
    const prior = Shape.tile;
    try {
      Shape.tile = !!lap;
      for (const step of mountLarkspur(land)) {}
      props.finish();
    } finally { Shape.tile = prior; }
    for (const mesh of [...ground.children, ...atmos.children]) {
      if (!mesh.geometry) continue;
      const g = mesh.geometry;
      assert(g.attributes.position.count > 0);
      for (const a of Object.values(g.attributes)) assert(a.array.every(Number.isFinite));
      assert(g.index.array.every(i => i < g.attributes.position.count));
    }
    const particles = { count: 0, add(p, w, h, color, opacity) {
      assert(Number.isFinite(p.x+p.y+p.z+w+h+opacity+color));
      assert(w > 0 && h > 0 && opacity >= 0);
      this.count++;
    }};
    const lights = {...particles}, steam = {...particles};
    let before;
    for (let tick = -90; tick < 531; tick++) {
      const age = tick / 20;
      const state = timeline(SECONDS*index + age);
      state.wave = tick % 113 === 0 ? Infinity : (tick + 113) % 113 / 20;
      for (const update of land.updaters) update(state);
      lights.count = steam.count = 0;
      land.particles(state, lights, steam);
      assert(steam.count <= 174 && lights.count <= 420);
      assert(land.targets.length > 10);
      assert.equal(land.view.keeperTarget, age < 25 ? land.targets : null);
      for (const batch of land.cast.meshes) {
        assert(batch.count > 0 && batch.count <= batch.instanceMatrix.count);
        assert(batch.instanceMatrix.array.every(Number.isFinite));
      }
      const cabins = [0,1,2,3].map(i => carriage(i, age));
      for (const [i, p] of cabins.entries()) {
        if (before) assert(p.distanceTo(before[i]) < .54, 'Cable car changed station discontinuously');
        for (let j = 0; j < i; j++) assert(p.distanceTo(cabins[j]) > 4);
      }
      before = cabins;
      for (const i of [0, 1]) {
        const {p} = eagleFlight(route, state, i);
        for (const side of [-1, 1]) {
          for (let j = 0; j <= 20; j++) assert(p.distanceTo(cable(side, j/20)) > 6);
        }
      }
    }
    disposeTree(ground);
    disposeTree(atmos);
    land.view.waterfall.dispose();
  }
  console.log('Verified Mount Larkspur terrain, cable cars, eagle flight, waves and spray on both visits');
}

{
  const music = Object.create(Soundtrack.prototype);
  Object.assign(music, {enabled: true, active: true, ctx: {currentTime: 0, state: 'running'}});
  const bells = [], horns = [], notes = [];
  music.tap = (time, gain, rate) => assert(Number.isFinite(time) && gain > 0 && rate > 0);
  music.note = (pitch, time, gain, length, voice, pan) => {
    assert(Number.isFinite(pitch + time) && gain > 0 && length > 0 && Math.abs(pan) <= 1);
    notes.push({pitch, time, voice, pan});
  };
  music.bell = (time, pitch, power) => {
    assert(pitch > 0 && power > 0);
    bells.push(time);
  };
  music.glide = (time, duration, tones, gain, from, to, instrument) => {
    assert(duration > 0 && gain > 0 && tones.every(x => x > 0));
    if (instrument === 'horn') horns.push(tones[2]);
  };
  for (let i = -8; i < 80; i++) music.step(mountain * 120 + i, i * beat);
  assert(bells.some(t => t >= 0 && t < 3));
  assert(bells.some(t => t >= 21 && t < 24));
  assert(notes.some(n => n.voice === 'pipe' && n.pitch === 86 && n.time > 17));
  const calls = [];
  for (const age of [2, 22]) {
    notes.length = horns.length = 0;
    music.elapsed = mountain * SECONDS + age;
    music.greeting(false);
    assert.equal(horns.length, 3);
    assert(notes.some(n => n.pan > .5 && n.time > .6));
    assert(notes.some(n => n.pan < -.5 && n.time > .9));
    calls.push(horns[0]);
  }
  assert(calls[1] > calls[0]);
  console.log('Verified village bells, climbing tune and both Mount Larkspur horn replies');
}

{
  const { Round, jackpot, record, bonus } = await import('./src/arcade/round.js');
  const game = new Round();
  // Pickups are a function of the playhead, even across skipped frames.
  for (const [t, points] of [[-1, 0], [6, 2000], [6.6, 2500], [14, 6400], [14.07, 6500],
    [19.5, 10000], [jackpot, 16000], [27, 16000], [0, 0]]) {
    assert.equal(game.score(t), points);
  }
  assert(!game.boost(-3.1));
  assert(game.boost(1));
  assert(!game.boost(1.1));
  assert(game.boost(7.15));
  assert.equal(game.score(7.15), 2500 + bonus);
  assert(game.boost(7.2)); // A new board re-arms the bonus immediately.
  assert(game.score(jackpot) < record);
  assert(game.boost(14.4));
  assert.equal(game.score(7.2), 2500 + 2*bonus);
  assert.equal(game.score(jackpot), 20500);
  assert(game.score(jackpot) > record);
  assert(!game.boost(jackpot));
  game.reset();
  assert.equal(game.score(jackpot), 16000);
  assert(game.boost(-2.5));
  assert.equal(game.score(0), bonus);
  console.log('Verified arcade pickups, three bonus stars, high score and replay');
}

{
  assert.equal(timeline(arcade*SECONDS - 2.84).space, 0);
  const { mazeMap, pavement } = await import('./src/arcade/maze-map.js');
  const { traffic, bugPosition, chaseStart, moveTime } = await import('./src/arcade/pursuit.js');
  let last;
  for (let lap = 0; lap < 5; lap++) {
    const index = arcade + circuit*lap, route = new Route(index);
    const seed = 42565 + index*124321, map = mazeMap(route, seed);
    assert.notDeepEqual(map.walls, last);
    last = map.walls;
    // The train can project entirely on screen while the descending
    // track behind it blocks the camera, especially in portrait.
    for (let tick = -86; tick <= -42; tick++) {
      const state = timeline(index*SECONDS + tick/20);
      for (const aspect of [.38, .45, 9/16, .8, 1, 16/9]) {
        follow(camera, route, state, aspect);
        const rail = route.atZ(camera.position.z);
        assert(camera.position.y > rail.y + 5, 'Rail blocked the arcade approach');
      }
    }
    const reached = new Set([map.nodes[0]]);
    for (const node of reached) for (const other of node.next) reached.add(other);
    assert.equal(reached.size, map.nodes.length);
    for (const {x, z, w, d} of pavement(map.walls)) {
      for (let i = -5; i <= 5; i++) {
        const rail = route.atZ(z + d*i/10);
        assert(Math.abs(rail.x - x) - w/2 > 2.5, 'Train clipped a maze wall');
      }
    }
    const bugs = traffic(map, route, seed);
    assert(bugs.length >= 24);
    for (const {steps} of bugs) {
      steps.slice(1).forEach((b, i) => assert(b === steps[i] || steps[i].next.includes(b)));
    }
    for (let i = 0; i < bugs[0].steps.length * 2 - 1; i++) {
      // Check the midpoint too, to catch two robots exchanging places.
      const bodies = bugs.map(b => bugPosition(b, chaseStart + i*moveTime/2));
      for (const [j, p] of bodies.entries()) {
        assert(Math.abs(route.atZ(p.z).x - p.x) > 5);
        for (let k = 0; k < j; k++) assert(p.distanceTo(bodies[k]) > 5);
      }
    }
    const next = new Route(index + 1);
    const delta = route.at(HALFWAY).sub(next.at(HALFWAY - LEG));
    for (let i = HALFWAY - 142; i <= HALFWAY + 142; i += 2) {
      assert(route.at(i).sub(next.at(i - LEG)).distanceTo(delta) < 1e-7);
      assert(route.frame(i).f.distanceTo(next.frame(i - LEG).f) < 1e-7);
    }
  }
  console.log('Verified five connected mazes, robot paths, track clearance and orbital departures');
}

{
  const { checkpoints, blocks, rocks, bugs, strikes, creditTime } = await import('./src/arcade/round.js');
  const { quarter } = await import('./src/arcade/cabinet.js');
  const { lockOn } = await import('./src/arcade/king.js');
  const { landing, jumpAt } = await import('./src/arcade/leap.js');
  const { flightPlan, beetleAt } = await import('./src/arcade/squadron.js');
  const { launch } = await import('./src/arcade/blasters.js');
  const { stones } = await import('./src/arcade/drift.js');
  const route = new Route(arcade);
  // The coin must finish turning before its leading edge reaches the slot.
  assert(quarter(creditTime - .08).p.z > 17.1 + 2.61);
  assert(quarter(creditTime + .03).p.z < 17.1 - 2.60);
  for (let i = -8; i <= 3; i++) {
    const {p, flip, spin} = quarter(creditTime + i/100);
    assert.equal(p.x, 6.8);
    assert.equal(p.y, -30.01);
    assert(Math.abs(flip + Math.PI/2) + Math.abs(spin) < 1e-6);
  }
  for (const t of checkpoints) {
    const jump = jumpAt(route, t);
    assert.equal(jump.rise, 0);
    assert(jump.p.distanceTo(landing(route, t)) < .7);
    assert(jump.p.distanceTo(jumpAt(route, t - .001).p) < .03);
  }
  for (const t of blocks) assert.equal(jumpAt(route, t).rise, 1);
  const fleet = flightPlan(route).filter(f => f.hit);
  const belt = stones(route, 1);
  assert.deepEqual(belt.map(f => f.hit), rocks);
  assert.deepEqual(fleet.map(f => f.hit).sort((a, b) => a - b), bugs);
  for (const f of fleet) assert(beetleAt(f, f.hit).distanceTo(f.p) < 1e-5);
  for (const target of [...belt, ...fleet, ...strikes.map(lockOn)]) {
    const radius = target.r ? target.r*.812 : 0;
    for (const side of [-1, 1]) {
      const {from, to, start, hit} = launch(route, {...target, r: radius}, side);
      assert(Math.abs(to.distanceTo(target.p) - radius) < 1e-5);
      assert(start < hit && from.z > to.z);
      for (let i = 0; i <= 50; i++) {
        const p = from.clone().lerp(to, i/50);
        const s = SPEED*(start + (hit - start)*i/50);
        const track = route.atZ(p.z);
        if (track.s > s && track.s < s + 39 && Math.abs(track.x - p.x) < 2.75) {
          assert(p.y - track.y > 6, 'Laser hit the train');
        }
      }
    }
  }
  console.log('Verified the coin slot, spring landings, prize blocks and shots at rocks, robots and the boss');
}

{
  const { quarterMoon } = await import('./src/arcade.js');
  const { scoreboard } = await import('./src/arcade/display.js');
  const { disposeTree } = await import('./src/math.js');
  const mock = {...view, u: {resolution: {value: v(1280, 720)}}, compileArcade(programs) {
    if (this.arcadeFX) return;
    this.arcadeFX = {};
    for (const [name, {vs, fs, uniforms = {}}] of Object.entries(programs)) {
      assert(vs.includes('void main') && fs.includes('void main'));
      this.arcadeFX[name] = new Rail3D.ShaderMaterial({uniforms});
    }
  }};
  let atlas;
  for (const lap of [0, 1]) {
    const index = arcade + lap*circuit, route = new Route(index);
    const ground = new Rail3D.Group(), atmos = new Rail3D.Group();
    const land = {route, ground, atmos, seed: 42565 + index*124321, updaters: [], view: mock};
    const prior = Shape.tile;
    try {
      Shape.tile = !!lap;
      for (const step of quarterMoon(land)) {}
    } finally { Shape.tile = prior; }
    if (atlas) assert.equal(mock.arcadeAtlas, atlas);
    atlas = mock.arcadeAtlas;
    const aspect = lap ? 9/16 : 16/9;
    mock.u.resolution.value.set(lap ? 720 : 1280, lap ? 1280 : 720);
    for (const group of [ground, atmos]) group.traverse(({geometry: g}) => {
      if (!g) return;
      assert(g.attributes.position.count > 0);
      for (const a of Object.values(g.attributes)) assert(a.array.every(Number.isFinite));
      if (g.index) assert(g.index.array.every(i => i < g.attributes.position.count));
    });
    for (let tick = -90; tick < 540; tick++) {
      const t = SECONDS*index + tick/20, state = timeline(t);
      state.wave = state.age - land.round.last;
      follow(camera, route, state, aspect);
      for (const draw of land.updaters) draw(state);
      if (tick % 17 === 0 && lap && mock.arcadePlay) mock.arcadePlay(t);
      if (tick === -20) assert.equal(mock.arcadeFX.tube.uniforms.paid.value, lap ? 1 : 0);
      if (tick === 460) assert.equal(state.arcadeStars, lap ? 3 : 0);
      for (const batch of [land.sprites, land.counter]) {
        assert(batch.count < batch.limit);
        if (tick % 11 === 0) for (const a of batch.attrs) {
          assert(a.array.subarray(0, a.itemSize*batch.count).every(Number.isFinite));
        }
      }
      for (const m of land.cast.meshes) {
        assert(m.count <= m.instanceMatrix.count);
        if (tick % 11 === 0) assert(m.instanceMatrix.array.subarray(0, 16*m.count).every(Number.isFinite));
      }
    }
    assert.equal(mock.arcadePlay, null);
    // Check the actual sprite extents of the counter and both endings.
    // The pixel scale rounds to whole numbers at different aspect ratios.
    const {counter} = land;
    for (const [w, h] of [[320, 568], [384, 836], [448, 448], [568, 320], [1920, 1080], [3440, 1440]]) {
      mock.u.resolution.value.set(w, h);
      for (const age of [1.1, 8.4, 16.2, 23.72, 24.28]) {
        counter.begin();
        scoreboard(land, age);
        assert(counter.count >= 10);
        for (let i = 0; i < counter.count; i++) {
          const x = counter.center.getX(i), y = counter.center.getY(i);
          assert(Math.abs(counter.across.getX(i))/2 <= Math.min(x, w - x));
          assert(Math.abs(counter.rise.getY(i))/2 <= Math.min(y, h - y));
        }
      }
    }
    land.replay();
    assert.equal(land.round.score(24), 16000);
    mock.preview = true;
    mock.u.resolution.value.set(448, 448);
    const demo = timeline(index*SECONDS + 1.1);
    demo.wave = Infinity;
    follow(camera, route, demo, 1);
    for (const draw of land.updaters) draw(demo);
    assert.equal(mock.arcadePlay, null);
    assert.equal(land.counter.count, 7); // Just 1UP and the six digits.
    mock.preview = false;
    disposeTree(ground);
    disposeTree(atmos);
  }
  atlas.texture.dispose();
  for (const material of Object.values(mock.arcadeFX)) material.dispose();
  console.log('Verified arcade construction, sprite atlas, bonus effects, scoreboard framing, tile mode and replay');
}

{
  const { checkpoints, fireTime, rocks, bugs, strikes } = await import('./src/arcade/round.js');
  const { laser, spring, swoop, ping, chipSamples } = await import('./src/arcade/chip.js');
  const music = Object.create(Soundtrack.prototype);
  Object.assign(music, {enabled: true, active: true, ctx: {currentTime: 0, state: 'running'}});
  const notes = [];
  music.note = (n, t, gain, duration, voice, pan = 0) => {
    assert(Number.isFinite(n + t) && gain > 0 && duration > 0 && Math.abs(pan) <= 1);
    notes.push({n, t, voice});
  };
  music.tap = (t, gain, rate) => assert(Number.isFinite(t) && gain > 0 && rate > 0);
  const cue = (voice, at) => notes.filter(q => q.voice === voice && Math.abs(q.t - at) < 1e-6);
  for (const lap of [0, 1]) {
    notes.length = 0;
    music.arcadeStars = lap*3;
    for (let i = -9; i < 80; i++) music.step((arcade + lap*circuit)*120 + i, i*beat);
    for (const t of [...rocks, ...bugs, ...strikes]) assert.equal(cue(laser, fireTime(t)).length, 1);
    for (const t of checkpoints.slice(0, 4)) assert.equal(cue(spring, t + .143).length, 1);
    assert.equal(cue(spring, checkpoints[4]).length, 1);
    assert.equal(cue(ping, 77*beat).length, lap);
  }
  for (const [age, voice] of [[2, swoop], [8, spring], [16, laser]]) {
    notes.length = 0;
    music.elapsed = arcade*SECONDS + age;
    music.greeting(false);
    assert.equal(notes[0].voice, voice);
  }
  for (const rate of [44100, 48000]) for (const shape of [{}, {triangle: true}, {saw: true}, {noise: true}]) {
    const wave = chipSamples(rate, 78, .21, shape);
    assert(wave.every(a => Number.isFinite(a) && Math.abs(a) < 2));
    assert(wave.some(a => Math.abs(a) > .1));
    assert(Math.abs(wave[0]) + Math.abs(wave.at(-1)) < 1e-6);
  }
  console.log('Verified chip voices, jump and laser cues, bonus replies and both endings');
}

// The approach, wheel motion, deck, train and departure are all
// measured in the same moving frame. Check both ends of the handoff.
{
  const { crossing } = await import('./src/skywhale/line.js');
  const route = new Route(skywhale);
  const spin = (crossing(28).travel - crossing(-6).travel) / (.966 * 2 * Math.PI);
  assert(Math.abs(spin - Math.round(spin)) < 1e-9);
  for (const leg of [skywhale - 1, skywhale, skywhale - 1 + circuit, skywhale + circuit]) {
    const out = new Route(leg), next = new Route(leg + 1);
    const offset = out.at(HALFWAY).sub(next.at(HALFWAY - LEG));
    for (let i = HALFWAY - 120; i < HALFWAY + 120; i += 2) {
      assert(out.at(i).sub(next.at(i - LEG)).distanceTo(offset) < 1e-7);
    }
  }
  let low = Infinity, high = -Infinity;
  for (let i = -240; i <= 1590; i++) {
    const age = i / 60, state = timeline(skywhale * SECONDS + age);
    const {ferry, s} = state;
    const speed = state.v - (crossing(age + .001).travel - crossing(age - .001).travel) * 500;
    assert(speed > 2.5 && speed < 88);
    const line = route.aboard(ferry);
    const stern = line.at(ferry.center - 48), bow = line.at(ferry.center + 48);
    assert(Math.abs(bow.distanceTo(stern) - 96) < 1e-8);
    assert(Math.abs(line.at(ferry.center).y - ferry.lift) < 1e-8);
    if (age > 1 && age < 19.8) {
      assert(s - ferry.center >= -48 && s + 38.42 - ferry.center <= 48);
      low = Math.min(low, ferry.lift);
      high = Math.max(high, ferry.lift);
    }
    for (let dx of [0, 19.21, 38.42]) {
      const d = s + dx - ferry.center;
      if (Math.abs(d) > 48) continue;
      assert(line.at(s + dx).distanceTo(stern.clone().lerp(bow, .5 + d/96)) < 1e-7);
    }
  }
  assert(low < -7 && high > 9);
  assert.equal(timeline(skywhale*SECONDS - 2.84).space, 0);
  console.log('Verified rolling wheel speed, saddle alignment, heave and both orbital handoffs');
}

{
  const { cloudback } = await import('./src/skywhale.js');
  const { section, tip, greeting } = await import('./src/skywhale/body.js');
  const { disposeTree } = await import('./src/math.js');
  for (const lap of [0, 1]) {
    const index = skywhale + lap * circuit, route = new Route(index);
    const mat = new Rail3D.MeshBasicMaterial();
    const mock = {camera, surface: mat, tile: !!lap, whaleFX: {},
      compileWhale(programs) {
        for (const [name, {vs, fs, uniforms}] of Object.entries(programs)) {
          assert(vs.includes('void main') && fs.includes('void main'));
          this.whaleFX[name] = new Rail3D.ShaderMaterial({uniforms: uniforms ?? {}});
        }
      }
    };
    const root = new Rail3D.Group(), sky = new Rail3D.Group();
    const models = new Map(), props = new Instances(root, mat), islands = [];
    const land = {route, view: mock, ground: root, atmos: sky, seed: 42565 + index*124321, updaters: [],
      put(key, make, ...args) {
        if (key.startsWith('cliff')) {
          const [top, scale] = args;
          const base = top.clone().add(v(0, -scale.y / 2, 0));
          islands.push(new Rail3D.Box3().setFromCenterAndSize(base, v(scale.x*2, scale.y, scale.z*2)));
        }
        if (!models.has(key)) models.set(key, make().geometry());
        props.put(models.get(key), ...args);
      }
    };
    const before = Shape.tile;
    try {
      Shape.tile = !!lap;
      for (const _ of cloudback(land)) {}
      props.finish();
    } finally { Shape.tile = before; }
    const main = [], calf = [];
    for (const group of [root, sky]) group.traverse(node => {
      const g = node.geometry;
      if (!g) return;
      if (g.index) assert(g.index.array.every(i => i < g.attributes.position.count));
      for (const attr of Object.values(g.attributes)) assert(attr.array.every(Number.isFinite));
      const n = g.attributes.normal;
      if (n) for (let i = 0; i < n.count; i++) {
        assert(n.getX(i)**2 + n.getY(i)**2 + n.getZ(i)**2 > .5, 'Missing normal at ' + i);
      }
      if (g.attributes.skin) (g.attributes.skin.getW(0) ? calf : main).push(node);
    });
    assert.equal(main.length, 5);
    assert.equal(calf.length, 10);
    const carrier = main.find(m => m.geometry.attributes.skin.getZ(0) === 0).parent;
    const port = main.find(m => m.geometry.attributes.skin.getZ(0) === 1 && m.parent.position.x < 0);
    const leader = calf.filter(m => m.geometry.attributes.skin.getZ(0) === 0)
      .map(m => m.parent).sort((a, b) => b.scale.x - a.scale.x)[0];
    const flipper = new Rail3D.Box3(), swimmer = new Rail3D.Box3();
    const anchor = v(), end = v();
    const local = new Rail3D.Matrix4(), inv = new Rail3D.Matrix4(), point = v();
    let active = 0;
    for (let tick = -80; tick <= 546; tick++) {
      const age = tick/20, state = timeline(index*SECONDS + age);
      const line = route.aboard(state.ferry);
      // Cross on the return stroke, once gliding and once mid-roll.
      state.wave = age >= 16.8 ? (lap ? age - 16.8 : 100) : (age + 4) % 4;
      follow(camera, line, state, lap ? .45 : 16/9);
      mock.keeperTarget = null;
      for (const update of land.updaters) update(state);
      root.updateMatrixWorld(true);
      if (age >= 16.8 && age <= 20.3) {
        flipper.setFromObject(port, true);
        swimmer.setFromObject(leader, true);
        assert(swimmer.min.y > flipper.max.y + 2, 'Calf met the rising flipper at ' + age);
      }
      if (age >= 21) {
        swimmer.setFromObject(leader, true);
        assert(islands.every(b => !b.intersectsBox(swimmer)), 'Calf grazed an island at ' + age);
      }
      if (age < -3.4 || age > 22.7) continue;
      const targets = mock.keeperTarget;
      assert(targets.length >= 20 && targets.every(c => c.radius > 0));
      active++;
      inv.copy(carrier.matrixWorld).invert();
      for (const offset of [-48, 0, 48]) {
        const p = line.at(state.ferry.center + offset).applyMatrix4(inv);
        assert(p.distanceTo(v(0, 0, -offset)) < 1e-6);
      }
      for (const m of main) {
        const {position, skin, normal} = m.geometry.attributes;
        local.multiplyMatrices(inv, m.matrixWorld);
        if (tick % 40 === 0) {
          assert(position.array.every(Number.isFinite) && normal.array.every(Number.isFinite));
        }
        if (skin.getZ(0) === 1) {
          // The air trail uses fewer joints than the skin. Its origin
          // should remain within a few centimetres of the tip.
          const side = Math.sign(m.parent.position.x);
          tip(anchor, age, side, greeting(state.wave));
          const edge = position.count - 28;
          end.fromBufferAttribute(position, edge)
            .lerp(point.fromBufferAttribute(position, edge + 14), .5).applyMatrix4(local);
          assert(anchor.distanceTo(end) < .04);
          for (let j = 0; j < skin.count && skin.getX(j) === 0; j++) {
            point.fromBufferAttribute(position, j).applyMatrix4(local);
            const [,top,bottom,width] = section(point.z);
            const y = (2*point.y-top-bottom)/(top-bottom);
            assert((point.x/width)**2 + y*y < .99, 'Flipper disconnected at ' + age);
          }
        }
        if (age < 3.4) {
          for (let j = 0; j < position.count; j++) {
            point.fromBufferAttribute(position, j).applyMatrix4(local);
            if (point.z > 47.9 && Math.abs(point.x) < 2.55) assert(point.y < -4);
          }
        }
        if ([172, 181, 198].includes(tick)) {
          for (const aspect of [.38, 9/16, 1, 1.5, 16/9, 2.39]) {
            follow(camera, line, state, aspect);
            for (let j = 0; j < position.count; j += 3) {
              point.fromBufferAttribute(position, j).applyMatrix4(m.matrixWorld).project(camera);
              assert(Math.max(Math.abs(point.x), Math.abs(point.y)) < .97,
                'Cropped the whale in broadside view, aspect ' + aspect);
            }
          }
        }
      }
    }
    assert(active > 500);
    disposeTree(root);disposeTree(sky);
    for (const m of Object.values(mock.whaleFX)) m.dispose();
    mat.dispose();
  }
  console.log('Verified both skywhale builds, pod clearance, flipper wakes, moving contacts and wide views');
}

{
  const { breaths } = await import('./src/skywhale/breath.js');
  const { starNotes, starDelay, starStep } = await import('./src/skywhale/score.js');
  const { skin } = await import('./src/skywhale/skin.js');
  const music = Object.create(Soundtrack.prototype);
  Object.assign(music, {enabled:true, active:true, ctx:{currentTime:0, state:'running'}});
  const spray = [], voices = [], song = [];
  music.note = (n, t, gain, len, tone) => {
    assert(Number.isFinite(n+t) && gain > 0 && len > 0);
    if (tone === 'box') song.push([n,t]);
  };
  music.bell = music.tap = () => {};
  music.hiss = (t, gain, hz) => { if (hz === 437) spray.push(t); };
  music.glide = (t, len, tones, gain, a, b) => {
    assert(tones.every(hz => hz > 0 && hz < 3000));
    assert(Number.isFinite(t) && gain > 0 && len > 0 && Math.abs(a) <= 1 && Math.abs(b) <= 1);
    voices.push({t, len, a});
  };
  for (const lap of [0, 1]) {
    const index = skywhale + lap*circuit;
    spray.length = voices.length = 0;
    for (let i = -8; i < 80; i++) music.step(index*120 + i, i*beat);
    assert.deepEqual(spray, breaths.map(i => i*beat));
    assert(voices.some(c => c.len > 2 && c.a > 0) && voices.some(c => c.len < 1 && c.a < 0));
    voices.length = song.length = 0;
    music.elapsed = index*SECONDS + 8.83;
    music.greeting(false);
    assert.equal(song.length, 7);
    assert.equal(skin.uniforms.melody.value.length, song.length);
    for (const [i, [pitch, start]] of song.entries()) {
      assert.equal(pitch, starNotes[i]);
      assert(Math.abs(start - (.012 + starDelay + i*starStep)) < 1e-7);
    }
    assert(voices.some(c => c.a > 0) && voices.some(c => c.a < 0));
  }
  console.log('Verified skywhale calls, spout timing and seven-note constellation replies');
}

// Exercise the actual city and animated models in both the full viewer
// and the lighter gallery. No WebGL context is needed for the poses.
{
  const { thousandLanterns } = await import('./src/lanterns.js');
  const { canWave } = await import('./src/lanterns/line.js');
  const { answer } = await import('./src/lanterns/flight.js');
  const { soar } = await import('./src/lanterns/roc.js');
  const { heightAt, corner } = await import('./src/lanterns/silk.js');
  const { disposeTree } = await import('./src/math.js');
  assert.equal(answer(0, 3), 0);
  assert.equal(answer(-2.1, .89), 0); // A wave in orbit doesn't carry over.
  assert.equal(answer(25, .86), 1);
  assert.equal(answer(26, 1), 0);
  assert.equal(soar(19).k, 0);
  assert(soar(21.5).k > 1 && soar(26).p.y > soar(22).p.y);
  for (const lap of [0, 1]) {
    const index = lanterns + lap*circuit, route = new Route(index);
    const seed = 42565 + index*124321;
    const ground = new Rail3D.Group(), atmos = new Rail3D.Group();
    const models = new Map(), material = new Rail3D.MeshBasicMaterial();
    const props = new Instances(ground, material);
    const bulbs = Array.from({length:6}, () => new Rail3D.Vector4());
    const view = {camera, surface:material, terrain:material, tile:!!lap,
      u:{fanous:{value:bulbs}}, lanternFX:{},
      compileLanterns(effects) {
        for (const [id, {vs, fs}] of Object.entries(effects)) {
          assert(vs.includes('void main') && fs.includes('void main'));
          this.lanternFX[id] = new Rail3D.ShaderMaterial();
        }
      }
    };
    const land = {ground, atmos, route, view, seed, rand:rng(seed), props, updaters:[],
      model(key, make) {
        if (!models.has(key)) models.set(key, make().geometry());
        return models.get(key);
      },
      put(key, make, ...args) { props.put(this.model(key, make), ...args); },
      actor(key, make, p, size, yaw) {
        const m = new Rail3D.Mesh(this.model(key, make), material);
        m.position.copy(p);
        m.rotation.y = yaw;
        m.scale.setScalar(size);
        ground.add(m);
        return m;
      }
    };
    const previous = Shape.tile;
    try {
      Shape.tile = view.tile;
      for (const _ of thousandLanterns(land)) {}
    } finally { Shape.tile = previous; }
    // The gate and the bracketed lamps must clear the full train.
    const p = v();
    for (const name of ['city gate', 'pier lamps']) {
      const g = models.get(name), vertices = g.attributes.position;
      for (const matrix of props.items.get(g)) for (let j = 0; j < vertices.count; j++) {
        p.fromBufferAttribute(vertices, j).applyMatrix4(matrix);
        const line = route.atZ(p.z);
        if (p.y > line.y - .34 && p.y < line.y + 6.4) assert(Math.abs(line.x - p.x) > 2.55);
      }
    }
    props.finish();
    for (const group of [ground, atmos]) group.traverse(({geometry:g}) => {
      if (!g) return;
      if (g.index) assert(g.index.array.every(i => i < g.attributes.position.count));
      for (const attr of Object.values(g.attributes)) assert(attr.array.every(Number.isFinite));
    });
    const cloth = ground.children.find(m => m.material === view.lanternFX.silk);
    const sparks = atmos.children.find(m => m.material === view.lanternFX.sparks).geometry;
    const tick = (age, wave = Infinity) => {
      const state = timeline(index*SECONDS + age);
      state.wave = wave;
      follow(camera, route, state, lap ? 9/20 : 16/9);
      view.keeperTarget = null;
      for (const step of land.updaters) step(state);
      return view.keeperTarget;
    };
    let crowd = 0;
    const dyes = new Set(), loom = cloth.geometry.attributes.loom;
    for (let i = -32; i <= 269; i++) {
      const age = i/10, targets = tick(age);
      assert.equal(!!targets, canWave(timeline(index*SECONDS + age).age));
      assert(bulbs.every(b => Number.isFinite(b.x+b.y+b.z+b.w) && b.w >= 0));
      assert(sparks.drawRange.count < sparks.index.count);
      if (!targets) continue;
      assert.equal(targets.length, cloth.count);
      crowd = Math.max(crowd, targets.length);
      for (let j = 0; j < targets.length; j++) {
        const {node, radius} = targets[j];
        dyes.add(loom.getY(j));
        assert(radius > 0 && node.matrixWorld.elements.every(Number.isFinite));
        if (radius < 1) continue;
        p.setFromMatrixPosition(node.matrixWorld);
        for (const other of targets.slice(j+1)) {
          if (other.radius < 1) continue;
          const q = v().setFromMatrixPosition(other.node.matrixWorld);
          assert(q.distanceTo(p) > .92*(radius + other.radius), 'Carpet crossing at ' + age);
        }
      }
      if (age >= -2.46 && age <= SURFACE) {
        const mat = targets[0].node.matrixWorld, clock = loom.getX(0);
        // Keep the rider in view through the bank over the rooftops.
        p.set(0,1.6,0).applyMatrix4(mat).project(camera);
        assert(Math.max(Math.abs(p.x), Math.abs(p.y)) < .84 && Math.abs(p.z) < 1);
        assert.equal(heightAt(0,0,clock), 0);
        // Leave room for the city even at the closest pass. Projected
        // coordinates span two units from the bottom to the top.
        const head = v(0,3.32,0).applyMatrix4(mat).project(camera);
        for (const x of [-1,1]) for (const z of [-1,1]) {
          const q = corner(x,z,clock).applyMatrix4(mat), line = route.atZ(q.z);
          assert(q.y > line.y + 6.4 || Math.abs(q.x - line.x) > 2.55);
          assert((head.y - q.project(camera).y)/2 < .37, 'Lead carpet too close at ' + age);
        }
      }
    }
    assert(crowd >= 5 && dyes.size === 4);
    const replay = () => tick(16.4, .92).map(t => t.node.matrixWorld.toArray());
    const first = replay();
    assert.notDeepEqual(tick(16.4)[0].node.matrixWorld.toArray(), first[0]);
    tick(24.94);
    assert.deepEqual(replay(), first);
    disposeTree(ground);
    disposeTree(atmos);
    for (const m of [material, ...Object.values(view.lanternFX)]) m.dispose();
  }
  console.log('Verified A Thousand Lanterns, gate and carpet clearance, rider framing and replay');
}

{
  const { replyNotes, noteGap } = await import('./src/lanterns/score.js');
  const music = Object.create(Soundtrack.prototype);
  Object.assign(music, {enabled:true, active:true, ctx:{currentTime:0, state:'running'}});
  const picks = [], boxes = [], flute = [];
  music.bell = music.tap = music.hiss = () => {};
  music.note = (n,t,gain,len,tone) => {
    assert(Number.isFinite(n+t) && gain > 0 && len > 0);
    if (tone === 'oud') picks.push(n);
    if (tone === 'box') boxes.push([n,t]);
  };
  music.glide = (t,len,hz,gain,a,b,tone) => {
    assert(hz.every(n => n > 0 && n < 3000));
    assert(len > 0 && gain > 0 && Math.abs(a) <= 1 && Math.abs(b) <= 1);
    if (tone === 'pipe' && len > beat) flute.push(t);
  };
  const scores = [];
  for (const index of [lanterns, lanterns+circuit]) {
    picks.length = boxes.length = flute.length = 0;
    for (let i = -8; i < 80; i++) music.step(index*120 + i, i*beat);
    assert(picks.length > 60 && flute.length > 16 && boxes.length > 20);
    scores.push(picks.slice());
    boxes.length = 0;
    music.elapsed = index*SECONDS + 5;
    music.greeting(false);
    assert.equal(boxes.length, 9);
    for (const [i, [n,t]] of boxes.entries()) {
      assert.equal(n, replyNotes[i]);
      assert(Math.abs(t - (.012 + noteGap*i)) < 1e-7);
    }
  }
  assert.notDeepEqual(scores[0], scores[1]);
  console.log('Verified the night and dawn scores and nine-chime lantern greeting');
}

{
  const { petriPassage } = await import('./src/petri.js');
  const { bottom, closure, dishCenter, dropX, dropZ, inDrop, lip, radius, splash } = await import('./src/petri/line.js');
  const { fission, motherPosition } = await import('./src/petri/cells.js');
  const { bearPose } = await import('./src/petri/bear.js');
  const { dropPose } = await import('./src/petri/dropper.js');
  const { disposeTree } = await import('./src/math.js');
  assert.equal(fission(4), 0);
  assert.equal(fission(closure), 1);
  assert(fission(closure+1) > 1 && fission(closure+1) < fission(closure+3));
  const { release } = dropPose(splash);
  const before = dropPose(release-.0001), after = dropPose(release+.0001);
  assert(before.attached && !after.attached && Math.abs(after.height-before.height) < .001);
  assert(Math.abs(dropPose(splash).height - dropPose(splash).r - 18.3) < .1);
  assert.equal(dropPose(splash+1).r, 0);
  for (const lap of [0, 1]) {
    const index = petri + lap*circuit, route = new Route(index);
    const atmos = new Rail3D.Group();
    const view = {camera, dishFX:{}, compileDish(programs) {
      for (const [name, {vs, fs}] of Object.entries(programs)) {
        assert(vs.includes('void main') && fs.includes('void main'));
        this.dishFX[name] = new Rail3D.ShaderMaterial();
      }
    }};
    const land = {atmos, route, view, seed:42565+index*124321, updaters:[]};
    const previous = Shape.tile;
    try {
      Shape.tile = !!lap;
      for (const _ of petriPassage(land)) {}
    } finally { Shape.tile = previous; }
    const layers = new Set();
    atmos.traverse(node => {
      if (!node.geometry) return;
      layers.add(node.material);
      const {attributes, index} = node.geometry;
      for (const a of Object.values(attributes)) assert(a.array.every(Number.isFinite));
      if (index) assert(index.array.every(i => i < attributes.position.count));
      if (attributes.limb) {
        const ids = new Set();
        for (let i = 0; i < attributes.limb.count; i++) ids.add(attributes.limb.getW(i));
        for (let i = 1; i <= 8; i++) assert(ids.has(i), 'Missing water bear leg');
      }
    });
    assert.deepEqual(layers, new Set(Object.values(view.dishFX)));
    // Check the lowest point of the braided track on both approaches.
    const crossings = new Set();
    for (let j = -900; j <= 5150; j++) {
      const s = j/10, p = route.frame(s).xyz(0,-3.6);
      assert(p.y > bottom+6);
      if (Math.abs(Math.hypot(p.x,p.z-dishCenter)-radius) < 2.5) {
        assert(p.y > lip+1);
        crossings.add(Math.sign(p.z-dishCenter));
      }
    }
    assert.equal(crossings.size, 2);
    const frame = (t, aspect) => {
      const state = timeline(index*SECONDS+t);
      follow(camera, route, state, aspect);
      for (const update of land.updaters) update(state);
      atmos.updateMatrixWorld(true);
      return view.keeperTarget;
    };
    for (const aspect of [9/20, 4/3, 16/9, 21/9]) {
      for (let i = -20; i <= 250; i++) {
        const t = i/10, hits = frame(t,aspect);
        assert.equal(!!hits, inDrop(t));
        if (t < -1.8 || t > 21.5) continue;
        assert(hits.length > 0, 'No tap targets under the microscope');
        for (const {node, radius} of hits) {
          assert(radius > 0 && node.matrixWorld.elements.every(Number.isFinite));
        }
        const bear = bearPose(route,t);
        assert(bear.p.distanceTo(camera.position) > 24);
        assert(Math.abs(route.atZ(bear.p.z).x-bear.p.x) > 20);
        // All three set pieces must stay inside the narrow screen too.
        if (t >= 5 && t <= closure+.3) {
          const p = motherPosition(route,t).project(camera);
          assert(Math.abs(p.x) < .79 && Math.abs(p.y) < .72 && p.z < 1);
          const pair = hits.filter(e => e.kind === 4);
          assert.equal(pair.length,2);
          assert(pair.every(e => Math.abs(e.stage-fission(t)) < .0001));
        }
        if (t === 8) {
          const [a,b] = hits.filter(e => e.kind === 4);
          const p = v().setFromMatrixPosition(a.node.matrixWorld);
          const q = v().setFromMatrixPosition(b.node.matrixWorld);
          assert(p.distanceTo(q) > a.radius+b.radius, 'Daughter tap targets never separated');
        }
        if (t >= 13 && t <= 15.2) {
          const head = v(-11,0,0).applyEuler(new Rail3D.Euler(bear.roll,bear.yaw,bear.bank,'YXZ'));
          head.add(bear.p).project(camera);
          assert(Math.abs(head.x) < .82 && Math.abs(head.y) < .74 && head.z < 1);
        }
        if (t >= release && t <= splash) {
          const drop = v(dropX,dropPose(t).height,dropZ).project(camera);
          assert(Math.abs(drop.x) < .75 && Math.abs(drop.y) < .85 && drop.z < 1);
        }
      }
    }
    const snapshot = t => {
      frame(t,16/9);
      const records = [];
      atmos.traverse(n => {
        records.push(n.visible,...n.matrixWorld.elements);
        if (n.isInstancedMesh) {
          assert(n.count <= n.instanceMatrix.count);
          records.push(n.count,...n.instanceMatrix.array.subarray(0,16*n.count));
        }
      });
      return records;
    };
    const initial = snapshot(closure);
    snapshot(20.34);
    assert.deepEqual(snapshot(closure), initial);
    disposeTree(atmos);
    for (const mat of Object.values(view.dishFX)) mat.dispose();
  }
  console.log('Verified both Petri Passage builds, glass clearance, fission, water bear, drop, taps and replay');
}

{
  const { closure, splash } = await import('./src/petri/line.js');
  const music = Object.create(Soundtrack.prototype);
  Object.assign(music, {enabled:true, active:true, ctx:{currentTime:0, state:'running'}});
  const times = [], parts = [], scores = [];
  music.tap = music.hiss = music.bell = () => {};
  music.note = (n,t,gain,duration,voice,pan) => {
    assert(Number.isFinite(n+t) && gain > 0 && duration > 0 && Math.abs(pan) <= 1);
    parts.push([n,t,voice]);
  };
  music.glide = (t,d,hz,gain,a,b) => {
    assert(d > 0 && gain > 0 && Math.abs(a) <= 1 && Math.abs(b) <= 1);
    assert(hz.every(f => f > 0 && f < 3000));
    times.push(t);
  };
  for (const index of [petri,petri+circuit]) {
    times.length = parts.length = 0;
    for (let i = -8; i < 80; i++) music.step(index*120 + i,i*beat);
    for (const cue of [closure,splash]) assert(times.some(t => Math.abs(cue-t) < .0001));
    scores.push(parts.slice());
    music.elapsed = index*SECONDS+8;
    times.length = 0;
    music.greeting(false);
    assert.equal(times.length,6);
    assert(times.every((t,j) => Math.abs(t-(.012+j*.103)) < .0001));
  }
  assert.notDeepEqual(scores[0],scores[1]);
  console.log('Verified Petri Passage duet, splash cue and six-note fluorescence reply');
}

{
  const { grandCanyon } = await import('./src/canyon.js');
  const { decodeSurvey, spans, river, breadth, waterline } = await import('./src/canyon/valley.js');
  const { raftCourse } = await import('./src/canyon/rafts.js');
  const { flotilla } = await import('./src/canyon/river.js');
  const { disposeTree } = await import('./src/math.js');
  const packet = readFileSync(new URL('./src/canyon/plateau.bin', import.meta.url)).toString('base64');
  const map = decodeSurvey(packet);
  // Check both sides of the source tile boundary and the signed delta resets.
  for (const [x, t, metres] of [[-796,140,2378], [-1,0,1120], [49,365,1022], [-1316,1580,1678]]) {
    assert.equal(map.heights[map.x.length*map.t.indexOf(t) + map.x.indexOf(x)], metres);
  }
  for (const lap of [0,1]) {
    const index = canyon + lap*circuit, route = new Route(index);
    const seed = 42565 + index*124321;
    const view = {camera, tile:!!lap, preview:!!lap, surface:new Rail3D.MeshBasicMaterial(), canyonFX:{},
      compileCanyon(programs) {
        for (const [key, {vs,fs}] of Object.entries(programs)) {
          assert(vs.includes('void main') && fs.includes('void main'));
          this.canyonFX[key] = new Rail3D.ShaderMaterial();
        }
      }
    };
    const ground = new Rail3D.Group(), models = new Map(), props = new Instances(ground, view.surface);
    const land = {view, route, ground, props, seed, rand:rng(seed), updaters:[],
      model(name, build) {
        if (!models.has(name)) models.set(name, build().geometry());
        return models.get(name);
      }
    };
    const previous = Shape.tile;
    try {
      Shape.tile = view.tile;
      for (const _ of grandCanyon(land,packet)) {}
      props.finish();
    } finally { Shape.tile = previous; }
    const used = new Set();
    ground.traverse(node => {
      if (!node.geometry) return;
      used.add(node.material);
      const {attributes,index} = node.geometry;
      for (const a of Object.values(attributes)) assert(a.array.every(Number.isFinite));
      if (index) assert(index.array.every(i => i < attributes.position.count));
    });
    assert.deepEqual(used, new Set([view.surface, ...Object.values(view.canyonFX)]));
    const height = land.elevation;
    const gap = p => p.y - height(p.x,-p.z);
    const wet = new Set();
    // The bench must support the sleepers outside the spans. Under each
    // bridge, leave a real gap to the water and cross from bank to bank.
    for (let j = -520; j <= 2040; j++) {
      const s = j/4, f = route.frame(s);
      const span = spans.find(([a,b]) => s >= a && s <= b);
      const t = -f.p.z, channel = river(t);
      assert(height(channel,t) < waterline-1);
      if (Math.abs(f.p.x-channel) < breadth(t)) wet.add(span);
      for (const x of [-1.92,0,1.92]) {
        const d = gap(f.xyz(x));
        assert(d > .415, 'Canyon wall crossed a sleeper at '+s);
        if (s >= -115 && s < 462 && !span) assert(d < 1.3, 'Unsupported track at '+s);
        if (span && s > span[0]+26 && s < span[1]-26) assert(d > 23);
      }
    }
    assert.deepEqual(wet,new Set(spans));
    for (const [a,b] of spans) {
      const side = s => { const p = route.at(s); return Math.sign(p.x-river(-p.z)); };
      assert.equal(side(a),-side(b));
    }
    function tick(age,wave=Infinity) {
      const state = timeline(index*SECONDS+age);
      state.wave = wave;
      view.keeperTarget = null;
      follow(camera,route,state,lap?9/20:16/9);
      for (const step of land.updaters) step(state);
      ground.updateMatrixWorld(true);
      return state;
    }
    for (let j = -28; j <= 240; j++) {
      const age = j/10, state = tick(age);
      assert.equal(state.fire,0);
      assert(state.whitewater.every(gain => gain>0 && gain<1));
      if (j === (lap ? 75 : 61)) assert(view.keeperTarget.some(q=>q.kind==='raft'));
      if (j === 206) assert(view.keeperTarget.some(q=>q.kind==='ram'));
      if (j === 10) assert(view.keeperTarget.some(q=>q.kind==='condor'));
      const boats = land.targets.filter(q => q.kind === 'raft');
      assert.equal(boats.length, flotilla.length);
      if (age === 20) {
        const herd = land.targets.filter(q=>['ram','ewe','lamb'].includes(q.kind));
        assert.equal(herd.length,6);
        for (const {node} of herd) assert(Math.abs(gap(node.position))<.4);
      }
      for (const [i, {node}] of boats.entries()) {
        const p = raftCourse(age,i,!!lap);
        assert(p.distanceTo(node.position) < 1e-6 && gap(p) > 1);
        assert(Math.abs(p.y-waterline) < .16);
        assert(p.z < raftCourse(age+.02,i,!!lap).z);
        const wake = view.canyonFX.colorado.uniforms.wakes.value[i];
        assert(Math.hypot(p.x-wake.x,p.z-wake.y) < 1e-6);
      }
      for (const {node} of land.targets) {
        if (node.geometry === models.get('condor')) assert(gap(node.position)>5);
      }
      // The canyon has an actual foreground. Check the intervening rock
      // as well as the usual screen projection of the train.
      for (const aspect of [9/20,1,16/9]) {
        follow(camera,route,state,aspect);
        assert(gap(camera.position) > .5);
        for (const s of [1,17,38]) {
          const p = route.frame(state.s+s).xyz(0,2);
          for (let k = 1; k < 20; k++) assert(gap(p.clone().lerp(camera.position,k/20)) > .25);
        }
      }
    }
    const pose = wave => {
      tick(6.23,wave);
      return land.targets.flatMap(q => q.node.children.map(c => c.rotation.z));
    };
    const still = pose(Infinity), hail = pose(.81);
    assert.notDeepEqual(hail,still);
    assert.deepEqual(still,pose(3.5));
    assert.deepEqual(hail,pose(.81));
    const ramPitch = wave => {
      tick(20.6,wave);
      const ram = view.keeperTarget.find(q=>q.kind==='ram');
      return ram.node.children[0].rotation.x;
    };
    const resting = ramPitch(Infinity);
    assert(ramPitch(.81) > resting+.1);
    assert.equal(ramPitch(3.5),resting);
    tick(25);
    assert.equal(view.keeperTarget,null);
    disposeTree(ground);
    for (const m of used) m.dispose();
  }
  console.log('Verified the Grand Canyon survey, bridges, sightlines, condors, rafts, wakes and bighorns on both laps');
}

{
  const { acrossBridge } = await import('./src/canyon/score.js');
  const { spans } = await import('./src/canyon/valley.js');
  const music = Object.create(Soundtrack.prototype);
  Object.assign(music,{enabled:true,active:true,ctx:{currentTime:0,state:'running'}});
  const taps=[], glides=[], calls=[], voices=[];
  music.hiss=()=>{};
  music.whistle=(t,long)=>calls.push([t,long]);
  music.tap=(t,g,rate,pan)=>{
    assert(g>0 && rate>0 && Math.abs(pan)<=1);
    taps.push(t);
  };
  music.note=(n,t,g,d,voice,pan)=>assert(Number.isFinite(n+t) && g>0 && d>0 && Math.abs(pan)<=1);
  music.glide=(t,d,hz,g,a,b,voice)=>{
    assert(d>0 && g>0 && hz.every(f=>f>0&&f<3000));
    assert(Math.abs(a)<=1 && Math.abs(b)<=1);
    glides.push({t,g,a,voice});
  };
  for (const index of [canyon,canyon+circuit]) {
    taps.length = glides.length = calls.length = 0;
    for (let i = -8; i < 80; i++) music.step(index*120+i, i*beat);
    voices.push(glides[0].voice);
    assert.equal(taps.length,4*18);
    assert.equal(acrossBridge(0),0);
    for (const [a,b] of spans) {
      assert.equal(acrossBridge(((a+b)/2-17)/SPEED),1);
      for (const end of [a,b]) assert(taps.some(t=>Math.abs(t-(end-cars[3].z-4.39)/SPEED)<1e-6));
    }
    for (const age of [4,12]) {
      glides.length=0;
      music.elapsed=index*SECONDS+age;
      music.greeting(false);
      assert.equal(glides.length,6);
      const [first,,,second]=glides;
      assert(first.t>.5 && second.t>first.t && second.g<first.g && first.a*second.a<0);
      assert.equal(Math.sign(first.a),age===4?-1:1);
    }
    assert.equal(calls.length,2);
  }
  assert.notEqual(voices[0],voices[1]);
  console.log('Verified Grand Canyon wheel timing, the two arrangements and alternating whistle echoes');
}

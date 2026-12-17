# Starfall Express

An endless 3D railway for Traindream. A scarlet train crosses twenty-five procedural worlds, seals its carriages under glass and takes off for the stars. Ride past Bellamar’s sea cliffs, the moving iron spires of Lodestar Dunes, the floating bell towers of Thunderbell Isles and the stepped waterfalls of Voxel Vale. Dive to the seafloor at Pearl Reef, play the keys in Piano Palace, ride through the alien armies of Rumble Rift and cross the moonlit gorge at Blackjaw Pass.

![Starfall Express on the coast of Bellamar](starfall-express/assets/wide.jpg)

## Take a ride

Serve the [starfall-express](./starfall-express/) folder with any static HTTP server. The train starts automatically in a WebGL 2 browser. No build or network connection to a third-party service is needed.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory starfall-express
```

Open [the railway](http://127.0.0.1:8000/), [Blackjaw Pass](http://127.0.0.1:8000/?world=maw), [Rumble Rift](http://127.0.0.1:8000/?world=rumble), [Piano Palace](http://127.0.0.1:8000/?world=piano), [Pearl Reef](http://127.0.0.1:8000/?world=seafloor), [Voxel Vale](http://127.0.0.1:8000/?world=voxel) or [Thunderbell Isles](http://127.0.0.1:8000/?world=thunderbell).

- Select **Sound** to hear the score, the wheels and the weather.
- Use the world picker in the lower left to jump between stops.
- Press **W** or tap the rear passenger to wave. Watch for replies from the locals.
- Press **C** or tap the cat to greet it.

## Blackjaw Pass

At the last stop before the next circuit, the track crosses an empty gorge. Watch the mist on the left as the train slows. A horned creature rises above the bridge, opens its jaws and lunges across the rails. Twelve sections of steel roll up from beneath the track and lock around the train. The creature tries twice to bite through them before retreating into the mist.

The shield works automatically. Tap the creature or press **W** to make it squint and snort. Turn on **Sound** for the whistle, the locks snapping shut and the scrape of teeth on steel.

![A huge horned creature lunges at the train as steel plates roll up around the carriages](starfall-express/assets/maw.webp)

## Rumble Rift

After Piano Palace, the train lands between two armies. Look for the orange, one-eyed Bonks and the turquoise, three-eyed Blips. Thousands charge down the purple hills, collide in midair and tumble back into the fray. Every hit ends in a bounce, a puff of dust or a shower of stars.

Press **W** to send a wave through the ranks. When the train slows, tap either giant to get a wave back. Turn on **Sound** to hear the two armies answer each other in time with the drumbeat. The next circuit brings a coral sunset and a turquoise ringed planet.

![Giant Bonk and Blip colliding above the battling crowds of Rumble Rift](starfall-express/assets/rumble.webp)

## Piano Palace

After Pearl Reef, the curtains part on a floating concert hall. The train runs along a giant piano as felt hammers strike the strings overhead. Wave to Maestro Miso with **W** or tap his face for a musical reply. Follow the winged grand pianos through four spinning rings of 88 keys. On the next lap the rose sky turns turquoise.

Turn on **Sound** to hear the original duet in D major. Tap the railway or Miso’s keys to join in, or open **Piano keys** in the lower right to play chords and slide across an octave. On a physical keyboard, play **A S D F G H J K** for C through C and **2 3 5 6 7** for the black keys. Your notes light the track pink even when the sound is off.

![Maestro Miso waving as the train passes the floating pianos of Piano Palace](starfall-express/assets/piano.webp)

## Pearl Reef

After Voxel Vale, the train dives beneath a humpback and her calf. Follow the jellyfish through a limestone arch into a city of gilded towers and coral gardens. When the train slows, tap Oona the octopus or press **W**. She waves back, blows a heart-shaped bubble and lifts the great pearl from its shell.

Listen for the ship’s bell as a school of silver fish spirals over the wreck. Manta rays lead the way to two giant seahorses. Wave again as you pass between them. On the next circuit, moonlight turns the reef deep blue.

![Oona waving beside the great pearl and the towers of Pearl Reef](starfall-express/assets/seafloor.webp)

## Wormhole

Stay aboard after your first visit to Pearl Reef or [jump straight to a wormhole flight](http://127.0.0.1:8000/?transition=wormhole). The locomotive slips through a blue ring first. Watch the spiral reflected in the glass as the train banks toward the golden exit. The wormhole appears once in each group of nine flights, so it can connect different worlds on later laps.

![Starfall Express entering a blue and violet wormhole beneath a ringed planet](starfall-express/assets/wormhole.webp)

## Voxel Vale

Follow the aquamarine river through two natural arches and a crystal cave. On the far side, Maple the red panda sits beside the waterfalls. Wave to see her reply, then watch for a working waterwheel below the hilltop cottages. Stay aboard for a second circuit to see the valley at sunset.

![Maple waving beside the river in Voxel Vale](starfall-express/assets/voxel.webp)

## Gallery

Copy the entire `starfall-express/` directory into the gallery. Its [manifest](starfall-express/version.json) and [900 × 900 preview](starfall-express/preview.jpg) are included. The full viewer opens `index.html`. A square iframe can use `index.html?preview=1` for a silent, moving preview without controls.

## Develop

With a current Node.js LTS and npm installed, run these commands from the repository root.

```sh
npm ci
npm run build
npm test
npm start
```

The local server listens at [127.0.0.1:8000](http://127.0.0.1:8000/). Edit [src/](src/) and rebuild to update the bundles. The tests compare the committed bundles and Three.js license with a clean build, check gallery assets and both timetables, and verify camera framing in Voxel Vale, Pearl Reef, Piano Palace, Rumble Rift and Blackjaw Pass. They also cover the underwater wildlife and pearl greeting, the piano score and keys, the airborne armies and crowd wave, clearance between the jaws and the moving shield, and the track, camera and music through orbital crossings.

[boot.js](src/boot.js) starts the ride, [journey.js](src/journey.js) manages the active and incoming worlds, and [landscape.js](src/landscape.js) selects the generators. The railway, camera and orbital transitions share the timeline in [track.js](src/track.js).

Implementation credit for Traindream is `gpt-6.3-astra`. The renderer uses [Three.js](starfall-express/assets/three-LICENSE.txt).

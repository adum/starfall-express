# Starfall Express

An endless 3D railway for Traindream. A scarlet train crosses twenty-four procedural worlds, seals its carriages under glass and takes off for the stars. Ride past Bellamar’s sea cliffs, the moving iron spires of Lodestar Dunes, the floating bell towers of Thunderbell Isles and the stepped waterfalls of Voxel Vale. Dive to the seafloor at Pearl Reef, play the keys in Piano Palace, then ride through the alien armies of Rumble Rift.

![Starfall Express on the coast of Bellamar](starfall-express/assets/wide.jpg)

## Take a ride

Serve the [starfall-express](./starfall-express/) folder with any static HTTP server. The train starts automatically in a WebGL 2 browser. No build or network connection to a third-party service is needed.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory starfall-express
```

Open [the railway](http://127.0.0.1:8000/), [Rumble Rift](http://127.0.0.1:8000/?world=rumble), [Piano Palace](http://127.0.0.1:8000/?world=piano), [Pearl Reef](http://127.0.0.1:8000/?world=seafloor), [Voxel Vale](http://127.0.0.1:8000/?world=voxel) or [Thunderbell Isles](http://127.0.0.1:8000/?world=thunderbell).

- Select **Sound** to hear the score, the wheels and the weather.
- Use the world picker in the lower left to jump between stops.
- Press **W** or tap the rear passenger to wave. Watch for replies from the locals.
- Press **C** or tap the cat to greet it.

## Rumble Rift

After Piano Palace, the train lands between two armies. Look for the orange, one-eyed Bonks and the turquoise, three-eyed Blips. Thousands charge down the purple hills, collide in midair and tumble back into the fray. Every hit ends in a bounce, a puff of dust or a shower of stars.

Press **W** to send a wave through the ranks. When the train slows, tap either giant to get a wave back. Turn on **Sound** to hear the two armies answer each other in time with the drumbeat. The next circuit brings a coral sunset and a turquoise ringed planet.

![Giant Bonk and Blip colliding above the battling crowds of Rumble Rift](starfall-express/assets/rumble.webp)

## Piano Palace

After Pearl Reef, the curtains part on a floating concert hall. The train runs along a giant piano as felt hammers strike the strings overhead. Wave to Maestro Miso with **W** or tap his face for a musical reply. Follow the winged grand pianos through four spinning rings of 88 keys. On the next lap the rose sky turns turquoise.

Turn on **Sound** to hear the original duet in D major. Tap the railway or Miso’s keys to join in, or open **Piano keys** in the lower right to play chords and slide across an octave. On a physical keyboard, play **A S D F G H J K** for C through C and **2 3 5 6 7** for the black keys. Your notes light the track pink even when the sound is off.

![Maestro Miso waving as the train passes the floating pianos of Piano Palace](starfall-express/assets/piano.webp)

## Pearl Reef

After Voxel Vale, the train keeps its glass canopy sealed and dives into a coral garden. Watch for manta rays above the limestone arch. When the train slows, tap Oona the octopus or press **W** to get a wave and a heart-shaped bubble. Listen for the bell as you pass the shipwreck. On the next circuit, moonlight turns the reef deep blue.

![Oona waving to the glass-covered train on the seafloor at Pearl Reef](starfall-express/assets/seafloor.webp)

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

The local server listens at [127.0.0.1:8000](http://127.0.0.1:8000/). Edit [src/](src/) and rebuild to update the bundles. The tests compare the committed bundles and Three.js license with a clean build, check local gallery assets and the timetable, and verify camera framing in Voxel Vale, Pearl Reef, Piano Palace and Rumble Rift. They also check the canopy during the dive, the train’s changing speed, the piano score, the size of each army, the airborne formations and the crowd’s response to a wave.

[boot.js](src/boot.js) starts the ride, [journey.js](src/journey.js) manages the active and incoming worlds, and [landscape.js](src/landscape.js) selects the generators. The railway, camera and orbital transitions share the timeline in [track.js](src/track.js).

Implementation credit for Traindream is `gpt-6.3-astra`. The renderer uses [Three.js](starfall-express/assets/three-LICENSE.txt).

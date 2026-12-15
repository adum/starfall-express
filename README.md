# Starfall Express

An endless 3D railway for Traindream. A scarlet train crosses twenty-one procedural worlds, seals its carriages under glass and takes off for the stars. Ride past Bellamar’s sea cliffs, the moving iron spires of Lodestar Dunes, the floating bell towers of Thunderbell Isles and the stepped waterfalls of Voxel Vale.

![Starfall Express on the coast of Bellamar](starfall-express/assets/wide.jpg)

## Take a ride

Serve the [starfall-express](./starfall-express/) folder with any static HTTP server. The train starts automatically in a WebGL 2 browser. No build or network connection to a third-party service is needed.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory starfall-express
```

Open [the railway](http://127.0.0.1:8000/), [Voxel Vale](http://127.0.0.1:8000/?world=voxel) or [Thunderbell Isles](http://127.0.0.1:8000/?world=thunderbell).

- Select **Sound** to hear the score, the wheels and the weather.
- Use the world picker in the lower left to jump between stops.
- Press **W** or tap the rear passenger to wave. Watch for replies from the locals.
- Press **C** or tap the cat to greet it.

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

The local server listens at [127.0.0.1:8000](http://127.0.0.1:8000/). Edit [src/](src/) and rebuild to update the bundles. The tests compare the committed bundles and Three.js license with a clean build, check local gallery assets and the timetable, and verify camera framing in Voxel Vale.

[boot.js](src/boot.js) starts the ride, [journey.js](src/journey.js) manages the active and incoming worlds, and [landscape.js](src/landscape.js) selects the generators. The railway, camera and orbital transitions share the timeline in [track.js](src/track.js).

Implementation credit for Traindream is `gpt-6.3-astra`. The renderer uses [Three.js](starfall-express/assets/three-LICENSE.txt).

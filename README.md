# Starfall Express

An endless 3D railway for Traindream. A scarlet train crosses forty-two worlds, seals its carriages under glass and takes off for the stars. Ride past Bellamar’s sea cliffs, the moving iron spires of Lodestar Dunes, the floating bell towers of Thunderbell Isles and the stepped waterfalls of Voxel Vale. Dive to the seafloor at Pearl Reef, play the keys in Piano Palace, race through the alien armies of Rumble Rift and escape the jaws of Blackjaw Pass. Pass a castle under siege in the English countryside, follow the last campfires through a ruined city and ride under arches of plasma on the Sun. Watch the next rocket land at Moonbase Selene, then meet the travelers of Elsewhere Junction. Cross the moonlit roofs of The Star Laundry and follow a flooded causeway into The Sleeping Court. Meet the mushroom folk of Glimmergill Caverns, then ride through the pumpjacks and flares of Redrock Oilfield. At The Infinite Library, follow a paper dragon out of a storybook. In The Mural Engine, watch a painted koi peel away from the wall and swim alongside the train. Wind twice around Mount Larkspur on a rack railway that climbs from a lakeside village to a snowy observatory. Dive through a giant arcade screen and chase the high score with Zip the robot rabbit. At Cloudback Crossing, a giant skywhale carries the train over a sea of clouds. In A Thousand Lanterns, race flying carpets across the rooftops of a city of golden domes and minarets. In Petri Passage, slip under a microscope and wave to a water bear. Cross the Colorado River twice on the way through Grand Canyon.

![Starfall Express on the coast of Bellamar](starfall-express/assets/wide.jpg)

## Take a ride

Serve the [starfall-express](./starfall-express/) folder with any static HTTP server. The train starts automatically in a WebGL 2 browser. No build or network connection to a third-party service is needed.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory starfall-express
```

Open [the railway](http://127.0.0.1:8000/), [Grand Canyon](http://127.0.0.1:8000/?world=canyon), [Petri Passage](http://127.0.0.1:8000/?world=petri), [A Thousand Lanterns](http://127.0.0.1:8000/?world=lanterns), [Cloudback Crossing](http://127.0.0.1:8000/?world=skywhale), [Quarter Moon Arcade](http://127.0.0.1:8000/?world=arcade), [Mount Larkspur](http://127.0.0.1:8000/?world=mountain), [The Mural Engine](http://127.0.0.1:8000/?world=magitech), [The Infinite Library](http://127.0.0.1:8000/?world=library), [Redrock Oilfield](http://127.0.0.1:8000/?world=oilfield), [Glimmergill Caverns](http://127.0.0.1:8000/?world=caverns), [The Sleeping Court](http://127.0.0.1:8000/?world=jungle), [The Star Laundry](http://127.0.0.1:8000/?world=laundry), [Elsewhere Junction](http://127.0.0.1:8000/?world=junction), [Moonbase Selene](http://127.0.0.1:8000/?world=moon), [The Sun](http://127.0.0.1:8000/?world=sun), [The Last Fires](http://127.0.0.1:8000/?world=embers), [Kingsmere Castle](http://127.0.0.1:8000/?world=castle), [Blackjaw Pass](http://127.0.0.1:8000/?world=maw), [Rumble Rift](http://127.0.0.1:8000/?world=rumble), [Piano Palace](http://127.0.0.1:8000/?world=piano), [Pearl Reef](http://127.0.0.1:8000/?world=seafloor), [Voxel Vale](http://127.0.0.1:8000/?world=voxel) or [Thunderbell Isles](http://127.0.0.1:8000/?world=thunderbell).

- Select **Sound** to hear the score, the wheels and the weather.
- Use the world picker in the lower left to jump between stops.
- Press **W** or tap the rear passenger to wave. Watch for replies from the locals.
- Press **C** or tap the cat to greet it.

## Grand Canyon

Follow the inner gorge past bands of red sandstone and pale limestone. An iron arch carries the train out over the Colorado River. Around the bend, a tall trestle gives you a view down into the rapids. Watch for California condors riding the updrafts and rafts heading downstream. On the last bend, look for desert bighorn sheep on the ledges to the right.

Tap a raft, a condor or a sheep, or press **W**. The birds bank and the paddlers lift their oars. With sound on, listen for the whistle to come back from both walls. The wheels sound out each bridge joint as they cross it.

Start in [daylight](http://127.0.0.1:8000/?world=canyon) or ride the return trip [at sunset](http://127.0.0.1:8000/?world=canyon&view=sunset).

![Starfall Express on the high arch above the Colorado River](starfall-express/assets/canyon.webp)

The terrain starts with [USGS 3DEP elevation data](https://data.usgs.gov/datacatalog/data/USGS%3A35f9c4d4-b113-4c8d-8691-47c428c29a5b) around Bright Angel Canyon. The railway and bridges are fictional. The scene compresses distances, exaggerates relief, widens the river and cuts a shelf for the track. The [survey script](src/canyon/survey.py) documents the two source tiles and how to rebuild the packed data. The game includes all the data it needs.

The [National Park Service guide to the rock formations](https://www.nps.gov/grca/learn/nature/geologicformations.htm), [desert scrublands](https://www.nps.gov/grca/learn/nature/scrublands.htm), [desert bighorn sheep](https://www.nps.gov/articles/desert-bighorn-sheep.htm) and [California condors](https://www.nps.gov/grca/learn/nature/california-condors.htm) informed the landscape and wildlife. The rock textures use [Cliff Side](https://polyhaven.com/a/cliff_side) by James Ray Cock, Jenelle van Heerden and Dario Barresi, and [Aerial Ground Rock](https://polyhaven.com/a/aerial_ground_rock) by Rob Tuytel, both from [Poly Haven under CC0](https://polyhaven.com/license).

## Petri Passage

The track curls over the glass rim of a Petri dish. Follow the double helix beneath the rails past drifting diatoms, rippling amoebas and tiny swimmers with twisting tails. Watch one blue cell pinch into two under the microscope. On the next bend, a golden water bear paddles up to the windows. Look up for the drop that falls from a glass pipette as the train climbs out.

Tap a microbe or press **W** to send a wave of fluorescence through the dish. Try it as the water bear passes to see it wave back. With sound on, the tune splits into two parts as the cell divides.

The next circuit lights the dish in violet. [Ride under the violet filter](http://127.0.0.1:8000/?world=petri&view=violet) to see it right away.

![The train gliding between translucent cells under a microscope](starfall-express/assets/petri.webp)

## A Thousand Lanterns

A carpet rider and a little fennec fox swoop down to meet the train at the edge of the desert. Follow their golden tassels through the city gate, over the spice market and out across the water to the palace. Watch the spout of the great brass lamp as you round the bend.

Tap a flying carpet or press **W** to wave. The rider waves back and sends a spiral of lanterns over the train. Turn on sound to hear the plucked strings and flute, and listen for nine chimes in reply.

On the second circuit the dunes turn pink in the morning light. [Ride at dawn](http://127.0.0.1:8000/?world=lanterns&view=dawn) to see it straight away.

![The train racing a flying carpet toward a moonlit gate flanked by turquoise domes and minarets](starfall-express/assets/lanterns.webp)

## Cloudback Crossing

Watch for a puffin with a checkered flag. Just beyond the tail flukes, the rails meet a brass-trimmed saddle on the back of a giant skywhale. Once the last coach rolls aboard, the track behind you dissolves. The train rides the rise and fall of the whale’s back as two calves leap above the clouds. Look down past the flippers for waterfalls spilling from the floating islands.

Tap a whale or press **W** to send the calves into a roll. Seven stars light up along the adult’s side. Turn on **Sound** to hear a note for each star, then listen for the calves answering the low, sliding whale song. Try waving just as the engine leaves the saddle to ride between two jets of spray under a rainbow.

The pod returns beneath the aurora on the second circuit. [Ride by moonlight](http://127.0.0.1:8000/?world=skywhale&view=moonlight) to go straight there.

![The Express crossing a giant blue skywhale’s back as two calves swim overhead](starfall-express/assets/skywhale.webp)

## Quarter Moon Arcade

Watch the gold quarter flip into the slot, then follow the rails past the joystick and straight through the screen of **Moon Run**. Zip, a little robot rabbit in a red scarf, races the train for a golden key. As the gate opens, the maze drops away and the view swings around to the side. Look between the clouds for tiny islands far below the track. Watch Zip bounce from one floating island to the next, then take off in a twin-engine rocket to face a crowned crab with three spinning reels.

Tap the game or press **W** once in each stage to light all three stars and beat the cabinet’s 19,850 points. Try it in the maze, over the springboards and among the asteroids. Extra taps bring back the special effects. With **Sound** on, listen for the jumps, lasers and a different fanfare for a high score.

Pick the arcade again to replay. Stay aboard for another circuit or [jump straight to sunset](http://127.0.0.1:8000/?world=arcade&view=sunset) for a fresh maze, pink skies over the islands and a variation on the tune.

![The train approaching the Moon Run cabinet at Quarter Moon Arcade](starfall-express/assets/arcade.webp)

## Mount Larkspur

Follow the toothed rail up past the village clock and the first red trestle. Look for the waterfall again on the second turn. The bridge you crossed is now more than fifty metres below you.

Cable cars pass overhead on their way up from the lake. Eagles ride the updraft beside the train. At the snow line, watch the brass telescope turn and the hikers wave beside the summit flag. The next visit catches the mountain at sunset.

Press **W** or tap an eagle, a hiker, a cable car or the observatory. With **Sound** on, listen for the horn echoing back from the opposite slope.

![The train high above its first loop at the second waterfall crossing](starfall-express/assets/mountain.webp)

## The Mural Engine

Watch the gold edge of the first painting. The corner curls up, a crowned koi slips free, and a fish-shaped outline stays behind. A quill draws a star chart across the opposite wall as you race a clockwork hare, an octopus magician, a jeweled bird, a three-tailed fox and a miniature airship.

Tap a painting or a flying companion to wave. Press **W** to greet the newest arrival. With **Sound** on, listen for the tick of the hare’s watch, the jeweled bird’s double chirp and the airship’s horn.

At the last pair of murals, two dragons uncoil and follow the train into the sky. On the next lap the fox leads, the paintings switch sides and the light changes.

![A gold koi and a clockwork hare racing the train under the arches of The Mural Engine](starfall-express/assets/magitech.webp)

## The Infinite Library

Follow the flying books past mouse couriers on rolling ladders. Spiral staircases made of dictionaries wind up four floors of gilded books. Look through the side arches for reading nooks with tea and banker’s lamps. In the firelit reading room, foxes, rabbits, owls and cats look up as you pass.

Watch a solar system spin out of a star atlas, a castle unfold, and a paper dragon curl over the carriages. The owl at the last bridge turns the page to reveal a story about your train. On the next lap, the glass changes color and the readers trade seats. Press **W** or tap a reader or exhibit to call a flock of books and hear a musical reply.

![A fox and an owl reading at desks under chandeliers](starfall-express/assets/library.webp)

## Redrock Oilfield

Descend into a sandstone basin at sunset. An oil tanker rattles down the dirt road as pumpjacks rock beside the tracks. Look for the loading crews rolling drums, a welder tracing a seam and a crane lowering a pallet. Past the tank farm, watch the derrick on the left as the train rolls under the Redrock sign.

Tap a worker or press **W** to wave. The crews wave back and the flare stacks roar. Try it as the red tanker approaches to make the driver flash the headlights. Turn on **Sound** for the truck horn, slide guitar, harmonica and the rush of the oil well.

![Workers rolling a drum under a pumpjack at sunset](starfall-express/assets/oilfield.webp)

## Glimmergill Caverns

Follow the rails under dripping limestone into three flooded chambers. Four-armed growers tend luminous pears and fill wicker hampers. Beyond the first crossing, a pair of sawyers cut timber while the wheelwrights fit an axle and lower a crooked cart body onto its wheels. Look left for a little freight train carrying the harvest.

In the last cavern, drumbeats pass from bank to bank. Three rings of lantern bearers circle each set of organ pipes. The middle ring moves against the other two. Watch the offering bowls as the keepers lift the fruit and the shrine opens its eyes.

Tap a mushroom person or the glowing fruit in the shrine, or press **W**. The workers wave with a free hand and a brood of tiny mushrooms floats up from the water. Turn on **Sound** to hear the water drops, hammers and choir echo through the caves.

![Lantern bearers circle the great mushroom shrine above the railway](starfall-express/assets/caverns.webp)

## The Sleeping Court

The railway crosses a lotus moat between rows of kneeling guardians. Follow the stone serpents to the great smiling face above the gate. Inside, strangler figs have pried apart the colonnade. Gibbons swing overhead, orchids grow in the cracks and shafts of sunlight find their way down to the rails.

Tap a carved face or an elephant, or press **W**, to send up a cloud of blue butterflies. Listen for one bird answering another across the water. Through the second gate, look for the staircase climbing out of the lake as the train takes flight.

![Stone guardians flank the causeway to a vine-covered gate](starfall-express/assets/jungle.webp)

## The Star Laundry

Who washes the stars? Mrs. Mallow scrubs them in a copper tub. A walrus turns the wringer, a sleepy hare pins the stars up to dry and an owl blows them back into the sky. Follow the flying bed past the sleeping tabby on the last roof.

Tap a worker or the moon, or press **W**, to wake the moon and let loose a shower of stars. Turn on **Sound** to hear the illustrated splash, squeak, click and puff in time with the music box.

![Mrs. Mallow scrubs a star above the sleeping city](starfall-express/assets/laundry.webp)

## Elsewhere Junction

Six lines meet above a blue gas giant. A lantern whale pulls the Pelago line’s aquarium cars into platform one while the Vespa train buzzes overhead. Floris opens its petals for boarding. Across the tracks, a walking beetle unloads luggage that can walk away on its own. Look up to catch Orbit running upside down.

Sol, the six-armed stationmaster, punches a star out of your ticket with a mechanical goldfish. Watch for a crab with a camera, then look closely at the photograph it sends back. The lanterns on Vela’s antlers swing as she bends down to meet the Express. A tiny train of bubbles follows her sneeze. On the way out, KITE flies overhead on rails of light.

Open **Station views** in the upper left to replay the stop from three angles. Each ride joins the regular timetable on departure.

- [Ride the Express](http://127.0.0.1:8000/?world=junction) and press **W** to wave to the whole platform. Try it as the mail train passes, when the photographer lines up the shot and when KITE comes through the gate.
- [Follow the trains](http://127.0.0.1:8000/?world=junction&view=trains) to race alongside Orbit and watch Floris board. Tap an aquarium window for a kiss, or a portal to send a call through to the other end of the line.
- [Meet the locals](http://127.0.0.1:8000/?world=junction&view=locals) at the taxi rank, baggage claim and boarding queues. Tap the orrery to light up all six lines, wake the suitcases on the carousel and whistle to the departing Express.

Turn on **Sound** to hear the announcements and the 38 musical replies. In the two close-up tours, **W** greets whoever the camera is following. You can also tap an individual passenger and watch their greeting translate. The next circuit brings new passengers and a sunset over the clouds.

![A lantern whale and the suspended honeycomb train meet the Express at Elsewhere Junction](starfall-express/assets/junction.webp)

## Moonbase Selene

Watch two rockets settle onto the lunar plain. A crane swings a new pressure cabin into place as robots weld the frame. Catch the commuter train crossing above the station, then look for sunflowers and banana trees inside the glasshouses. Look for a four-legged robot bounding past with baskets of ice. At the mine, a bucket wheel feeds the loading line. Watch the empty hoppers fill before the freight train passes under your wheels. A third rocket lifts off as the Express heads back to orbit.

Press **W** or tap an astronaut, rocket, rover or robot to call over a pilot on a jetpack. Turn on **Sound** for the radio reply. On the next circuit, sunlight falls across the base from the other side and different continents face the Moon.

![One rocket on the pad and another descending over the greenhouses at Moonbase Selene](starfall-express/assets/moon.webp)

## The Sun

Look down through the sleepers as the train descends toward the photosphere. Bright streams of plasma twist around three small sunspots beneath the eruptions. Three giant boils swell beside the rails, burst into showers of glowing drops and send ripples under the train. The carriages stay sealed under glass as the rails pass through two arches of plasma and coronal mass ejections rise into the sky.

Tap a plasma arch or a rising eruption, or press **W**, to launch twin fountains beside the track. Turn on **Sound** to hear each boil pop on its own side of the train between the deeper rumbles of the eruptions.

![The train passing a rising boil on the Sun with an arch of plasma ahead](starfall-express/assets/sun.webp)

## The Last Fires

Ash drifts between roofless buildings. The glow of a barrel fire catches the edge of a hood. Some fires burn close to the rails. Others flicker in distant clearings or across a flooded street on wooden piers. Look for a boatman carrying a lantern through the reflections.

Choose **The Last Fires** again to see a different route through the ruins. A derelict fairground, a ruined abbey or an abandoned power station marks the approach. Further on, you might pass under a station clock, glimpse a listing ferry or find the remains of an aircraft among the burned trees. The five landmarks change on every return, along with the camps, wind and soundscape.

Tap a fire or press **W**. The flames rise, a bell answers, and the figures lift their heads. Turn on **Sound** to hear the wood crackle on either side of the track.

![Firelight on the cloaks of a group gathered beside the train](starfall-express/assets/embers.webp)

## Kingsmere Castle

Beyond the mill and the sheep pastures, the first flaming stones arc over the hills. Cross the river and follow the cavalry to a castle flying the royal lions and the cross of St George. The train passes between the siege engines and the moat, then runs alongside the gatehouse as three battering rams strike, archers loose volleys and soldiers climb the walls.

Tap the castle or press **W** for a salute, a flight of white doves and a horn fanfare. Turn on **Sound** for the pipe and tabor, hoofbeats and the crash of stones against the wall. Pick Kingsmere again for a fresh battle. The formations, volleys, firing times and targets change on each visit. On alternate circuits the train arrives at sunset.

![The Starfall Express passing Kingsmere Castle as archers fire and troops climb to the battlements](starfall-express/assets/castle.webp)

## Blackjaw Pass

After Rumble Rift, the track crosses an empty gorge. Watch the mist on the left as the train slows. A horned creature rises above the bridge, opens its jaws and lunges across the rails. Twelve sections of steel roll up from beneath the track and lock around the train. The creature tries twice to bite through them before retreating into the mist.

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

## The Great Comet

[Fly past the Great Comet](http://127.0.0.1:8000/?transition=comet) or stay aboard as the train leaves Hanamori on the first circuit. Watch for three blue cracks in the tumbling rock. Each one splits open, throwing slabs of crust, ice splinters and sparkling dust past the glass roof.

The blue ion tail streams straight out into space. Follow the rails through the curved golden dust tail to the next planet. Turn on **Sound** to hear the ice break and the fragments whistle past.

![The Express approaching the Great Comet between its blue ion tail and golden dust fan](starfall-express/assets/comet.webp)

## The Fold

[Fly into The Fold](http://127.0.0.1:8000/?transition=fold). A wave spreads out from the locomotive, draining the color from the train and the sky. The rings of a planet buckle. Look up for a second Starfall Express riding upside down as the two musical voices slide together. Color sweeps back along the cars on the way out.

The Fold appears once in each group of eleven flights. On the first circuit you can also reach it by staying aboard after The Last Fires.

![Color draining from the train and a ringed planet in The Fold](starfall-express/assets/fold.webp)

## Wormhole

Stay aboard after your first visit to Pearl Reef or [jump straight to a wormhole flight](http://127.0.0.1:8000/?transition=wormhole). The locomotive slips through a blue ring first. Watch the spiral reflected in the glass as the train banks toward the golden exit. The wormhole appears once in each group of eleven flights, so it can connect different worlds on later laps.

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

The local server listens at [127.0.0.1:8000](http://127.0.0.1:8000/). Edit [src/](src/) and rebuild to update the bundles. The tests compare the committed bundles and Three.js license with a clean build, check gallery assets and both timetables, and verify camera framing in Voxel Vale, Pearl Reef, Piano Palace, Rumble Rift, Blackjaw Pass, Kingsmere Castle, The Last Fires, The Sun, Moonbase Selene, Elsewhere Junction, The Star Laundry, The Sleeping Court, Glimmergill Caverns, Redrock Oilfield, The Infinite Library, The Mural Engine, Mount Larkspur, Quarter Moon Arcade, Cloudback Crossing, A Thousand Lanterns, Petri Passage and Grand Canyon. They also cover the underwater wildlife and pearl greeting, the piano score and keys, the airborne armies and crowd wave, clearance between the jaws and the moving shield, the siege trajectories and sound cues, the campfires and hooded figures, the solar eruptions, bursting boils and plasma fountains, the Moon’s landings, construction, traffic and jetpack greeting, the visiting trains and passenger greetings at the Junction, the illustrated characters and sound effects in The Star Laundry, the carved gates and wildlife in The Sleeping Court, the cavern clearances, work rhythms, offerings and spore greetings, the pump and hoist cycles, oil spray, clearances and musical cues at Redrock, the library’s gates, displays, readers and flying books, the mural prints, folding motion and escorts, the mountain line’s two turns, grade and cable cars, the arcade’s maze paths, scoring, jumps, laser hits and chiptune, the skywhale’s moving saddle, flipper joints, tail clearance and calls, the flying carpets, lantern greeting and palace score, the glass rim, dividing cell, water bear and drop timing in Petri Passage, the Grand Canyon survey, bridge clearances, river traffic and whistle echoes, and the track, camera and music through orbital crossings.

[boot.js](src/boot.js) starts the ride, [journey.js](src/journey.js) manages the active and incoming worlds, and [landscape.js](src/landscape.js) selects the generators. The railway, camera and orbital transitions share the timeline in [track.js](src/track.js).

Implementation credit for Traindream is `gpt-6.3-astra`. The renderer uses [Three.js](starfall-express/assets/three-LICENSE.txt).

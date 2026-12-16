import {riftTerrain} from './rift-terrain.js';
import {cast} from './rift-cast.js';
import {ranks,melee} from './rift-armies.js';
import {impacts} from './rift-impact.js';
import {champions} from './rift-champions.js';
import {leapsOverhead} from './rift-leaps.js';
import {standards} from './rift-banners.js';

export function* rumbleRift(land){
 yield* riftTerrain(land);
 const files=[];
 yield* ranks(land,files);
 const actors=cast(land),effects=impacts(land,actors);
 const battle=melee(land,actors,files,effects);
 const giants=champions(land,actors,effects);
 const leaps=leapsOverhead(land,actors,effects);
 const banners=standards(land,actors);
 land.particles=effects.particles;
 land.updaters.push(state=>{
   actors.begin();effects.begin();
   giants(state);
   leaps(state);
   banners(state);
   battle(state);
   actors.end();
 });
}

import {crags,fogBank} from './maw-crags.js';
import {impacts} from './maw-impact.js';
import {guard} from './maw-guard.js';
import {beast} from './blackjaw-beast.js';
import {station} from './maw-line.js';

export function* blackjawPass(land){
 yield* crags(land);
 const giant=yield* beast(land);
 const armor=yield* guard(land);
 const mist=fogBank(land),p=land.route.at(station),hits=impacts(land);
 let pose;
 land.updaters.push(state=>{
   armor.update(state);
   pose=giant.update(state);
   land.view.u.maw.value.set(p.x,p.z,hits.update(state,pose),pose.flame);
 });
 land.particles=(state,lights,steam)=>{
   if(!pose||state.high>=.997)return;
   giant.effects(state,lights,steam);
   hits.effects(state,pose,lights,steam);
   armor.effects(state,lights,steam);
   mist(state,lights,steam);
 };
}

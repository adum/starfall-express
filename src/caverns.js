import {Company} from './shape.js';
import {sightlines,site,azure,mint,amethyst} from './caverns/kit.js';
import {convoys} from './caverns/cues.js';
import {cartKit,crossing,courier} from './caverns/carts.js';
import {procession} from './caverns/procession.js';
import {devotion} from './caverns/vigil.js';
import {reliquary} from './caverns/altar.js';
import {mill} from './caverns/mill.js';
import {repairs} from './caverns/repair.js';
import {colonies} from './caverns/colonies.js';
import {spores} from './caverns/spores.js';
import {springs} from './caverns/seep.js';
import {gardens} from './caverns/gardens.js';
import {troupe} from './caverns/folk.js';
import {lighting,footprints} from './caverns/light.js';
import {caverns} from './caverns/stone.js';

export function* glimmergill(land){
 land.view.compileCaverns();
 yield;
 const illuminate=lighting(land),finishShadows=footprints(land);
 land.cast=new Company(land);
 land.sparks=[];land.targets=[];
 yield* caverns(land);
 yield* troupe(land);
 yield* colonies(land);
 yield* springs(land);
 yield* gardens(land);
 const kit=cartKit(land);
 for(const args of convoys)crossing(land,kit,...args);

 yield* repairs(land,kit);
 yield* mill(land);
 courier(land,kit);
 yield* reliquary(land);
 yield* devotion(land);
 yield* procession(land);
 yield* spores(land);
 for(let i=-3;i<=27;i++){
   const s=i*17+3,k=i%2?1:-1;
   const x=k*(s<145?8.3:s<282?7.66:10.6);
   const color=s<145?(i%2?azure:mint):s<282?0xff8538:i%2?amethyst:0x687aff;
   land.lantern(s,site(land,s,x,5.3).p,color,26,1.081,.077);
 }
 finishShadows();
 sightlines(land);
 land.updaters.push(state=>{
   land.targets.length=0;
   land.cast.update(state);
   illuminate(state);
   land.view.keeperTarget=state.age<24.54?land.targets:null;
 });
 land.particles=(state,lights,mist)=>{
   if(state.high>.98)return;
   for(const emit of land.sparks)emit(state,lights,mist);
 };
}

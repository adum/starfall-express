import {Company} from './shape.js';
import {observatory,glint} from './mountain/summit.js';
import {eagles} from './mountain/eagles.js';
import {hikers,lookouts} from './mountain/hikers.js';
import {lift} from './mountain/lift.js';
import {cascade,compileFalls,spray} from './mountain/cascade.js';
import {village,chimneys} from './mountain/village.js';
import {groves} from './mountain/grove.js';
import {lakeside} from './mountain/lake.js';
import {valley} from './mountain/valley.js';
import {massif} from './mountain/rock.js';
import {lakeLayer} from './mountain/light.js';
import {viaduct} from './mountain/viaduct.js';

export function* mountLarkspur(land){
 compileFalls(land.view);
 land.cast=new Company(land);
 land.targets=[];land.hikers=[];
 yield* valley(land);
 yield* massif(land);
 yield* viaduct(land);

 yield* cascade(land);
 // At the water's reach the train, trees and village details are
 // subpixel. Limit the reflection pass to the valley, stone and falls.
 for(const root of [land.ground,land.atmos]){
   for(const mesh of root.children)mesh.layers.enable(lakeLayer);
 }
 yield* groves(land);
 yield* village(land);
 yield* lakeside(land);
 yield* lift(land);
 yield* observatory(land);
 yield* eagles(land);
 yield* lookouts(land);
 yield* hikers(land);
 land.updaters.push(state=>{
   land.cast.update(state);
   land.view.keeperTarget=state.age<25?land.targets:null;
 });
 land.particles=(state,lights,steam)=>{
   if(state.high>=.97)return;
   spray(state,lights,steam);
   glint(land,state,lights);
   chimneys(land,state,steam);
 };
}

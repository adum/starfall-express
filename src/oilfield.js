import {Company} from './shape.js';
import {desert} from './oilfield/terrain.js';
import {flares,flash} from './oilfield/flares.js';
import {loading} from './oilfield/loading.js';
import {stores} from './oilfield/supply.js';
import {range} from './oilfield/range.js';
import {depot} from './oilfield/depot.js';
import {convoy} from './oilfield/truck.js';
import {roughnecks} from './oilfield/hands.js';
import {shifts} from './oilfield/work.js';
import {wildcat} from './oilfield/gusher.js';
import {derricks} from './oilfield/derrick.js';
import {rodPumps} from './oilfield/pump.js';

export function* redrock(land){
 land.view.compileOilfield();
 land.cast=new Company(land);
 land.emitters=[];land.targets=[];
 yield;
 yield* desert(land);
 yield* rodPumps(land);
 yield* flares(land);
 yield* derricks(land);
 yield* wildcat(land);
 yield* roughnecks(land);
 yield* shifts(land);
 yield* convoy(land);
 yield* depot(land);
 yield* loading(land);
 yield* range(land);
 yield* stores(land);
 // The horizon needs complete silhouettes for tanks and towers.
 // Small equipment is already lost in the dust by the second bend.
 for(const [name,g] of land.models){
   if(/^(drum|oilStain|wheelShade|chip|manifold|console|bench|head|watch|standpipe)/.test(name))g.userData.cull=[0,139];
   if(/^(pipeStack|post|dock|crane)/.test(name))g.userData.cull=[0,214];
 }
 land.updaters.push(state=>{
   land.view.u.oil.value.set(state.age,flash(state.wave),0,state.s);
   land.targets.length=0;
   land.cast.update(state);
   land.view.keeperTarget=state.age<24.54?land.targets:null;
 });
 land.particles=(state,lights,dust)=>{
   if(state.high>.969)return;
   for(const emit of land.emitters)emit(state,lights,dust);
 };
}

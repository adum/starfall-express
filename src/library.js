import {circuit} from './line.js';
import {Company} from './shape.js';
import {bindery} from './library/bindery.js';
import {halls} from './library/halls.js';
import {stairs} from './library/stairs.js';
import {lustre} from './library/lustre.js';
import {collections} from './library/collections.js';
import {flight} from './library/flight.js';
import {custodian} from './library/keeper.js';
import {dragon} from './library/dragon.js';
import {garden} from './library/garden.js';
import {story} from './library/story.js';
import {atlas} from './library/atlas.js';
import {reading} from './library/reading.js';
import {skyline} from './library/skyline.js';
import {gateways} from './library/gates.js';
import {lightRoom} from './library/light.js';
import {pools} from './library/pools.js';

export function* infiniteLibrary(land){
 land.view.compileLibrary();
 land.cast=new Company(land);
 land.afterHours=Math.floor(land.route.index/circuit)%2;
 land.candles=[];land.emitters=[];land.targets=[];
 const finishPools=pools(land);
 yield;
 yield* bindery(land);
 yield* halls(land);
 yield* gateways(land);
 yield* skyline(land);
 yield* stairs(land);
 yield* reading(land);
 yield* atlas(land);
 yield* story(land);
 yield* garden(land);
 yield* dragon(land);
 yield* custodian(land);
 yield* flight(land);
 yield* collections(land);
 yield* lustre(land);
 finishPools();
 land.windows.finish();
 land.bindings.finish();
 land.updaters.push(state=>{
   lightRoom(land,state);
   land.targets.length=0;
   land.cast.update(state);
   land.view.keeperTarget=state.age<24.54?land.targets:null;
 });
 land.particles=(state,lights,dust)=>{
   if(state.high>.966)return;
   for(const emit of land.emitters)emit(state,lights,dust);
 };
}

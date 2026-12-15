import {v} from './math.js';
import {keeperPaint} from './keeper-craft.js';
import {keeper} from './keeper.js';
import {adornCave} from './lantern-grotto.js';
import {spindrift} from './spindrift.js';
import {flurry} from './flurry.js';
import {crossings} from './icegate.js';
import {refuges} from './refuges.js';
import {depthMarkers} from './snow-poles.js';
import {forest} from './polar-fir.js';
import {glacier} from './glacier.js';
import {snowfield} from './snowfield.js';

import {snowPlow} from './plow.js';
import {rime} from './rime.js';

export function* whiteout(land){
 land.fires=[];
 flurry(land);keeperPaint(land.view);
 land.view.compileWinter();yield;
 yield* snowfield(land);yield;
 const plow=snowPlow(land),spray=spindrift(land);yield;
 yield* rime(land);
 yield* glacier(land);yield;
 yield* crossings(land);yield;
 const den=yield* keeper(land);yield;
 yield* adornCave(land,den);yield;
 yield* forest(land);yield;
 yield* refuges(land);yield;
 yield* depthMarkers(land);yield;
 land.updateTrain=(stock,state)=>{
   plow(stock,state);land.snowCaps(stock,state);
   const {u}=land.view;
   const car=stock.groups[3],rear=stock.groups[0];
   land.observation=rear;
   const head=car.localToWorld(v(0,2.641,-5.61));
   const dir=v(0,0,-1).applyQuaternion(car.quaternion);
   const tail=rear.localToWorld(v(0,1.84,4.813));
   u.snowBeam.value.set(head.x,head.y,head.z,dir.x);
   u.snowTail.value.set(tail.x,tail.y,tail.z,dir.z);
 };
 land.particles=(state,lights,steam)=>{
   land.hutSmoke(state,steam);
   spray(state);
   land.keeperFx(state,lights,steam);
   land.grottoFx(state,lights);
   land.plowLights(lights);
   const eye=land.view.camera.position;
   for(const [p,colour,w] of land.fires){
     if(p.distanceToSquared(eye)<12500)lights.add(p,w,w,colour,.82,.346);
   }
 };
}

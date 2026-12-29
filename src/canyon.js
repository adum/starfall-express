import {mix,v} from './math.js';
import {atRiver} from './canyon/line.js';
import {rockfall,rubble,masonry} from './canyon/blocks.js';
import {crossings} from './canyon/bridges.js';
import {rafts} from './canyon/rafts.js';
import {bighorns,coatLight} from './canyon/bighorns.js';
import {condors} from './canyon/condors.js';
import {scrub} from './canyon/scrub.js';
import {ground} from './canyon/ground.js';
import {stone} from './canyon/stone.js';
import {channel,colorado} from './canyon/river.js';

export function* grandCanyon(land,plateau){
 land.view.compileCanyon({stone,colorado,rubble,masonry,coatLight});
 yield* ground(land,plateau);
 channel(land);
 yield* crossings(land);
 yield* rockfall(land);
 yield* scrub(land);
 land.targets=[];
 land.updaters.push(()=>{land.targets.length=0});
 condors(land);
 rafts(land);
 yield* bighorns(land);
 // A raft can project right onto a nearby cliff. Don't let a tap
 // there count unless the passenger can see across the intervening rock.
 const taps=[],point=v(),clip=v();
 land.updaters.push(state=>{
   if(!atRiver(state.age))return;
   const {camera}=land.view,eye=camera.position;
   taps.length=0;
   for(const target of land.targets){
     const {node,y=0}=target;
     point.copy(node.position);
     point.y+=y*node.scale.y;
     clip.copy(point).project(camera);
     if(clip.z< -1||clip.z>1||Math.abs(clip.x)>1.06||Math.abs(clip.y)>1.06)continue;
     const steps=Math.ceil(eye.distanceTo(point)/1.6);
     let hidden=false;
     for(let i=1;i<steps;i++){
       const u=i/steps;
       if(mix(eye.y,point.y,u)<land.elevation(mix(eye.x,point.x,u),-mix(eye.z,point.z,u))){
         hidden=true;
         break;
       }
     }
     if(!hidden)taps.push(target);
   }
   land.view.keeperTarget=taps;
 });
}

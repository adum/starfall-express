import {T,v,place,PI,sin,cos,clamp,windowed,smooth,hash,rng} from './math.js';
import {greenway} from './greenway.js';
import {ducks} from './duckrun.js';
import {blackwater} from './blackwater.js';
import {wickPaint} from './wick-paint.js';
import {postBoat} from './tug.js';
import {ratcliffe} from './wick-lane.js';
import {floodgate} from './outfall.js';
import {theBaron} from './baron.js';
import {plumbing} from './wick-pipes.js';
import {drops} from './wick-drops.js';
import {timetables} from './foundry-seals.js';
import {liftEngine} from './lift-engine.js';
import {sewers} from './wick-vault.js';
import {W,zones,zoneAt,water} from './wick-iron.js';

export function* gutterwick(land){
 const {view,route}=land,u=view.u;
 if(!view.wickFX){view.wickFX=wickPaint(view);yield}
 view.compileWick();
 const lamps=[],effects=[];
 land.halo=(p,col,width,alpha,star=.04)=>lamps.push({p,col,width,alpha,star});
 land.fx=fn=>effects.push(fn);
 land.updaters.push(({age,s})=>{
   u.barge.value.set(-1000.,-1000.,-1000.,-1000.);
 });
 yield;
 drops(land);yield;
 yield* sewers(land);
 yield* plumbing(land);
 yield* liftEngine(land);
 yield* timetables(land);
 yield* floodgate(land);
 yield* ratcliffe(land);
 yield* postBoat(land);
 yield* theBaron(land);
 yield* ducks(land);
 yield* greenway(land);
 yield* blackwater(land);
 land.finishDrops();
 // In the dark hauls we only need nearby pipework in the choppy reflection.
 // The threshold stays beyond the last visible cast-iron silhouette in fog.
 const small=view.tile;
 const names=new Map();
 for(let [name,g] of land.models){
   names.set(g,name);
   if(name.startsWith('canal town '))continue;
   const detail=/manifold|climb|three mains|rat pier|wick mushrooms|drain ivy|inspection|bracket/.test(name);
   const reach=detail?(small?90:119):(small?144:187);
   const limits=g.userData;
   if(!limits.cull||limits.cull[1]>reach)limits.cull=[0,reach];
   if(name==='gas lantern')limits.cull=[0,207];
   if(!limits.ranges)limits.ranges={mirror:[0,detail?(small?68:94):(small?87:133)]};
 }
 yield;land.flush();
 for(let obj of land.ground.children){
   if(obj.userData.mobile)continue;
   const key=names.get(obj.geometry)||'';
   if(!/^(?:rat |shop|brandy|packing|walk|wick mushrooms|gas lantern|bracket)/.test(key)){
     obj.layers.set(1);
   }
 }
 yield;
 land.updateTrain=(stock,state)=>{
   const loco=stock.groups[3],back=stock.groups[0];
   const head=loco.localToWorld(v(0,2.64,-5.72)),axis=v(0,0,-1).applyQuaternion(loco.quaternion);
   const tail=back.localToWorld(v(0,1.84,4.802));
   u.snowBeam.value.set(head.x,head.y,head.z,axis.x);
   u.snowTail.value.set(tail.x,tail.y,tail.z,axis.z);
 };
 land.particles=(state,lights,steam)=>{
   if(state.high>.96)return;
   const cam=view.camera.position;
   for(const {p,col,width,alpha,star} of lamps){
     let d=p.distanceToSquared(cam);
     if(p.z>cam.z+5.2||d>17394)continue;
     const f=alpha*(1.-smooth(4483,17394,d))*(.96+.049*sin(state.age*7.31+p.z*8.39));
     lights.add(p,width,width,col,f,star);
   }
   for(const f of effects)f(state,lights,steam,cam);
 };
}

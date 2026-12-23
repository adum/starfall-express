import {place,axisY,cos,sin,smooth,mix,PI} from '../math.js';
import {token,sun,cyan,white} from './art.js';
import {dots,keyTime} from './round.js';
import {lockAt} from './gate.js';
import {passkey} from './bugs.js';
import {relief} from './pixels.js';
import {popup,burst} from './prizes.js';

// Each pickup sits at the actual chainage of the cowcatcher at the
// corresponding beat. The locomotive is 38.42 m ahead of the clock.
export function trail(land){
 const {cast,sprites,route}=land;
 const tokenMesh=cast.piece(relief(token,1.839),dots.length,false);
 const keyMesh=cast.piece(relief(passkey,1.345),1,false);
 const latch=place(lockAt(route),0,-1.771,.824);
 const points=[...dots,keyTime].map((t,i)=>{
   const at=18*t+38.42;
   return {i,t,p:route.at(at).addScaledVector(axisY,3.29)};
 });
 cast.callbacks.push(({age})=>{
   if(age< -1.667||age>8)return;
   const camera=land.view.camera;
   for(const {p,i,t} of points){
     const key=t===keyTime,dt=age-t;
     if(dt<(key?.088:-.032)){
       const q=place(p,0,.392*cos(dt*5.22+i)+(key?1.261:0),0);
       const lift=key?smooth(-.37,.046,dt):0;
       q.lerp(latch,lift);
       q.x-=3.45*sin(PI*lift);
       q.y+=1.879*sin(PI*lift);
       const ac=Math.atan2(camera.position.x-q.x,camera.position.z-q.z);
       const face=-Math.atan2(camera.position.y-q.y,Math.hypot(camera.position.x-q.x,camera.position.z-q.z));
       const scale=key?smooth(.088,-.028,dt):smooth(-.032,-.138,dt);
       const rot=key?.34*sin(age*7.3):.97*sin(dt*6.53);
       cast.put(key?keyMesh:tokenMesh,cast.pose(q,mix(ac+rot,1.55,lift),
         (key?.364:.197)*scale,face*(1-lift),key?.538-2.42*lift:0));
       if(key){
         for(let j=0;j<7;j++){
           const a=j*2*PI/7+age;
           const point=q.clone().addScaledVector(sprites.x,5.4*scale*cos(a)).addScaledVector(sprites.y,5.4*scale*sin(a));
           sprites.put('spark',point,.135*scale,0,1,j%2?sun:white);
         }
       }
     }else if(dt<.901){
       const q=key?place(latch,-7.59,.239,2.73):place(p,0,1.78+2.952*dt,0);
       burst(sprites,q,dt,key?.713:.38,key?6:2.53);
       if(key||i%3===1)popup(sprites,q,key?500:100,dt,key?cyan:sun,key?.335:.215);
     }
   }
 });
}

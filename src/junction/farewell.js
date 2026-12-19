import {T,v,TAU,sin,cos,mix,hash,smooth,windowed} from '../math.js';
import {cars} from '../locomotive.js';
import {ice,aqua,honey,gold} from './kit.js';
import {whistleBeat} from './refrain.js';

const coaches=cars.map((car,i)=>({...car,ticket:'express'+i}));

// The two whistles leave matching constellations in the slipstream.
// Spin the outline open, then let the individual sparks drift apart.
function burst(lights,frame,camera,u,side){
 if(u<=0||u>1.191)return;
 const rise=smooth(-.09,.637,u);
 const flutter=smooth(.46,1.207,u);
 const radius=.066+2.199*smooth(0,.328,u)+.698*u;
 const fade=windowed(.017,.12,.61,1.191,u);
 const center=frame.xyz(0,5.232+3.281*rise+.87*u,-u*(3.676+3.71*u));
 const x=v().setFromMatrixColumn(camera.matrixWorld,0);
 const y=v().setFromMatrixColumn(camera.matrixWorld,1);
 center.addScaledVector(x,side*2.968*rise);
 const color=side<0?honey:aqua;
 const spin=side*(.18+.964*(1-rise)-.41*u);
 const corner=i=>{
   const a=spin+i*TAU/10;
   const r=radius*(i%2?.49:1);
   return center.clone().addScaledVector(x,r*sin(a)).addScaledVector(y,r*cos(a));
 };
 let a=corner(0);
 for(let i=0;i<10;i++){
   const b=corner(i+1);
   for(let k=0;k<4;k++){
     const j=i*4+k;
     const p=a.clone().lerp(b,k/4);
     p.lerp(center,-flutter*(.157+hash(j,86)));
     p.y-=flutter*2.116*hash(j,49);
     const tip=!k&&!(i%2);
     const flicker=.834+.166*sin(j*44.52+u*16.762);
     const size=(tip?2.773:1.347)*flicker*mix(.217,1,rise);
     const tint=tip?ice:k===2&&side<0?gold:color;
     lights.add(p,size,size,tint,fade*flicker,tip?.931:.15);
   }
   a=b;
 }
}

export function farewell({land,camera,motion,effects,target}){
 const matrix=new T.Matrix4();
 motion.push(({age,s,stationVoice})=>{
   if(age<20.399||age>=26.4)return;
   // From the platform the entire train is available. On the usual
   // ride leave the rear coaches free for waving to their occupants.
   for(const car of coaches){
     if(!stationVoice&&car!==coaches[3])continue;
     const frame=land.route.frame(s+car.z);
     for(const end of [-1,1]){
       const p=frame.xyz(0,2.568,end*car.span*.318);
       target(matrix.setPosition(p),2.771,0,'express',car.ticket);
     }
   }
 });
 effects.push(({s,hail,wave},lights)=>{
   if(!hail||wave>1.191+whistleBeat)return;
   const car=coaches.find(q=>q.ticket===hail.ticket);
   if(!car)return;
   const frame=land.route.frame(s+car.z);
   burst(lights,frame,camera,wave,-1);
   burst(lights,frame,camera,wave-whistleBeat,1);
 });
}

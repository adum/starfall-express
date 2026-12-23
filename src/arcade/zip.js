import {place,sin,lerp,windowed,mix,smooth} from '../math.js';
import {boost} from './prizes.js';
import {sortie} from './sortie.js';
import {jumpAt} from './leap.js';
import {white,gold,cyan,mint,violet,red,melon} from './art.js';

function chase(route,s,t){
 const p=route.at(s+20.142);
 const entry=smooth(-.579,1.041,t);
 p.x=mix(-4.2,p.x-9.542,entry);
 p.z=Math.min(-6.33,p.z);
 p.y+=7.4+1.364*sin(t*4.31);
 return p;
}

const trail=[violet,cyan,mint,gold,melon,red];
// A boost paints a rainbow in the wake of a jump. Resample the arc
// so every ribbon still meets the scarf at a variable frame rate.
function ribbons(land,t,wave){
 const k=windowed(7.181,7.731,14.21,14.89,t);
 if(!k)return;
 const {sprites,route}=land;
 const dash=windowed(0,.212,1.618,2.271,wave);
 for(let i=1;i<=22;i++){
   const past=i*.031;
   const {p}=jumpAt(route,t-past);
   const size=k*(1-i/26);
   if(dash&&past<wave){
     for(let j=0;j<trail.length;j++){
       const q=place(p,-.313,1.04+(j-2.5)*.343*size,0);
       sprites.put('dot',q,.44*size*dash,0,2.625,trail[j]);
     }
   }
   if(i%3===1&&t-past>7.2){
     const star=place(p,-.136,1.034+sin(12*i+9*t),0);
     sprites.put('spark',star,.167*size,0,1,i%2?gold:white);
   }
 }
}

export function courier(land){
 const {route,sprites}=land;
 land.cast.callbacks.push(({age:t,wave,s})=>{
   if(t< -1.31||t>=14.579)return;
   const start=smooth(-1.31,-.563,t);
   const level=smooth(6.52,7.17,t);
   const hop=jumpAt(route,t);
   const p=level?lerp(chase(route,s,t),hop.p,level):chase(route,s,t);
   if(t>14.343)p.lerp(sortie(route,t).seat,smooth(14.343,14.579,t));
   const size=(.271-.022*level)*start;
   const art=level===1?hop.frame:wave<1?3:2;
   ribbons(land,t,wave);
   const tip=mix(.086*sin(t*5.42),-.116*hop.rise,level);
   const squish=hop.crush*level;
   sprites.put('zip'+art,p,size*(1-.087*squish),tip,1+.156*squish);
   boost(land,p,t,wave);
 });
}

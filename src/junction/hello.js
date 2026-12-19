import {v,clamp,max,mod} from '../math.js';

export const atJunction=t=>t>=-3.61&&t<26.41;
export const lastFlight=23.892;
export const sendsBirds=t=>t>=18.997&&t<=lastFlight;
export const signedPrint=t=>t>13.242&&t<17.308;
export const delivery=(t,i)=>i?t>=3.159&&t<=4.329:t>=-.381&&t<=1.962;
export const release=(t,i)=>max(t+.119,i?3.721:.029);

// A keyboard wave in a close-up addresses the subject in the shot.
// Pick the most central visible member of a group and keep their
// ticket so the right passenger, bowl or platform answers.
export function focus(voice,{camera,keeperTarget},portrait){
 const p=v(),answer={voice,pan:0,rise:0};
 let best=Infinity;
 for(const {node,y,voice:id,ticket} of keeperTarget){
   if(id!==voice||portrait!=null&&portrait!==ticket)continue;
   p.set(0,y,0).applyMatrix4(node.matrixWorld);
   const distance=p.distanceTo(camera.position);
   p.project(camera);
   if(p.z< -1||p.z>=1||Math.abs(p.x)>1.19||Math.abs(p.y)>1.19)continue;
   const score=p.x*p.x+p.y*p.y+.0021*distance;
   if(score>=best)continue;
   best=score;
   answer.ticket=ticket;
   answer.pan=clamp(p.x,-.87,.87);
   answer.rise=p.y;
 }
 return answer;
}

// A second tap can start a reply without snatching a flying letter
// back to its courier. Keep only the current dispatches and their
// original local times. No scene objects survive the change of stop.
export function hail(previous,time,contact){
 const age=mod(time+4,36)-4;
 const mail=[0,1].map(i=>{
   const sent=previous?.mail[i];
   if(sent!=null&&age<release(sent,i)+2.111)return sent;
   return delivery(age,i)?age:null;
 });
 const flight=previous?.flock;
 const flock=flight!=null&&age-flight<2.469?flight:sendsBirds(age)?age:null;
 const sign=previous?.sign??(signedPrint(age)?age:null);
 return {time,age,ticket:contact.ticket,x:contact.pan,y:contact.rise,mail,flock,sign};
}

import {axisY,PI,clamp,mix,max,min,step} from '../../math.js';
import {point} from '../form.js';
import {trains} from './trains.js';
import {locals} from './locals.js';

export const opening=-3.6,departure=26.4;

export function replay(station){
 const {camera,view}=station;
 const angles={trains:trains(station),locals:locals(station)};
 let previous;
 return (mode,state,aspect)=>{
   const t=state.age;
   const shots=angles[mode];
   if(!Array.isArray(shots)||t<opening-.00001||t>=departure)return false;
   let i=0;
   while(i+1<shots.length&&shots[i+1].at<=t)i++;
   const move=shots[i];
   state.stationVoice=move.voice;
   const {at,from,to,bend,ease,width,track}=move;
   const span=(shots[i+1]?.at??departure)-at;
   const u=clamp((t-at)/span),progress=mix(u,step(u),ease);
   const marks=from.map((a,k)=>mix(a,to[k],progress)+(bend?.[k]??0)*4*u*(1-u));
   const [x,y,z,tx,ty,tz,fov,roll]=marks;
   const subject=move.subject(state);
   // On a tracking shot the camera itself moves along the platform.
   const eye=track?point:subject;
   camera.position.copy(eye(x,y,z));
   camera.up.copy(axisY);
   camera.lookAt(subject(tx,ty,tz));
   camera.rotateZ(roll);
   // Keep the subject inside a portrait frame without moving the
   // lens backwards through a train or the queue on the next island.
   const scale=max(1,width/aspect);
   camera.fov=min(116,Math.atan(Math.tan(fov*PI/360)*scale)*360/PI);
   camera.aspect=aspect;
   camera.updateProjectionMatrix();camera.updateMatrixWorld();
   if(move!==previous)view.mirrorFresh=false;
   previous=move;
   return true;
 };
}

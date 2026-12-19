import {sin,cos,PI,dir,cross,lerp,smooth,clamp,floor,abs} from './math.js';

// A pair of additional branches, each with its own local gravity pointing
// in towards the real line. Flare them out into space at both ends.
export function branch(route,shift,side,twist){
 const points=[],gravity=[];
 const center=route.at(816+shift);
 let distance=0,origin=0,previous;
 for(let z=548;z<=1136;z++){
   const q=z-843;
   const a=twist*(.022*q+.29*sin(q*.029))+(side?PI:0);
   const r=(side?22.5+4.6*cos(.039*q):19.9-3.75*cos(.045*q))+236*smooth(171,294,abs(q));
   const frame=route.frame(z+shift);
   const p=frame.xyz(-sin(a)*r,cos(a)*r+2.4),up=dir(p,frame.xyz(0,2.4));
   p.sub(center);
   // Resample the twisting branch by arc length. The couplings should
   // stay closed even where the two trains run at different speeds.
   if(!previous){points.push(p);gravity.push(up)}
   else{
     const d=previous.p.distanceTo(p);
     while(points.length<=distance+d){
       const t=(points.length-distance)/d;
       points.push(lerp(previous.p,p,t));gravity.push(lerp(previous.up,up,t));
     }
     distance+=d;
   }
   previous={p,up};
   if(!q)origin=distance;
 }
 const sample=(path,s)=>{
   const q=clamp(origin+s,0,path.length-1.00001),i=floor(q);
   return lerp(path[i],path[i+1],q-i);
 };
 const at=s=>sample(points,s);
 const frame=s=>{
   const p=at(s),f=dir(at(s-1),at(s+1)),x=cross(f,sample(gravity,s)).normalize(),y=cross(x,f);
   const pos=(w,h)=>p.clone().addScaledVector(x,w).addScaledVector(y,h);
   return {p,x,y,f,pos};
 };
 const echo=(t,z,half)=>{
   const s=t*57+2+z,axes=frame(s);
   axes.p=lerp(at(s-half),at(s+half),.5);
   return axes;
 };
 return {echo,frame,from:2-Math.floor(origin),to:points.length-3-Math.ceil(origin)};
}

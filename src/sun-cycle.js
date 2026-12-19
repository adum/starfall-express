import {sin,cos,max,windowed} from './math.js';

// The railway runs along a small patch of the curved photosphere. Place
// the prominences, boiling gas, jets and horizon on the same arc.
const depth=10,curve=.00027,centerZ=-211;
export const solarFloor=(x,z)=>-depth-curve*(x*x+(z-centerZ)**2);
export const solarCurve=`
 const vec2 solarCenter=vec2(0.,float(${centerZ}));
 const float curvature=${curve};
 float solarFloor(vec2 p){
   vec2 offset=p-solarCenter;
   return -float(${depth})-curvature*dot(offset,offset);
 }
`;
function foot(route,s,x){
 const p=route.frame(s).xyz(x);
 p.y=solarFloor(p.x,p.z);
 return p;
}
export const arches=[[111,36,51,14,-12],[333,41,44,-12,11]];
// Pressure builds in the quieter intervals between ejections. Only one
// is ever active, so the three boils can share the same moving mesh.
export const boils=[
 {s:151,x:23,pop:5.74,radius:15.4,height:17.6,rise:2.68},
 {s:266,x:-31,pop:12.77,radius:16.8,height:21.3,rise:2.36},
 {s:450,x:22,pop:21.93,radius:16.3,height:24,rise:2.94}
];
export function boilSites(route){
 return boils.map(event=>({...event,p:foot(route,event.s,event.x)}));
}
// First a leaning spray, then a broad detached bubble, then a tall
// corkscrew. Launch timing is shared by the shaders and tap targets.
export const release=[.046,.886];
export const bursts=[
 {s:108,x:-54,start:-2.76,duration:6.4,width:43,height:82,slant:.69,spread:.74,stem:.96},
 {s:267,x:58,start:6.15,duration:7.02,width:56,height:113,slant:.475,spread:1.147,stem:.758},
 {s:451,x:-48,start:15.51,duration:7.71,width:64,height:124,slant:.27,spread:.93,stem:1.06}
];
export function activeRegions(route){
 return bursts.map(({s,x,...event})=>({...event,p:foot(route,s,x),s}));
}
export function activity(t){
 let heat=0;
 for(const {start,duration} of bursts){
   const age=(t-start)/duration;
   heat=max(heat,windowed(0,.226,.287,.83,age)+.34*windowed(.25,.46,.5,.91,age));
 }
 return heat;
}

// A prominence arches over the line. Each end is anchored deep below
// the surface so that even a low trough cannot reveal the cut end.
export function magneticArch(route,s,span,height,skew,lean){
 const {r,f,p}=route.frame(s);
 return (t,offset=0,swell=0)=>{
   const a=t*Math.PI,q=sin(a);
   const point=p.clone().addScaledVector(r,(span+swell)*cos(a)+lean*q*q)
     .addScaledVector(f,skew*cos(a)+offset);
   point.y=solarFloor(point.x,point.z)-5+(height+5+swell)*q;
   return point;
 };
}

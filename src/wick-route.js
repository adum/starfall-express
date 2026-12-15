import {sin,cos,clamp,windowed,dir,v,cross,axisY,mix,max,PI} from './math.js';
export const lowWater=-1.535;
export const outfalls=[[-6,1],[18,-1],[42,1],[66,-1],[90,1],[114,1],[138,-1],[162,1],[186,-1],[210,1],[234,1],[258,1],[282,-1],[390,-1]];
export function fallVolume(s,side){
 let nearest=78;
 for(let [d,k] of outfalls)if(k===side)nearest=Math.min(nearest,Math.abs(d-s));
 return 1./(1.+.015*nearest*nearest);
}
export const gutterTurn=(s,i)=>{
 const seed=i===16?0:sin(i*1.48)*.124;
 return .114*cos(.03*s+seed)+.009*sin(.0116*s-.2);
};
// Trade a little time from the two straights for a slow pass by the pools.
// Both acceleration and velocity join the orbital timetable continuously.
export function rate(a,b,t){
 const k=clamp((t-a)/(b-a));
 return k*k*k*(10+k*(-15+6*k));
}
function slope(a,b,t){
 const k=clamp((t-a)/(b-a));
 return 30*k*k*(1-k)*(1-k)/(b-a);
}
export const lockShift=t=>23*rate(1,9,t)-47*rate(9,16,t)+24*rate(16,23,t);
export const lockSpeed=t=>18+23*slope(1,9,t)-47*slope(9,16,t)+24*slope(16,23,t);
export function wickView(camera,target,route,state,aspect,narrow,portrait){
 const {age,s}=state;
 const mixin=rate(-4.286,-1.151,age)*rate(26.319,22.581,age);
 if(!mixin)return;
 const show=rate(7.972,11.455,age)*rate(16.272,14.093,age);
 const boat=rate(-.43,2.387,age)*rate(6.328,3.9,age);
 const open=rate(3.786,5.73,age)*rate(10.516,8.115,age);
 const bias=show+.768*boat;
 const p=route.at(s),axis=dir(route.at(s-20),route.at(s+15)),right=cross(axis,axisY).normalize(),top=cross(right,axis);
 const dx=6.419-1.478*narrow-2.378*portrait+open*.563-bias*(1.121-.447*portrait);
 const dy=7.577+.351*narrow-bias*1.026-.46*open;
 const offset=axis.clone().multiplyScalar(-Math.sqrt(16.7**2-dx**2-dy**2)).addScaledVector(right,dx).addScaledVector(top,dy);
 camera.position.sub(p).lerp(offset,mixin).setLength(16.7).add(p);
 camera.up.lerp(top,mixin).normalize();
 const aim=dir(route.at(s-11),route.at(s+37));
 const sight=p.clone().addScaledVector(aim,14.3)
   .addScaledVector(right,-.916-.468*narrow-bias*(4.33+1.165*narrow)+.76*open)
   .addScaledVector(axisY,4.44+.778*open-.868*bias);
 target.lerp(sight,mixin);
 return {mixin,fov:max(62.219+4.338*narrow+6.74*portrait+open*3.13-show*1.783,Math.atan(.553/aspect)*360/PI)};
}

import {PI,sin,clamp,max,mod,dir,cross,axisY,windowed} from './math.js';
const ease=(a,b,t)=>{const k=clamp((t-a)/(b-a));return k*k*k*(10+k*(-15+6*k))};
const slope=(a,b,t)=>{const k=clamp((t-a)/(b-a));return 30*k*k*(1-k)*(1-k)/(b-a)};
export const duneShift=t=>13*ease(0,6.325,t)-43*ease(6.325,18.277,t)+30*ease(18.277,24,t);
export const duneSpeed=t=>18+13*slope(0,6.325,t)-43*slope(6.325,18.277,t)+30*slope(18.277,24,t);
export const duneTurn=(s,i)=>.292*sin(.02973*s-.204+.115*sin(i*5.728))+.064*sin(.0456*s-.737);
export const level=-4.046;
export const day=9.732;
// A day passes in transit. The south pole of each gust reaches the west
// shore first. Ripples have the same phase on the trees and in the sand.
export const meridian=(x,z)=>-.023*x-.0097*z+.116*sin(.043*z+.032*x);
export const localTime=(t,offset=0)=>mod(t+offset,day);
export const swell=u=>windowed(1.284,1.876,4.343,5.618,u);
export const front=u=>windowed(.521,1.329,1.469,2.423,u);
export const induction=u=>.118+.636*windowed(.44,1.512,1.963,4.667,u)+.881*windowed(3.997,5.58,7.692,9.725,u);
export function duneView(camera,target,route,state,aspect,narrow,portrait){
 const {age:t,s}=state,mixin=ease(-4.618,-2.136,t)*ease(26.98,22.831,t);
 if(mixin<=0)return;
 const pulse=(a,b,c,d)=>ease(a,b,t)*ease(d,c,t);
 const land=pulse(-5,-2.56,-1.774,.671),glass=pulse(.215,2.775,4.213,6.284);
 const grove=pulse(3.417,5.986,8.327,10.938),hunt=pulse(8.964,11.81,15.973,18.273);
 const ridge=pulse(16.143,18.615,20.613,22.8),escape=pulse(20.453,22.369,24.381,26.391);
 const p=route.at(s),f=dir(route.at(s-13),route.at(s+24)),r=cross(f,axisY).normalize(),up=cross(r,f);
 const x=8.019-2.425*narrow-3.14*portrait-land*1.587-.864*glass+.331*grove-1.139*hunt-1.185*escape;
 const y=7.314+.917*narrow+.871*land+.886*glass-.276*grove+.393*hunt-.509*ridge+.471*escape;
 const arm=f.clone().multiplyScalar(-Math.sqrt(16.7**2-x**2-y**2)).addScaledVector(r,x).addScaledVector(up,y);
 camera.position.sub(p).lerp(arm,mixin).setLength(16.7).add(p);
 camera.up.lerp(up,mixin).normalize();
 const heading=dir(route.at(s-6),route.at(s+34)),right=cross(heading,axisY).normalize(),above=cross(right,heading);
 const aim=-1.182-.621*narrow-.486*glass-(1.992+1.591*narrow)*grove-(3.632+1.964*narrow)*hunt-(1.344+.931*narrow)*ridge+.439*escape;
 const h=5.658+.521*land+.029*glass+.931*grove+.558*hunt+1.057*ridge+.387*escape-.19*portrait;
 target.lerp(p.clone().addScaledVector(heading,14.913).addScaledVector(right,aim).addScaledVector(above,h),mixin);
 return {mixin,fov:max(58.223+5.29*narrow+8.63*portrait+2.216*glass+1.265*grove+1.796*hunt+2.213*ridge+narrow*(5.867*hunt+3.463*grove+4.613*ridge),Math.atan((.487+.176*hunt+.137*grove+.099*ridge+.079*escape)/aspect)*360/PI)};
}
// Paired copper windings wrap the guide rail. Split ferrite feet keep the
// live conductor elevated over the mirror pools even at the deepest crossing.
export function duneSpan(b,route,s,strip){
 const ferrite=0x1b1933,steel=0x545572,ice=0xc2e4ef,copper=0xe67b46,gold=0xffc470,arc=0x75fbff;
 for(let j=0;j<24;j+=2){
   const A=route.frame(s+j),B=route.frame(s+j+2);
   strip(b,A,B,0,-.62,3.892,.319,ferrite,.316);
   for(let k of [-1,1]){
     strip(b,A,B,k*1.929,-.57,.433,.34,steel,.692);
     strip(b,A,B,k*2.13,-.778,.218,.158,copper,.659);
     strip(b,A,B,k*2.088,-.424,.083,.091,arc,-.933);
     strip(b,A,B,k*1.516,-1.322,.431,.237,steel,.671);
     b.bar(A.xyz(k*1.812,-.706),B.xyz(k*1.512,-1.411),.151,.207,copper,.624);
     if(j%4===0){
       b.bar(A.xyz(k*1.59,-1.406),A.xyz(k*2.258,-.263),.166,.192,copper,.47);
       b.rod(A.xyz(k*2.187,-.479),A.xyz(k*2.187,-.167),.139,gold,6,.599,.09);
       b.rod(A.xyz(k*2.187,-.188),A.xyz(k*2.187,-.068),.083,ice,6,-.901,.031);
     }
   }
   if(j%12===0){
     for(let k of [-1,1]){
       b.rod(A.xyz(k*.72,-5.046),A.xyz(k*1.862,-.659),.338,steel,8,.571,.158);
       b.rod(A.xyz(k*1.437,-.824),A.xyz(0,-2.513),.235,copper,8,.57,.391);
     }
     let start=s+j;
     b.rod(A.xyz(0,start<0?-37:-12),A.xyz(0,-.881),.759,ferrite,10,.619,.567);
     for(let h of [-1.776,-2.232,-2.698,-3.173])b.rod(A.xyz(0,h),A.xyz(0,h+.222),.968,copper,10,.617,.833);
   }
 }
}

import {sin,cos,PI,cross,axisY,clamp,dir,max,windowed} from './math.js';

function ease(a,b,t){
 const k=clamp((t-a)/(b-a));
 return k*k*k*(10+k*(6*k-15));
}
function slope(a,b,t){
 const k=clamp((t-a)/(b-a));
 return 30*k*k*(1-k)*(1-k)/(b-a);
}
// Reserve time at the steam hammers and carry that speed into the yard.
export const worksShift=t=>9*ease(0,6,t)-43*ease(6,17.6,t)+34*ease(17.6,24,t);
export const worksSpeed=t=>18+9*slope(0,6,t)-43*slope(6,17.6,t)+34*slope(17.6,24,t);
export const worksTurn=(s,n)=>.177*cos(.036*s+.079*sin(n*3.38))+.007*sin(.068*s);
export const inMill=t=>windowed(-1.89,1.34,19.811,22.731,t);
export function worksView(camera,target,route,state,aspect,narrow,portrait){
 const {s,age:t}=state;
 const mixin=ease(-4.53,-2.423,t)*ease(26.455,22.561,t);
 if(!mixin)return;
 const scene=(a,b,c,d)=>ease(a,b,t)*ease(d,c,t);
 const casting=scene(-1.21,.83,2.35,4.831), press=scene(3.885,5.86,7.661,9.315);
 const smith=scene(8.48,11.37,14.681,17.52),melt=scene(14.67,16.94,18.21,20.225);
 const entry=scene(-5,-2.55,-1.86,1),door=scene(17.8,19.059,20.189,21.894);
 const p=route.at(s),forward=dir(route.at(s-15),route.at(s+26));
 const right=cross(forward,axisY).normalize(),up=cross(right,forward);
 const dx=7.49-2.24*narrow-2.89*portrait-1.43*entry-.77*smith-1.71*door;
 const dy=7.577+.571*narrow+.78*entry-.57*casting-.38*smith+.788*press-.51*melt;
 const offset=forward.clone().multiplyScalar(-Math.sqrt(16.7**2-dx**2-dy**2)).addScaledVector(right,dx).addScaledVector(up,dy);
 camera.position.sub(p).lerp(offset,mixin).setLength(16.7).add(p);
 camera.up.lerp(up,mixin).normalize();
 const aim=dir(route.at(s-8),route.at(s+30));
 const side=-1.76-.826*narrow+1.07*entry-2.01*casting-(.191+1.16*portrait)*press-(3.541+2.091*narrow)*smith-1.59*melt+.631*door;
 const rise=6.173-.492*portrait+1.126*entry+.737*casting-1.471*press+1.154*smith+.71*melt+1.09*door;
 const sight=p.clone().addScaledVector(aim,14.344).addScaledVector(right,side).addScaledVector(up,rise);
 target.lerp(sight,mixin);
 return {mixin,fov:max(63.25+5.13*narrow+8.47*portrait+.79*entry-1.7*press-1.5*smith,Math.atan((.468+.096*smith+.043*casting)/aspect)*360/PI)};
}

// Riveted lattice spans leave the troughs below visible on the bends.
export function millSpan(b,route,s,strip,r){
 const iron=0x314451,rust=0xaf5c28,steel=0x658591,amber=0xffb32c,cast=0x172333;
 const pier=route.frame(s);
 for(let k of [-1,1]){
   b.rod(pier.xyz(k*1.716,s<0?-35:-12),pier.xyz(k*1.716,-1),.467,iron,9,.44);
   for(let h of [-6.25,-3.07,-2.54])b.cyl(pier.xyz(k*1.716,h),.63,.376,rust,9,.52);
   b.bar(pier.xyz(1.759*k,-6.786),pier.xyz(-1.759*k,-1.62),.39,.48,steel,.348);
 }
 for(let j=0;j<24;j+=2){
   let A=route.frame(s+j),B=route.frame(s+j+2);
   strip(b,A,B,0,-.811,4.319,.665,cast,.323);
   strip(b,A,B,0,-.479,3.71,.15,0x663e30);
   for(let k of [-1,1]){
     strip(b,A,B,k*2.052,-.476,.46,.198,steel,.62);
     strip(b,A,B,k*2.121,-.792,.22,.25,rust,.33);
     strip(b,A,B,k*2.207,-.721,.107,.097,0xff9528,-.71);
     strip(b,A,B,k*2.072,-2.335,.392,.295,iron,.46);
     b.bar(A.xyz(k*2.061,j%4?-2.297:-.877),B.xyz(k*2.061,j%4?-.877:-2.297),.25,.26,steel,.42);
     if(j%4===0){
       b.bar(A.xyz(k*2.124,-2.411),A.xyz(k*2.124,-.306),.219,.31,iron,.61);
       b.rod(A.xyz(k*2.137,-.463),A.xyz(k*2.137,-.163),.117,amber,7,.32);
       if(j%12===0){
         b.cyl(A.xyz(k*2.162,.033),.104,.371,0xffb733,8,-.882);
         b.cyl(A.xyz(k*2.162,.253),.138,.141,iron,8,.51,.05);
       }
     }
   }
 }
}

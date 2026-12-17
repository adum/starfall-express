import {axisY,dir,cross,clamp,max,PI,sin,cos,windowed,place} from './math.js';

// Quintic ramps give the cars time to drift past Oona. Repay the distance
// on the two open stretches, matching the orbital speed and acceleration.
function ramp(a,b,t,slope){
 const x=clamp((t-a)/(b-a));
 return slope?30*x*x*(1-x)*(1-x)/(b-a):x*x*x*(10+x*(6*x-15));
}
function drift(t,slope){
 return 15*ramp(0,7,t,slope)-49*ramp(7,17,t,slope)+34*ramp(17,24,t,slope);
}
export const reefShift=t=>drift(t,false);
export const reefSpeed=t=>18+drift(t,true);
export const reefTurn=s=>.335*sin((s-211)*.031)+.1*sin(s*.013-1.08);
export const reefRise=s=>(1.56*cos(.033*s-.7)-1.16*sin(s*.017)+1.8*windowed(244,296,332,378,s))*windowed(-128,-12,396,507,s);

export function reefView(camera,target,route,{s,age:t},aspect,narrow,portrait){
 const beat=(a,b,c,d)=>windowed(a,b,c,d,t);
 const mixin=beat(-3.55,-1.68,24.14,26.93);
 if(!mixin)return;
 const arrival=beat(-2.33,-.94,-.07,1.84),shoal=beat(-.73,1.61,3.61,5.46),arch=beat(3.82,5.77,6.91,8.48);
 const city=beat(6.34,8.72,10.21,11.97),hello=beat(8.87,11.59,14.16,16.39);
 const wreck=beat(15.37,17.55,19.267,21.07),rays=beat(19.93,21.86,24.84,25.94);
 const ascent=beat(22.14,23.82,24.97,26.09);
 const p=route.at(s),f=dir(route.at(s-14),route.at(s+23)),r=cross(f,axisY).normalize(),u=cross(r,f);
 const x=(8.31-3.18*narrow-2.76*portrait-1.23*arch-1.33*hello-.99*rays-1.96*city)*(1-.47*ascent);
 const y=7.64+.63*narrow+3.77*arrival-1.94*shoal-1.63*arch+2.46*city-.96*hello+1.72*wreck-2.16*rays;
 const arm=f.clone().multiplyScalar(-Math.sqrt(16.7**2-x*x-y*y)).addScaledVector(r,x).addScaledVector(u,y);
 camera.position.sub(p).lerp(arm,mixin).setLength(16.7).add(p);
 camera.up.lerp(u,mixin).normalize();
 const ahead=dir(route.at(s-7),route.at(s+32)),right=cross(ahead,axisY).normalize(),up=cross(right,ahead);
 const aim=-1.4-.52*narrow-.74*shoal-(3.27+1.62*narrow)*hello-3.91*wreck-.48*rays+ascent*(2.28+.82*portrait);
 const height=5.28+3.74*shoal+1.75*arch+3.69*city+3.45*hello+2.39*wreck+4.29*rays+.918*ascent;
 target.lerp(p.clone().addScaledVector(ahead,14.5).addScaledVector(right,aim).addScaledVector(up,height),mixin);
 return {mixin,fov:max(61.42+5.7*narrow+8.2*portrait+4.51*arrival+4.34*shoal+2.7*arch+6.36*city+4.1*hello+4.7*wreck+5.55*rays,
   Math.atan((.569+.196*hello+.096*wreck+.048*rays+.098*ascent)/aspect)*360/PI)};
}

// Enamel girders with brass rubbing strips, pressure lamps and flared feet.
export function reefSpan(b,route,s,strip){
 const navy=0x142b4a,patina=0x167f83,gold=0xe59438,jade=0x53e7c9;
 for(let d=0;d<24;d+=2){
   const a=route.frame(s+d),c=route.frame(s+d+2);
   strip(b,a,c,0,-.75,4.18,.62,navy,.29);
   for(const k of [-1,1]){
     strip(b,a,c,k*2.02,-.57,.37,.63,patina,.37);
     strip(b,a,c,k*2.06,-.26,.34,.1,gold,.57);
     strip(b,a,c,k*2.2,-.52,.057,.087,jade,-.83);
     strip(b,a,c,k*2.09,-.99,.25,.21,navy,.45);
     if(d%6===0){
       const p=a.xyz(k*2.23,-.38);
       b.cyl(p,.26,.46,navy,8,.27,.212);
       b.cyl(place(p,0,.22,0),.25,.114,gold,8,.68);
       b.orb(place(p,0,.414,0),.173,.235,.173,d%12?0x73ffee:0xffcd65,8,5,-.92);
       b.cyl(place(p,0,.586,0),.178,.097,gold,8,.56,.109);
     }
   }
   if(d%12===0){
     const p=a.p;
     b.rod(place(p,0,-15,0),place(p,0,-1,0),1.48,patina,12,.13,.83);
     for(const [y,r,h,col] of [[-1.2,1.49,.55,navy],[-1.54,1.26,.18,gold],[-3,1.21,.36,navy],[-3.31,1.16,.15,jade]]){
       b.cyl(place(p,0,y,0),r,h,col,12,col===jade?-.77:.4);
     }
     for(const side of [-1,1])for(const sign of [-1,1])
       b.bar(a.xyz(side*.64,-3.12),a.xyz(side*1.71,-.92,sign*3.54),.36,.35,gold,.58);
   }
 }
}

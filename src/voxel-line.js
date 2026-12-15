import {v,axisY,dir,cross,clamp,max,PI,sin,cos,smooth,place} from './math.js';

function ease(a,b,s){
 const t=clamp((s-a)/(b-a));
 return t*t*t*(10+t*(6*t-15));
}
function slope(a,b,s){
 const t=clamp((s-a)/(b-a));
 return 30*t*t*(1-t)*(1-t)/(b-a);
}
// Coast down through the geode, linger at the den, pick up speed
// on the high arches. Both ends meet the orbital line at 18 m/s.
export const valeShift=t=>10*ease(0,6,t)-37*ease(6,17,t)+27*ease(17,24,t);
export const valeSpeed=t=>18+10*slope(0,6,t)-37*slope(6,17,t)+27*slope(17,24,t);
export const valeTurn=(s,i)=>.432*sin(.029*s-.74+.034*sin(i*2.5))+.073*sin(.051*s+.11);
export const valeRise=s=>(2.819*cos(.022*s-.118)-1.187*sin(.039*s)+5.16*ease(265,372,s))*smooth(-146,-26,s)*smooth(527,407,s);
export function valeView(camera,target,route,{s,age:t},aspect,narrow,portrait){
 const beat=(a,b,c,d)=>ease(a,b,t)*ease(d,c,t);
 const mixin=beat(-4.18,-2.12,23.51,26.81);
 if(!mixin)return;
 const falls=beat(-1.1,1.17,3.44,5.92),inside=beat(4.84,7.01,8.49,10.42);
 const ledge=beat(8.23,10.843,12.529,14.928);
 const hello=beat(9.71,12.03,15.37,17.18),high=beat(15.43,18.23,20.248,22.3);
 const wheel=beat(17.933,19.798,20.343,21.622);
 const arch=beat(19.81,21.681,23.82,25.616);
 const p=route.at(s),D=dir(route.at(s-15),route.at(s+22)),R=cross(D,axisY).normalize(),U=cross(R,D);
 const x=8.45-2.778*narrow-2.834*portrait-.783*inside-1.02*hello-1.232*arch-1.041*wheel;
 const y=8.257+2.543*ledge+.47*narrow-.831*inside-1.103*hello+1.276*high-.849*arch+.728*wheel;
 const arm=D.clone().multiplyScalar(-Math.sqrt(16.7**2-x*x-y*y)).addScaledVector(R,x).addScaledVector(U,y);
 camera.position.sub(p).lerp(arm,mixin).setLength(16.7).add(p);
 camera.up.lerp(U,mixin).normalize();
 const head=dir(route.at(s-8),route.at(s+32)),right=cross(head,axisY).normalize(),above=cross(right,head);
 const aim=-1.157-.639*narrow-1.21*falls-.561*inside-(3.171+1.641*narrow)*hello-1.22*high+.73*arch-1.963*wheel;
 const h=4.781+.57*ledge+.626*falls+1.306*inside+1.345*hello-1.211*high+2.324*arch-1.181*wheel-.172*portrait;
 target.lerp(p.clone().addScaledVector(head,14.753).addScaledVector(right,aim).addScaledVector(above,h),mixin);
 return {mixin,fov:max(56.72+5.21*narrow+9.152*portrait+1.817*falls+2.361*inside+3.97*hello+3.183*high+3.181*arch,
   Math.atan((.497+.155*hello+.066*high+.042*falls)/aspect)*360/PI)};
}

// Each pier has a stepped corbel arch. The deck and the running rails
// follow the continuous spline so there is no jolt between blocks.
export function valeSpan(b,route,s,strip){
 const grout=0x243354,brick=0xc97041,copper=0xf6a038,jade=0x228982,light=0xffdb70;
 const A=route.frame(s);
 for(let j=0;j<24;j+=2){
   const a=route.frame(s+j),c=route.frame(s+j+2);
   strip(b,a,c,0,-.64,4.2,.575,grout,.13);
   strip(b,a,c,0,-1.105,3.86,.425,brick,.04);
   const depth=[5,3,2,1,0,0,0,0,1,2,3,5][j/2]*.815;
   if(depth)strip(b,a,c,0,-1.302-depth*.5,3.67,depth+.024,j%4?0x794153:0x9e5552,.07);
   for(let k of [-1,1]){
     const x=k*2.055;
     strip(b,a,c,x,-.509,.394,.56,jade,.31);
     strip(b,a,c,x,-.235,.436,.115,copper,.38);
     strip(b,a,c,x,-.868,.379,.181,0x164757,.124);
     if(j%4===0){
       const p=a.xyz(x,-.164);
       b.block(p,.476,.312,.528,grout);
       b.block(place(p,0,.289,0),.317,.308,.351,light,-.84);
       b.block(place(p,0,.476,0),.453,.134,.475,brick,.217);
     }
   }
 }
 const p=A.p;
 b.block(place(p,0,-14,0),3.79,23.04,3.714,grout);
 for(let d=0;d<4;d++){
   const r=4.56-.277*d;
   b.block(place(p,0,-5.145-d*.52,0),r,.53,r, d===2?copper:jade,.093);
 }
}
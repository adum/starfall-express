import {v,axisY,dir,cross,sin,cos,mix,max,PI,smooth,windowed,place} from './math.js';
import {yard} from './moon-plan.js';

export const moonTurn=s=>-.251*cos(.032*s-.315)+.137*sin(.017*s-.91);
export const moonRise=s=>windowed(-110,-27,428,511,s)*
 (1.58*cos(.022*s-.13)+.71*sin(.046*s+.35)+4.04*windowed(264,331,368,421,s));

export function moonView(camera,target,route,{s,age},aspect,narrow,portrait){
 const t=age,mixin=windowed(-3,-1.816,23.98,26.72,t);
 if(!mixin)return;
 // Trace a long chord of the line so that both ends of the train stay
 // in the shot as it winds between the pressure domes.
 const p=route.at(s),f=dir(route.at(s-15),route.at(s+39));
 const r=cross(f,axisY).normalize(),north=cross(axisY,r);
 const arrival=smooth(1.66,-2.43,t);
 const yard=windowed(3.42,6.72,8.36,11.89,t);
 const grove=windowed(8.42,11.62,13.85,16.44,t);
 const rig=windowed(4.17,5.57,6.553,7.83,t);
 const mine=windowed(13.28,16.53,18.42,21.9,t);
 const port=windowed(18.04,21.46,22.84,25.17,t);
 const pad=windowed(-2.41,.39,4.28,6.12,t);
 const side=(-7.72+18.47*yard-1.77*grove+19.39*mine-2.7*port)*(1-.49*narrow);
 const back=18.2+6.24*narrow+2.35*portrait+9.68*arrival+2.6*yard+5.31*mine;
 const eye=p.clone().addScaledVector(north,-back).addScaledVector(r,side);
 const fall=max(0,route.atZ(eye.z).y-p.y-1.5)*smooth(-.61,-2.09,t);
 eye.y=mix(p.y,route.at(s-back).y,.56)+.709*fall+9.67+1.51*narrow+2.43*arrival-1.11*grove+6.68*mine;
 const look=-11.8*pad+10.43*yard-3.43*grove+11.16*mine-11.5*port
   +narrow*(4.43*rig+4.271*grove+1.52*port);
 const aim=p.clone().addScaledVector(north,24.6).addScaledVector(r,look*(1+.17*narrow));
 aim.y=eye.y-6.49-12.37*arrival-.873*fall+2.81*pad+2.96*yard+1.18*grove-9.76*mine+4.626*port;
 camera.position.lerp(eye,mixin);
 camera.up.lerp(axisY,mixin).normalize();
 target.lerp(aim,mixin);
 const fov=max(58.11+6.75*arrival+2.95*pad+4.62*yard+3.86*grove+5.78*mine+3.2*port+2.31*narrow,
   Math.atan((.494+.049*yard+.078*mine+.042*rig+.063*grove+.021*pad+.018*port)/aspect)*360/PI);
 return {mixin,fov};
}

// Prefabricated spans are locked to broad feet on the crater terraces.
// The running rails continue straight into the orbital section.
export function moonSpan(b,route,s,strip){
 const ink=0x202c4a,pearl=0xd8e3f1,iron=0x5b657a,orange=0xff7319;
 for(let j=0;j<24;j+=2){
   const a=route.frame(s+j),end=route.frame(s+j+2);
   strip(b,a,end,0,-.69,3.67,.58,iron,.36);
   for(const side of [-1,1]){
     strip(b,a,end,side*1.99,-.748,.37,.881,pearl,.41);
     strip(b,a,end,side*2.195,-.714,.085,.276,ink,.472);
     strip(b,a,end,side*1.879,-.281,.105,.083,j%8===0?0xffac31:0x51eaff,-.93);
     if(j%4===0)b.box(a.xyz(side*2.041,-.548),a.r.clone().multiplyScalar(.24),
       a.u.clone().multiplyScalar(.273),a.f.clone().multiplyScalar(-.184),orange,.58);
   }
   if(j%12!==0||s+j< -58)continue;
   const p=a.p,top=p.y-1.27,y=yard(p.x,-p.z)-.89;
   const base=v(p.x,y,p.z);
   for(const side of [-1,1]){
     const q=base.clone().addScaledVector(a.r,side*1.36);
     b.cyl(q,1.07,2.3,ink,8,.33,.71);
     b.rod(place(q,0,.61,0),a.xyz(side*1.48,-1.1),.534,pearl,8,.36,.365);
     for(let h=y+1.6;h<top-.9;h+=6.63){
       b.cyl(v(q.x,h,q.z),.61,.65,orange,8,.39);
       const cross=base.clone().addScaledVector(a.r,-side*1.36);
       b.bar(v(q.x,h,q.z),v(cross.x,Math.min(h+6.63,top),cross.z),.245,.275,iron,.44);
     }
   }
   b.bar(a.xyz(-2.38,-1.28),a.xyz(2.38,-1.28),1.23,.66,ink,.38);
 }
}

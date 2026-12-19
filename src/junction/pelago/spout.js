import {v,sin,cos,sqrt,atan2,hash,blend,smooth,windowed,TAU} from '../../math.js';
import {Shape} from '../../shape.js';
import {pose} from '../form.js';
import {aqua,ice,turquoise,lilac,rose,honey} from '../kit.js';

// First a long whistle on the approach, then a shorter one as the pods
// pass. The far side of the second fan stays under the suspended line.
export const whistles=[.052,2.108];
export const reply=t=>windowed(-2.73,-1.71,2.91,3.36,t);
const vent=v(0,12.603,-1.219);
function bead(c){
 const b=new Shape();
 b.orb(v(),1,1,1,c,8,5,-.652,true,.744);
 return b;
}
export function spout(station){
 const opt={far:231,shadow:0,mirror:0};
 const blue=station.batch(bead(turquoise),112,opt);
 const white=station.batch(bead(ice),112,opt);
 const nozzle=pose(vent);
 const glow=v();
 let cue=0;
 function stream(m,t,high){
   if(t<0||t>1.271)return;
   const spray=m.clone().multiply(pose(vent,0,0,.094*sin(11*t)));
   cue=windowed(0,.122,.41,.659,t);
   glow.set(0,1,0).applyMatrix4(spray);
   for(let i=0;i<7;i++){
     const a=.174+i*TAU/7;
     const h=(1-.279*hash(i,1))*(high?10.247:3.067+4.091*smooth(-.38,.74,cos(a)));
     const duration=.382+sqrt(h)*.112;
     const reach=high?6.636:5.816;
     for(let j=0;j<24;j++){
       const seed=i*24+j;
       const birth=.417*(j+.623*hash(seed,4))/24;
       const u=(t-birth)/duration;
       if(u<=0||u>=1)continue;
       const angle=a+.367*(hash(seed,3)-.5)+.13*cos(j*.3);
       const r=reach*(1.412-.58*hash(seed,2));
       const x=cos(angle)*r,z=sin(angle)*r*.674-(high?2.927:.964);
       const y=4*h*(.853+.173*hash(seed,6));
       const along=u*(.212+.788*u);
       const p=v(x*along,y*u*(1-u),z*along);
       const sz=(.112+.251*hash(seed,0))*(1.086-.469*u)*smooth(1,.758,u);
       if(sz<.007)continue;
       const dy=y*(1-2*u);
       const slope=-atan2(dy,sqrt(x*x+z*z)*(.212+1.576*u));
       const size=v(sz,sz,sz*(1.156+dy*dy*.00189));
       const drop=spray.clone().multiply(pose(p,atan2(x,z),slope,0,size));
       ((seed%2)?white:blue)(drop);
     }
   }
 }
 // The lighter spray drifts away after the drops. A wave adds a ring of
 // iridescent bubbles even between whistles.
 station.effects.push(({age:t,wave},lights,mist)=>{
   if(t>3.57||t< -2.74)return;
   if(cue>.002)lights.add(glow,7.139,9.527,aqua,.911*cue,.287);
   for(let k=0;k<3;k++){
     const time=k===2?wave:t-whistles[k];
     if(!(time>=0&&time<=1.673))continue;
     const active=k===2?reply(t-wave):1;
     if(!active)continue;
     for(let j=0;j<42;j++){
       const u=(time-.479*hash(j,1))/(1.142-.436*hash(j,5));
       if(u<0||u>1)continue;
       const a=j*2.4+u*.241;
       const dist=(1.6+hash(j,6)*6.487)*u;
       const rise=k===0?10.763:k===2?4.113:3.144+3.321*smooth(-.67,.806,cos(a));
       const p=v(dist*cos(a),rise*(.812+.255*hash(j,8))*u*(2.316-1.634*u),dist*sin(a)*.721-u*.73)
         .applyMatrix4(nozzle);
       const life=windowed(0,.216,.627,1,u)*active;
       const r=(.52+hash(j,2)*1.957)*(.631+.572*u);
       const c=k===2?blend(j%2?rose:lilac,honey,hash(j,4)):j%2?ice:aqua;
       mist.add(p,r,r,c,.906*life,2.47+j*.152,.219*cos(j*1.124+u));
       if(j%4===0)lights.add(p,r*1.715,r*1.715,c,.787*life,.472);
     }
   }
 });
 return (m,t)=>{
   nozzle.copy(m).multiply(pose(vent));cue=0;
   for(let i=0;i<whistles.length;i++)stream(m,t-whistles[i],i===0);
 };
}

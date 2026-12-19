import {v,axisZ,turn,lerp,PI,TAU,cos,sin,fract,smooth,hash} from './math.js';
import {Shape} from './shape.js';
import {rubble} from './moon-ice.js';
import {sides,white,frost,slate,steel,graphite,ink,orange,vermillion,yellow,cyan,ice} from './moon-kit.js';

export const axle=v(46.8,-14.52,-358.6),slew=-.242;
export const local=(x,y,z=0)=>turn(v(x,y,z),slew).add(axle);
const circumference=12,increment=TAU/circumference,rate=.762;
export const bucketPeriod=increment/rate;
const radial=(r,a,z)=>v(cos(a)*r,sin(a)*r,z);

function rotor(){
 const b=new Shape();
 for(const s of sides){
   b.hoop(v(0,0,s*1.596),axisZ,12.943,.828,vermillion,48,6,.443);
   b.hoop(v(0,0,s*1.596),axisZ,11.686,.459,yellow,48,6,.51);
   b.hoop(v(0,0,s*1.142),axisZ,6.481,.417,steel,36,6,.58);
 }
 for(let j=0;j<circumference;j++){
   const a=increment*j;
   for(const s of sides){
     b.bar(radial(11.73,a,s*1.527),radial(14.771,a,s*1.527),1.751,1.61,orange,.491,axisZ);
     b.bar(radial(3.531,a,s*1.364),radial(13.583,a,s*1.364),1.132,.742,j%2?yellow:orange,.443,axisZ);
     b.bar(radial(6.518,a,s*1.367),radial(12.677,a+increment,s*1.367),.465,.462,steel,.549,axisZ);
     b.bar(radial(12.691,a+.114,s*1.367),radial(12.782,a+.361,-s*1.367),.347,.341,frost,.537);
   }
   b.rod(radial(9.326,a,-1.626),radial(9.326,a,1.879),.57,ink,7,.448);
   b.rod(radial(12.53,a,1.512),radial(12.53,a,2.273),.787,graphite,8,.514);
   b.rod(radial(12.53,a,2.248),radial(12.53,a,2.46),.495,j%3?white:ice,8,j%3?.514:-.838);
 }
 b.rod(v(0,0,-3.64),v(0,0,2.569),4.529,graphite,24,.538);
 b.rod(v(0,0,2.522),v(0,0,2.994),4.617,yellow,24,.453,4.36);
 b.rod(v(0,0,2.978),v(0,0,3.437),3.177,steel,20,.556,2.949);
 b.hoop(v(0,0,3.437),axisZ,2.553,.167,cyan,24,6,-.61);
 b.rod(v(0,0,3.437),v(0,0,3.846),1.916,white,20,.65,1.67);
 for(let i=0;i<12;i++){
   const a=i*TAU/12;
   b.rod(radial(3.836,a,2.967),radial(3.836,a,3.185),.285,steel,6,.519);
 }
 return b;
}

// The leading edge of each scoop is open, with four carbide teeth.
function scoop(){
 const b=new Shape();
 for(const j of sides){
   const z=j*2.478;
   const outline=[[.391,-1.601],[3.776,-2.337],[4.261,-1.991],[3.86,1.215],[2.946,2.144],[.557,1.453]];
   const edge=w=>outline.map(([x,y])=>v(x,y,z+w));
   const a=edge(-.223),d=edge(.223);
   b.band(a,d,graphite,.461);
   b.cap(a,steel,.474,true);b.cap(d,steel,.474);
   b.bar(v(.492,-.478,z+j*.259),v(3.571,-.973,z+j*.259),.724,.217,yellow,.467,axisZ);
   b.bar(v(.551,.714,z+j*.263),v(3.526,.154,z+j*.263),.357,.216,orange,.581,axisZ);
 }
 b.block(v(3.581,-.258),.834,3.751,4.973,orange,.483);
 b.block(v(2.114,1.562),3.53,.688,5.014,graphite,.518);
 b.block(v(1.043,.336),1.063,2.738,4.612,slate,.529);
 b.block(v(3.917,-1.993),.797,.578,5.443,yellow,.636);
 for(let i=0;i<4;i++){
   const z=i*1.345-2.014;
   b.bar(v(3.909,-1.832,z),v(4.361,-3.063,z),.693,.655,white,.645,axisZ);
 }
 return b;
}

const point=(r,a,z)=>local(cos(a)*r,sin(a)*r,z);

export function* excavation({land,pose,batch,updates,particles}){
 const body=land.actor('rotor',rotor,axle);
 yield;
 const bucket=batch(scoop(),circumference);
 const ore=batch(rubble(0),circumference*3);
 updates.push(({s,age:t})=>{
   const on=s>84&&s<428;
   body.visible=on;
   if(!on)return;
   const angle=-rate*t;
   body.rotation.set(0,slew,angle,'YXZ');
   for(let j=0;j<circumference;j++){
     const a=angle+increment*j;
     bucket(pose(point(14.019,a,0),slew,0,a));
     // Acquire on the downstroke. Tip into the stationary catch tray
     // as the bucket rolls past twelve o'clock.
     const phase=fract((1.5*PI-a)/TAU);
     if(phase>.549||phase<.012)continue;
     const fill=smooth(.012,.046,phase);
     const drop=smooth(.431,.549,phase);
     for(let k=0;k<3;k++){
       const p=point(15.926-.268*k,a-.109-.034*k,1.318-k*1.271);
       const q=local(1.662+2.103*k,2.33,-5.44);
       p.lerp(q,drop*drop);
       ore(pose(p,.622*j+a,.216*k,a,fill*(1.368-.364*drop)));
     }
   }
 });
 yield;
 const spray=batch(rubble(2),39,false);
 updates.push(({s,age:t})=>{
   if(s<179||s>422)return;
   for(let j=0;j<39;j++){
     const u=fract(t*.733+hash(j,4)),f=hash(j,15);
     const p=local(-4.41-u*(5.83+4.78*f),-18.314+u*(1-u)*(11.81+14.77*f),u*6.14+hash(j,33)*2.346);
     spray(pose(p,6*t+j,t*5,9.6*t+j,(1-u*.8)*(.21+.33*f)));
   }
 });
 particles.push(({s,age:t},lights,dust)=>{
   if(s<123||s>428)return;
   const phase=fract(t/bucketPeriod);
   const flash=.32+.651*(1-phase)**2;
   const p=local(-4.861,-15.629,2.661);
   lights.add(p,13.883,10.81,0x4cf5ff,flash,.417);
   lights.add(local(0,0,3.918),12.477,12.477,0x47f9fb,.242,.179);
   for(let j=0;j<34;j++){
     const u=fract(t*.661+j*.616),w=(4.68+6.338*u)*(.5+.57*hash(j,97));
     const q=local(-4.21-12.721*u,-17.29+15.75*u*(1-u),3.281+4.761*hash(j,42));
     dust.add(q,w,w*.69,0x9ccada,.263*(1-u),hash(j,79),1.23*u);
   }
 });
}

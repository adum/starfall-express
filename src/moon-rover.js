import {T,v,axisY,place,turn,lerp,clamp,smooth,windowed,cos,atan2,fract,hash,floor,ceil,mix,max,
 min} from './math.js';
import {Shape} from './shape.js';
import {radius,wheelbase,width,tyre,openCar,laboratory} from './moon-buggy.js';
import {regolith} from './moon-ground.js';
import {sides,steel,orange,cyan,ice} from './moon-kit.js';

export const drives=[
 // reference time, x, northing, ground velocity, first/last time
 {at:0,x:-44.9,d:53.2,vx:8.25,vd:-8.51,a:-.581,b:3.127,size:1.05,jump:1.174},
 {at:2.53,x:11.98,d:98.71,vx:-3.4,vd:-9.77,a:-.45,b:7.71,size:1.158,lab:true},
 {at:5.33,x:-11.813,d:112.414,vx:4.82,vd:9.67,a:2.81,b:7.861,size:.926},
 {at:8.31,x:45.9,d:161.671,vx:-9.411,vd:.266,a:4.21,b:9.538,size:1.181,lab:true},
 {at:15.56,x:-18.4,d:285.1,vx:7.6,vd:-2.71,a:13.996,b:17.211,size:.968},
 {at:21.809,x:-29.94,d:409.13,vx:-3.71,vd:-6.79,a:19.294,b:24.06,size:1.031},
 {at:22.361,x:10.613,d:453.1,vx:-6.39,vd:3.461,a:19.57,b:24.34,size:.974,lab:true}
];

function ramp(t){
 return t<0?0:t<1?.5*t*t:t-.5;
}
export const driveTime=(car,t)=>car.a+ramp(t-car.a+.5)-ramp(t-car.b+.5);

// Cache the heights under each wheel along two parallel paths. Geometry
// and suspension read the same samples, including at the crater lip.
function tyreTracks(land,car,yaw,speed){
 const {a,b,size,vx,vd,x,d,at}=car,length=speed*(b-a);
 const extra=wheelbase*size,n=ceil((length+2*extra)/.323),step=(length+2*extra)/n;
 const tracks=new Shape(),lanes=[[],[]],right=turn(v(1),yaw);
 const contact=(i,lane)=>{
   const t=a-at+(i*step-extra)/speed;
   const p=v(x+vx*t,0,-d-vd*t).addScaledVector(right,width*size*lane);
   p.y=regolith(p.x,-p.z).y;
   return p;
 };
 for(let j=0;j<=n;j++){
   for(let k=0;k<2;k++){
     const points=lanes[k],p=contact(j,sides[k]);
     points.push(p);
     if(!j)continue;
     const before=points[j-1],after=lerp(before,p,.901);
     const at=(p,s)=>place(p,0,.069,0).addScaledVector(right,size*.361*s);
     tracks.quad(at(before,-1),at(before,1),at(after,1),at(after,-1),
       j%3===0?0x666571:0x494857,0,axisY);
   }
 }
 // A moving draw range leaves a trail behind, never in front of the tyres.
 const mesh=tracks.mesh(land.view.surface,land.atmos);
 const height=(lane,s)=>{
   const u=clamp((s+extra)/step,0,n),j=min(floor(u),n-1);
   return lerp(lanes[lane][j],lanes[lane][j+1],u-j);
 };
 function reveal(s){
   mesh.geometry.setDrawRange(0,12*min(n,floor((s+2*extra)/step)));
 }
 return {height,reveal,extra};
}

function excursion(plant,car,stamp,strut){
 const {land,pose,updates,particles}=plant;
 const {x,d,at,a,b,vx,vd,lab,jump,size}=car;
 const frame=land.actor(lab?'laboratory':'scout',lab?laboratory:openCar,v(),size);
 const speed=Math.hypot(vx,vd),yaw=atan2(vx,-vd);
 const {height,reveal,extra}=tyreTracks(land,car,yaw,speed);
 const bed=t=>{
   const s=(t-a)*speed;
   let y=0;
   for(let j=0;j<2;j++)for(let k=-1;k<=1;k++)y+=height(j,s+k*extra).y;
   return y/6;
 };
 const launch=jump?bed(jump):0,rest=jump?bed(b):0;
 const hubs=new T.Matrix4(),scale=v(),off=v();
 let moving=0,bounce=0;
 updates.push(({s,age:t})=>{
   const u=driveTime(car,t),travel=(u-a)*speed;
   const north=d+(u-at)*vd;
   frame.visible=north>s-71&&north<s+246;
   reveal(jump?min((jump-a)*speed,travel):travel);
   if(!frame.visible)return;
   const wheels=[];
   let sum=0,fore=0,side=0;
   for(let j=0;j<2;j++)for(let k=-1;k<=1;k++){
     const p=height(j,travel+k*extra);
     sum+=p.y;fore+=k*p.y;side+=sides[j]*p.y;
     wheels.push(p);
   }
   moving=smooth(a-.414,a+.362,t)*smooth(b+.457,b-.331,t);
   const arc=jump?clamp((u-jump)/(b-jump)):0;
   bounce=4*arc*(1-arc);
   const suspension=jump?.092*windowed(3.121,3.32,3.482,3.721,t):0;
   // Free flight over the rim under lunar gravity until all wheels land.
   const arcY=arc?mix(launch,rest,arc)+.81*(b-jump)**2*arc*(1-arc):-Infinity;
   const floor=max(arcY,sum/6)-suspension;
   const pitch=-.81*atan2(fore,4*extra)*(1-bounce)+.137*bounce*(2*arc-1);
   const roll=.814*atan2(side,6*width*size)*(1-bounce);
   frame.position.set(x+(u-at)*vx,floor,-north);
   frame.rotation.set(pitch,yaw,roll,'YXZ');frame.updateMatrix();
   for(let i=0;i<6;i++){
     const j=sides[i<3?0:1],z=(i%3-1)*wheelbase;
     const p=wheels[i];
     const wheel=pose(off.set(j*width,radius,z),0,travel/(radius*size));
     hubs.multiplyMatrices(frame.matrix,wheel);
     const y0=hubs.elements[13],y=Math.max(p.y+.965*radius*size,y0-(.53-.272*bounce)*size);
     hubs.elements[13]=y;
     stamp(hubs);
     const pivot=v(j*.967,1.173,z).applyMatrix4(frame.matrix);
     const end=v().setFromMatrixPosition(hubs);
     const delta=end.y-pivot.y;
     const angle=atan2(j*delta,(width-.967)*size);
     strut(pose(lerp(pivot,end,.5),yaw,0,angle,scale.set(pivot.distanceTo(end),size,size)));
   }
 });
 particles.push(({s,age:t,wave},lights,dust)=>{
   if(!frame.visible||-frame.position.z-s>137)return;
   const at=(x,y,z)=>v(x,y,z).applyMatrix4(frame.matrix);
   const blink=wave<1.85?.583+.46*cos(15.8*wave):0;
   for(let side of sides){
     lights.add(at(side*1.136,1.441,3.471),3.18,2.561,ice,.663+.336*blink,.271);
     lights.add(at(side*1.136,1.441,-3.281),2.48,2.315,0xff321d,.768,.138);
   }
   const peak=lab?at(-1.28,5.971,-2.55):at(-1.021,5.369,-1.326);
   lights.add(peak,3.368,3.368,blink?cyan:orange,.507+.448*cos(8.44*t)+blink,.228);
   if(!moving||-frame.position.z-s>72)return;
   for(let j=0;j<16;j++){
     const u=fract(t*1.46+j*.61612);
     const p=at((j%2?1:-1)*(1.846+.48*u),.314+2.482*u*(1-u),-2.682-u*4.76);
     const w=1.383+u*(1.86+hash(j,12));
     dust.add(p,w,w*.615,0xc2c3ca,.481*moving*(1-u)*(1-bounce),hash(j,1),.272);
   }
 });
 return frame;
}
export function* rovers(plant){
 const stamp=plant.batch(tyre(),drives.length*6),arm=new Shape();
 arm.block(v(),1.138,.335,.484,steel,.585);
 arm.block(v(),.434,.367,.49,orange,.47);
 const strut=plant.batch(arm,drives.length*6);
 plant.vehicles=[];
 for(const car of drives){
   const mesh=excursion(plant,car,stamp,strut);
   plant.vehicles.push({node:mesh,radius:4.2*car.size,y:1.92});
   yield;
 }
}

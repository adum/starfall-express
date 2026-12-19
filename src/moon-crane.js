import {v,axisZ,place,turn,lerp,dir,atan2,sin,cos,PI,mix,smooth,windowed} from './math.js';
import {Shape} from './shape.js';
import {site,beacon,pallets,pressureCabin} from './moon-hab.js';
import {sides,white,frost,slate,steel,graphite,ink,glass,orange,yellow,amber,
 cyan,ice,casing} from './moon-kit.js';

// The mast stands clear of the racks of modules. The trolley moves in
// and out along the rotating truss to place the cabin on its sockets.
export const seatTime=6.552;
export const frame={x:39.68,d:121.75,seat:8.639};
const base=site(67.12,129.28),mast=29.832,tip=32.616;
const pin=place(base,0,mast,0);
const berth=site(frame.x,frame.d,frame.seat);
const bearing=atan2(berth.x-pin.x,berth.z-pin.z);
const radius=Math.hypot(berth.x-pin.x,berth.z-pin.z);

export function liftCycle(t){
 const slewing=smooth(1.347,4.998,t);
 const placed=smooth(5.087,seatTime,t);
 const unloaded=smooth(6.671,8.156,t);
 const yaw=mix(.279,bearing,slewing)+.475*unloaded;
 const extension=mix(19.23,radius,smooth(2.04,4.952,t))-7.24*unloaded;
 const lift=smooth(.2,2.78,t);
 const y=mix(mix(.928,18.841,lift),frame.seat,placed);
 const sway=windowed(1.52,3.32,5.07,6.127,t);
 const axle=turnAlong(yaw,extension,mast-.77);
 const load=turnAlong(yaw,extension,y);
 load.x+=sway*.711*sin(3.51*t);load.z-=sway*.533*cos(3.51*t);
 if(placed===1)load.copy(berth);
 const lock=place(load,0,7.473,0).lerp(place(axle,0,-2.91,0),unloaded);
 return {yaw,axle,load,lock,placed,unloaded,sway};
}
function turnAlong(yaw,d,h){
 return place(base,d*sin(yaw),h,d*cos(yaw));
}

function hazard(b,p,n,spacing){
 for(let j=0;j<n;j++){
   const a=place(p,spacing*(j-(n-1)*.5),0,0);
   b.bar(place(a,-.268,-.461,0),place(a,.268,.461,0),.422,.073,j%2?ink:yellow,.41,axisZ);
 }
}

function tower(){
 const b=new Shape();
 casing(b,v(0,.229),12.416,1.69,12.416,1.32,steel);
 casing(b,v(0,1.32),9.421,1.18,9.421,.817,yellow);
 b.block(v(0,1.42,4.728),6.636,1.027,.127,ink,.58);
 hazard(b,v(0,1.42,4.819),12,.508);
 for(let i=0;i<4;i++){
   const a=i*PI*.5,at=(x,y,z)=>turn(v(x,y,z),a);
   b.bar(at(2.283,1.14,2.283),at(2.283,mast-.67,2.283),.437,.436,yellow,.49);
   b.bar(at(5.669,.85,5.669),at(2.369,6.461,2.369),.658,.723,white,.459);
   for(let j=0;j<7;j++){
     const h=1.732+j*3.855;
     b.bar(at(-2.237,h,2.273),at(2.249,h,2.273),.341,.297,j%2?slate:yellow,.42);
     b.bar(at(-2.19,h,2.273),at(2.19,h+3.829,2.273),.244,.271,orange,.567);
     b.bar(at(2.19,h,2.273),at(-2.19,h+3.829,2.273),.238,.267,yellow,.472);
   }
 }
 for(const x of sides)b.block(v(.711*x,14.914,.611),.137,26.183,.137,steel,.43);
 for(let h=2.255;h<mast-1;h+=.641)b.block(v(0,h,.611),1.513,.088,.167,frost,.593);
 b.cyl(v(0,mast-1.972),3.856,1.294,steel,16,.53);
 b.cyl(v(0,mast-1.186),3.625,.214,cyan,16,-.644);
 b.cyl(v(0,mast-.75),3.724,.695,ink,16,.437);
 return b;
}

function jib(){
 const b=new Shape();
 b.cyl(v(0,-.128),3.695,.691,yellow,16,.481);
 for(const s of sides){
   const x=s*1.72;
   b.bar(v(x,0,-11.559),v(x,0,tip),.37,.398,yellow,.443);
   b.bar(v(x*.9,-.268,0),v(x*.9,-.268,tip),.247,.265,steel,.62);
   b.bar(v(x,0,-2.81),v(.464*s,9.821,-1.564),.391,.415,yellow,.48);
   b.bar(v(x,0,3.038),v(.464*s,9.821,-1.564),.412,.439,yellow,.47);
   for(const z of [-10.921,14.221,30.813]){
     b.rod(v(.404*s,9.497,-1.541),v(x,.297,z),.103,slate,5,.532);
   }
   for(let j=0;j<13;j++){
     const a=-11.37+j*3.376,bay=v(0,2.563,a+1.671);
     b.bar(v(x,0,a),bay,.249,.264,j%3?yellow:orange,.421);
     b.bar(v(x,0,a+3.376),bay,.249,.264,j%3?yellow:orange,.434);
     b.bar(v(0,0,a),v(x,0,a),.229,.216,steel,.578);
   }
 }
 b.block(v(0,2.623,10.771),.489,.48,42.471,yellow,.47);
 b.block(v(0,9.718,-1.588),1.827,.68,1.335,steel,.65);
 beacon(b,v(0,9.912,-1.525),1.984);
 for(let i=0;i<4;i++){
   casing(b,v(0,-1.218,-11.432+i*1.557),4.578,3.924,1.448,.267,slate,.56);
   b.block(v(0,-1.409,-11.432+i*1.557),4.636,.694,1.26,orange,.487);
 }
 casing(b,v(2.956,.312,2.621),3.272,4.084,4.216,.556,yellow,.49);
 casing(b,v(2.956,.872,2.621),3.369,2.264,4.279,.545,glass,.858);
 b.block(v(2.978,1.539,4.777),2.387,.247,.12,cyan,-.691);
 b.block(v(4.665,1.526,2.552),.121,.233,3.237,0x58dff9,-.597);
 b.block(v(4.703,-.52,2.802),.118,.547,2.746,graphite,.624);
 for(const s of sides){
   b.block(v(s*1.633,.517,tip-.36),.773,1.292,1.17,graphite,.538);
   b.orb(v(s*1.638,1.326,tip-.411),.353,.483,.334,0xff471c,8,4,-.91);
 }
 return b;
}
function carriage(){
 const b=new Shape();
 casing(b,v(0,.319),3.683,1.145,3.212,.327,graphite,.51);
 for(const s of sides){
   b.rod(v(-2.09,.8,s*.931),v(2.09,.8,s*.931),.464,steel,10,.613);
   b.rod(v(-2.127,.8,s*.931),v(2.127,.8,s*.931),.252,yellow,10,.449);
 }
 return b;
}
function spreader(){
 const b=new Shape();
 for(const s of sides){
   b.block(v(s*4.384,0),.497,.62,6.774,yellow,.588);
   b.block(v(0,0,s*3.153),10.063,.582,.519,orange,.511);
   for(const j of sides){
     b.bar(v(0,.1,s*1.225),v(j*4.346,0,s*3.07),.243,.32,steel,.545);
     b.block(v(j*4.384,-.338,s*3.127),.819,.873,.778,graphite,.636);
   }
 }
 b.block(v(),1.456,.649,6.292,graphite,.621);
 return b;
}

function skeleton(){
 const b=new Shape();
 casing(b,v(0,.358),18.68,1.311,13.49,.859,slate);
 for(const y of [1.015,frame.seat-.203]){
   casing(b,v(0,y),18.23,.437,12.264,.633,steel);
   for(const s of sides){
     b.block(v(0,y,s*5.764),17.895,.543,1.126,orange,.566);
     b.block(v(0,y,s*6.339),15.669,.112,.104,ice,-.68);
   }
 }
 for(const x of [-8.723,-4.376,0,4.376,8.723]){
   for(const j of sides){
     b.block(v(x,4.61,5.727*j),.394,7.427,.461,white,.521);
     b.block(v(x,2.071,5.727*j),.631,1.606,.679,graphite,.517);
     if(x>=8.7)continue;
     for(let z=0;z<2;z++){
       const h=1.464+z*3.349;
       b.bar(v(x,h,5.721*j),v(x+4.358,h+3.476,5.721*j),.226,.283,yellow,.548);
       b.bar(v(x+4.358,h,5.721*j),v(x,h+3.476,5.721*j),.176,.189,slate,.565);
     }
   }
 }
 for(const s of sides){
   b.block(v(s*8.713,4.326),.559,7.246,.463,yellow,.474);
   b.block(v(s*8.713,4.326),.259,.356,11.486,white,.49);
   b.block(v(0,4.517,5.89*s),17.94,.238,.343,graphite,.53);
   for(const j of sides){
     b.block(v(s*8.711,10.957,j*5.683),.674,5.144,.651,steel,.491);
     b.block(v(s*8.711,13.514,j*5.683),.752,.543,.759,amber,-.851);
   }
 }
 for(let j=0;j<6;j++){
   b.cyl(v(2.527*(j-2.5),4.758,-1.229),1.168,6.901,j%2?graphite:frost,8,.51);
   b.cyl(v(2.527*(j-2.5),5.209,-1.229),1.201,.726,orange,8,.495);
 }
 return b;
}

export function* buildingSite({land,updates,particles,batch,pose}){
 land.put('mast',tower,base);
 land.put('skeleton',skeleton,site(frame.x,frame.d));
 pallets(land,56,108,[1,2,2,1],-.297,1.23);
 pallets(land,72,119,[1,2,3,2,1],-.35);
 yield;
 const boom=land.actor('crane',jib,pin);
 const trolley=land.actor('carriage',carriage,pin);
 const load=land.actor('hab1',()=>pressureCabin(1),berth,1,-PI/2);
 const clamp=land.actor('spreader',spreader,berth);
 const cables=new Shape();
 cables.block(v(),.105,1,.105,ink,.493);
 const wire=batch(cables,4),scale=v();
 const arc=(a,c)=>{
   const length=a.distanceTo(c);
   const d=dir(a,c),angle=atan2(d.x,d.z);
   wire(pose(lerp(a,c,.5),angle,Math.acos(Math.min(1,d.y)),0,scale.set(1,length,1)));
 };
 updates.push(({s,age:t})=>{
   const on=s<208;
   boom.visible=trolley.visible=load.visible=clamp.visible=on;
   if(!on)return;
   const {yaw,axle,load:p,lock,sway}=liftCycle(t);
   const spin=.144*sway*cos(t*2.74);
   boom.rotation.y=yaw;trolley.position.copy(axle);trolley.rotation.y=yaw;
   load.position.copy(p);load.rotation.y=-PI/2+spin;
   clamp.position.copy(lock);clamp.rotation.y=spin;
   for(let i of sides)for(let j of sides){
     const high=turn(v(i*1.14,0,j*.821),yaw).add(axle);
     const low=turn(v(i*4.35,0,j*3.12),spin).add(lock);
     arc(low,high);
   }
 });
 particles.push(({age:t,s},lights)=>{
   if(s>191)return;
   const yaw=boom.rotation.y,k=.549+.357*sin(t*8.11);
   lights.add(turn(v(0,11.838,-1.527),yaw).add(pin),5.21,5.21,0xff3517,k,.23);
   lights.add(turn(v(1.639,1.374,tip-.397),yaw).add(pin),4.42,4.42,0xff4216,k,.27);
   const touch=windowed(6.462,6.551,6.816,7.473,t);
   for(const i of sides){
     const p=place(berth,i*7.571,.146,4.54);
     lights.add(p,7.59,4.793,0x3cffb2,touch,.256);
   }
 });
 yield;
}

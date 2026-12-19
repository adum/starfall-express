import {v,place,lerp,turn,atan2,sin,cos,fract,windowed} from './math.js';
import {Shape} from './shape.js';
import {local} from './moon-wheel.js';
import {freightLine,alignment} from './moon-tracks.js';
import {trains,passingTime,chute} from './moon-trains.js';
import {rubble} from './moon-ice.js';
import {conveyor} from './moon-loader.js';
import {beacon} from './moon-hab.js';
import {regolith} from './moon-ground.js';
import {sides,white,slate,steel,graphite,ink,orange,yellow,amber,cyan,casing} from './moon-kit.js';

const station=freightLine(chute);
const start=local(46.781,15.889,-6.324),finish=place(station,0,15.417,0);
const yaw=atan2(1,0)-atan2(2,freightLine(chute-1).z-freightLine(chute+1).z);

function dropper(){
 const b=new Shape();
 // Both portals stand outside the freight loading gauge.
 for(const j of sides)for(const k of sides){
   const x=5.441*j,z=k*4.624,p=turn(v(x,0,z),yaw).add(station);
   const h=regolith(p.x,-p.z).y-station.y;
   b.cyl(v(x,h,z),1.909,2.774,steel,9,.613,1.566);
   b.rod(v(x,h+1.171,z),v(x,-1.412,z),1.192,white,8,.53,.929);
   b.cyl(v(x,h+2.148,z),1.341,1.442,orange,8,.419);
   b.bar(v(x,-1.251,z),v(-x,h+2.454,z),.417,.459,steel,.562);
   b.block(v(x,3.761,z),1.229,10.687,1.187,yellow,.434);
   b.block(v(x,5.473,z),1.286,.348,1.239,cyan,-.747);
   b.bar(v(x,4.276,z),v(x,8.331,z*.51),.753,.743,slate,.551);
 }
 casing(b,v(0,-1.562),13.846,1.473,12.773,1.068,steel);
 casing(b,v(0,9.331),15.668,1.452,14.995,1.175,graphite);
 b.cyl(v(0,8.142),2.319,1.436,orange,12,.52,3.754,false);
 b.cyl(v(0,7.364),2.217,.378,steel,12,.491);
 b.cyl(v(0,7.271),1.551,.294,cyan,12,-.721);
 casing(b,v(0,11.823),11.121,5.812,8.781,1.432,white);
 for(const s of sides){
   b.block(v(0,12.525,4.467*s),9.248,2.816,.566,ink,.657);
   for(let i=0;i<5;i++)b.block(v((i-2)*1.677,12.811,4.783*s),1.213,.739,.249,amber,-.764);
   b.block(v(s*5.672,11.951),.317,4.296,7.41,orange,.41);
 }
 casing(b,v(0,14.663),12.431,.782,9.942,.918,yellow);
 casing(b,v(0,15.104),7.112,.547,7.434,.617,graphite);
 for(const j of sides)beacon(b,v(5.015*j,14.966,3.618),2.872);
 return b;
}
export function* refinery({land,batch,pose,updates,particles}){
 const b=new Shape();
 conveyor(b,start,finish,4.057);
 for(let k=1;k<=2;k++){
   const p=lerp(start,finish,k/3);
   const a=v(p.x,regolith(p.x,-p.z).y-.797,p.z);
   b.rod(a,place(p,0,-2.676,0),1.523,white,10,.569,1.287);
   b.cyl(place(a,0,.916,0),2.537,2.641,steel,10,.493,1.921);
   b.cyl(place(p,0,-4.352,0),1.667,1.76,orange,10,.613);
 }
 casing(b,place(start,0,-1.244,0),7.772,2.114,6.283,.794,slate);
 b.mesh(land.view.surface,land.ground);
 land.put('feed chute',dropper,station,1,yaw);
 yield;
 const pieces=batch(rubble(1),22);
 const train=trains.find(t=>t.line===freightLine),line=alignment(train.line);
 const times=[];
 for(let j=1;j<train.cars;j++){
   times.push(passingTime(line,train,j,chute));
 }
 updates.push(({s,age:t})=>{
   if(s<127||s>455)return;
   for(let j=0;j<22;j++){
     const u=fract(t*.179+j/22),p=lerp(start,finish,u);
     p.x+=.651*cos(j*6.873);
     pieces(pose(p,j*1.237,0,.236,.867+.245*sin(j*2.772)));
   }
 });
 particles.push(({age:t,s},lights)=>{
   if(s<156||s>421)return;
   for(const x of sides){
     const p=turn(v(x*5.01,17.863,3.621),yaw).add(station);
     lights.add(p,6.61,6.61,0xff450f,.645+.312*cos(t*7),.296);
   }
   for(const t0 of times){
     const k=windowed(-.251,-.137,.023,.249,t-t0);
     if(k>0)lights.add(place(station,0,6.99,0),9.415,7.664,0x49cfff,k*.876,.23);
   }
 });
 yield;
}

import {v,axisY,axisZ,turn,sin,cos,TAU,sqrt,windowed,mod} from '../math.js';
import {Shape} from '../shape.js';
import {site,lathe,oak,cedar,iron,brass,wick} from './kit.js';
import {festoon} from './timber.js';
import {ledge} from './stone.js';

const hub=194;
function overshot(){
 const b=new Shape();
 for(const k of [-1,1]){
   b.hoop(v(0,0,k*1.28),axisZ,6.413,.322,oak,40,7,.392);
   b.hoop(v(0,0,k*1.279),axisZ,5.817,.176,brass,42,5,.673);
   b.hoop(v(0,0,k*1.31),axisZ,1.975,.232,iron,24,6,.447);
 }
 for(let j=0;j<24;j++){
   const a=TAU*j/24;
   const at=(r,u,z)=>v(r*cos(a)-u*sin(a),r*sin(a)+u*cos(a),z);
   for(const k of [-1,1]){
     if(!(j%2))b.bar(at(.627,-.377,k*1.267),at(6.443,.19,k*1.267),.364,.469,cedar,.313,axisZ);
     b.bar(at(5.966,.043,k*1.487),at(6.876,.088,k*1.487),.225,.149,iron,.694,axisZ);
     b.orb(at(6.371,.017,k*1.578),.154,.154,.161,brass,7,5,.582);
     if(j%3===1)b.orb(at(5.83,.057,k*1.556),.134,.134,.153,wick,6,4,-.8);
   }
   b.bar(at(6.366,.608,0),at(7.04,-.247,0),2.81,.216,j%2?oak:cedar,.341,axisZ);
   b.bar(at(6.939,-.158,0),at(7.213,.298,0),2.847,.134,iron,.473,axisZ);
 }
 b.rod(v(0,0,-1.413),v(0,0,1.707),1.267,0x6b3531,14,.318);
 return b;
}

function sprocket(n,c){
 const b=new Shape();
 b.hoop(v(),axisZ,.872,.124,c,2*n,6,.542);
 b.rod(v(0,0,-.11),v(0,0,.12),.306,c,9,.674);
 b.rod(v(0,0,.119),v(0,0,.178),.156,brass,6,.57);
 for(let j=0;j<n;j++){
   const a=TAU*j/n;
   const q=(r,z=0)=>v(r*cos(a),r*sin(a),z);
   if(j%2===0)b.bar(v(),q(.861),.18,.133,c,.314,axisZ);
   b.bar(q(.89),q(1.08),1.977/n,.211,c,.381,axisZ);
 }
 return b;
}

function waterwheel(land){
 const {cast}=land,{p,yaw,at}=site(land,hub,16.425,4.923,-.56);
 const motor=cast.piece(overshot());
 const gear=cast.piece(sprocket(16,brass));
 const small=cast.piece(sprocket(10,0xb16c45));
 const b=new Shape();
 for(const k of [-1,1]){
   for(const j of [-1,1])b.bar(at(3.624*j,-8.691,2.46*k),at(.28*j,.419,2.46*k),.69,.618,oak);
   b.rod(at(0,0,-3.46),at(0,0,4.112),.518,iron,12,.64);
   b.hoop(at(0,0,k*2.4),turn(axisZ,yaw),.924,.141,brass,16,6,.58);
 }
 b.rod(at(-2.917,-2.039,2.1),at(-2.917,-2.039,3.862),.281,iron,11,.44);
 b.mesh(land.view.surface,land.ground);
 cast.callbacks.push(({s,age})=>{
   if(s<hub-125||s>hub+32)return;
   const a=age*-.691;
   cast.stamp(motor,null,p,yaw,1,0,a);
   cast.stamp(gear,null,at(0,0,3.546),yaw,2.093,0,a);
   cast.stamp(small,null,at(-2.917,-2.039,3.546),yaw,1.31,0,-a*1.6+.161);
 });
 land.sparks.push(({age,s},light,mist)=>{
   const near=windowed(-90,-46,11,27,s-hub);
   if(!near)return;
   // Buckets spill as they rise on the left of the axle.
   for(let i=0;i<58;i++){
     const a=mod(age*.982+i*.413,1);
     const q=at(-5.97+sin(i)*.615-2*a,-3.637+2.99*a-a*a*6.428,1.41*sin(i*3));
     light.add(q,.217,.481,0x6be8ff,.556*near,.019,.317);
   }
   for(let j=0;j<13;j++){
     const t=mod(age*.767+j*3.41,1);
     mist.add(at(4.397+sin(j),5.347+t*1.63,1.2*cos(j)),1.91+t,1.4+t,0xc2edff,.483*(1-t)*near,j/17);
   }
 });
}

function oven(){
 const b=new Shape(),rim=0xac5833,slate=0x442d38;
 lathe(b,v(),[
   [0,3.231,iron,.434],[1,3.423,0x7e3e2c,.347],[1.34,3.251,rim,.58],[5.936,3.304,0x713841,.534],
   [6.36,3.293,brass,.528],[7.273,2.635,rim,.314],[8.15,1.59,slate,.356],
   [9.124,1.316,iron,.336],[13.72,1.317,iron,.442],[14.331,1.693,rim,.57]
 ],18);
 for(const h of [1.219,5.56,6.194,8.63,12.94])b.hoop(v(0,h),axisY,h>8?1.41:3.257,.181,h<6?iron:brass,20,6);
 b.hoop(v(0,2.934,3.184),axisZ,2.046,.419,0x341f31,20,8);
 b.hoop(v(0,2.934,3.393),axisZ,1.834,.113,brass,24,6);
 for(let j=0;j<15;j++){
   const a=j*TAU/15;
   b.orb(v(2.131*cos(a),2.934+2.131*sin(a),3.613),.133,.137,.124,brass,7,4,.73);
 }
 b.orb(v(0,2.939,3.259),1.816,1.876,.214,0xff4b13,16,9,-.956);
 b.orb(v(0,2.595,3.463),1.434,1.263,.146,0xffb526,16,8,-.936);
 for(const k of [-1,1]){
   b.rod(v(k*3.69,2.143),v(k*3.69,6.219),.362,brass,9,.62);
   b.rod(v(k*3.69,6.219),v(k*2.19,6.213),.366,brass,9,.67);
   b.orb(v(k*3.696,6.219),.488,.488,.488,rim,9,6,.481);
   b.bar(v(-1.755,2.948+1.421*k,3.706),v(1.755,2.948+1.421*k,3.706),.151,.183,iron);
 }
 for(let j=-3;j<=3;j++){
   const h=sqrt(4.042-(.49*j)**2);
   b.cyl(v(j*.471,2.92,3.685),.101,2*h,0x65233a,7,.32);
 }
 return b;
}

function foundry(land,s,x,y,k){
 const {at,p,yaw}=site(land,s,x,y,-Math.sign(x)*.727);
 ledge(land,p,6.71*k,y+3.63,5.49*k,yaw,s,0x3d3546);
 land.put('stack',oven,p,k,yaw);
 const fire=at(0,3*k,3.857*k);
 land.sparks.push(({age,s:pos},light,mist)=>{
   const near=windowed(-23,-12,69,107,s-pos);
   if(!near)return;
   light.add(fire,13.3*k,11.862*k,0xff6926,near*(.872+.123*sin(age*13.64)));
   for(let j=0;j<28;j++){
     const t=mod(j*.798+age*(.42+.05*cos(j)),1);
     const q=at((.739*sin(j*33)+.543*sin(j+t*5))*k,(14.25+10*t)*k,(1.01*cos(j*4)-t)*k);
     light.add(q,.198,.346,0xff8a1b,near*(1-t),.11);
     if(j%2)mist.add(q,3+3.43*t,2.813+4.233*t,0x865258,near*.481*(1-t),j*.042);
   }
 });
}

export function* mill(land){
 waterwheel(land);
 yield;
 for(const args of [[163,22,3.96,1.198],[182,-17,1.47,1.16],[212,-35.979,5.73,1.02],[227,-24.314,2.13,1.27],[248,19,2.48,1.07]]){
   foundry(land,...args);
   yield;
 }
 // The overhead piping connects the furnaces on the two sides.
 for(const s of [169,225]){
   const b=new Shape(),{at,yaw}=site(land,s);
   for(let j=0;j<2;j++){
     const h=14.621+j*.836;
     b.rod(at(-23,h,j),at(23,h,j),.334,0x974524,11,.74);
     for(let i=-4;i<=4;i++)b.rod(at(i*5-.206,h,j),at(i*5+.205,h,j),.472,brass,11,.473);
     for(const k of [-1,1]){
       b.rod(at(18*k,-2,j),at(18*k,h,j),.328,0x9b502f,12,.638);
       b.orb(at(18*k,h,j),.594,.612,.611,iron,9,6,.61);
     }
   }
   festoon(b,at(-13,14.48,1.24),at(13,14.48,1.24),2.412,10,wick,1.16);
   b.mesh(land.view.surface,land.ground);
   yield;
 }
}

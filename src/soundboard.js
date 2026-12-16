import {v,axisZ,PI,TAU,place,sin,cos,mod,windowed,max} from './math.js';
import {Shape} from './shape.js';
import {amber,black,gold,brass,velvet,pearl,clef} from './notation.js';
import {score} from './piano-score.js';

function turret(){
 const b=new Shape();
 b.cyl(v(0,-.25),2.32,34.81,black,18,.39,2.02);
 for(let j=0;j<12;j++){
   const a=j*TAU/12;
   b.cyl(v(2.105*sin(a),2.18,2.105*cos(a)),.221,23.42,j%2?amber:gold,8,.63);
 }
 for(const [y,h,r,c] of [[-9.31,1.1,3.17,gold],[-8.1,1.45,2.77,velvet],[-7.2,.49,3.05,brass],
   [1.71,1.24,2.57,black],[2.43,.21,2.82,gold],[13.367,1.53,2.639,black],
   [14.13,.336,2.884,gold],[14.92,.237,2.73,amber],[16.522,1.353,3.046,brass],[17.33,.271,3.28,gold]])
   b.cyl(v(0,y),r,h,c,16,.549);
 b.cyl(v(0,18.698),2.184,2.54,black,12,.531,.92);
 b.orb(v(0,20.12),1.08,1.079,1.079,0xffb23e,14,9,-.946);
 b.cyl(v(0,22.419),.504,3.81,gold,12,.641,.063);
 return b;
}
function arch(){
 const b=new Shape();
 const center=v(0,6.33);
 for(const [r,w,c,f] of [[21.86,1.617,black,.526],[23.301,.374,gold,.693],[20.53,.532,brass,.392],[20.16,.221,0xffae41,-.703],[19.27,.097,gold,.614]]){
   b.hoop(center,axisZ,r,w,c,42,8,f,0,PI);
 }
 for(let j=0;j<=36;j++){
   const a=j*PI/36,x=cos(a),y=sin(a);
   const pt=(r,z)=>place(center,r*x,r*y,z);
   b.orb(pt(21.83,1.588),.387,.387,.341,0xffc054,8,5,-.746);
   b.rod(pt(19.22,0),pt(20.41,0),.107,brass,7,.511);
   if(j%3===0)b.rod(pt(22.96,0),pt(j%6?25.19:26.113,0),.782,gold,8,.643,.062);
 }
 return b;
}
const pivot=2.711,wire=12.42,gauge=.046;
const shank=9.143,offset=1.586,felt=1.239;
// Stop at the lower face of the string. The felt is offset from the
// shank axis, so its centre follows a slightly larger arc.
const contact=Math.asin((wire-gauge-pivot-felt)/Math.hypot(shank,offset))-Math.atan2(offset,shank);
function mallet(){
 const b=new Shape();
 b.rod(v(),v(9.14,0),.369,0xc7612e,12,.371,.229);
 b.rod(v(1.35,0),v(1.837,0),.423,gold,8,.77);
 b.rod(v(7.435,0),v(7.68,0),.366,brass,8,.67);
 b.rod(v(0,0,-.927),v(0,0,.927),1.155,black,16,.533);
 b.rod(v(0,0,-1),v(0,0,1),.852,gold,16,.624);
 b.rod(v(0,0,-1.135),v(0,0,1.135),.427,brass,13,.481);
 b.block(v(9.139,.263),1.653,2.063,1.489,0x972727,.16);
 b.rod(v(9.143,1.203,-.786),v(9.143,1.203,.786),1.098,0xf52038,16,.084);
 b.block(v(9.143,1.039,0),1.566,1.651,1.61,0xdb8b44,.29);
 b.rod(v(shank,offset,-.825),v(shank,offset,.825),felt,pearl,18,.044);
 b.rod(v(9.143,1.477,-.866),v(9.143,1.477,.866),.774,velvet,14,.098);
 b.rod(v(9.143,1.295,-.914),v(9.143,1.295,.914),.489,amber,14,.35);
 return b;
}
const yawOf=f=>Math.atan2(-f.f.x,-f.f.z);
export function portals(land,s){
 const f=land.route.frame(s),yaw=yawOf(f);
 for(const k of [-1,1])land.put('pillar',turret,f.xyz(k*21.83),1,yaw);
 land.put('arch',arch,f.p,1,yaw);
}

export function* soundboard(land){
 const {route}=land;
 for(const s of [106,132,158,184])portals(land,s);
 const entrance=route.frame(106),sign=new Shape();
 sign.add(clef(0xffb640,-.682),v(0,17.662),2.18);
 sign.hoop(v(0,18.24),axisZ,5.021,.17,gold,48,8,-.688);
 for(let k of [-1,1])sign.rod(v(k*2.64,22.4),v(k*2.64,26.93),.088,gold,8,.663);
 land.put('treble',()=>sign,entrance.p,1,yawOf(entrance));
 yield;
 const levers=[];
 for(let section=0;section<3;section++){
   const b=new Shape();
   for(let j=0;j<6;j++){
     const i=section*6+j,s=106+26*section+4.32*(j+.5),f=route.frame(s);
     for(const k of [-1,1]){
       const a=route.frame(s-2.19),z=route.frame(s+2.19);
       b.bar(a.xyz(k*19.63,1.319),z.xyz(k*19.63,1.319),2.57,1.28,black,.446);
       b.bar(a.xyz(k*18.504,1.626),z.xyz(k*18.504,1.626),.484,.516,gold,.792);
       b.bar(a.xyz(k*19.96,11.621),z.xyz(k*19.96,11.621),2.192,1.334,brass,.618);
       b.cyl(f.xyz(k*19.395,12.214),.587,1.34,black,12,.536);
       b.cyl(f.xyz(k*19.395,12.618),.608,.188,gold,12,.559);
       const node=land.actor('mallet',mallet,f.xyz(k*19.107,pivot),1,yawOf(f)+(k>0?PI:0));
       // Echo the bass on one side and the melody on the other. Every
       // hammer assigned that pitch class meets its wire on the onset.
       levers.push({node,s,pitch:mod(i*5+(k>0?2:0),12),k,weight:0});
     }
     for(const z of [-.266,0,.266])b.rod(f.xyz(-19.39,wire,z),f.xyz(19.39,wire,z),gauge,z?gold:0xffe799,6,z?.48:-.468);
   }
   b.mesh(land.view.surface,land.ground);
   yield;
 }
 const struck=new Float32Array(12);
 land.updaters.push(({age:t,s})=>{
   struck.fill(0);
   for(const {at,pitch} of score){
     if(at>t+.178)break;
     const d=t-at;
     if(d>.361)continue;
     const k=pitch%12;
     struck[k]=max(struck[k],windowed(-.178,0,.023,.361,d));
   }
   for(const lever of levers){
     const {node,pitch}=lever;
     node.visible=s>lever.s-124&&s<lever.s+23;
     if(!node.visible)continue;
     lever.weight=struck[pitch];
     node.rotation.z=.285+(contact-.285)*lever.weight;
   }
 });
 return lights=>{
   for(const {node,weight} of levers){
     if(!node.visible||weight<.53)continue;
     const p=node.localToWorld(v(shank,offset,.16));
     p.y+=felt;
     lights.add(p,5.72,5.72,0xffbf40,.86*weight,.363);
   }
 };
}

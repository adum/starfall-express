import {v,axisZ,sin,PI,smooth} from './math.js';
import {Shape} from './shape.js';
import {apron} from './moon-plan.js';
import {site,beacon} from './moon-hab.js';
import {sides,white,chalk,frost,slate,steel,graphite,ink,glass,teal,orange,yellow,
 amber,cyan,ice,casing,badge,stencil} from './moon-kit.js';

// The transfer deck is also the running surface of the crosstown line.
export const gate={d:196,x:10,top:18.39};
const height=gate.top-apron;

function liftTower(){
 const b=new Shape();
 casing(b,v(0,.653),14.61,2.31,13.46,2.071,steel);
 casing(b,v(0,2.139),13.647,1.256,12.736,1.781,white);
 casing(b,v(0,2.966),13.451,.481,12.483,1.71,orange);
 casing(b,v(0,11.573),11.648,18.98,10.714,1.284,slate);
 for(let k=0;k<3;k++){
   const h=5.871+k*5.68;
   casing(b,v(0,h),12.11,2.541,10.971,1.218,glass,.89);
   for(let j=-2;j<=2;j++){
     b.block(v(0,h+.453,j*1.819),12.16,.561,1.193,j===1?cyan:amber,-.596);
   }
   casing(b,v(0,h+1.691),12.81,1.112,11.339,1.34,chalk);
 }
 for(const s of sides){
   casing(b,v(s*4.479,12.382,5.273),2.441,19.378,3.241,.592,white);
   b.block(v(s*4.46,12.681,6.891),1.577,16.078,.311,steel,.59);
   b.block(v(s*4.46,12.681,7.063),.321,15.69,.101,teal,-.59);
   b.block(v(s*2.821,11.856,5.906),.316,17.76,1.105,graphite,.62);
   b.block(v(s*2.821,11.864,6.527),.162,17.76,.297,frost,.64);
   b.bar(v(s*4.361,13.46,2.619),v(s*8.41,21.681,2.619),1.134,1.854,white,.4);
   b.bar(v(s*4.361,13.46,-2.619),v(s*8.41,21.681,-2.619),1.134,1.854,teal,.4);
 }
 b.block(v(0,11.721,5.632),5.38,18.221,.36,ink,.64);
 for(let j=0;j<22;j++)b.block(v(0,3.372+j*.76,5.917),.975,.341,.15,slate,.65);
 casing(b,v(0,21.46),17.48,1.846,14.852,1.572,graphite);
 casing(b,v(0,22.368),17.015,.486,14.27,1.611,cyan,-.591);
 casing(b,v(0,23.197),16.23,1.336,13.833,1.405,chalk);
 casing(b,v(0,23.938),15.761,.421,13.3,1.497,slate);
 for(const j of [-1,1]){
   // Cutaway roof over the waiting platforms, open at both ends.
   const x=6.542*j;
   b.block(v(x,27.29,-5.416),.615,6.58,.804,steel,.612);
   b.block(v(x,27.29,5.416),.515,6.58,.704,white,.63);
   b.block(v(x,27.29,5.831),.243,6.113,.214,amber,-.767);
   b.bar(v(x,28.17,5.44),v(x,30.279,2.24),.521,.583,teal,.517);
   b.bar(v(x,28.17,-5.44),v(x,30.279,-2.24),.521,.583,teal,.517);
 }
 casing(b,v(0,30.63),16.97,1.01,13.67,1.359,white,.58);
 casing(b,v(0,31.151),16.11,.421,12.74,1.017,teal,.57);
 casing(b,v(0,31.691),10.01,.891,9.75,.7,steel,.593);
 for(let j=-2;j<=2;j++)b.block(v(1.758*j,32.151),1.312,.31,8.97,glass,.73);
 beacon(b,v(-6.79,31.24,-3.93),3.311);
 return b;
}

// An exterior viewing deck on the track side of each lift.
export const balcony={x:15.67,h:8.745};
function platform(){
 const b=new Shape();
 casing(b,v(0,-.452),4.451,.876,13.579,.513,slate);
 casing(b,v(0,-.096),4.574,.191,13.692,.534,white);
 b.block(v(2.223,-.507),.188,.227,12.58,orange,.571);
 for(const z of [-6.232,-3.128,0,3.128,6.232]){
   b.block(v(2.108,.576,z),.121,1.226,.127,yellow,.614);
   b.bar(v(1.91,-.719,z),v(-2.532,-3.381,z),.289,.383,graphite,.578);
   b.block(v(2.326,-.488,z),.123,.232,.433,ice,-.777);
 }
 for(const h of [.537,1.177]){
   b.block(v(2.106,h),.098,.096,12.581,h<1?steel:yellow,.517);
   for(const s of sides)b.block(v(.071,h,6.232*s),4.092,.083,.088,h<1?steel:yellow,.514);
 }
 for(let j=0;j<4;j++)b.block(v(1.718,.029,-4.653+j*3.112),.237,.059,2.916,yellow,.363);
 b.block(v(-2.133,1.961),.27,4.098,3.612,ink,.646);
 b.block(v(-1.931,1.941),.201,3.731,3.055,frost,.54);
 for(const s of sides)b.block(v(-1.809,2.039,s*.672),.098,2.513,1.146,glass,.81);
 b.block(v(-1.798,3.623),.136,.256,2.523,amber,-.717);
 return b;
}
function elevator(){
 const b=new Shape();
 casing(b,v(),5.494,4.51,3.586,.889,white);
 casing(b,v(0,.515),5.531,2.25,3.643,.846,glass,.916);
 b.block(v(0,1.074,1.841),3.976,.272,.089,ice,-.81);
 b.block(v(0,.511,1.853),.157,2.351,.106,white,.412);
 b.block(v(0,-1.286,1.821),3.698,.846,.144,orange,.618);
 for(const j of sides)b.cyl(v(2.644*j,0,-.968),.39,3.492,slate,8,.593);
 return b;
}
function signBridge(){
 const b=new Shape();
 b.block(v(0,-1.072),46.41,1.82,7.486,slate,.533);
 for(const s of sides){
   b.block(v(0,-.734,3.792*s),45.6,1.1,.738,white,.52);
   b.block(v(0,-.649,4.176*s),44.38,.261,.16,teal,-.803);
   b.bar(v(0,-3.096,2.917*s),v(17.43,-4.193,2.917*s),.661,.842,steel,.693);
   b.bar(v(0,-3.096,2.917*s),v(-17.43,-4.193,2.917*s),.661,.842,steel,.693);
   for(const i of sides){
     b.bar(v(i*19.832,-8.728,s*2.704),v(i*11.31,-2.931,s*2.704),.687,1.531,chalk,.518);
     b.bar(v(i*19.832,-8.801,s*2.704),v(i*11.31,-2.955,s*2.704),.939,.463,orange,.512);
   }
 }
 casing(b,v(0,-3.247),34.986,3.754,6.724,1.024,graphite,.627);
 b.block(v(0,-5.132),31.38,.414,4.178,slate,.592);
 for(let j=-5;j<=5;j++)b.block(v(j*2.536,-5.323),1.531,.228,2.461,0xffeece,-.665);
 casing(b,v(0,-3.179,3.754),30.454,4.833,1.613,.694,teal,.684);
 casing(b,v(0,-3.179,4.041),29.913,4.288,1.477,.61,ink,.56);
 stencil(b,'SELENE',(x,y)=>v(x,y-3.173,4.923),2.924,ice,-.741);
 badge(b,v(-11.734,-3.153,4.881),1.667,0,yellow);
 for(let j=0;j<3;j++){
   const x=10.422+1.283*j;
   for(let s of sides)b.bar(v(x,-3.147+s*1.176,4.908),v(x+.774,-3.147,4.908),.386,.361,yellow,-.676,axisZ);
 }
 return b;
}

export function* station({land,batch,pose,updates,particles}){
 const lifts=batch(elevator(),2),p=v(gate.x,gate.top,-gate.d);
 land.put('station',signBridge,p);
 yield;
 for(const s of sides){
   land.put('hub',liftTower,site(gate.x+24*s,gate.d));
   land.put('balcony',platform,site(gate.x+balcony.x*s,gate.d,balcony.h),1,s>0?PI:0);
 }
 updates.push(({s,age:t})=>{
   if(s>250||s< -21)return;
   const rise=smooth(5.875,10.321,t)-smooth(12.38,17.953,t);
   for(const j of sides){
     const h=5.414+12.703*(j<0?rise:1-rise);
     lifts(pose(site(gate.x+j*24,gate.d-6.883,h)));
   }
 });
 particles.push(({s,age:t},lights)=>{
   if(s>241||s< -29)return;
   for(let j of sides){
     const p=site(gate.x+24*j-6.79,gate.d+3.93,34.557);
     lights.add(p,4.61,4.61,0xff391c,.646+.315*sin(7.616*t+.822*j),.174);
   }
 });
 yield;
}

import {v,axisZ,sin,cos,PI,place,windowed,smooth,hash} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,steps,arc,tube,pose,leaf} from '../form.js';
import {gold,honey,lemon,pearl,lilac,marine,ink,ice,rose,violet,coral} from '../kit.js';
import {pair,sill} from './comb.js';
import {chocolate} from './pendulum.js';
import {connection} from '../stock.js';
import {eye,smile} from '../face.js';

const families=[
 [0xffc143,0xff5439,honey],[0x6bebc6,0x177fae,ice],[0xff8bd5,violet,lilac],
 [0xdb9ef6,0x5e38c9,rose]
];

function face(i){
 const b=new Shape();
 const [mask,suit,bulb]=families[i];
 const core=v(-.149,.048,0);
 b.orb(core,i===1?.759:.918,i===1?.79:.757,.604,mask,13,8,-.429,true,.641);
 b.orb(place(core,0,-.294,.193),.707,.407,.464,i%2?ice:lemon,11,6,-.537);
 b.orb(place(core,0,-.761,-.056),.659,.711,.512,suit,12,6,.472);
 b.cyl(place(core,0,-.584,0),.711,.195,gold,12,.486,.672);
 if(i===3)eye(b,place(core,0,.094,.479),.484,.457,.26,violet);
 if(i===2)eye(b,place(core,0,.21,.589),.159,.174,.151,chocolate,0,0,8);
 for(const j of both){
   const p=place(core,(i===1?.351:.483)*j,-.041,.513);
   if(i!==3){
     b.orb(p,.234,i===1?.228:.336,.171,ink,10,6,.228);
     b.orb(place(p,-.059,.099,.153),.094,.097,.063,pearl,7,4,-.959);
   }
   b.orb(place(p,.066*j,-.276,.11),.121,.077,.061,coral,6,4,-.594);
   const tip=place(core,(.537+.169*(i%2))*j,.874+.184*(i%2),.037);
   const root=place(core,.269*j,.497,-.036);
   if(i===1||i===2){
     leaf(b,root,tip,v(0,.137,.332),v(.218*j,-.086,0),suit,mask,-.532,5);
   }else{
     tube(b,steps(5,arc(root,place(root,.174*j,.128,0),place(tip,-.184*j,.113,0),tip)),
       .065,chocolate,.46,5);
   }
   b.orb(tip,.126,.161,.117,bulb,7,4,-.788);
 }
 if(i===0||i===2)b.orb(place(core,0,-.329,.654),.144,.112,.036,chocolate,7,5,.283);
 else smile(b,place(core,0,-.398,.667),.458,.094,.052,.038,chocolate);
 return b;
}

function wavelet(){
 const b=new Shape();
 b.orb(v(0,.016),.231,.219,.153,honey,8,5,-.647);
 for(let j=-1;j<=1;j++){
   const p=v(.113*j,.092),tip=v(j*.237,.451-.079*j*j);
   b.rod(p,tip,.103,lemon,6,-.622,.07);
   b.orb(tip,.071,.084,.077,lemon,6,4,-.763);
 }
 return b;
}

// Different families get different seats each visit. The wave travels
// through the honeycomb in order, even though the freight cars interrupt it.
export function wisps(station){
 const {batch}=station;
 const options={far:119,shadow:0,mirror:0};
 const people=families.map((_,i)=>batch(face(i),8,options));
 const hand=batch(wavelet(),20,options);
 const sleeve=new Shape();
 sleeve.rod(v(0,0,-.5),v(0,0,.5),.187,marine,7,.381,.124);
 sleeve.rod(v(0,0,.263),v(0,0,.398),.172,gold,7,.417);
 const arm=batch(sleeve,20,options);
 const offset=Math.floor(hash(station.land.seed,88)*4);
 return (m,i,t,wave)=>{
   for(const side of both){
     for(const j of both){
       const row=side<0?0:2,slot=j<0?0:1;
       const id=(i+offset+row+slot)%4;
       const seed=i*7.713+j*1.859+side;
       const phase=wave-.107*i-.048*slot;
       const reply=windowed(0,.219,1.071,1.489,phase);
       const f=sin(6.398*t+seed);
       const hop=.089*sin(3.47*t+seed)+reply*.111*f;
       const x=side*2.232;
       const p=v(x,sill-.129+hop,j*pair);
       const frame=m.clone().multiply(pose(p,side*PI*.5));
       const roll=.114*sin(t*2.784+seed)+.073*reply;
       const peer=.278*cos(t*1.92+seed);
       people[id](frame.clone().multiply(pose(v(),peer,-.07,roll,.924)));
       const reach=.218+.306*hash(i*4+slot,side,offset)+.414*reply;
       const y=-.793+reach*(.38+.11*f+.722*smooth(1.02,2.11,t));
       const angle=-.301+.261*f+reply*.563*cos(13.87*t+seed);
       const wrist=v(.742+.081*f,y,.546);
       arm(frame.clone().multiply(connection(v(.236,-.812,.143),wrist,axisZ)));
       hand(frame.multiply(pose(wrist,0,0,angle,.871)));
     }
   }
 };
}

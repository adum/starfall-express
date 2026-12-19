import {v,axisZ,place,cos,sin,mod,max,windowed} from '../../math.js';
import {Shape} from '../../shape.js';
import {pose,plate,both,tile,steps,tube,arc} from '../form.js';
import {pearl,honey,lemon,ice,cobalt,marine,rose,berry,violet} from '../kit.js';
import {scarlet,burgundy} from './dispatch.js';
import {smile,jewel} from '../face.js';
import {emblem} from '../symbols.js';

const pink=0xff7fb0,blush=0xffd9c9;
export function wallet(held=true){
 const b=new Shape();
 const h=1.411;
 tile(b,v(0,h/2,-.717),2.504,h,.09,.151,ice,.35);
 plate(b,(x,y,z)=>v(x,y,z-.721),[[-1.232,h-.12],[1.232,h-.12],[.116,2.682],[-.116,2.682]],.098,pearl,.365);
 for(const j of both){
   b.block(v(j*1.164,h*.499),.142,h*.963,1.523,pearl,.476);
   b.bar(v(0,.162,.784),v(j*1.217,1.4,.784),.19,.133,cobalt,.447,axisZ);
 }
 tile(b,v(0,h/2,.813),2.504,h,.139,.131,pearl,.42);
 for(const j of both){
   b.bar(v(0,.337,.841),v(j*1.179,1.278,.841),.061,.041,marine,.399,axisZ);
   for(let i=0;i<6;i++){
     const p=v(j*(.159+.376*Math.floor(i/2))+(i%2?.141:-.031),.069,.843);
     b.bar(p,place(p,.091,.189,0),.122,.069,i%2?scarlet:cobalt,.49,axisZ);
   }
 }
 b.rod(v(0,.436,.821),v(0,.436,.944),.297,scarlet,13,.534);
 emblem(b,'bloom',v(0,.436,.971),.196,honey);
 for(const j of both){
   if(!held)continue;
   b.orb(v(j*.527,1.42,.664),.263,.123,.183,rose,9,5,.435);
   for(let i=0;i<3;i++){
     const p=v(j*(.384+.144*i),1.391-.021*(i%2),.818);
     b.orb(p,.097,.139,.113,pink,7,5,.497);
   }
 }
 return b;
}

export function puff(){
 const b=new Shape();
 b.orb(v(),1.004,.898,.704,rose,16,9,.351);
 for(let i=-3;i<=3;i++){
   const a=.639*i,r=.314-.024*Math.abs(i);
   b.orb(v(.864*sin(a),.753*cos(a),.013),r,.31,r,pink,10,6,.38);
 }
 for(const j of both){
   b.orb(v(.671*j,-.107,.461),.196,.105,.156,blush,9,5,.317);
   const end=v(j*.371,1.261,.257);
   b.rod(v(j*.301,.801,.072),end,.052,berry,6,.593);
   b.orb(end,.123,.133,.111,lemon,8,4,-.716);
 }
 smile(b,v(0,-.213,.702),.601,.138,.021,.046,burgundy);
 return b;
}
export function claw(){
 const b=new Shape();
 tube(b,steps(6,arc(v(),v(.611,.113),v(.321,.584,.006),v(.731,.699,.154))),
   t=>.141-.064*t,rose,.435,8);
 const p=v(.731,.701,.154);
 b.orb(p,.167,.174,.165,pink,9,5,.438);
 for(const j of both){
   b.rod(place(p,0,.024,0),place(p,.165*j,.377,0),.105,pink,7,.441,.049);
   b.orb(place(p,.165*j,.362,.024),.091,.099,.089,honey,8,4,-.58);
 }
 return b;
}

// An incorrectly addressed love letter with six arms and no stamp.
export function valentines(station){
 const {batch}=station;
 const opt={far:158,shadow:61,mirror:49};
 const pouch=batch(wallet(),2,opt),face=batch(puff(),2,opt);
 const snip=batch(claw(),12,opt);
 const eyes=batch(jewel(violet,9),4,{far:92,shadow:0,mirror:0});
 return (m,t,wave)=>{
   pouch(m);
   const hi=max(windowed(.082,.398,.966,1.733,wave),windowed(3.98,4.269,4.717,5.111,t));
   const shift=v(.091*cos(8.19*t),1.899+.132*hi+.051*cos(9.637*t),-.036);
   const head=m.clone().multiply(pose(shift,.157*sin(7.219*t),-.093-.126*hi,.058*sin(6.81*t)));
   face(head);station.target(head,1.327,0,'letter');
   for(const j of both){
     const blink=windowed(.37,.423,.481,.572,mod(t+.031*j,2.513));
     const s=v(.227,.292*(1-.889*blink),.237);
     eyes(head.clone().multiply(pose(v(.381*j,.124,.624),j*.238,0,0,s)));
     for(let i=0;i<3;i++){
       const a=13.449*t+.316*j+i*1.817;
       const roll=j*(-1.038+i*.682+.174*cos(a)+hi*.162*sin(a));
       const base=v(.736*j,1.626+i*.142,.416-i*.188);
       snip(m.clone().multiply(pose(base,j*(-.137+.292*i),.087*cos(a),roll,v(j,.91,1))));
     }
   }
 };
}

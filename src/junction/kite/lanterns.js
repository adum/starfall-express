import {v,PI,TAU,axisZ,sin,cos,place,windowed} from '../../math.js';
import {Shape} from '../../shape.js';
import {pose,join,lathe,steps,skin,tube,tile,both} from '../form.js';
import {claret,grouse,scarlet,butter,tangerine,sunset,sea,foam,jewel,quill} from './quill.js';
import {ink,marine,gold,honey,lemon} from '../kit.js';
import {emblem} from '../symbols.js';

const squash=.796;
const polar=(a,h,r)=>v(r*sin(a),h,squash*r*cos(a));

// Blown-glass lanterns. A dipped sill gives the flocks a view of the
// planet below them, including a good look at the passing railway.
function window(a,t,inset=0){
 const k=sin(t*PI);
 const radius=4.13+.408*k+.163*t-inset;
 return polar(a,4.197+.56*cos(a)**2*(1-t)+t*5.144,radius);
}
function globe(){
 const b=new Shape();
 skin(b,40,8,(u,t)=>window(u*TAU,t),0xffaf58,.11,true);
 return b;
}
function belly(b){
 const body=new Shape();
 lathe(body,v(),[
   [2.974,3.268],[3.376,3.891,claret],[3.543,4.079,gold,.661],
   [3.684,4.163,tangerine,-.411],[4.017,4.224,scarlet],[4.128,4.186,claret],
   [4.227,4.115,gold,.712],[4.227,0,grouse]
 ],32);
 lathe(body,v(),[
   [9.304,0],[9.304,3.477,0xffc251,-.491],[9.211,4.213,tangerine],
   [9.288,4.489,lemon,-.613],[9.436,4.697,gold,.698],
   [9.669,4.672,scarlet],[9.856,4.417,claret],
   [10.317,4.102,scarlet],[10.82,3.327,tangerine,.61],[11.238,1.729,claret],
   [11.416,1.646,honey,-.461],[11.617,1.009,sea],[11.617,0,sea]
 ],32);
 join(b,body,pose(v(),0,0,0,v(1,1,squash)));
 const lap=steps(42,t=>window(t*TAU,0)).map(p=>place(p,0,-.067,0));
 const low=steps(42,t=>polar(t*TAU,3.971,4.236));
 b.band(low,lap,scarlet,.533);
 tube(b,lap,.196,gold,.734,7);
 tube(b,lap.map(p=>place(p,0,.13,0)),.092,lemon,-.746,6);
 b.orb(v(0,11.633),.843,.616,.818,jewel,12,7,-.539);
 for(const j of both){
   const end=v(0,4.614,3.526*j);
   b.hoop(end,axisZ,1.289,.191,marine,16,6,.517);
   b.hoop(place(end,0,0,.163*j),axisZ,1.236,.088,honey,16,5,-.664);
   b.rod(place(end,0,0,-.241*j),end,1.33,ink,16,.426);
   // Small gold flourishes fan out from each light on the fascia.
   for(const side of both){
     for(let i=0;i<3;i++){
       const a=t=>j*PI*.5+side*(.174+t*(.978-.162*i));
       const strip=steps(8,t=>polar(a(t),9.821+i*.246+.178*sin(t*PI),4.516-i*.263-.131*t));
       tube(b,strip,t=>.095-.06*t,i===1?lemon:gold,i===1?-.629:.52,5);
     }
   }
   b.orb(v(4.37*j,9.949),.271,.429,.431,honey,10,6,.419);
   b.orb(v(4.55*j,9.973),.193,.314,.297,jewel,10,6,-.576);
 }
}

function salon(){
 const b=new Shape();
 belly(b);
 for(let i=0;i<4;i++){
   const side=i%2?1:-1;
   const a=side*.561+(i>>1)*PI;
   const pole=steps(9,t=>window(a,t,-.041));
   tube(b,pole,.193,claret,.6,7);
   tube(b,steps(9,t=>window(a,t,-.214)),.086,butter,-.427,5);
   b.orb(pole[9],.395,.38,.476,gold,10,6,.656);
   b.orb(pole[0],.411,.478,.428,sunset,10,5,.647);
   const garland=steps(9,t=>window(a+side*t*.547,.816+.17*(1-t)**2,-.016));
   tube(b,garland,.081,honey,-.653,5);
   for(let n=4;n<10;n+=2){
     const p=garland[n],h=.283+.137*(n===6);
     b.rod(p,place(p,0,-h,0),.041,gold,5,.583);
     b.orb(place(p,0,-h,0),.137,.171,.143,n===6?foam:lemon,8,5,-.841);
   }
 }
 const screen=new Shape();
 tile(screen,v(0,5.79,.349),5.424,3.217,.351,1.34,claret,.257);
 tile(screen,v(0,6.001,.416),5.047,2.467,.319,1.14,sunset,.416);
 tile(screen,v(0,6.083,.472),4.622,2.028,.138,.762,marine,.443);
 for(const j of both)emblem(screen,'kite',v(1.586*j,6.137,.501),.549,butter);
 for(const j of both)join(b,screen,pose(v(),j*PI*.5));
 return b;
}

function littleWing(){
 const b=new Shape();
 for(let i=0;i<4;i++){
   const root=v(-.398,0,1.278-.567*i);
   const end=v(3.437-.471*i,.826-.461*i,-2.759-.283*i);
   quill(b,root,end,v(.178,.538-i*.188,.544),v(.496,.24,.754),[1,0,2,3][i]);
 }
 b.orb(v(),1.01,.677,1.643,claret,12,7,.553);
 b.orb(v(.534,.041),.827,.488,1.216,gold,10,7,.703);
 b.orb(v(.789,.078,.086),.684,.366,.818,sea,10,6,.631);
 return b;
}

export function lanterns(station,train){
 const {batch,drive,vehicles,trip}=train;
 const seats=vehicles-2;
 const perch=station.company.choir();
 const carriage=batch(salon(),seats,{far:461,shadow:96,mirror:0});
 const glass=batch(globe(),seats,{far:248,shadow:0,mirror:0,material:station.view.junctionFX.pane,order:2});
 const fin=batch(littleWing(),2*seats,{far:277,shadow:71,mirror:0});
 drive(({index:i,m},{age:t,wave=Infinity})=>{
   if(!i||i===trip.cars-1)return;
   carriage(m);glass(m);
   const greeting=windowed(.059,.315,.913,1.322,wave-i*.083);
   for(const j of both){
     const beat=sin(t*6.473-i*.941);
     const family=i*2+(j===1?1:0);
     const salute=windowed(21.347,21.974,22.344,22.982,t-.132*i);
     const yaw=.5*PI*j+.146*sin(t*3.482+family);
     const look=.157+.153*salute+.071*cos(t*5.67+family);
     const stand=4.238+.539*sin(look)+.04*Math.abs(beat);
     const p=v(j*1.907,stand+.072*salute*(beat+1),0);
     const tilt=pose(p,yaw,look,.081*beat,.936);
     perch(m.clone().multiply(tilt),family,t,Math.max(salute,greeting));
     const lift=-.017+.321*beat+greeting*.299;
     fin(m.clone().multiply(pose(v(j*3.847,3.571),j*.059,.131,j*lift,v(j,1,1))));
   }
 });
}

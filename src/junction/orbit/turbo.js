import {v,axisX,PI,TAU,sin,cos,place,windowed} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,pose,tube,steps,join,arc,tile} from '../form.js';
import {pearl,gold,honey,lime,turquoise,lemon} from '../kit.js';
import {letters} from '../type.js';
import {emblem} from '../symbols.js';
import {eye,smile} from '../face.js';

const mint=0x52f991,green=0x0ab669,pine=0x043f49;
function conch(){
 const b=new Shape();
 b.orb(v(),3.89,4.014,4.167,green,19,12,.573,true,.5);
 for(const j of both){
   const path=t=>{
     const r=.151+3.846*t,a=t*TAU*1.676;
     return v(j*(4.037-1.146*t*t-1.484*t**4),r*cos(a),r*sin(a));
   };
   tube(b,steps(44,path),t=>.234+.413*t,pine,.633,9);
   tube(b,steps(44,t=>place(path(t),j*(.187+.337*t),0,0)),t=>.116+.261*t,lime,-.713,7);
   for(let i=0;i<7;i++){
     const p=path(.67+.043*i);
     b.orb(place(p,j*.641,0,0),.281,.306,.297,i%2?pearl:honey,8,5,-.785);
   }
 }
 return b;
}
function slug(){
 const b=new Shape();
 b.orb(v(0,2.763,2.682),3.328,1.771,6.931,pine,20,11,.517);
 b.orb(v(0,3.238,3.434),3.184,1.761,6.479,green,20,10,.496);
 b.orb(v(0,4.718,6.483),3.149,2.931,3.184,mint,18,12,-.407,true,.627);
 b.orb(v(0,3.853,6.86),2.847,1.674,3.441,lime,18,10,-.549);
 smile(b,v(0,3.951,10.347),3.816,.469,.784,.192,pine);
 for(const j of both){
   const p=(x,y,z)=>v(x*j,y,z);
   const stripe=arc(p(1.469,2.084,-2.433),p(4.214,2.816,2.797),
     p(3.967,2.816,6.147),p(1.433,2.759,8.617));
   tube(b,steps(11,stripe),t=>.189+.271*sin(t*PI),lemon,-.721,7);
   b.orb(p(2.046,4.812,9.083),.643,.469,.573,honey,9,5,-.588);
   b.orb(p(2.762,5.331,7.346),.747,.712,1.037,green,11,6,.536);
   for(let i=0;i<3;i++){
     const a=p(1.614-i*.221,4.683-.357*i,8.919);
     const c=p(3.746+i*.741,5.314-.857*i,10.553-i*.353);
     b.rod(a,c,.248,pine,7,.411,.087);
     b.orb(c,.221,.221,.221,lemon,7,5,-.941);
   }
 }
 const plate=new Shape();
 tile(plate,v(),3.784,1.672,.425,.773,gold,.678);
 tile(plate,v(0,0,.096),3.351,1.296,.236,.64,pine,.571);
 letters(plate,(x,y)=>v(x+.537,y,.159),'05',.912,pearl);
 emblem(plate,'halo',v(-.842,0,.16),.478,lime);
 join(b,plate,pose(v(0,2.174,9.183),0,.323));
 return b;
}
function stalk(){
 const b=new Shape();
 const curve=arc(v(),v(.16,1.261,.313),v(.617,2.466,-.427),v(.122,3.679,.239));
 tube(b,steps(10,curve),t=>.621-.216*t,green,.514,9);
 const p=curve(1);
 b.orb(p,1.487,1.459,1.418,pine,13,8,.539);
 b.orb(place(p,0,.071,.29),1.407,1.331,1.312,pearl,14,9,-.476);
 eye(b,place(p,0,-.034,1.167),1.064,1.183,1.072,turquoise);
 b.hoop(p,axisX,1.469,.133,honey,12,6,.641);
 return b;
}

// Giant racing snails ride on the same cradle as the gyro cars. Their
// shells are driven by the track. The tips bob independently in a turn.
export function turbo(station,train,height){
 const {drive,batch}=train;
 const n=train.vehicles/train.trip.cars;
 const opt={far:582,shadow:138,mirror:0};
 const slugger=batch(slug(),n,opt);
 const decor=batch(conch(),n,opt);
 const lens=batch(stalk(),2*n,opt);
 const beacons=[];
 station.motion.push(()=>{
   beacons.length=0;
   for(const q of train.active)if(!q.index)beacons.push(q.xyz(0,2.89,10.21));
 });
 drive(({index,m,run,s},{age:t,wave=Infinity})=>{
   if(index)return;
   slugger(m);
   // Whole revolutions make the angle continuous at the lap boundary.
   decor(m.clone().multiply(pose(v(0,height),0,s*TAU*36/train.line.length)));
   const salute=windowed(.061,.329,.931,1.377,wave);
   for(const j of both){
     const w=sin(t*5.112+.914*run+j*1.24);
     const yaw=j*(.529+.167*w);
     const turn=.139+j*.197*salute;
     const pivot=pose(v(1.572*j,6.013,6.938),yaw,turn+.163*w,-j*(.297+.114*w));
     lens(m.clone().multiply(pivot));
   }
 });
 station.effects.push(({age:t},lights)=>{
   const fade=windowed(-6,-4,10.9,12.1,t);
   if(!fade)return;
   for(const p of beacons)lights.add(p,12.418,12.418,lime,.641*fade,.348);
 });
}

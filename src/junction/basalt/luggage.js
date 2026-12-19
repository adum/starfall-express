import {v,PI,sin,cos,mod,windowed} from '../../math.js';
import {pose,both} from '../form.js';
import {jewel} from '../face.js';
import {teal} from './stone.js';
import {grapple} from './grapple.js';
import {trunk,lid,tread,tongue,hingePoint} from './portmanteau.js';
import {freight,landing,shipment} from './freight.js';
import {bays} from './loading.js';
import {spillage} from './tickets.js';
import {carriage} from '../trips.js';

function baggage(station){
 const {batch}=station;
 const opt={far:143,shadow:62,mirror:61};
 const chest=[0,1].map(i=>batch(trunk(i),1,opt));
 const jaw=[0,1].map(i=>batch(lid(i),1,opt));
 const smile=batch(tongue(),2,opt);
 const eyes=batch(jewel(teal),6,{far:114,shadow:0,mirror:57});
 const feet=batch(tread(),12,opt);
 const pivot=pose(hingePoint),back=pivot.clone().invert(),sole=pose(v(0,-.588));
 return (t,wave,motion,load,root)=>{
   const {free,air}=motion;
   const id=load?0:1;
   const k=t+4.672*id;
   const greet=windowed(.041,.319,.754,1.371,wave);
   const dt=t-landing;
   const {m,leap}=shipment(t,motion,load,root);
   chest[id](m);
   station.target(m,2.881,2.39,'chest');
   // The hinge is held shut by the yoke. After release the front flips
   // open, the three eyes blink in sequence, then it hops off the mat.
   const call=load?windowed(11.61,12.248,12.461,13.116,t):windowed(.25,.781,1.319,1.966,dt);
   const open=free*(.13+.109*sin(5.09*k)+.643*Math.max(call,greet));
   const lidPose=m.clone().multiply(pivot).multiply(pose(v(),0,-.511*open)).multiply(back);
   jaw[id](lidPose);
   for(let i=-1;i<=1;i++){
     const u=mod(k-.064*i,3.482);
     const blink=windowed(.23,.304,.338,.451,u);
     const r=i?.581:.66;
     const eye=v(1.16*i+.142*cos(1.796*k+i*.221),3.337-.249*Math.abs(i),2.193);
     const size=v(.863*r,r*(1-.923*blink),r*.644);
     eyes(lidPose.clone().multiply(pose(eye,i*.216,-.072,0,size)));
   }
   if(open>.038){
     const length=.42+.747*open;
     const pos=v(.074*cos(6.237*k),2.014+.39*open,1.537);
     smile(m.clone().multiply(pose(pos,.357*sin(t*6.631),.091*sin(12.19*t),.118*cos(4.63*t),
       v(1,.913*open,length))));
   }
   for(let i=0;i<3;i++)for(const j of both){
     const phase=k*12.67+2.873*i+.5*j*PI;
     const kick=air+leap;
     const hip=v(1.831*j,.875,1.34*(i-1));
     const step=pose(hip,.192*j,.828*kick*sin(phase),j*(.526+.269*cos(phase))*kick);
     feet(m.clone().multiply(step).multiply(sole));
   }
 };
}

export function* baggageCars(station,train){
 const hoist=grapple(train);
 yield;
 const show=baggage(station);
 spillage(train,station);
 bays(station,train);
 const berth=carriage(train.trip,12,3).m;
 train.drive((q,{age:t,wave=Infinity})=>{
   if(q.index!==3&&q.index!==5)return;
   const load=q.index===3;
   const motion=freight(t,load);
   hoist(q.m,motion);
   // The first trunk waits at the berth while the car is still moving.
   show(t,wave,motion,load,load&&motion.fixed?berth:q.m);
 });
}

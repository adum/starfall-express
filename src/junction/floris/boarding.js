import {v,PI,sin,smooth,windowed,hash,mix} from '../../math.js';
import {pose,both} from '../form.js';
import {roll} from '../trips.js';
import {gangplank} from './petaldoors.js';
import {growers} from './growers.js';
import {companion} from './pipfruit.js';

// Time, crossing duration, outside mark measured from the car centre,
// adult scale. The last passengers have already alighted before
// the last pair of gates folds up again.
const tickets=[
 [5.944,2.997,10.491,1.018],
 [6.918,3.154,11.721,.978],
 [7.702,3.571,11.96,.937],
 [8.287,3.912,10.317,1.037],
 [10.673,4.392,11.711,.991],
 [11.697,3.731,10.46,.971]
];

function progress(t,duration){
 const ramp=.617;
 const distance=roll(t,ramp)-roll(t-duration+ramp,ramp);
 const velocity=smooth(0,ramp,t)-smooth(duration-ramp,duration,t);
 return {u:distance/(duration-ramp),v:velocity/(duration-ramp)};
}

// Local X is zero on the rails. When somebody is waiting on the
// platform, sample a stopped car so that the track cannot carry them
// away. Outside the braking interval only travellers inside move.
export function* boarding(station,train){
 const {seed}=station.land;
 const adult=station.company.orchard();
 yield;
 const lounge=growers(station,18,false);
 yield;
 const cast=Math.floor(hash(seed,298)*3);
 const stop=train.trip.position(9);
 const pet=companion(station,train);
 train.drive((q,{age:t,wave=Infinity})=>{
   const i=q.index;
   if(!i||q.p.distanceToSquared(station.camera.position)>103*103)return;
   const [time,duration,outside,size]=tickets[i-1];
   const enters=i%2===1;
   function cross(small){
     const shift=small?(enters?.342:-.142):0;
     const {u,v:rate}=progress(t-time-shift,duration);
     const open=enters?1-u:u;
     const inside=small?3.127:.634;
     const radius=small?outside+2.773:outside;
     const x=mix(inside,radius,open);
     const distance=u*(radius-inside),speed=(radius-inside)*rate;
     const sign=enters?1:-1;
     const offset=small?-.827*smooth(7.611,10.817,x):0;
     const home=v(-x,gangplank(x),offset);
     const yaw=sign*PI*.5;
     const fixed=open>.999;
     // All platforms here are straight, with positive Z facing home.
     const frame=fixed?pose(train.line.at(stop-i*train.trip.pitch-train.trip.lead)):q.m;
     const body=frame.clone().multiply(pose(home,yaw));
     const k=t+3.17*i+2.617*shift;
     const turn=enters?-1.175*(1-smooth(.044,.383,u)):.599*smooth(.226,.722,u);
     const end=smooth(.63,1,u);
     const look=turn-.667*sign*end+.108*sin(2.753*k);
     const answer=windowed(.083,.342,.957,1.613,wave-.076*i-shift);
     const hello=enters?windowed(time-.571,time-.183,time+.237,time+.714,t):
       windowed(.439,.686,.876,1,u);
     adult({id:(cast+i+(small?1:0))%3,basis:body,scale:small?.658:size,
       time:k,glance:look,greeting:Math.max(answer,hello),distance,speed,
       bag:small?1:(enters&&i!==3?2:i!==2?1:0),
       slope:dz=>gangplank(x-sign*dz)-home.y});
   }
   cross(false);
   if(i===1||i===3||i===4)cross(true);
   if(i===2)pet(q.m,t,wave);
   for(const j of both){
     const k=t+i*5.53+j;
     const sign=j>0?1:-1;
     const frame=q.m.clone().multiply(pose(v(-1.696,2.977,4.037*j),j>0?-.657:-2.269));
     lounge({id:(cast+i+sign+3)%3,scale:.817,time:k,basis:frame,seat:true,
       glance:.273*sin(1.79*k),greeting:windowed(0,.317,1.183,1.519,wave-.071*i)});
   }
   if(i%2===0){
     lounge({id:(cast+i+2)%3,scale:.701,time:t+i,basis:q.m.clone().multiply(pose(v(.822,2.977,3.731),-.297)),seat:true});
   }
 });
}

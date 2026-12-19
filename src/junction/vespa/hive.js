import {v,sin,cos,smooth,windowed} from '../../math.js';
import {pose} from '../form.js';
import {convoy,bellows} from '../stock.js';
import {worker,thorax} from './bumble.js';
import {wings} from './wings.js';
import {hanging} from './pendulum.js';
import {wisps} from './wisps.js';
import {capsule,portholes,parcels} from './comb.js';

function* gondolas(station,train,hang){
 const {batch,vehicles}=train;
 const n=vehicles-1;
 const shell=batch(capsule(),n,{far:352,shadow:72,mirror:0});
 const {glass,metal}=portholes();
 const boxes=batch(parcels(),2,{far:233,shadow:42,mirror:0});
 const frames=batch(metal,n-2,{far:275,shadow:48,mirror:0});
 const windows=batch(glass,n-2,{material:station.view.junctionFX.pane,far:147,shadow:0,mirror:0});
 yield;
 const visitors=wisps(station);
 hang((q,{age:t,wave=Infinity},m)=>{
   if(!q.index)return;
   shell(m);
   if(q.index===3||q.index===6)boxes(m);
   else{
     frames(m);windows(m);
     if(q.p.distanceToSquared(station.camera.position)<128*128)visitors(m,q.index,t,wave);
     if(t<4.39)station.target(m,3.551,-2.776,'vespa');
   }
 });
 yield;
}

export function* vespa(station){
 const {batch}=station;
 const train=convoy(station,'hive');
 bellows(train,-1.257,.522,3.114,0);
 const hang=hanging(train);
 yield;
 const fly=wings(station);
 const head=batch(worker(),1,{far:365,shadow:58,mirror:0});
 const body=batch(thorax(),1,{far:362,shadow:52,mirror:0});
 yield;
 yield* gondolas(station,train,hang);
 hang((q,{age:t,wave=Infinity},m)=>{
   if(q.index)return;
   const glance=smooth(-.611,.716,t)*(1-smooth(3.174,4.041,t));
   const greet=windowed(.038,.241,.415,.726,wave);
   const yaw=-.527*glance+.031*sin(t*3.472);
   const pitch=.048+.112*greet+.042*sin(t*6.241);
   const face=m.clone().multiply(pose(v(0,-2.704,3.456),yaw,pitch,.068*cos(t*4.136)));
   head(face);body(m);fly(m,t,wave);
   if(t<3.967)station.target(face,4.337,0,'vespa');
 });
}

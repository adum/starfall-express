import {convoy,bellows,bogies} from '../stock.js';
import {seed} from './seed.js';
import {pod,tendrils} from './pod.js';
import {gardeners} from './crew.js';
import {corolla} from './corolla.js';
import {lounge,seats} from './carriage.js';
import {leaves} from './petaldoors.js';
import {buds} from './buds.js';
import {orchard} from './petalwind.js';
import {boarding} from './boarding.js';
import {openPetals} from '../trips.js';

function* orangery(station,train){
 const {batch,drive,vehicles}=train,n=vehicles-1;
 const {b,glass}=lounge();
 const frame=batch(b,n,{far:291,shadow:84,mirror:76});
 const pane=batch(glass,n,{material:station.view.junctionFX.pane,far:216,shadow:0,mirror:0});
 const interior=batch(seats(),n,{far:116,shadow:44,mirror:44});
 yield;
 const doors=leaves(train);
 const garden=buds(train);
 yield;
 drive((q,{age:t,wave=Infinity})=>{
   if(!q.index)return;
   const {m,index}=q;
   const open=openPetals(t,index);
   frame(m);pane(m);interior(m);
   doors(m,open);
   garden(q,t,open,wave);
   if(t<15.72)station.target(m,5.444,5.48,'floris');
 });
}

export function* floris(station){
 const {batch}=station;
 const train=convoy(station,'bloom');
 bellows(train,2.793,1.213,5.612,1.119);
 bogies(train);
 yield;
 const hull=batch(seed(),1,{far:321,shadow:106,mirror:104});
 const {metal,glass}=pod();
 const cab=batch(metal,1,{far:183,shadow:109,mirror:91});
 const dome=batch(glass,1,{material:station.view.junctionFX.pane,far:166,shadow:0,mirror:0});
 const stem=batch(tendrils(),1,{far:311,shadow:84,mirror:88});
 yield;
 const flower=yield* corolla(station);
 const crew=gardeners(station);
 yield* orangery(station,train);
 yield* boarding(station,train);
 orchard(station,train);
 train.drive(({m,index},{age:t,wave=Infinity})=>{
   if(index)return;
   hull(m);cab(m);dome(m);stem(m);
   flower(m,t,wave);crew(m,t,wave);
 });
}

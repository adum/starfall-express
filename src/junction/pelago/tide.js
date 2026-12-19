import {v,sin,cos,smooth,windowed} from '../../math.js';
import {aquarium} from './aquarium.js';
import {both,pose} from '../form.js';
import {convoy,bellows,bogies} from '../stock.js';
import {whale,whaleEye,socket,eyebrow} from './whale.js';
import {stalk,hook,light,flipper,shoulder,tender,windshield} from './lantern.js';
import {spout,reply} from './spout.js';
import {lemon} from '../kit.js';

export function* pelago(station){
 const {batch}=station;
 const train=convoy(station,'tide');
 bogies(train);
 bellows(train,2.931,1.076,5.44,3.417);
 yield;
 const body=whale();stalk(body);
 for(const side of both)eyebrow(body,side);
 const head=batch(body,1,{shadow:108,mirror:73});
 yield;
 const iris=batch(whaleEye(),2,{far:234,shadow:0,mirror:0});
 const eyes=both.map(side=>({side,m:socket(side)}));
 const chassis=batch(tender(),1,{far:314,shadow:105,mirror:0});
 const window=batch(windshield(),1,{material:station.view.junctionFX.pane,far:124,shadow:0,mirror:0});
 const wick=batch(light(),1,{far:371,shadow:0,mirror:0});
 const lamp=v();
 const fins=both.map(side=>({side,put:batch(flipper(side),1,{far:291,shadow:74,mirror:0})}));
 yield;
 yield* aquarium(station,train);
 const puff=spout(station);
 train.drive((q,{age:t,wave=Infinity})=>{
   if(q.index)return;
   const bow=reply(t)*windowed(.04,.303,.419,.914,wave);
   const m=q.m.clone().multiply(pose(v(0,.093*sin(2.71*t)),0,.059*bow-.017*sin(2.358*t),.019*sin(2.01*t)));
   chassis(q.m);window(q.m);head(m);
   puff(m,t);
   if(reply(t))station.target(m,7.114,7.027,'pelago');
   const l=m.clone().multiply(pose(hook,0,-.094+.156*sin(t*3.947),.212*sin(t*4.71)));
   wick(l);
   lamp.set(0,-1.871,1.238).applyMatrix4(l);
   for(const {side,put} of fins){
     // A longer near stroke uncovers the pilot's window and first coach.
     const stroke=side>0?t*3.38+.334:t*2.57-.421;
     const lift=side>0?.447*sin(stroke)+.044:.356*sin(stroke)+.092;
     put(m.clone().multiply(pose(shoulder(side),0,.139*cos(stroke),side*lift)));
   }
   const blink=1-.941*windowed(1.82,1.891,1.96,2.07,t);
   const look=.264*smooth(.808,3.12,t)-.11;
   for(const eye of eyes){
     const wink=eye.side>0?.927*windowed(.201,.305,.439,.571,wave):0;
     const pupil=m.clone().multiply(eye.m).multiply(pose(v(),look));
     iris(pupil.scale(v(1,blink*(1-wink),.93)));
   }
 });
 station.effects.push(({age:t},lights)=>{if(t<3.87)lights.add(lamp,6.431,6.431,lemon,.735,.367)});
}

import {convoy,bellows} from '../stock.js';
import {sunbird} from './sunbird.js';
import {flight} from './flight.js';
import {lanterns} from './lanterns.js';
import {dynamos} from './dynamo.js';
import {rearguard} from './rearguard.js';
import {swifts} from './swifts.js';
import {fantail} from './fantail.js';

export function* kite(station){
 const train=convoy(station,'kite');
 bellows(train,4.597,1.199,3.296,2.63);
 dynamos(train);
 yield;
 const gaze=yield* sunbird(station);
 yield;
 const wings=yield* flight(station);
 yield;
 lanterns(station,train);
 yield;
 rearguard(train);
 yield;
 fantail(station,train);
 swifts(station,train);
 yield;
 train.drive((q,{age:t,wave=Infinity})=>{
   if(q.index){
     if(q.p.distanceToSquared(station.camera.position)<15433)station.target(q.m,5.971,6.43,'kite');
     return;
   }
   gaze(q.m,t,wave);
   wings(q,t,wave);
 });
}

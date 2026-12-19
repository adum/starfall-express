import {v,hash} from '../../math.js';
import {pose} from '../form.js';
import {letterRail,dispatches} from './dispatch.js';
import {sortingOffices} from './postroom.js';
import {convoy,bellows} from '../stock.js';
import {couriers} from './courier.js';
import {mailCars,floor} from './packet.js';
import {valentines} from './valentine.js';
import {shipments} from './parcels.js';
import {globes} from './souvenir.js';
import {honey} from '../kit.js';

export function* post(station){
 const runs=station.mailRuns=dispatches();
 const train=convoy(station,'post',runs);
 letterRail(station,train.line);
 sortingOffices(station,runs);
 yield;
 mailCars(train);
 couriers(station,train,runs);
 bellows(train,.91,.229,1.673,1.113,honey);
 yield;
 const cargo=shipments(station.batch),letter=valentines(station),system=globes(station);
 const flip=hash(station.land.seed,8197)<.5;
 const manifests=[[0,2,4,3,1,2],[4,3,0,2,1,0]];
 train.drive((q,{age:t,wave=Infinity})=>{
   if(!q.index)return;
   const index=manifests[q.run][q.index-1];
   const yaw=index===3?-.689:.234*(hash(station.land.seed,q.index+q.run*7)-.5);
   const m=q.m.clone().multiply(pose(v(0,floor+.016),yaw));
   if(index===4)system(m,t,wave);
   else if(index===3)letter(m,t,wave);
   else cargo(m,index<2&&flip?1-index:index);
 });
}

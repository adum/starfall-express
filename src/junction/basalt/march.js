import {v,sin,windowed} from '../../math.js';
import {baggageCars} from './luggage.js';
import {vaults,tray} from './vault.js';
import {convoy,bellows} from '../stock.js';
import {carapace,chassis} from './chitin.js';
import {investiture} from './crown.js';
import {stalks} from './scarab.js';
import {face} from './mandibles.js';
import {pose} from '../form.js';

export function* basalt(station){
 const {batch}=station;
 const train=convoy(station,'march');
 bellows(train,3.49,1.576,5.862,1.321);
 const wagon=batch(chassis(),train.vehicles,{far:309,mirror:86,shadow:79});
 stalks(train);
 yield;
 const head=batch(carapace(),1,{far:289,shadow:107,mirror:91});
 const feel=face(station);
 yield;
 const regent=yield* investiture(station);
 const deck=batch(tray(),train.vehicles-1,{far:247,shadow:83,mirror:64});
 yield* vaults(train,station);
 yield* baggageCars(station,train);
 train.drive((q,{age:t,wave=Infinity})=>{
   const {m,index}=q;
   wagon(m);
   if(index){deck(m);return}
   const bow=windowed(9.871,10.641,10.896,11.717,t);
   const hello=windowed(.085,.48,.829,1.711,wave);
   const nod=.021*sin(4.317*t)+.047*bow+.036*hello;
   const mat=m.clone().multiply(pose(v(0,.051*sin(2.811*t)),0,nod));
   head(mat);feel(mat,t,wave);regent(m,t,wave);
   station.target(mat,6.99,6.62,'scarab');
 });
}

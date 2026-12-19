import {v} from '../../math.js';
import {honey,aqua} from '../kit.js';
import {apron,taxi} from './cabs.js';
import {smiles} from './skates.js';
import {rayWings,liveries} from './rays.js';
import {carousel} from './carousel.js';
import {kerbside} from './kerb.js';
import {pennants} from './pennants.js';
import {drivers} from './taxi.js';

export function* rank(station){
 yield* kerbside(station);
 carousel(station);
 yield;
 const n=apron.length;
 const smile=smiles(station,n),cab=drivers(station,n);
 yield;
 const wings=[];
 for(let i=0;i<n;i++){
   wings.push({...rayWings(station,i),tail:pennants(station,i)});
   yield;
 }
 const active=[];
 const seed=station.land.seed;
 station.motion.push(({age:t,wave=Infinity})=>{
   for(let i=0;i<n;i++){
     const fly=t>=-5.5&&t<[1.47,5.481,8.871][i];
     const q=fly?taxi(t,i,wave,seed):null;
     wings[i].fold(q);wings[i].tail(q);
     active[i]=q;
     if(!q)continue;
     station.target(q.m,5.279*q.size,1.931,'cab');
     smile(q,liveries[i]);cab(q);
   }
 });
 station.effects.push((state,lights)=>{
   for(let i=0;i<n;i++){
     const q=active[i];
     if(!q)continue;
     const p=v(0,6.134,.12).applyMatrix4(q.m);
     lights.add(p,6.739,4.981,honey,.417,.133);
     for(const tip of wings[i].tips)lights.add(tip,3.177,3.277,aqua,.849,.543);
   }
 });
}

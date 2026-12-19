import {v,TAU,sin,cos,windowed} from '../../math.js';
import {Shape} from '../../shape.js';
import {pose} from '../form.js';
import {freight,loading,landing} from './freight.js';
import {carriage} from '../trips.js';
import {marine,ice,gold,honey,lilac,aqua} from '../kit.js';

function band(b,y,r,w,a,z,n,c,f){
 const at=(t,h)=>v((r+h)*sin(t),y,(r+h)*cos(t));
 for(let i=0;i<n;i++){
   const s=a+(z-a)*i/n,t=a+(z-a)*(i+1)/n;
   b.quad(at(s,0),at(s,w),at(t,w),at(t,0),c,f);
 }
}
function ring(){
 const b=new Shape();
 band(b,.012,3.162,.799,0,TAU,44,marine,.494);
 band(b,.019,3.176,.113,0,TAU,44,gold,.622);
 for(let i=0;i<40;i++){
   const a=TAU*i/40;
   band(b,.023,3.721,.167,a,a+.099,2,i%5===0?ice:lilac,-.644);
 }
 return b;
}
function flashes(c){
 const b=new Shape();
 for(let i=0;i<5;i++){
   const a=TAU*i/5;
   band(b,.03,3.391,.247,a,a+.725,5,c,-.847);
   band(b,.03,3.391,.247,a+.769,a+.847,2,ice,-.792);
 }
 return b;
}

// Inlaid lights run in opposite directions for pickup and delivery.
// Both pads get their coordinates from the wagon at its stop.
export function bays(station,train){
 const {batch}=station;
 const opt={far:103,shadow:0,mirror:0};
 const mark=batch(ring(),2,opt);
 const chasing=[honey,aqua].map(c=>batch(flashes(c),1,opt));
 const spots=[3,5].map(i=>{
   const q=carriage(train.trip,12,i);
   const {center}=freight(i===3?loading:landing,i===3);
   return center.applyMatrix4(q.m);
 });
 station.motion.push(({age:t})=>{
   for(let i=0;i<2;i++){
     const p=spots[i],u=t-(i?landing:loading);
     const wake=windowed(-2.511,-.863,.621,1.613,u);
     const m=pose(p);
     mark(m);
     chasing[i](m.multiply(pose(v(),(i?-1:1)*(.734*u+.778*wake))));
   }
 });
}

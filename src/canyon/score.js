import {mod,sin,windowed} from '../math.js';
import {beat} from '../resonance.js';
import {spans} from './valley.js';
import {cars} from '../locomotive.js';
import {SPEED} from '../track.js';

// The same 100 bpm transport as the wheels. Leave room around the two
// crossings for the joints of the steel spans and reflected sound.
export const changes=[7,3,0,2,4,3,7,1,3,6];
const refrain=new Map([
 [-8,57,4],[-3,62,3],[0,64,5],[6,69,2],
 [8,67,5],[13,62,2],[16,61,2],[18,62,6],
 [25,59,3],[30,54,2],[32,55,4],[37,59,1],[38,62,2],
 [40,66,4],[44,62,2],[46,57,2],[48,64,5],
 [55,61,1],[56,64,4],[60,69,3],[64,71,4],[69,67,3],
 [72,62,4],[76,64,3]
].map(([k,...v])=>[k,v]));
const frequency=n=>440*2**((n-69)/12);

function pick(s,t,n,gain,pan){
 s.note(n,t,gain,1.896,'harp',pan);
 s.note(n,t+.009,gain*.56,1.49,'wire',pan*.88,-4.6);
 s.note(n+12,t+.002,gain*.184,.473,'oud',pan);
}

// The two coaches and tender each have a pair of two-axle trucks.
// The engine has a pilot truck, three drivers and a trailing axle.
function trucks(centre,spacing){
 return [centre+spacing,centre-spacing,-centre+spacing,-centre-spacing];
}
const axles=cars.flatMap(({z},i)=>{
 const offsets=i<2?trucks(9.08*.298,.78):i===2?trucks(1.22,.971/2):
   [-4.39,-3.14,-1.985,.093,2.171,4.38];
 return offsets.map(local=>z-local);
});

export function acrossBridge(t){
 return spans.reduce((a,[from,to])=>a+windowed(from-21,from+1,to+4,to+28,t*SPEED+17),0);
}

export function canyonScore(s,i,t,chord,late){
 const j=mod(i,8),note=refrain.get(i);
 const pan=late?.31:-.33;
 if(i>=0){
   if(j===0){
     pick(s,t,chord[0],.15,pan*.46);
     s.note(chord[1],t+.044,.039,2.49,'pad',-.22);
     s.note(chord[3],t+.069,.029,2.04,'pad',.226);
   }
   if(j===4)pick(s,t,chord[1],.094,pan*.514);
   if(j===2||j===5||j===7&&!acrossBridge(i*beat)){
     const n=chord[j===2?2:j===5?4:3];
     pick(s,t+.009,n,late?.071:.092,pan);
     if(j===2)s.note(chord[5],t+.047,.029,1.44,'wire',pan+.086,1.74);
   }
 }
 if(note){
   // Slide into a long held tone, including the slight pitch dip when
   // the player lifts the steel. A quieter reply comes from across the cut.
   const [n,len]=note,d=beat*len;
   const f=frequency(n+(late?0:12));
   const pitch=Array.from({length:25},(_,k)=>{
     const u=k/24;
     return f*(1.-(len>2?.079:.025)*(1-u)**13+.0043*sin(32*u*d)*u-.009*u**9);
   });
   s.glide(t,d,pitch,late?.11:.087,-pan,-.519*pan,late?'horn':'pipe');
   s.glide(t+.005,d*.939,pitch.map(h=>h*1.0043),.038,pan*.14,pan*.35,'wire');
   if(len>2)s.note(n,t+.662,.041,1.693,'pipe',pan*2.13);
 }
 // Schedule from the joint positions, independently of the musical beat.
 for(const [a,b] of spans)for(const joint of [a,b])for(const axle of axles){
   const at=(joint-axle)/SPEED;
   if(Math.floor(at/beat)!==i)continue;
   s.tap(t+at-i*beat,.157-.0018*axle,.818+.106*sin(axle),joint===a?-.31:.317);
 }
}

export function canyonWhistle(s,t,age){
 s.whistle(t,false);
 // Two increasingly soft, lower-bandwidth returns. Change their delay
 // and bearing as the train crosses to the opposite side of the river.
 const bank=age>6.9&&age<16.93?-1:1;
 const distance=.774+.116*sin(age*.674);
 for(let k=1;k<=2;k++){
   const when=t+k*distance,pan=k===1?-.73*bank:.62*bank;
   for(const [j,f] of [293.4,370.2,440.8].entries()){
     const amp=(k===1?.062:.026)/(1+.37*j);
     s.glide(when+j*.014,.56+.19*k,[.929*f,f,1.002*f,.997*f,.956*f],
       amp,pan,.81*pan,k===1?'horn':'mist');
   }
   s.hiss(when,.022/k,1622/k,.536,pan);
 }
}

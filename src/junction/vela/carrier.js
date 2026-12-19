import {greet} from './vela.js';
import {hide,neck} from './velvet.js';
import {cheeks,fringe} from './cheeks.js';
import {stargaze} from './stargaze.js';
import {muzzle} from './muzzle.js';
import {lanterns} from './swing.js';
import {fanning} from './frills.js';
import {breaths} from './breath.js';
import {dreams} from './dream.js';
import {cradle} from './cradle.js';
import {trappings} from './trappings.js';
import {legs} from './striders.js';

export function* carrier(station){
 const chest=station.batch(hide(),1,{far:258,shadow:94,mirror:74});
 const bend=neck(station);
 yield;
 const stance=legs(station);
 yield;
 const face=station.batch(cheeks(),1,{far:261,shadow:89,mirror:71});
 const mane=station.batch(fringe(),1,{far:169,shadow:66,mirror:39});
 yield;
 const eyes=stargaze(station),smile=muzzle(station);
 yield;
 const horns=lanterns(station),ears=fanning(station);
 yield;
 const dress=trappings(station);
 yield;
 const room=yield* cradle(station);
 yield;
 dreams(station);breaths(station);
 station.motion.push(({age:t,wave=Infinity})=>{
   if(t<-.268||t>20.04){bend(null);return}
   const q=greet(t,wave);
   chest(q.body);bend(q);stance(q);dress(q);room(q);
   station.target(q.body,4.22,0,'vela');
   face(q.head);mane(q.head);eyes(q);smile(q);horns(q);ears(q);
   station.target(q.head,3.619,0,'vela');
 });
 yield;
}

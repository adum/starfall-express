import {sin,windowed} from '../math.js';
import {beat} from '../resonance.js';
import {announcements,murmur} from './intercom.js';
import {platformSounds} from './platform-sound.js';
import {engines} from './engines.js';
import {calls,verse} from './refrain.js';
import {bass,keys,trumpet,singer} from './ensemble.js';

// Two short notes, a leap and a return. The station announces itself on
// the approach, the band picks it up in the hall, then KITE flies it out.
const signal=[69,71,76,74];
const stride=[
 [31,38,43,35],[38,45,42,39],[40,47,43,35],[33,40,43,34],[35,42,38,41],
 [42,37,33,32],[31,0,38,0],[40,0,35,37],[38,45,42,40],[33,40,45,0]
];
function welcome(s,i,t){
 if(i===-8){
   s.note(33,t,.102,3.244,'pad',-.137);
   for(const n of [52,57,59,64])s.note(n,t+.057,.031,3.072,'pad',.253);
 }
 const j=[-8,-7,-6,-4].indexOf(i);
 if(j===-1)return;
 const at=t+(j===1?.075:0),n=signal[j],side=-.396+j*.253;
 s.note(n,at,.099,1.364,keys,side);
 s.note(n+12,at+.012,.075,2.092,'box',side*.6);
}

function rhythm(s,i,t,notes){
 const bar=i>>3,j=i&7;
 const quiet=windowed(43,49,54,61,i),swing=j%2?.083:0;
 const soft=1-.37*quiet;
 const n=j%2?0:stride[bar][j/2];
 if(n){
   const length=quiet>.63?1.067:j===6?.363:.531;
   s.note(n,t,.226*soft,length,bass,-.043);
   s.tap(t,.088*soft,.62+.016*(n-33),-.11);
 }
 if(j===0){
   for(const k of [1,2,4]){
     s.note(notes[k],t+.028*k,.029,3.106,'pad',k===1?-.479:.314,k%2?4:-4);
   }
 }
 if((bar===6?j===0:j===(bar%2?2:1)||j===5)&&i<77){
   const pan=bar%2?-.343:.23;
   for(const [k,u] of [1,3,4,5].entries()){
     s.note(notes[u],t+swing+k*.009,.054*soft,k===3?1.024:.831,keys,pan+.047*k,3-k);
   }
 }
 const side=.24*sin(i*1.223);
 if(j%4===2&&bar!==6&&i<77){
   s.tap(t+.007,.148*soft,1.743,side-.197);
   s.tap(t+.041,.081*soft,2.146,side+.174);
   s.hiss(t,.064*soft,4371,.32,.34);
 }else if(j%2&&i<74&&bar!==6){
   s.hiss(t+swing,.037*soft,5922,j===7?.322:.174,-.373);
 }
}

// Notes share their starts and lengths with the trunks, beaks and
// floating quavers. Half ticks stay on the exact animation clock.
function players(s,i,t,notes){
 for(const [tick,k,d,side] of calls){
   if(Math.floor(tick)!==i)continue;
   const at=t+(tick-i)*beat;
   s.note(notes[k]+12,at,.11,d,trumpet,side);
   s.note(notes[k],at+.021,.064,d+.068,trumpet,side*.62,-6);
 }
 for(const [tick,k,d,side] of verse){
   if(Math.floor(tick)!==i)continue;
   const at=t+(tick-i)*beat;
   s.note(notes[k]+12,at,.067,d,singer,side,3);
   s.note(notes[k],at+.038,.061,d+.063,singer,.71*side,-7);
 }
}

const theme=[
 [4,62,.282],[5.25,64,.164],[6,69,.389],[7.25,66,.192],
 [8,74,.63],[10,73,.287],[11.25,69,.232],[12,64,.791],[15,66,.226],
 [25.25,64,.185],[26,66,.308],[27.25,71,.183],[28,69,.738],[31.25,64,.192],
 [68,74,.278],[69.25,76,.177],[70,81,.475],[72,78,.973],
 [75,76,.33],[76.25,74,.39],[78,69,.819]
];
let sounds;
function timetable(){
 const track=new Map();
 function cue(age,play){
   const tick=Math.floor(age/beat);
   if(!track.has(tick))track.set(tick,[]);
   track.get(tick).push({offset:age-tick*beat,play});
 }
 engines(cue);
 platformSounds(cue);
 announcements(cue);
 return track;
}
export function junctionScore(s,i,t,notes,visit){
 sounds??=timetable();
 const cues=sounds.get(i);
 if(cues)for(const {offset,play} of cues)play(s,t+offset);
 if(i<0){welcome(s,i,t);return}
 rhythm(s,i,t,notes);
 players(s,i,t,notes);
 murmur(s,t,i,notes,visit);
 for(const [tick,n,d] of theme){
   if(Math.floor(tick)!==i)continue;
   const at=t+(tick-i)*beat,side=i<10?.143:i<68?-.223:.231;
   s.note(n,at,i>25&&i<30?.047:.103,d,trumpet,side);
   if(i>=68)s.note(n-12,at+.023,.079,d+.067,singer,-side);
 }
 if(i===78)s.hiss(t,.19,387,1.481,.127,'lowpass');
}

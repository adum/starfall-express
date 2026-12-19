import {sin,TAU,max,windowed} from '../math.js';
import {beat} from '../resonance.js';

// The notes drive the chase lights and the hops on the carousel.
export const orbitalBeat=.085,gateBeat=.147,atlasBeat=.123,caseBeat=.079,whistleBeat=.274;

// The brass players hear the same short phrases at every platform.
// Eighth note, chord voice, duration in seconds and position in stereo.
export const calls=[
 [16,2,.18,.42],[17,4,.16,.38],[18,5,.39,.29],
 [20,3,.24,-.54],[21,4,.15,-.6],[21.5,5,.37,-.67],
 [33,3,.184,.497],[34,5,.373,.551],[36,4,.163,.663],[37.5,3,.291,.724],
 [46,2,.199,-.43],[47,3,.179,-.532],[48,5,.477,-.667],
 [62.5,2,.218,.46],[64,3,.317,.61],[65.5,5,.394,.69]
];

export function fanfare(t){
 let blow=0,valve=0;
 for(const [tick,key,len] of calls){
   const u=t-tick*beat;
   if(u<-.18)break;
   if(u>len+.297)continue;
   const on=windowed(-.14,.036,len*.773,len+.271,u);
   if(on>blow){
     blow=on;valve=key%3-1;
   }
 }
 return {blow,valve,shake:sin(TAU*t/(beat*2))};
}

// The travelling choir answers the calls at the two ends of the hall.
export const verse=[
 [18,5,.417,-.32],[19.5,4,.192,-.43],[21,3,.327,-.54],
 [38,3,.342,.43],[39.5,5,.264,.62],[41,4,.177,.57],[42,3,.679,.39],
 [58.5,3,.188,-.56],[60,5,.38,-.434],[61.5,4,.21,-.38],
 [63,2,.167,-.37],[64,3,.489,-.59],[66,4,.467,-.69]
];

export function voice(t){
 let lift=0;
 for(const [tick,,len] of verse){
   const u=t-tick*beat;
   if(u<-.182)break;
   if(u<len+.31)lift=max(lift,windowed(-.176,.031,len*.646,len+.276,u));
 }
 return lift;
}

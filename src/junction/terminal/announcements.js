import {min,max,smooth,windowed} from '../../math.js';

// Time after the display wakes, syllable length, starting and ending
// pitch, and mouth shape. A pair of beaks 'reads' the same three rows
// in different dialects, even with sound switched off.
const incoming=[
 [.067,.103,54,59,0],[.176,.144,62,64,1],[.353,.219,67,63,2],
 [.624,.079,57,55,1],[.718,.164,61,69,0],[.891,.112,68,66,2],
 [1.084,.107,65,70,1],[1.207,.237,71,62,0]
];
const leaving=[
 [.092,.151,61,52,1],[.283,.134,57,57,0],[.429,.093,54,57,1],
 [.624,.134,52,62,2],[.791,.213,61,57,0],[1.039,.112,57,61,1],
 [1.164,.101,59,57,2],[1.308,.186,54,52,1]
];
export const boards=[
 {side:1,at:[12.28,9.242,191.643],yaw:-.429,title:'ARRIVALS',rows:['tide','bloom','march'],time:7.166,words:incoming},
 {side:-1,at:[-10.747,9.306,235.714],yaw:.445,title:'DEPARTURES',rows:['hive','halo','kite'],time:12.646,words:leaving}
];
export const flip=(time,i)=>time+.206*i;
export const drum=.492;

export function announcing({words,time},t,wave=Infinity){
 const age=t-time;
 let volume=0,open=0;
 for(const [delay,duration,,,mouth] of words){
   const u=(age-delay)/duration;
   if(u<-.32||u>1.23)continue;
   const power=windowed(-.32,.18,.69,1.23,u);
   volume=max(volume,power);
   open=max(open,power*[.48,1,.31][mouth]);
 }
 const reply=windowed(.036,.218,.743,1.492,wave);
 const speak=windowed(-.414,.09,1.511,1.886,age);
 const turn=smooth(.629,2.213,age);
 return {age,speak,volume,open,reply,turn,lift:min(1,speak+reply)};
}

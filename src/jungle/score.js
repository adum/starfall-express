import {mod,sin} from '../math.js';

// A struck bronze note has a bright, slightly inharmonic attack over
// two slow, beating fundamentals. Shorter wooden answers pan across it.
function gong(s,t,pitch,pan){
 s.note(pitch,t,.123,4.642,'harp',pan);
 s.note(pitch,t+.019,.089,5.35,'box',pan,11);
 s.note(pitch+19,t,.063,2.884,'wire',pan,-23);
 s.note(pitch+27,t,.036,1.761,'box',pan,32);
 s.tap(t,.15,.462,pan);
}
function call(s,t,side){
 s.glide(t,.201,[1492,1991,2120,1830],.032,side,side*.84,'mist');
 s.glide(t+.262,.344,[1445,1834,1557,1477,1454],.031,side*.84,side*.677,'mist');
}
export function jungleReply(s,t){
 call(s,t,-.628);
 for(const [i,n] of [74,76,81,83,86,90].entries()){
   s.note(n,t+.211+i*.091,.096-.008*i,1.13,'box',-.54+.187*i);
 }
 call(s,t+.961,.629);
}
const phrases=[
 [74,0,76,81,0,83,81,0],[76,74,0,69,0,71,74,0],
 [71,0,69,0,66,0,0,0],[0,0,0,71,74,69,0,66],
 [64,0,66,69,71,0,0,0],[62,0,0,0,0,66,69,0],
 [0,69,71,0,74,76,0,81],[83,81,0,76,74,0,0,0],
 [0,0,71,74,0,0,69,0],[64,66,69,0,76,0,74,0]
];
export function jungleScore(s,i,t,n){
 const step=mod(i,8),bar=Math.floor(i/8);
 if(i<0){
   if(i===-7)gong(s,t,38,-.37);
   if(i===-4)call(s,t,.724);
   return;
 }
 if(!step){
   s.note(n[0],t,.071,2.423,'pad',-.12);
   s.note(n[2],t+.051,.046,2.475,'pad',.231);
 }
 if(i===18||i===69)gong(s,t,35,.118);
 if(i===0||i===44||i===77)gong(s,t,38,-.28);
 const pitch=phrases[bar][step],side=sin(i*.1)*.493;
 if(pitch){
   s.note(pitch,t,.133,1.313,'box',side);
   s.note(pitch-12,t+.011,.072,.743,'harp',side);
   if(i%3===0)s.note(pitch,t+.187,.048,1.487,'box',-side);
 }
 if(step===2||step===5||step===7){
   const key=n[step===2?2:1];
   s.note(key,t+.031,.091,.583,'pulse',-.279);
   s.tap(t+.032,.064,1.074,-.285);
 }
 if([1,21,39,57,73].includes(i))call(s,t+.068,.676*(i%4===1?1:-1));
 if(i===6||i===54){
   s.hiss(t,.114,2766,.953,-.616);
   s.hiss(t+.193,.152,1418,1.163,-.436);
 }
 if(i%8===4)s.note(n[4]+(bar%2?0:12),t+.181,.064,1.571,'pipe',side);
}

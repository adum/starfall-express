import {sin,hash} from './math.js';
import {strike,retry} from './maw-line.js';
import {shields,lockAt,retractAt} from './maw-guard.js';
import {beat} from './resonance.js';

// An inharmonic ring in the steel, a low impact through the track and
// a short scrape up the plates. Leave room between the two attacks.
function bite(s,t,again){
 const f=again?.892:1;
 s.catchPlate(t,.69,.371*f,.09);
 s.tap(t,.62,.521,-.24);
 s.hiss(t,.382,4254,.31,.07);
 s.hiss(t+.027,.467,641,.72,-.16);
 s.glide(t,.252,[137,74,45,37,32],.31,-.1,.08,'mist');
 for(let j=0;j<6;j++){
   const pitch=[42,54,62.138,72.72,80.84,90.47][j];
   s.note(pitch-(again?1:0),t+.0022*j,.249/(1+j*.254),3.572-.321*j,'wire',j%2?.34:-.26);
 }
 s.glide(t+.146,.537,[459,515,533,571,561,584,530,327].map(hz=>hz*f),.043,-.14,.43,'reed');
 s.growl(t+.177,.681,again?68:56,.179,-.13,-.35);
 for(let i=0;i<5;i++)s.hiss(t+.061+i*.112,.153,1899+1274*hash(i,784),.171,.34-i*.099);
}

export function mawScore(s,i,t,n){
 const j=i&7,pan=sin(i*1.731)*.67;
 if(j===0){
   s.note(n[0]-(i<40?5:0),t,.116,3.53,'pad',-.17);
   for(const k of [1,3,4])s.note(n[k],t,.034,3.386,'pad',k===3?-.47:.45);
 }
 if(i<21){
   // Wind whistling through the spires and a few distant bell tones.
   if(j===0){
     s.hiss(t,.237,384,2.26,pan,'lowpass');
     s.glide(t,2.713,[185,221,214,225,221,186,171],.028,.731,-.61,'ooh');
   }
   if(i===2||i===11||i===16||i===18)s.note(n[3]+12,t,.083,4.33,'box',pan);
   if(i===4||i===10||i===15)s.note(n[1],t,.073,3.87,'pipe',-.573);
   if(i===16)s.glide(t,2.139,[65,71,52,40,56,46,33],.112,-.81,-.49,'pulse');
 }
 if(i===21||i===29){
   s.growl(t,1.814,i===21?62:73,i===21?.15:.191,-.67,-.461);
   s.hiss(t+.213,.31,575,1.326,-.38,'lowpass');
 }
 if(i>=19&&i<=39){
   if(i%4===0||i>=31&&j%2===0||i>=36){
     s.tap(t,.293,.671,-.31);
     s.glide(t,.257,[117,61,52,47,41],.129,-.27,-.07,'mist');
     s.note(n[0]+(i%2?12:0),t,.197,1.204,'pulse',.223);
   }
   if(i%4===2||i>32)s.note(n[2+i%3],t+.127,.085,.782,'reed',pan);
 }
 if(i===34){
   s.growl(t,2.4,86,.273,-.471,-.124);
   s.hiss(t+.275,.513,783,1.207,-.43);
   s.glide(t+.11,2.313,[68,72,98,94,86,103,85,76,51,39],.162,-.511,.13,'horn');
 }
 if(i===39){
   s.glide(t,.992,[117,201,356,382,711,925,1179],.046,.732,-.24,'wire');
   s.hiss(t+.142,.238,2493,1.289,.24);
 }
 if(i>=40&&i<61){
   for(const when of [lockAt,retractAt]){
     for(let k=0;k<shields;k++){
       const delay=when(k)-i*beat;
       if(delay<0||delay>=beat)continue;
       const shut=when===lockAt;
       s.catchPlate(t+delay,shut?.291:.142,(shut?.74:.553)+k*.029,-.261+.053*k);
       if(k%3===0)s.tap(t+delay+.012,shut?.245:.113,.69,.21);
     }
   }
   if(i===Math.round(strike/beat)||i===Math.round(retry/beat))bite(s,t,i===Math.round(retry/beat));
 }
 if(i===47)s.hiss(t,.223,817,.519,-.32);
 if(i===51){
   s.growl(t+.117,1.914,96,.225,-.061,-.819);
   s.glide(t,2.09,[65,87,128,120,110,77,57,51,40],.134,-.173,-.721,'ooh');
   s.hiss(t+.255,.31,876,1.359,-.31);
 }
 if(i===56)s.hiss(t,.262,2034,1.45,.279);
 if(i>=59){
   const tune=[62,66,69,74,73,71,69,66,62,66,69,74,78,76,74,73,69,71,73,76,74];
   const pitch=tune[i-59];
   s.note(pitch,t,.095,1.746,'harp',pan);
   if(j%2===0){
     s.note(pitch-12,t,.095,1.692,'horn',-.394);
     s.tap(t,.146,.913,.37);
     s.tap(t+.118,.086,1.049,-.257);
   }
   if(i===62)s.whistle(t,false);
   if(i%4===0)s.note(n[0],t,.135,1.864,'pulse',.07);
   if(j===3)s.note(pitch+12,t+.114,.085,1.462,'box',.318);
 }
}

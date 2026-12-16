import {sin,exp,hash} from './math.js';
import {leaps} from './rift-leaps.js';
import {beat} from './resonance.js';

// The Bonks sing low staccato phrases. The Blips answer in a high,
// reedy voice. Leave the middle of the tune open for the giants.
const call=[
 [59,62,66,71,0,69,66,62],
 [71,0,74,0,73,71,66,0],
 [67,71,74,78,0,74,71,67],
 [69,0,64,0,62,64,69,0],
 [64,67,0,66,64,0,59,0],
 [59,62,0,66,59,0,66,0],
 [55,62,0,71,74,0,0,0],
 [66,69,73,76,78,76,73,69],
 [64,67,71,74,78,74,71,67],
 [69,73,76,81,0,81,78,74]
];
const clashes=new Set(leaps.map(([at])=>Math.round(at/beat)));

// A soft thump followed by a damped pitch wobble as the spring unloads.
function boing(s,t,hz,volume,from,to){
 s.tap(t,.198*volume,.666,from);
 s.hiss(t,.168*volume,771,.19,from);
 s.glide(t,.179,[158,94,63,52,47],.151*volume,from,from,'mist');
 const tones=[];
 for(let j=0;j<21;j++)tones.push(hz*(.97-.49*exp(-j*.32)+.36*sin(1.92*j)*exp(-j*.112)));
 s.glide(t+.019,.427,tones,.098*volume,from,to,'pulse');
}

function chorus(s,t,side,scale){
 for(let i=0;i<6;i++){
   const shift=(i-2.5)*.072,p=side+shift;
   const f=scale*[196,329.63,440,246.94,493.88,659.26][i];
   s.glide(t+.059*i,.53-.029*i,[.63*f,.77*f,1.021*f,f,.73*f],.033,p,-p,i%2?'reed':'ooh');
 }
}

export function riftReply(s,t){
 boing(s,t,369.99,.872,-.46,.42);
 chorus(s,t+.121,.411,1.12);
 for(let i=0;i<4;i++)s.note([74,78,81,86][i],t+.289+.089*i,.102,.94,'box',-.73+.412*i);
}

export function riftScore(s,i,t,n){
 const bar=i>>3,k=i&7,giants=i>=24&&i<=52;
 if(clashes.has(i)||giants&&i%4===0){
   const side=giants?-.36:.26;
   boing(s,t,giants?(i%8?233:174):392,i===52?1.45:giants?1.032:.866,side,i%8?.19:-.76);
   if(i===52||i===76||i===12)chorus(s,t+.14,side,i===52?.837:1.17);
   if(giants&&i<52){
     s.glide(t+.167,.479,i%8?[523,659,830,740,523,395]:[197,293,369,336,246,187],.063,-.31,i%8?.18:-.72,'ooh');
     s.tap(t+.717,.204,.588,-.48);
     s.hiss(t+.72,.152,463,.34,-.46);
   }
 }
 if(i<0)return;
 const pan=hash(i,17)*1.44-.72;
 if(k===0){
   for(let j=1;j<5;j++)s.note(n[j],t,.032,2.56,'pad',j%2?-.42:.42);
 }
 if(k===0||k===3||k===4||k===6){
   s.note(n[0]+(k===3?12:k===6?7:0),t,.172,k%4?.78:1.31,'pulse',-.072);
   s.glide(t,.168,[117,87,62,51,47],.146,-.093,.073,'mist');
   s.tap(t,.142,k===3?.954:.746,-.24);
 }
 if(k===2||k===6){
   s.hiss(t,.215,1581,.31,.234);
   s.tap(t+.015,.187,1.941,.377);
   s.tap(t+.062,.102,1.174,-.435);
 }
 if(k%2){
   s.hiss(t+.014,.068,5013,.106,pan);
   s.note(n[k===5?3:2]+12,t+.15,.056,.619,'box',pan);
   if(k===7&&!giants)s.hiss(t+.15,.066,6539,.15,-pan);
 }
 const pitch=call[bar][k];
 if(pitch){
   const blip=bar%2===1;
   s.note(pitch,t+.017,.132,1.29,blip?'chip':'horn',blip?.38:-.362);
   if(k%2===0)s.note(pitch+12,t+.022,.051,.688,'harp',-.28);
   if(k===3||k===7)s.note(pitch,t+.171,.082,.632,'reed',.452);
 }
 if(!giants&&i%4===3){
   const f=124+337*hash(i,55);
   s.glide(t+.044,.212,[.69*f,f,1.44*f,f],.041,pan,-.35*pan,'ooh');
 }
 if(i>72){
   s.note(n[1+k%5]+12,t+.124,.103,.82,'wire',pan);
   if(i===78)s.hiss(t,.22,470,1.39,.11,'lowpass');
 }
}

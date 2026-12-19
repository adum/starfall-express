import {PI,TAU,smooth} from '../math.js';
import {planted} from './step.js';
import {whistles} from './pelago/spout.js';
import {wingBeat} from './vespa/wings.js';
import {stride,stepOffset} from './basalt/scarab.js';
import {release} from './basalt/crown.js';
import {petalTime,distanceToStop,kitePosition,kiteRun} from './trips.js';

// Invert a monotonic part of a motion curve once, at score construction.
// The sound clock can then play these cues slightly ahead of the screen.
function reaches(f,value,a,b){
 for(let k=0;k<20;k++){
   const t=(a+b)/2;
   if(f(t)<value)a=t;else b=t;
 }
 return (a+b)/2;
}

function arrivals(cue){
 // A manta taxi dips a wing and slips past the carriage on the right.
 cue(-1.078,(s,t)=>{
   s.glide(t,1.33,[214,228,222,207,183,147,125],.069,.199,.928,'mist');
   s.glide(t+.223,1.13,[473,448,435,399,341,267],.032,.351,.873,'wire');
   s.hiss(t+.771,.212,821,.93,.837,'lowpass');
 });
 for(const [i,age] of whistles.entries())cue(age,(s,t)=>{
   const d=i?.756:1.386,x=i?-.302:-.161;
   const song=i?[296,365,372,334,292,264]:[163,202,285,293,294,221,194,177];
   s.glide(t,d,song,.098,x,x-.34,'ooh');
   s.glide(t+.042,d,song.map(f=>f*.502),.061,x,x-.263,'horn');
   s.hiss(t,.129,1883,.924,x);
   for(let j=0;j<3;j++)s.droplet(t+.34+j*.142,392+j*169,x-.149*j,.041);
 });
 // A quiet rush with each downstroke. The front of the suspended
 // train is already heading right as the last cells pass on the left.
 for(let j=1;j<=11;j++){
   const age=reaches(wingBeat,j*TAU-PI,0,4.39);
   const x=-.558+.37*age;
   cue(age,(s,t)=>s.hiss(t,.089+.057*smooth(0,2,age),957,.437,x,'lowpass'));
 }
 cue(.76,(s,t)=>{
   s.glide(t,2.972,[116,110,111,110,107,98,93],.044,-.44,.714,'signal');
   s.glide(t+.23,3.212,[221,222,216,210,194,183],.021,-.42,.916,'reed');
 });
 // Two different whistle pitches distinguish the local mail services.
 for(const [i,age] of [2.562,4.28].entries())cue(age,(s,t)=>{
   const n=i?739.99:553.36,x=i?.74:.413;
   s.glide(t,.173,[.84,1,1.01,.96].map(f=>n*f),.044,x,x+.073);
   s.glide(t+.182,.316,[1.09,1.19,1.04,.79].map(f=>n*f),.041,x,i?.863:-.166);
 });
}

function islands(cue){
 // A rising cascade as the greenhouses open down the train.
 cue(5.32,(s,t)=>{
   s.hiss(t,.176,1031,1.116,.414);
   s.glide(t,.976,[166,164,148,111,98],.056,.29,.66,'mist');
 });
 for(const [i,n] of [71,74,78,81,83,86].entries()){
   cue(petalTime(i+1),(s,t)=>{
     const x=.475+.06*i;
     s.catchPlate(t,.076,1.914+i*.133,x);
     s.note(n,t+.063,.079,1.648,'box',x);
   });
 }
 // Basalt's last three strides. Each of the four pairs of feet
 // meets the rail at the end of the swing half of its gait.
 for(let lap=2;lap>=0;lap--)for(let i=0;i<4;i++){
   const d=(lap+stepOffset(i)+planted)*stride;
   const age=reaches(distanceToStop,d,11.26,7);
   cue(age,(s,t)=>{
     const x=-.61+.071*i;
     s.tap(t,.25-.054*lap,.587+.024*i,x);
     s.catchPlate(t+.017,.111-.023*lap,.821+.075*i,x);
   });
 }
 cue(release,(s,t)=>{
   s.catchPlate(t,.21,.721,-.513);
   s.hiss(t+.084,.131,1423,.919,-.461);
   s.glide(t+.139,1.287,[73,98,105,111,123,123.47],.059,-.577,-.416,'ooh');
 });
 cue(10.461,(s,t)=>{
   for(const [i,n] of [78,81,85,90].entries())s.note(n,t+i*.072,.064,1.778,'wire',-.579-i*.061);
 });
}

function outbound(cue){
 // The portal opens far behind the platforms. The whistle takes on a
 // second voice when the bird opens its beak to sing the station call.
 cue(19.313,(s,t)=>{
   s.glide(t,1.783,[54,73.4,85,110,147],.068,-.39,-.222,'mist');
   s.hiss(t,.147,451,1.966,-.381,'lowpass');
 });
 cue(20.374,(s,t)=>{
   s.glide(t,1.43,[184,271,295,330,392,443,441,419],.08,-.236,-.068,'horn');
   s.glide(t+.092,1.39,[284,446,493,589,659,659,617],.037,-.272,-.125);
 });
 cue(21.611,(s,t)=>{
   s.glide(t,2.252,[124,113,111,108,103,87,72,69],.118,-.613,.78,'pulse');
   s.glide(t+.263,1.776,[239,223,220,195,153],.054,-.481,.729,'horn');
   s.hiss(t+.196,.228,762,1.523,-.571,'lowpass');
   s.hiss(t+1.291,.318,926,1.607,.567,'lowpass');
 });
 // Each glass coach rings at the centre of the viaduct. The accelerating
 // ostinato leads back into the music box on the orbital section.
 const notes=[64,69,71,76,74,81,83,88,86];
 for(let i=0;i<kiteRun.cars;i++){
   const d=176.73+i*kiteRun.pitch+(i?kiteRun.lead:0);
   const age=reaches(kitePosition,d,21,24);
   cue(age,(s,t)=>{
     const x=-.364+i*.129;
     s.tap(t,.122,.973+.02*i,x);
     s.note(notes[i],t+.013,.091,2.213,'box',x);
   });
 }
}

export function engines(cue){
 arrivals(cue);
 islands(cue);
 outbound(cue);
}

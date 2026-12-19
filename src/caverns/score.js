import {sin,mod} from '../math.js';
import {beat} from '../resonance.js';
import {SPEED} from '../track.js';
import {waterfalls,convoys,blows,lowered,drums,votives,firstLight,invocation,awakening} from './cues.js';

// Seed song, repeated more briskly on the rims of the wagon wheels.
const song=[
 [76,0,71,69,0,67,69,0],[71,0,74,78,0,76,0,0],
 [79,0,74,0,71,69,66,0],[69,0,64,69,71,0,0,0],
 [64,0,71,69,64,67,0,69],[71,0,74,78,0,76,74,0]
];

function pan(s,side,bus=s.music){
 const p=s.ctx.createStereoPanner?.();
 if(p){p.pan.value=side;p.connect(bus)}
 return p||bus;
}

// Broad wash at the pool, finer spray as it passes the carriage.
function cascade(s,height,t,g,d,side){
 const c=s.ctx,noise=c.createBufferSource(),amp=c.createGain();
 noise.buffer=s.airBuffer;
 noise.playbackRate.value=.86+.007*height;
 for(const hz of [308+height*7,2769-height*38]){
   const f=c.createBiquadFilter();
   f.type='bandpass';f.frequency.value=hz;f.Q.value=.922;
   noise.connect(f);f.connect(amp);
 }
 amp.connect(pan(s,side,s.motion));
 amp.gain.setValueAtTime(0,t);
 amp.gain.linearRampToValueAtTime(g*.42,t+d*.29);
 amp.gain.linearRampToValueAtTime(g,t+d*.49);
 amp.gain.linearRampToValueAtTime(g*.636,t+d*.66);
 amp.gain.linearRampToValueAtTime(0,t+d);
 noise.start(t,mod(height,.72));noise.stop(t+d+.02);
}

// The skin relaxes after the strike. The higher, non-harmonic modes
// die away first, leaving a low ring under the voices.
function drum(s,n,t,g,d,side){
 const c=s.ctx,out=pan(s,side),hz=440*2**((n-69)/12);
 for(const [ratio,weight,decay] of [[1,1,1],[1.593,.53,.678],[2.136,.337,.414],[2.918,.16,.29]]){
   const o=c.createOscillator(),a=c.createGain();
   o.frequency.setValueAtTime(hz*ratio*1.48,t);
   o.frequency.exponentialRampToValueAtTime(hz*ratio,t+.041);
   a.gain.setValueAtTime(0,t);
   a.gain.linearRampToValueAtTime(g*weight,t+.006);
   a.gain.exponentialRampToValueAtTime(.0001,t+d*decay);
   o.connect(a);a.connect(out);o.start(t);o.stop(t+d*decay+.018);
 }
}

// A pair of voices share a vowel. Open from a closed hum into two moving
// resonances, then close the mouth again before the end of the breath.
function chant(s,n,t,g,d,side){
 const c=s.ctx,out=c.createGain();
 out.connect(pan(s,side));
 out.gain.setValueAtTime(0,t);
 out.gain.linearRampToValueAtTime(g,t+d*.17);
 out.gain.linearRampToValueAtTime(g*.86,t+d*.63);
 out.gain.linearRampToValueAtTime(0,t+d);
 const throat=c.createGain(),fundamental=c.createGain();
 fundamental.gain.value=.368;
 throat.connect(fundamental);fundamental.connect(out);
 for(const [closed,open,q,level] of [[286,654,3.3,1.49],[887,1197,5.6,1.22],[2384,2590,7.3,.539]]){
   const f=c.createBiquadFilter(),a=c.createGain();
   f.type='bandpass';f.Q.value=q;
   f.frequency.setValueAtTime(closed,t);
   f.frequency.linearRampToValueAtTime(open,t+d*.374);
   f.frequency.exponentialRampToValueAtTime(closed,t+d);
   a.gain.value=level;
   throat.connect(f);f.connect(a);a.connect(out);
 }
 for(const k of [-1,1]){
   const o=c.createOscillator();
   o.setPeriodicWave(s.waves.ooh);
   o.frequency.value=440*2**((n-69)/12);
   o.detune.setValueAtTime(-47+k*6,t);
   for(let j=1;j<d*16;j++){
     o.detune.linearRampToValueAtTime(k*5+6*sin(j*(1.77+k*.051)+side),t+j/16);
   }
   o.connect(throat);o.start(t);o.stop(t+d+.017);
 }
}

function drip(s,t,n,side,g){
 const f=440*2**((n-69)/12);
 s.glide(t,.101,[f*.556,f*.962,f,f*1.014],g,side,side,'mist');
 s.note(n,t+.038,g*.813,1.475,'box',side);
 s.note(n,t+.357,g*.341,1.136,'box',-side,5);
}

export function cavernReply(s,t,local){
 const work=local>=5.62&&local<15.72;
 for(const [j,n] of [71,76,79,83,86,88].entries()){
   const pan=(j%2?1:-1)*(.763-j*.094);
   const at=t+.058+j*(work?.092:.126);
   s.note(n,at,.097-j*.009,1.461,work?'wire':'box',pan);
   if(j%2===0)drip(s,at+.078,n-12,-pan,.063);
 }
 if(local>=15.72){
   s.note(59,t+.146,.049,1.563,chant,-.59);
   s.note(66,t+.572,.037,1.61,chant,.47);
 }
}

export function cavernScore(s,i,t,n){
 const step=mod(i,8),bar=Math.floor(i/8),side=sin(i*1.735)*.858;
 const due=time=>i===Math.floor(time/beat+1e-7);
 const at=time=>t+Math.max(0,time-i*beat);
 for(const [z,x,h,w] of waterfalls){
   const start=(z-18)/SPEED;
   if(due(start))s.note(h,at(start),.218*w/Math.abs(x),2.772,cascade,Math.sign(x)*.767);
 }
 if(!step){
   s.note(n[0],t,.113,3.108,'pad',-.139);
   s.note(n[1],t+.151,.047,2.591,'pad',.341,4);
 }
 if(i<0){
   if(i===-6||i===-3||i===-1)drip(s,t,i===-3?76:71,side,.089);
   return;
 }
 if(i<48){
   const work=i>=18,key=song[bar][step];
   if(key){
     if(!work)drip(s,t,key,side,.087);
     else s.note(key,t+.021,.105,1.266,'wire',side,-4);
     s.note(key-12,t+.003,.084,.924,'harp',side*.419);
   }
   if(work&&step%2===0){
     s.note(n[0]+(step===4?7:12),t,.149,.598,'pulse',-.164);
     s.tap(t+.157,.108,.88+step*.043,.297);
   }
 }else if(step===1||step===6)drip(s,t,n[4]+12,side,.051);

 if(i>=22&&i<=28&&!(i%2)){
   s.hiss(t+.062,.136,i%4?2461:3267,.552,.588);
 }
 // Short-wheelbase carts clattering from pier to pier overhead.
 for(const [,,cross,k] of convoys){
   for(let j=0;j<3;j++){
     const time=cross+j*6.51/12.81;
     if(!due(time))continue;
     for(let w=-2;w<=2;w++){
       const pan=w*.358*k;
       s.tap(at(time)+(w+2)*.092,.145,1.343+.29*sin(j+w),pan);
     }
     if(!j)s.glide(at(time),.973,[492,478,391,317],.038,-k*.763,.791*k,'reed');
   }
 }
 for(const [j,hit] of blows.entries())if(due(hit)){
   const pan=j<3?-.72:.684;
   s.tap(at(hit),.593,.815,pan);
   s.note(76+j%3*2,at(hit),.134,.821,'wire',pan);
   s.hiss(at(hit),.104,4282,.27,pan);
 }
 if(due(lowered)){
   s.tap(at(lowered),.66,.548,-.452);
   s.tap(at(lowered)+.129,.24,1.51,-.398);
   s.glide(at(lowered),.267,[175,104,67],.082,-.46,-.53,'pulse');
 }
 if(i===39)s.glide(t,1.456,[669,682,673,582,479,419],.051,-.52,-.871,'pipe');

 // The drum call passes between opposite banks. Each offering gets a
 // rising glass tone on the way from the bowl to the heart of the shrine.
 for(const [j,hit] of drums.entries())if(due(hit)){
   const strong=j%4===0,pan=j%2?.53:-.59;
   s.tap(at(hit),strong?.363:.246,strong?.463:.72,pan);
   s.note(strong?38:43,at(hit),strong?.321:.213,strong?.854:.611,drum,pan);
 }
 for(const [j,[z,x]] of votives.entries()){
   const lift=firstLight(z,x);
   if(!due(lift))continue;
   const pitch=[62,66,69,74][j],pan=Math.sign(x)*.672;
   s.note(pitch,at(lift),.084,1.671,'pipe',pan);
   s.note(pitch+12,at(lift)+.643,.076,2.36,'box',pan*.44);
 }
 if(i>=48&&!step){
   s.note(n[0]+12,t,.081,2.778,chant,-.462);
   s.note(n[2],t+.236,.074,2.436,chant,.529);
   s.note(n[4],t+.591,.048,1.952,chant,.069);
 }
 if(due(invocation))s.note(50,at(invocation),.106,2.224,'pipe',-.19);
 if(due(awakening)){
   const u=at(awakening);
   s.tap(u,.381,.351,0);
   s.note(38,u,.184,4.724,'harp',0);
   s.note(57,u,.127,3.67,'wire',.276,12);
   s.note(74,u,.088,3.08,'box',-.179);
 }
 if(i>=70&&!(i%2))s.note(n[3]+12,t,.092,2.041,'box',side);
}

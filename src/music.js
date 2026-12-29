import {clamp,max,min,mix,TAU,sin,cos,pow,mod,floor,rng,hash,windowed,smooth} from './math.js';

import {biomeAt,inBellamar,inCity,inBlizzard,inAtlantic,inMeridian,inSewer,inWorks,inVale,inSquall,inDunes,inReef,seafloor,inPiano,piano,inRumble,rumble,inMaw,maw,inCastle,castle,inEmbers,embers,inSun,sun,inMoon,moon,inJunction,junction,inLaundry,laundry,inJungle,jungle,inCaverns,caverns,inOilfield,oilfield,inLibrary,library,inMagitech,magitech,inMountain,mountain,inArcade,arcade,inSkywhale,skywhale,inLanterns,lanterns,inPetri,petri,inCanyon,canyon,circuit} from './line.js';
import {atJunction} from './junction/hello.js';
import {junctionReply} from './junction/replies.js';
import {laundryScore,laundryReply} from './laundry/score.js';
import {mountainScore,mountainReply,fallsLevel} from './mountain/score.js';
import {muralScore,muralReply} from './magitech/score.js';
import {libraryScore,libraryReply} from './library/score.js';
import {oilScore,fieldReply} from './oilfield/score.js';
import {cavernScore,cavernReply} from './caverns/score.js';
import {jungleScore,jungleReply} from './jungle/score.js';
import {junctionScore} from './junction/score.js';
import {lunarReply,lunarScore} from './moon-score.js';
import {onApproach} from './moon-plan.js';
import {solarReply,solarScore} from './sun-score.js';
import {activity} from './sun-cycle.js';
import {embersScore,answeringBell} from './embers-score.js';
import {castleScore,fanfare} from './castle-score.js';
import {mawScore} from './maw-score.js';
import {riftScore,riftReply} from './rift-score.js';
import {duet,harmony,encore,flourish} from './piano-score.js';
import {pianoNote} from './piano-sound.js';
import {wind,rainfall,rainLayers,strikes} from './storm-score.js';
import {spills} from './voxel-terrain.js';
import {galeAt} from './gale-line.js';
import {localTime,meridian,front,swell,induction} from './dune-line.js';
import {pours,presses,smithBeat,cycle,tilt} from './shifts.js';
import {fallVolume} from './wick-route.js';
import {boreAt} from './headlands.js';
import {reefs,waveAge} from './swell.js';
import {gust,depth,shelf,blade,lee} from './drifts.js';
import {enclosed} from './district.js';
import {encounter,shoal,observatory,comets,flotilla,umbra,express,reef,garden,wormhole,fold,greatComet} from './starline.js';
import {cometScore} from './comet/score.js';
import {changes as arcadeChart,arcadeScore} from './arcade/score.js';
import {withinEarshot} from './skywhale/line.js';
import {atRiver} from './canyon/line.js';
import {changes as canyonChanges,canyonScore,canyonWhistle,acrossBridge} from './canyon/score.js';
import {glassChanges,petriScore,petriReply} from './petri/score.js';
import {inDrop} from './petri/line.js';
import {canWave} from './lanterns/line.js';
import {caravan,lanternScore,lanternReply} from './lanterns/score.js';
import {tide,whaleScore,whaleReply} from './skywhale/score.js';
import {arcadeReply} from './arcade/effects.js';

// Original score in D. Each crossing is fifteen 4/4 measures at 100 bpm.
// Voicings move within two octaves as the rhythm thins out for the ascent.
const chords=[
 [38,54,57,61,64,69], // Dmaj9
 [33,52,57,59,61,64], // Aadd9
 [35,50,54,57,61,66], // Bm9
 [31,50,55,59,62,66], // Gmaj7
 [40,52,55,59,62,66], // Em9
 [42,49,52,57,61,69], // F#m7
 [33,52,57,59,62,64], // Asus4
 [38,50,52,57,62,69], // Dsus2
 [38,50,57,62,66,69], // D
 [31,50,55,58,62,67], // Gm
 [39,51,58,63,67,70]  // Eb
];
const chart=[
 [0,1,2,3,0,5,4,6,3,6],
 [2,5,3,1,4,2,3,5,4,6],
 [4,2,5,3,4,0,3,6,2,6],
 [3,0,4,6,2,1,3,0,4,6],
 [0,3,2,1,4,3,0,1,3,6],
 [7,1,3,0,2,3,5,6,3,6],
 [3,4,2,7,3,0,2,1,4,6],
 [5,7,5,3,4,5,7,1,2,6],
 [7,3,4,2,3,5,0,7,4,6],
 [2,4,5,2,4,5,3,4,2,6],
 [0,4,0,3,5,1,3,7,4,6],
 [4,3,7,5,4,2,3,2,7,6],
 [2,5,4,2,3,4,5,2,4,6],
 [2,4,3,7,0,1,5,2,3,6],
 [4,3,7,2,6,0,3,7,4,6],
 [0,3,4,6,2,5,3,1,4,6],
 [4,2,5,7,4,3,2,5,4,6],
 [2,3,0,6,2,5,1,2,4,6],
 [4,5,2,3,7,4,2,6,3,7],
 [2,4,3,7,2,5,0,6,4,6],
 [0,3,5,2,4,7,0,3,1,6],
 [7,4,2,5,3,0,4,2,3,6],
 harmony,
 [2,2,3,6,4,2,3,5,4,6],
 [2,5,2,4,5,2,5,3,0,6],
 [0,7,2,3,0,2,4,6,3,6],
 [2,2,4,4,5,2,2,4,7,6],
 [7,7,2,5,0,2,4,7,5,6],
 [0,5,3,1,4,2,7,3,0,6],
 [3,0,4,6,2,5,3,4,7,6],
 [0,3,4,6,2,5,3,7,4,6],
 [7,4,2,3,4,7,2,6,3,7],
 [4,2,7,5,4,2,4,3,7,6],
 [0,0,3,0,3,3,0,2,1,6],
 [0,3,2,1,4,2,3,7,0,6],
 [2,3,0,5,4,2,3,6,7,0],
 [0,3,7,1,2,4,3,0,6,7],
 arcadeChart,
 tide,
 caravan,
 glassChanges,
 canyonChanges
];
const airChart=[2,3,7,4,6];
// Sparse, hand-phrased parts for the music box, winds and distant bells.
const melodies=[
 [[0,69,4],[4,66,2],[6,64,1],[7,62,3]],
 [[2,61,2],[4,64,2],[6,69,3]],
 [[0,66,2],[3,62,2],[5,59,3]],
 [[1,62,2],[3,67,1],[4,71,4]],
 [[0,64,3],[4,67,2],[6,66,1],[7,64,1]],
 [[1,61,2],[4,69,3]],
 [[0,64,4],[4,62,2],[6,59,1]],
 [[0,69,3],[4,76,4]]
];
const midi=n=>440*2**((n-69)/12);
import {choirKeys,beat} from './resonance.js';
const crossingArps=[
 [1,2,3,4,5,4,3,5],
 [4,2,3,1,5,2,4,3],
 [3,2,1,2,3,5,4,5],
 [1,3,4,3,2,3,1,4],
 [4,3,2,1,3,2,1,2],
 [1,3,1,3,2,4,2,5],
 [5,4,3,2,1,2,4,3],
 [1,2,4,1,3,5,3,2],
 [1,5,2,4,3,2,4,5],
 [5,4,2,1,1,2,4,5],
 [2,4,5,3,1,3,5,4]
];
function gainNode(c,target,value=1){
 const g=c.createGain();g.gain.value=value;g.connect(target);return g;
}
// Prepare pure sample arrays during the first shader link, while the
// opening view is already on screen. Previews skip this work entirely.
// The first gesture only opens the device and transfers the four arrays.
export function soundBank(rate=48000){
   const r=rng(748333);
   function sample(length,fn,channels=1){
     const count=Math.ceil(length*rate);
     return Array.from({length:channels},(_,i)=>{
       const a=new Float32Array(count);
       for(let j=0;j<count;j++)a[j]=fn(j/rate,j,i);
       return a;
     });
   }
   let l=0;
   const room=sample(2.146,(t)=>{
      l=l*.45+r(-1,1)*.55;
      return l*Math.exp(-t*3.04)*min(1,t*118);
   },2);
   const air=sample(3.81,()=>r(-1,1));
   // Steel rail transients and the wooden body resonance are synthesized once.
   let noise=0;
   const clack=sample(.264,t=>{
     noise=.61*noise+.39*r(-1,1);
     let low=.46*sin(TAU*t*(127-103*t))*Math.exp(-t*24);
     let hit=(.41*noise+.26*sin(TAU*849*t)+.156*sin(TAU*1471*t))*Math.exp(-t*68);
     let click=.44*r(-1,1)*Math.exp(-t*286);
     return (low+hit+click)*min(1,t*1097);
   });
   // A sprung brass catch. Inharmonic resonances follow the impact and a
   // quieter return spring is mixed into the end of the same sample.
   const latch=sample(.382,t=>{
     const x=t-.047;
     const metal=.226*sin(TAU*1143*t)+.116*sin(TAU*1642*t)+.065*sin(TAU*2371*t);
     const body=.413*sin(TAU*(187-212*t)*t)+.144*sin(TAU*426*t);
     const ring=x>0?.276*(r(-1,1)+sin(TAU*x*767))*Math.exp(-x*89):0;
     const strike=.63*r(-1,1)*Math.exp(-t*212);
     return (body*Math.exp(-t*33)+metal*Math.exp(-t*20)+ring+strike)*min(1,t*1804);
   });
   return {rate,room,air,clack,latch};
}
function buffer(c,data){
 const b=c.createBuffer(data.length,data[0].length,c.sampleRate);
 for(let i=0;i<data.length;i++)b.getChannelData(i).set(data[i]);
 return b;
}
function partials(c,amplitudes){
 return c.createPeriodicWave(new Float32Array(amplitudes.length+1),Float32Array.from([0,...amplitudes]));
}
function noiseSource(c,data,where,when,speed=1,loop=false,offset=0){
 let source=c.createBufferSource();source.buffer=data;source.playbackRate.value=speed;
 source.loop=loop;source.connect(where);source.start(when,offset);
 return source;
}
function toneFilter(c,dest,type,hz,q=.7){
 let filter=c.createBiquadFilter();filter.type=type;
 filter.frequency.value=hz;filter.Q.value=q;filter.connect(dest);return filter;
}
function pan(c,to,x){
 if(!x || !c.createStereoPanner)return to;
 let p=c.createStereoPanner();p.pan.value=clamp(x,-1,1);p.connect(to);return p;
}
function automate(param,value,t,d=.09){
 param.setTargetAtTime(value,t,d);
}
export class Soundtrack {
 constructor(button,bank){
   this.bank=bank;
   this.button=button;this.enabled=false;this.ctx=null;this.active=true;
   this.next=-1;this.timer=0;this.token=0;
   this.elapsed=0;this.continuous=0;
   if(!(window.AudioContext||window.webkitAudioContext))return;
   button.hidden=false;
   button.addEventListener('click',()=>this.toggle());
 }
 display(){
   this.button.setAttribute('aria-pressed',this.enabled?'true':'false');
   this.button.querySelector('span').textContent=this.enabled?'Sound on':'Sound off';
 }
 toggle(){
   this.enabled=!this.enabled;this.display();
   if(this.enabled){
     try{
       if(!this.ctx){
         const Audio=window.AudioContext||window.webkitAudioContext;
         try{this.ctx=new Audio({latencyHint:'interactive',sampleRate:48000})}catch{this.ctx=new Audio({latencyHint:'interactive'})}
         this.startEngine(true);
       }
       this.output();
     }catch(error){
       this.enabled=false;this.display();
       if(this.ctx)this.ctx.close().catch(()=>{});
       this.ctx=null;
     }
   }else this.output();
 }
 restart(){
   this.next=-1;this.continuous=-1;this.lastCam=undefined;
 }
 visibility(active){
   this.active=active;
   this.output();
 }
 output(){
   const c=this.ctx;
   if(!c)return;
   clearTimeout(this.timer);
   const open=this.active&&this.enabled,id=++this.token;
   const t=c.currentTime;
   this.master.gain.cancelScheduledValues(t);
   if(open){
     const started=c.resume();
     this.restart();
     automate(this.master.gain,.724,t,.092);
     started.catch(()=>{
       if(this.token===id){this.enabled=false;this.display();this.output()}
     });
   }else{
     automate(this.master.gain,0,t,.016);
     const stop=()=>{if(this.token===id&&c.state!=='closed')c.suspend().catch(()=>{})};
     if(!this.active)stop();else this.timer=setTimeout(stop,120);
   }
 }
 startEngine(deferRoom=false){
   const c=this.ctx;
   const comp=c.createDynamicsCompressor();
   comp.threshold.value=-18;comp.knee.value=11;comp.ratio.value=3.3;
   comp.attack.value=.006;comp.release.value=.194;
   comp.connect(c.destination);
   const master=this.master=gainNode(c,comp,0);
   const post=toneFilter(c,master,'highpass',29,.61);
   const music=this.music=gainNode(c,post,.838),motion=this.motion=gainNode(c,post,.865);
   let reverb=c.createConvolver();
   const bank=this.bank?.rate===c.sampleRate?this.bank:soundBank(c.sampleRate);
   // The device is opened in the click handler. Bring in the room once
   // the first dry samples are playing and the button has had a paint.
   if(deferRoom){
     this.roomBuffer=bank.room;
     this.wetAt=c.currentTime+.054;
   }else reverb.buffer=buffer(c,bank.room);
   reverb.connect(gainNode(c,post,.217));
   this.ambience=reverb;
   // Two near returns from the platform and raised line, followed by
   // quieter, softened reflections from the far columns and the vault.
   this.hallSend=gainNode(c,reverb,0);
   for(const [delay,side,loud] of [[.072,-.66,.41],[.176,.6,.28],[.379,-.19,.181],[.611,.74,.125],[.829,-.54,.108]]){
     const a=c.createDelay(1);
     a.delayTime.value=delay;
     this.hallSend.connect(a);
     const out=gainNode(c,pan(c,post,side),loud);
     a.connect(delay>.3?toneFilter(c,out,'lowpass',3341-1577*delay,.61):out);
   }
   motion.connect(this.hallSend);
   music.connect(gainNode(c,reverb,.956));
   let echo=c.createDelay(1);echo.delayTime.value=.45;
   let tail=toneFilter(c,gainNode(c,music,.099),'lowpass',3190);
   echo.connect(tail);music.connect(echo);
   const timbres={
     reed:[1,.233,.456,.187,.114,.151,.091,.048,.063,.027,.016],
     pad:[1,.34,.112,.028,.021,.009,.005],
     ooh:[1,.68,.277,.173,.12,.144,.083,.017,.047,.024,.012],
     oud:[.79,.886,.721,.32,.081,.315,.17,.093,.126,.16,.066,.068,.043,.011],
     harp:[1,.306,.182,.115,.035,.042,.023,.009],
     pipe:[1,.116,.153,.034,.009],
     box:[1,.06,.049,.16,.072,.03,.048],
     horn:[1,.359,.155,.074,.091,.011,.017],
     signal:[1,.575,.275,.42,.243,.16,.086,.03,.055,.041,.02],
     mist:[1,.48,.15,.062,.033],
     pulse:[1,.57,.263,.183,.194,.107,.037,.018],
     chip:[1,0,.278,0,.128,0,.054,0,.032],
     wire:[1,.269,.023,.066,.023,.093,.035,.018,.062]
   };
   // Compile an instrument's periodic wave when the score first needs it.
   this.waves={};
   for(const [name,harmonics] of Object.entries(timbres)){
     let wave;
     Object.defineProperty(this.waves,name,{get:()=>wave??(wave=partials(c,harmonics))});
   }
   this.airBuffer=buffer(c,bank.air);
   this.clack=buffer(c,bank.clack);
   this.catch=buffer(c,bank.latch);
   this.bank=null;
   this.gears=gainNode(c,motion,0);
   this.reducer=c.createOscillator();
   this.reducer.setPeriodicWave(partials(c,[1,.49,.108,.307,.128,.15,.071,.08]));
   this.reducer.connect(this.gears);this.reducer.start();
   this.pump=gainNode(c,motion,0);
   this.air=toneFilter(c,this.pump,'bandpass',1115,1.938);
   noiseSource(c,this.airBuffer,this.air,0,1.161,true,1.721);
   this.rolling=gainNode(c,motion,0);
   this.railTone=toneFilter(c,this.rolling,'bandpass',114,.89);
   noiseSource(c,this.airBuffer,this.railTone,0,.891,true);
   const trackTop=toneFilter(c,gainNode(c,this.rolling,.143),'bandpass',816,1.1);
   noiseSource(c,this.airBuffer,trackTop,0,1.19,true,1.632);
   this.wind=gainNode(c,motion,0);
   this.windTone=toneFilter(c,this.wind,'lowpass',850,.392);
   noiseSource(c,this.airBuffer,this.windTone,0,1.05,true,.81);
   this.jet=gainNode(c,motion,0);
   this.jetTone=toneFilter(c,this.jet,'lowpass',221,1.082);
   noiseSource(c,this.airBuffer,this.jetTone,0,1.63,true,2.21);
   this.hum=gainNode(c,motion,0);
   this.motor=c.createOscillator();
   this.motor.setPeriodicWave(this.waves.mist);this.motor.frequency.value=57;
   this.motor.connect(this.hum);this.motor.start();
   this.whirr=gainNode(c,motion,0);
   this.turbine=c.createOscillator();
   this.turbine.setPeriodicWave(this.waves.pipe);
   this.turbine.frequency.value=244;this.turbine.connect(this.whirr);this.turbine.start();
 }
 note(n,start,gain,length,type='harp',side=0,detune=0){
   // A specialised instrument can supply its own articulation and filters.
   if(typeof type==='function')return type(this,n,start,gain,length,side,detune);
   const c=this.ctx,osc=c.createOscillator(),amp=gainNode(c,pan(c,this.music,side),0);
   let hz=midi(n),soft=type==='pad'||type==='pipe';
   osc.setPeriodicWave(this.waves[type]);
   osc.frequency.setValueAtTime(hz,start);osc.detune.value=detune;
   if(type==='pipe'){
     osc.frequency.setValueAtTime(hz*.989,start);
     osc.frequency.linearRampToValueAtTime(hz,start+.072);
     for(let j=1;j<length*9;j++){
       osc.frequency.linearRampToValueAtTime(hz*(1+.0019*(j%2?1:-1)),start+.079+j*.107);
     }
   }
   const attack=type==='pad'?.585:type==='pipe'?.106:type==='harp'?.008:.004;
   amp.gain.setValueAtTime(0,start);
   amp.gain.linearRampToValueAtTime(gain,start+attack);
   if(soft){
     amp.gain.linearRampToValueAtTime(gain*.766,start+length*.59);
     amp.gain.linearRampToValueAtTime(0,start+length);
   }else amp.gain.exponentialRampToValueAtTime(.00001,start+length);
   osc.connect(amp);osc.start(start);osc.stop(start+length+.027);
 }
 tap(start,gain,rate,side){
   let c=this.ctx;
   noiseSource(c,this.clack,gainNode(c,pan(c,this.motion,side),gain),start,rate);
 }
 catchPlate(t,level,rate,side){
   const c=this.ctx;
   noiseSource(c,this.catch,gainNode(c,pan(c,this.motion,side),level),t,rate);
 }
 // Two rough, detuned folds excite a changing throat cavity. The air
 // through it picks up the same tremor, then trails the descending pitch.
 growl(t,duration,hz,power,from,to){
   const c=this.ctx,move=c.createStereoPanner?.(),end=t+duration;
   if(move){
     move.pan.setValueAtTime(from,t);move.pan.linearRampToValueAtTime(to,end);
     move.connect(this.motion);
   }
   const out=gainNode(c,move||this.motion,0);
   out.connect(gainNode(c,this.ambience,.51));
   const rumble=toneFilter(c,gainNode(c,out,.59),'lowpass',243);
   const mouth=toneFilter(c,gainNode(c,out,1.12),'bandpass',285,2.56);
   const teeth=toneFilter(c,gainNode(c,out,.672),'bandpass',962,2.424);
   const rasp=c.createWaveShaper();
   rasp.curve=Float32Array.from({length:257},(_,j)=>Math.tanh((j-128)*.023));
   rasp.connect(mouth);rasp.connect(teeth);
   const air=noiseSource(c,this.airBuffer,gainNode(c,rasp,.286),t,.792,true);
   air.connect(gainNode(c,teeth,.349));air.stop(end+.034);
   const n=Math.ceil(duration*53);
   const voices=[.68,.581,.43].map((gain,i)=>{
     const osc=c.createOscillator();
     if(i!==1)osc.setPeriodicWave(i===0?this.waves.pulse:this.waves.signal);
     else osc.type='sawtooth';
     osc.connect(gainNode(c,rumble,gain));
     osc.connect(gainNode(c,rasp,gain));
     osc.start(t);osc.stop(end+.005);
     return osc;
   });
   for(let j=0;j<=n;j++){
     const f=j/n,a=t+f*duration,phase=f*duration;
     const open=windowed(0,.28,.41,.96,f);
     const env=windowed(0,.126,.62,1,f)*(.68+.33*open);
     const throb=.835+.187*sin(phase*105)+.161*sin(phase*141)+.17*hash(j,38);
     const pitch=hz*(.871+.687*open-.329*f+.131*sin(phase*18)+.194*(hash(j,34)-.5));
     const send=(p,value)=>j?p.linearRampToValueAtTime(value,a):p.setValueAtTime(value,a);
     send(out.gain,power*env*throb);
     send(mouth.frequency,174+open*197+hz+48*sin(46*phase));
     send(teeth.frequency,514+511*open+93*sin(28*phase));
     send(voices[0].frequency,.509*pitch);
     send(voices[1].frequency,pitch);
     send(voices[2].frequency,pitch*(1.033+.071*sin(37*phase)));
   }
 }
 hiss(start,gain,pitch,length,side,type='bandpass'){
   const c=this.ctx;
   let amp=gainNode(c,pan(c,this.motion,side),0),filter=toneFilter(c,amp,type,pitch,.861);
   filter.frequency.setValueAtTime(pitch,start);
   filter.frequency.exponentialRampToValueAtTime(max(80,pitch*.517),start+length);
   amp.gain.setValueAtTime(0,start);
   amp.gain.linearRampToValueAtTime(gain,start+min(.067,length*.263));
   amp.gain.exponentialRampToValueAtTime(.0001,start+length);
   let puff=noiseSource(c,this.airBuffer,filter,start,.976,false,mod(start*7,1.857));
   puff.stop(start+length+.035);
 }
 whistle(start,long){
   let c=this.ctx;
   let length=long?1.262:.595;
   const bus=gainNode(c,this.motion,.69);
   bus.connect(gainNode(c,this.ambience,.822));
   for(let [i,hz] of [293.66,369.91,440.4,587.11].entries()){
     let osc=c.createOscillator(),amp=gainNode(c,bus,0),t=start+.017*i;
     osc.setPeriodicWave(this.waves.horn);
     osc.frequency.setValueAtTime(hz*.889,t);
     osc.frequency.exponentialRampToValueAtTime(hz*1.006,t+.137);
     osc.frequency.linearRampToValueAtTime(hz*.997,t+length*.789);
     osc.frequency.exponentialRampToValueAtTime(hz*.952,t+length);
     amp.gain.setValueAtTime(0,t);
     amp.gain.linearRampToValueAtTime(.061/(1+.35*i),t+.135);
     amp.gain.linearRampToValueAtTime(.042/(1+.183*i),t+length*.761);
     amp.gain.exponentialRampToValueAtTime(.00001,t+length);
     osc.connect(amp);osc.start(t);osc.stop(t+length+.1);
   }
   this.hiss(start,.096,2040,length*.849,-.41);
 }
 birdsong(start,side){
   let c=this.ctx;
   for(let i=0;i<3;i++){
     let osc=c.createOscillator(),a=gainNode(c,pan(c,this.motion,side),0);
     let t=start+i*.166,base=i===0?1886:2214;
     osc.type='sine';osc.frequency.setValueAtTime(base,t);
     osc.frequency.exponentialRampToValueAtTime(base*1.282,t+.047);
     osc.frequency.exponentialRampToValueAtTime(base*.88,t+.128);
     a.gain.setValueAtTime(0,t);
     a.gain.linearRampToValueAtTime(i===0?.009:.006,t+.025);
     a.gain.exponentialRampToValueAtTime(.0001,t+.121);
     osc.connect(a);osc.start(t);osc.stop(t+.162);
   }
 }
 // Orbital motifs use the same harmonic clock as the rails. All voices are
 // scheduled into the existing master bus and stop at the end of their note.
 glide(when,duration,tones,vol,from,to,colour='pipe'){
   const c=this.ctx,p=c.createStereoPanner?.(),level=gainNode(c,p||this.music,0);
   if(p){
     p.connect(this.music);
     p.pan.setValueAtTime(from,when);
     p.pan.linearRampToValueAtTime(to,when+duration);
   }
   const osc=c.createOscillator();
   osc.setPeriodicWave(this.waves[colour]);
   for(const [i,hz] of tones.entries()){
     if(i===0)osc.frequency.setValueAtTime(hz,when);
     else osc.frequency.exponentialRampToValueAtTime(hz,when+duration*i/(tones.length-1));
   }
   level.gain.setValueAtTime(0,when);
   level.gain.linearRampToValueAtTime(vol,when+duration*.281);
   level.gain.linearRampToValueAtTime(vol*.827,when+duration*.619);
   level.gain.linearRampToValueAtTime(0,when+duration);
   osc.connect(level);osc.start(when);osc.stop(when+duration+.026);
 }
 passage(t,i,kind,notes){
   const j=i-90,u=j/18;
   if(kind===shoal){
     if(i===91)this.glide(t,2.73,[110,146,167,153,148,147,132,94],.081,.71,-.491,'mist');
     if(i===96)this.glide(t,2.696,[219,274,294,293,225,223,196],.047,.639,-.64);
     if(i===101)this.glide(t,1.998,[221,293,331,329,287,225],.031,.735,.071);
   }else if(kind===observatory){
     if(!(j%2)){
       this.tap(t,.112,j%4?2.73:1.811,j%4?.371:-.371);
       if(!(j%4))this.note(notes[2]+12,t+.013,.119,2.79,'box',j%8?.47:-.485);
     }
     if(i===100)this.note(50,t,.12,4.19,'harp');
   }else if(kind===comets){
     const n=notes[[1,3,4,5][j%4]];
     this.note(n+24,t+.145,.051,1.862,'box',u*1.471-.75);
     if(i===93||i===98||i===102)this.glide(t,.827,[1320,1175,880],.014,-.69,.722);
   }else if(kind===greatComet){
     cometScore(this,i,t,notes);
   }else if(kind===flotilla){
     // Staggered horn calls from the flagship and its escorts.
     if(j%4===0)this.note([55,62,69,64,59][j/4],t,.073,1.362,'pipe',-.482+.948*u);
     if(j%4===2)this.note(notes[2],t+.116,.062,1.586,'pipe',.62);
   }else if(kind===umbra){
     if(j===1)this.glide(t,4.618,[82,73,56,38,49,73,82],.121,-.19,.217,'mist');
     if(j===6)this.glide(t,2.114,[220,207,146,110,98],.036,.563,-.669,'pad');
     if(j%4===0)this.note(notes[0]+12,t,.09,1.665,'harp');
   }else if(kind===express){
     if(i===98){
       for(const n of [293.66,440,588]){
         const h=n>500?.021:n>390?.034:.062;
         this.glide(t,.985,[n*1.025,n*1.038,n*1.021,n*.928,n*.881],h,.071,-.916,'horn');
       }
     }
     if(i===100){
       this.hiss(t,.182,783,.913,-.759);
       this.hiss(t+.164,.116,319,.917,-.882,'lowpass');
     }
     if(i>99&&i<=103)this.tap(t,.114*(104-i)*.426,1.22,-.855);
   }else if(kind===reef){
     const n=notes[[1,3,4,5,4,3][j%6]];
     this.note(n+12,t+.074,.067,1.986,'harp',.764*sin(j*.632));
     if(j%6===2)this.glide(t,1.616,[midi(n-5),midi(n),midi(n+2)],.036,-.417,.51);
   }else if(kind===fold){
     // The two voices lose their interval, hold a nearly stationary
     // unison in the grey, then diverge into the opposite stereo channels.
     if(j===1){
       this.glide(t,5.13,[392,349,247,166,147,147,147,131,98,73,49],.089,-.81,.84,'mist');
       this.glide(t,5.13,[49,65,98,130,146,146,146,165,220,330,440],.071,.81,-.84,'ooh');
     }
     if(j===4||j===13){
       const side=j===4?1:-1;
       this.hiss(t,.154,960,.968,side*.45,'lowpass');
       this.glide(t,.89,[110,73,44,38],.133,0,0,'mist');
       for(let k=0;k<4;k++)this.note([86,81,76,74][side>0?k:3-k],t+.092*k,.068,2.25,'box',side*(.72-k*.48));
     }
   }else if(kind===wormhole){
     // An accelerating pair of glissandi meets at the blue lip. The
     // voices part again as a rising harp figure spills into daylight.
     if(i===91){
       this.glide(t,1.92,[49,55,65,86,117,165,247,392,659],.098,-.71,.67,'mist');
       this.glide(t,1.94,[784,678,523,392,294,220,146,98,49],.071,.76,-.73,'ooh');
     }
     if(i===96||i===106){
       this.hiss(t+.11,.183,1320,1.281,i===96?-.27:.32);
       this.glide(t+.123,.94,[184,86,57,43,39],.177,0,0,'mist');
     }
     if(i>=96){
       for(let k=0;k<2;k++){
         const p=(i-96)*2+k;
         this.note(notes[1+p%5]+(p>13?24:12),t+.15*k,.067,1.12,'box',.78*sin(.69*p));
       }
     }
     if(i===105)this.note(notes[1]+12,t+.22,.109,3.4,'harp');
   }else if(kind===garden&&j%3===0){
     for(const [a,k] of [4,3,1].entries())this.note(notes[k]+12,t+a*.146,.071,2.612,'harp',.65-.603*a);
     if(j===9)this.hiss(t,.058,2281,1.882,.416);
   }
 }
 // Little answering calls share the harmony of the current measure.
 // Two independent showers against the roof with a filtered stereo echo
 // off the tunnel walls. Generate the short loop only on the first visit.
 *makeRain(){
   const c=this.ctx,r=rng(601332);
   const size=Math.ceil(c.sampleRate*4.483);
   const pad=c.createBuffer(2,size,c.sampleRate);
   for(let channel=0;channel<2;channel++){
     const a=pad.getChannelData(channel);
     let dark=0,diffuse=0;
     for(let j=0;j<size;j++){
       const sample=r(-1,1);
       dark=.985*dark+.015*sample;
       diffuse=.733*diffuse+.267*sample;
       a[j]=dark*.921+diffuse*.348+sample*.068;
       if((j&16383)===16383)yield;
     }
     for(let j=0;j<2194;j++){
       const offset=r.int(0,size-1),n=r.int(55,461),wet=.091+.266*r()**3;
       let x=0;
       for(let i=0;i<n;i++){
         x=x*.496+.504*r(-1,1);
         const fade=1-i/n,f2=fade*fade;
         a[(i+offset)%size]+=x*wet*f2*f2;
       }
       if((j&31)===31)yield;
     }
   }
   this.rainPad=pad;
 }
 weatherBus(){
   const c=this.ctx,pad=this.rainPad;
   this.rainPad=null;
   const rain=this.rain=gainNode(c,this.motion,0);
   const tone=this.rainTone=toneFilter(c,rain,'lowpass',6100,.62);
   noiseSource(c,pad,toneFilter(c,tone,'highpass',121,.61),c.currentTime,.993,true);
   const delay=c.createDelay(.33);delay.delayTime.value=.134;
   this.returnSound=gainNode(c,delay,0);
   this.motion.connect(this.returnSound);
   const echo=toneFilter(c,this.master,'lowpass',1930,.71);
   delay.connect(echo);echo.connect(gainNode(c,delay,.315));
 }
 // Stereo layers share the wave clock and individual skerries with the renderer.
 // Delay ramp and wet/dry mix follow the listener into and out of the headland.
 seaSound(state,t){
   const here=inAtlantic(state.world)&&state.high<.98,c=this.ctx;
   if(!here){
     if(this.surf){
       const {bus,loops}=this.surf;
       automate(bus.gain,0,t,.041);
       for(const node of loops)node.stop(t+.286);
       this.surf=null;
     }
     if(this.boreReturn)automate(this.boreReturn.gain,0,t,.068);
     return;
   }
   if(!this.surf){
     const bus=gainNode(c,this.motion,0),loops=[];
     const wash=(kind,hz,Q,side,l,speed)=>{
       const f=gainNode(c,pan(c,bus,side),0);
       const filter=toneFilter(c,f,kind,hz,Q);
       loops.push(noiseSource(c,this.airBuffer,filter,t,speed,true,l));
       return (t,amp,hz,tau=.139)=>{
         automate(f.gain,amp,t,tau);automate(filter.frequency,hz,t,tau);
       };
     };
     // The source nodes are short-lived. Keep a single reusable pair of
     // filtered reflections, connected only once to the train bus.
     if(!this.boreReturn){
       const gain=this.boreReturn=gainNode(c,this.ambience,0);
       this.motion.connect(gain);
       for(let side of [-1,1]){
         const delay=c.createDelay(.32);
         delay.delayTime.value=side>0?.102:.167;
         const returnBus=gainNode(c,pan(c,this.master,side*.721),.612);
         const low=toneFilter(c,returnBus,'lowpass',2124,.71);
         gain.connect(delay);delay.connect(low);
         low.connect(gainNode(c,delay,.297));
       }
     }
     this.surf={bus,loops,peak:0,next:0,
       deep:wash('lowpass',151,.896,-.382,1.07,.652),
       rush:wash('bandpass',612,.611,-.641,1.971,.927),
       salt:wash('bandpass',2100,.473,-.191,.185,1.295),
       drift:wash('bandpass',1282,.923,.673,3.41,1.021),
       whine:wash('bandpass',396,11.7,.461,.779,.951)};
   }
   const {s,age,seal,high}=state;
   const pulse=this.surf;
   const sheltered=boreAt(s-12.138,10,11,1.643),gallery=s>325&&s<391;
   const damp=1.-sheltered*(gallery?.48:.886);
   const speed=(1-.646*seal)*(1-high);
   let breaker=0,impact=0,tails=0,sting=0;
   for(const [x,d,w,power] of reefs){
     const range=Math.hypot(x-s,d+4);
     if(range>112)continue;
     const rel=age-range/337;
     const phase=waveAge(x,d,rel+.178);
     const gain=power*power/(1+range*range*.00118);
     impact+=gain*windowed(.0,.087,.215,.781,phase);
     breaker+=gain*windowed(.0,.428,.866,2.184,phase);
     tails+=gain*windowed(.33,.871,1.368,3.226,phase);
     sting+=gain*smooth(35,14,range)*windowed(.77,1.196,1.623,2.439,phase);
   }
   const gust=.484+.264*sin(age*1.318)+.133*cos(age*2.331)+.109*sin(age*3.458);
   const rise=min(1,breaker*.83),drain=min(1,tails*.817),slam=min(1,impact*1.164);
   const room=(1-high)*sheltered*(gallery?.403:.619);
   automate(this.boreReturn.gain,room,t,.116);
   automate(pulse.bus.gain,(1-high)*(.927-.231*seal),t,.087);
   pulse.deep(t,(.18+.356*rise+.798*slam)*(.433+.567*damp),99+178*rise+44*slam,.063);
   pulse.rush(t,(.032+.164*rise+.095*slam)*damp,368+831*rise+372*gust,.089);
   pulse.salt(t,(.006+.048*drain+.059*rise)*damp,1032+1924*rise+2132*drain,.095);
   pulse.drift(t,(.017+.039*gust+.085*sting)*damp,693+2112*sting+456*gust,.127);
   pulse.whine(t,(.055+.211*gust)*damp,365+71*gust+97*sin(age*.863),.205);
   if(slam>.387&&pulse.peak<=.387&&damp>.261){
     this.hiss(t+.01,.326*damp,260,.696,-.52,'lowpass');
     this.hiss(t+.056,.098*damp,1512,.812,-.73);
   }
   if(sting>.251&&t>pulse.next&&damp>.571&&speed>.08){
     const h=hash(floor(age*31),31);
     this.hiss(t+.012,.038*speed*sting,1823+2451*h,.082+.198*h,.907*h-.44);
     pulse.next=t+.054+.089*h;
   }
   pulse.peak=slam;
 }
 foghorn(when,reply=false){
   const length=reply?.774:1.753,volume=reply?.113:.141;
   const base=reply?97.998:110;
   for(const [i,ratio] of [1,1.501,2.006].entries()){
     const hz=base*ratio;
     const curve=[.819,.992,1.003,1.002,.997,.996,.982,.861].map(x=>hz*x);
     this.glide(when+.034*i,length,curve,volume/(1+i*.756),-.528,-.673,i?'mist':'signal');
     this.glide(when+.41+i*.026,length*1.29,curve,.022/(i+1),.486,.339,'mist');
   }
   this.hiss(when+.01,.049,431,length,-.581);
 }
 petrel(t,i){
   const from=i===17?.413:-.778,to=i===17?-.668:-.344;
   const h=i===17?.899:i===24?1.08:1;
   let a=[821,1128,1476,1451,1405,1379,1393,1267,1178,954,939];
   this.glide(t+.036,.684,a.map(x=>h*x),.019,from,to,'horn');
   this.glide(t+.047,.67,a.map(x=>h*x*.512),.013,from,to,'ooh');
   if(i!==24){
     this.glide(t+.748,.29,[904,1274,1232,1011,846],.014,to,to-.04,'horn');
     this.glide(t+1.083,.231,[832,1143,1091,869],.011,to,to+.13,'horn');
   }
 }
 snowSound(state,t){
   const here=inBlizzard(state.world)&&(state.high<.978),c=this.ctx;
   if(!here){
     if(this.storm){
       const {bus,loops}=this.storm;
       automate(bus.gain,0,t,.048);
       for(const node of loops)node.stop(t+.31);
       this.storm=null;
     }
     return;
   }
   if(!this.storm){
     const bus=gainNode(c,this.motion,0),loops=[];
     const layer=(kind,hz,Q,side,offset,speed)=>{
       const amp=gainNode(c,pan(c,bus,side),0);
       const tone=toneFilter(c,amp,kind,hz,Q);
       loops.push(noiseSource(c,this.airBuffer,tone,t,speed,true,offset));
       return {amp:amp.gain,hz:tone.frequency};
     };
     const reverberation=gainNode(c,this.ambience,.06);
     bus.connect(reverberation);
     this.storm={bus,loops,peak:0,ripple:0,
       right:layer('bandpass',641,2.61,.82,.391,1.163),
       left:layer('bandpass',947,1.44,-.676,2.433,.987),
       howl:layer('bandpass',345,15.17,-.142,1.922,1.022),
       crust:layer('lowpass',167,1.199,.272,2.741,1.255),
       spray:layer('bandpass',2842,.81,-.382,.146,1.035)
     };
   }
   const layer=this.storm,{bus,left,right,howl,crust,spray}=layer;
   const {age,s,seal,high}=state;
   const gustR=gust(age+.254),gustL=gust(age-.234);
   const g=gust(age),under=lee(s-8.96);
   const snow=depth(s+blade-1.7),packed=smooth(.016,2.371,snow);
   const whisper=(.27+.73*(1-under))*(1-.51*seal);
   const wind=(v,f,h,d=.139)=>{
     automate(v.amp,f,t,d);automate(v.hz,h,t,d);
   };
   // A gust arrives on the right first, then sweeps across the car.
   automate(bus.gain,(1-high)*(.96-.157*seal),t,.085);
   wind(right,(.067+.207*gustR)*whisper,438+744*gustR,.094);
   wind(left,(.045+.163*gustL)*whisper,743+953*gustL,.126);
   wind(howl,(.104+.549*g*g)*whisper,254+151*g+38*cos(age*.88),.22);
   // The cut through a drift has a low rolling impact and a brighter,
   // longer tail of ice granules. Both follow the actual blade profile.
   const pace=min(1,.192+.808*state.v/18);
   wind(crust,(.071+.324*packed)*shelf(s+blade)*pace,129+258*packed,.079);
   wind(spray,(.012+.077*packed)*shelf(s+blade)*pace,1726+2393*packed,.145);
   if(packed>.425&&layer.peak<=.425){
     this.hiss(t+.005,.217,323,.824,-.21,'lowpass');
     this.hiss(t+.098,.083,2997,.851,.395);
     this.tap(t+.076,.067,.557,.076);
   }
   if(layer.ripple<t&&packed>.573){
     const f=hash(floor(s*2),61);
     this.hiss(t+.006,.024+.045*f,931+3687*f,.191,.753*sin(age*18.741));
     layer.ripple=t+.062+.12*f;
   }
   if(age>17.766&&age<19.924&&layer.ripple<t){
     this.hiss(t+.011,.102,1722+574*sin(age*28.21),.461,sin(age*6.717)*.757);
     layer.ripple=t+.261;
   }
   layer.peak=packed;
 }
 skyline(t,i,n,side){
   const j=i%8;
   if(j%2===0||j===7){
     const pitch=n[0]+(j===6?12:j===7?7:0);
     this.note(pitch,t+.003,.126,j===0?.587:.389,'pulse',.012);
     this.note(pitch+12,t+.012,.047,.371,'pulse',-.16,-8);
   }
   if(j===2||j===6){
     this.hiss(t,.067,2673,.228,-side);
     this.tap(t+.01,.076,.69,.18);
   }
   if(j===1||j===3||j===7)this.hiss(t,.022,6302,.158,side);
   if(i%16===3){
     const a=midi(n[2]+12);
     this.glide(t,2.448,[a*.977,a,a,a*.995,a*.841],.047,side,.785,'wire');
   }
   if(i===14||i===39||i===67){
     this.glide(t,.916,[103,169,131,83,72],.052,.766,-.787,'mist');
     this.hiss(t,.057,1176,.817,.47);
   }
 }
 // Inharmonic bell modes, with a low hum, a tierce and an upper rim that
 // rings out into the vault. A second, softer set of beats hangs in the air.
 bell(t,pitch,power,side){
   const ctx=this.ctx;
   const bell=gainNode(ctx,pan(ctx,this.music,side),power*.318);
   bell.connect(gainNode(ctx,this.ambience,.76));
   const modes=[[.494,.28,4.16],[1,.52,3.744],[1.003,.178,3.968],[1.195,.099,2.52],[1.508,.115,1.96],[2.011,.277,2.44],[2.789,.08,1.413],[3.755,.063,1.07],[5.08,.031,.673]];
   for(const [ratio,a,d] of modes){
     let o=ctx.createOscillator(),level=gainNode(ctx,bell,0);
     o.frequency.setValueAtTime(pitch*ratio*1.002,t);
     o.frequency.exponentialRampToValueAtTime(pitch*ratio,t+.318);
     level.gain.setValueAtTime(0,t);
     level.gain.linearRampToValueAtTime(a,t+.007);
     level.gain.exponentialRampToValueAtTime(.0012,t+d);
     level.gain.linearRampToValueAtTime(0,t+d+.054);
     o.connect(level);o.start(t);o.stop(t+d+.056);
   }
   this.tap(t,.118*power,1.849,side);
 }
 atMeridian(t,i,n,pan){
   // Bell and semaphore events follow dial and rack travel, independently of
   // the music. The passing engines answer each other across the platforms.
   const k=i%8;
   if(i===0||i===2)this.bell(t+.104,i?440:293.66,i?.328:.486,i?-.63:.45);
   if(i>=8&&i<=17){
     let p=smooth(5,15,i);
     this.hiss(t+.067,.061+.101*p,462,.572,-.816,'lowpass');
     this.hiss(t+.188,.067+.079*p,1327,.328,-.643);
     this.tap(t+.039,.124+.061*p,.813,-.53);
     this.tap(t+.119,.104,1.288,-.764);
   }
   if(i===9){
     this.glide(t+.04,1.237,[213,251,249,244,232,213],.091,-.28,-.973,'horn');
     this.glide(t+.05,1.149,[319,375,373,364,346,320],.046,-.306,-.898,'pipe');
   }
   if(i===15||i===18)this.hiss(t,.139,2285,.817,.423);
   if(i===19)this.glide(t,.926,[749,821,834,794,617],.012,.079,.38,'mist');
   // A one-second escape wheel against the three-tenths score grid.
   for(let tick=4;tick<13;tick++){
     if(floor(tick/.3)!==i)continue;
     const time=t+tick-.3*i+.059;
     this.tap(time,.127,2.756,tick%2?.363:-.396);
     this.tap(time+.08,.067,1.857,tick%2?.149:-.181);
     if(tick%2===0)this.hiss(time+.023,.042,2970,.343,.229);
   }
   if(i===24||i===26||i===29||i===31){
     const p=i===24?440:i===26?293.665:i===29?369.994:220;
     this.bell(t+(i===26?.24:.171),p,i===26?.781:i===31?.715:.464,i===29?.169:-.097);
   }
   if(i===28||i===33||i===36){
     this.hiss(t+.04,.172,1296,.743,i===33?.77:-.68);
     this.tap(t,.125,.546,i===33?.77:-.68);
   }
   if(i===41||i===44){
     const f=i===41?.973:1.206;
     const start=i===41?-.913:-.361,end=i===41?-.295:.686;
     this.glide(t+.131,f,[319,342,339,328,313,295],.086,start,end,'horn');
     this.glide(t+.135,f,[479,510,508,493,469,441],.052,start,end,'pipe');
   }
   if(i>=41&&i<54){
     const f=mix(-.895,.858,smooth(41,52,i));
     this.tap(t+.053,.161,.91,f);
     this.tap(t+.134,.102,1.19,f);
     this.hiss(t,.143,799,.571,f);
   }
   if(i===56||i===65||i===67){
     const right=i===65?.541:-.444;
     this.tap(t+.081,.186,.502,right);
     this.hiss(t+.102,.209,1363,1.16,right);
     this.tap(t+.249,.119,.941,-right);
   }
   if(i>56&&i<68){
     this.tap(t,.115,.621+.25*pan,.59);
     this.tap(t+.156,.098,1.836,-.42);
     this.hiss(t+.014,.149,247,.661,.49,'lowpass');
   }
   if(i===65)this.bell(t+.024,659.255,.35,.45);
   if(k===1||k===5)this.note(n[k===1?3:4]+12,t+.143,.053,2.689,'box',pan);
 }
 // Separate the rustle at water level from the hiss of the nearer outlet.
 // The left and right falls share the actual positions of the drains.
 // A quick pitch drop for the mass, then the inharmonic ringing modes of
 // the steel. Short air transients are panned to the position of each tool.
 hammer(t,hz,power,x,smith=false){
   const c=this.ctx,bus=gainNode(c,pan(c,this.motion,x),power);
   const ring=(start,lo,hi,amp,d,slide)=>{
     const source=c.createOscillator(),g=gainNode(c,bus,0);
     source.frequency.setValueAtTime(lo,start);
     source.frequency.exponentialRampToValueAtTime(hi,start+slide);
     g.gain.setValueAtTime(0,start);
     g.gain.linearRampToValueAtTime(amp,start+.003);
     g.gain.exponentialRampToValueAtTime(.0002,start+d);
     g.gain.linearRampToValueAtTime(0,start+d+.03);
     source.connect(g);source.start(start);source.stop(start+d+.034);
   };
   noiseSource(c,this.catch,gainNode(c,bus,.223),t+.003,smith?1.09:.791);
   ring(t,139,44,.214,.443,.094);
   ring(t+.008,84,60,.097,.365,.118);
   const timbre=smith?1.234:.804;
   for(const [pitch,gain,duration] of [[.754,.062,.471],[1,.123,1.39],[1.009,.038,.976],[1.496,.052,.684],
     [2.068,.052,.966],[3.337,.043,.742],[4.597,.038,.692],[6.81,.031,.423],[9.027,.024,.566]]){
     ring(t+.004,hz*pitch*1.044,hz*pitch,gain*timbre,duration*(smith?1.189:.878),.039);
   }
   this.hiss(t,.337*power,1141,.172,x,'lowpass');
   this.hiss(t+.007,.199*power,4541,.134,x);
   this.tap(t,.434*power,.613,x);
   this.hiss(t+.124,.112*power,2486,.704,x);
   this.hiss(t+.282,.156*power,819,.939,x*.703);
   if(smith)this.bell(t+.106,hz*1.496,.179*power,-x*.637);
 }
 inTheMill(t,i,notes,side){
   const offset=i*beat;
   for(let j=0;j<5;j++){
     const smith=j===4,hit=smith?smithBeat:presses[j][4],x=smith?-.38:j%2?.724:-.687;
     const record=smith?[.517,.901,1,.526,.151]:
       [[.537,1,.286],[.526,.986,.269],[.428,.938,.242],[.329,.817,.361]][j];
     // Index the nearest turn of the cam. The grid schedules the ram,
     // but contact with the workpiece can fall between notes.
     const n=floor((offset-hit)/cycle+.5);
     if(n<0||n>=record.length)continue;
     const delay=hit+cycle*n-offset,vol=record[n];
     const hz=smith?[293.66,392,329.628,440,293.66][n]:[146.83,220,174.614,246.94][j];
     if(delay>=beat&&delay<beat*2){
       this.hiss(t+delay-.298,.072*vol,1148,.397,x);
       this.glide(t+delay-.261,.233,[hz*.71,hz*.69,hz*.46,hz*.353],.039*vol,x,x*.917,'signal');
     }else if(delay>=0&&delay<beat)this.hammer(t+delay,hz,vol,x,smith);
   }
   // The hydraulic door rack accelerates, then eases into its end stops.
   if(i===54){
     this.glide(t+.093,2.446,[67,117,128,146,162,131,115,73],.066,-.269,.431,'signal');
     this.hiss(t+.088,.171,1342,2.118,.492);
     this.hiss(t+.198,.136,1187,2.195,-.514);
     for(let j=0;j<13;j++)this.tap(t+.251+j*.152,.144+.05*(j%2),1.36+.169*sin(j),j%2?.519:-.496);
   }
   if(i===58)this.bell(t+.236,493.883,.584,.312);
   if(i===61)this.hammer(t+.241,164.81,.583,-.15);
   if(i===2||i===68){
     this.glide(t,.886,[183,202,220,221,219,213,199,168],.071,-.67,-.417,'horn');
     this.glide(t+.039,.948,[264,305,331,330,329,312,262],.037,-.619,-.357,'pipe');
     this.hiss(t+.03,.094,2237,.987,-.622);
   }
   if(i===18||i===42||i===48)return;
   if(i%8===0)this.note(notes[0]+12,t,.075,1.71,'horn',side);
   if(i%8===3||i%8===6)this.note(notes[i%8===3?2:3],t,.056,.845,'box',-side);
 }
 // Two offset tones beat against each other as the field tightens.
 // The high, sand-like component sweeps from the left bank to the right.
 // A diffuse stereo shower comes from the same roof loop as the city.
 // The much lower crosswind, whistling wires and individual rolls are
 // separate voices. The low voices stop when the train leaves the cloud.
 stormSound(state,t){
   const here=inSquall(state.world)&&state.high<.996;
   if(!here){
     if(this.updraft){
       for(let [source,g] of this.updraft){automate(g,0,t,.054);source.stop(t+.293)}
       this.updraft=null;
     }
     return;
   }
   const c=this.ctx;
   if(!this.updraft){
     this.updraft=[];
     for(let side of [-1,1]){
       for(let i=0;i<3;i++){
         const gain=gainNode(c,pan(c,this.motion,side*(i===1?.671:.443)),0);
         const f=toneFilter(c,gain,i===0?'lowpass':'bandpass',i===0?240:i===1?1500:420,i===2?7.92:.63);
         const loop=noiseSource(c,this.airBuffer,f,t,.625+.122*i+side*.075,true,1.46+side*.538+i*.744);
         this.updraft.push([loop,gain.gain,f.frequency,side,i]);
       }
     }
   }
   const a=state.age,air=wind(a),wet=rainfall(a);
   const vortex=windowed(4.811,8.82,10.961,13.336,a);
   for(let [source,g,f,side,i] of this.updraft){
     const eddy=.535+.274*sin(2.972*a+side*1.262)+.146*sin(4.842*a+.855*side);
     const growl=vortex*(side===-1?1.617:.759);
     const amp=i===0?.129+.108*air+.169*growl:
       i===1?.012+.027*eddy+.021*air:.014+.022*growl+.032*eddy*air;
     const hz=i===0?192+69*eddy-57*vortex:
       i===1?1097+924*eddy+137*air:316+71*eddy+air*109-141*vortex;
     automate(g,wet*amp,t,.096);automate(f,hz,t,.091);
   }
 }
 // The same discharge records that locate the visible contacts time the
 // sound. An initial dry snap gives way to several lower, wider reflections.
 stormScore(when,tick){
   const c=this.ctx,start=tick*beat;
   for(let j=0;j<strikes.length;j++){
     const [at,s,x,y,bend,kind,power,bell]=strikes[j];
     if(at<start-.0001||at>=start+beat-.0001)continue;
     const k=hash(j,421),range= Math.hypot(x-6.,y-6.,s-galeAt(at)+13);
     const delay=range/336;
     const t=when+at-start+delay;
     const strength=power*(1.142-.714*smooth(24,157,range));
     const side=clamp(x/(19+.59*range),-.821,.821);
     const report=(offset,end,f0,f1,a,attack,panX,q,type='lowpass')=>{
       const p=t+offset;
       const g=gainNode(c,pan(c,this.motion,panX),0);
       const f=toneFilter(c,g,type,f0,q);
       f.frequency.setValueAtTime(f0,p);
       f.frequency.exponentialRampToValueAtTime(f1,p+end*.79);
       const gain=g.gain;
       gain.setValueAtTime(0,p);gain.linearRampToValueAtTime(strength*a,p+attack);
       gain.exponentialRampToValueAtTime(.001,p+end);
       const source=noiseSource(c,this.airBuffer,f,p,.558+.48*k,true,mod(offset*4.67+at,3.617));
       source.stop(p+end+.052);
     };
     report(0,.151+k*.196,3010+1644*k,392,.33,.0027,side,.791,'bandpass');
     report(.008,.626,1316+214*k,97,.692,.018,side*.873,.661);
     report(.027,1.527+.464*k,191+67*k,51,2.369,.054,side*.566,1.061);
     report(.107+.216*k,1.561,321,71,.921,.123,-side*.853,.917);
     report(.337+.387*k,2.413,129,49,1.184,.143,.668*sin(j*1.26),1.284);
     for(let i=0;i<4;i++){
       const a=hash(j,i,26),r=hash(j,i,29);
       report(.043+.181*i+a*.196,.537+.381*a,142+543*r,81,.529*(1-i*.12),.018+a*.044,side-.12*i,.917);
     }
     if(bell)this.bell(t+.136,bell,.893*strength,side);
   }
   if(tick===71||tick===74||tick===76||tick===77||tick===79){
     this.hiss(when+.142,.089,2990,.483,tick%2?.387:-.551);
     this.note([81,83,88,90,93][[71,74,76,77,79].indexOf(tick)],when+.16,.037,1.36,'box',tick%2?.366:-.547);
   }
   if(tick===35||tick===49){
     this.glide(when+.057,.638,[296,462,518,518,422,378],.083,-.621,.327,'pipe');
     this.glide(when+.431,.436,[376,549,587,559,482],.069,-.427,.21,'pipe');
   }
   if(tick===27||tick===33||tick===60)this.hiss(when,.254,771,2.56,-.647);
 }
 fieldSound(state,t){
   const c=this.ctx;
   if(!inDunes(state.world)||state.high>.988){
     if(this.carrier){
       for(let [source,g] of this.carrier){automate(g,0,t,.053);source.stop(t+.334)}
       this.carrier=null;
     }
     return;
   }
   if(!this.carrier){
     this.carrier=[];
     for(let side of [-1,1]){
       const wire=gainNode(c,pan(c,this.motion,.432*side),0);
       const signal=c.createOscillator();
       signal.frequency.value=110;
       signal.setPeriodicWave(this.waves.mist);signal.connect(wire);signal.start(t);
       this.carrier.push([signal,wire.gain,signal.frequency,side,true]);
       const grains=gainNode(c,pan(c,this.motion,.74*side),0);
       const f=toneFilter(c,grains,'bandpass',1320,2.373);
       const breeze=noiseSource(c,this.airBuffer,f,t,.932+.15*side,true,1.119+.484*side);
       this.carrier.push([breeze,grains.gain,f.frequency,side,false]);
     }
   }
   const age=state.age,mask=windowed(-2.394,-.057,22.714,25.2,age);
   const cut=1-windowed(13.381,13.598,14.451,15.242,age)*.868;
   for(const [source,g,f,side,tone] of this.carrier){
     const u=localTime(age,meridian(side*16,-state.s));
     const a=front(u),k=swell(u),q=induction(u);
     const gust=windowed(4.091,5.027,5.361,5.979,u);
     const amp=tone?.012+.012*k+.043*a+.011*q:.021+.119*a+.047*q+.124*gust;
     const hz=tone?110+36.82*k+34.19*a-27.69*gust+side*(.38+2.29*a+.388*sin(age*4.163)):
       650+3316*a+1237*q+986*gust+117*cos(4.423*age+side);
     automate(g,mask*amp*cut,t,.081);
     automate(f,hz,t,.053);
   }
 }
 receiverCall(t,x,loud=1){
   this.glide(t,.152,[924.98,1318.51,1480,1479.2,1174.66],.039*loud,x,x+.113,'wire');
   this.glide(t+.171,.218,[880,1174.66,986.87,989.64,878.92],.037*loud,x+.128,x+.03,'pipe');
   this.hiss(t+.086,.057*loud,3626,.331,x);
   this.note(88,t+.294,.041*loud,1.137,'box',x);
 }
 magnetosphere(t,i,n,side){
   // Ejection, lock and liquefaction, one set per field reversal.
   if(i===2||i===30||i===58){
     this.glide(t,.867,[73.416,98,147.14,196.02,220,293.66],.066,-.698,.562,'pulse');
     this.glide(t+.12,1.133,[97.91,146.83,294,391.998,440.1,435.261],.039,-.793,.751,'mist');
     this.hiss(t+.072,.139,2514,.891,-.378);
     for(let k=0;k<7;k++){
       const x=-.77+.231*k;
       this.note([62,69,76,81,86,88,93][k],t+.386+.078*k,.063,.913,'wire',x);
     }
   }
   if(i===11||i===39||i===68){
     this.glide(t+.082,1.126,[396,329.62,193.8,123.471,78.183,64.293],.064,-.467,.553,'ooh');
     this.hiss(t,.132,1862,1.214,.314);
     for(let k=0;k<5;k++)this.droplet(t+.062+.142*k,523.25-k*68.46,-.647+.267*k,.054);
   }
   if(i===16||i===20||i===25||i===41||i===51||i===54||i===72){
     this.receiverCall(t+.116,i===25?.487:-.462,i===41?.6:.94);
   }
   if(i===39||i===41){
     const q=i===39?t:t+.11;
     this.glide(q,.428,[292.6,587.33,585.94,581.48,486.8],.088,.612,-.296,'pipe');
     this.glide(q+.131,.643,[146.83,293.66,290,266.18],.061,.536,-.369,'mist');
     this.note(86,q+.04,.079,1.038,'box',.613);
   }
   if(i===42){
     this.glide(t,.911,[67,88,115,140,146,293,586],.092,.13,.496,'pulse');
     this.glide(t+.149,.749,[118,124,212,288,330,392,494],.068,.559,.313,'wire');
   }
   if(i===45){
     this.hiss(t,.226,1181,1.569,.116,'lowpass');
     this.glide(t,.943,[512,237.2,98,73,61.73,54.64,48.8],.184,.592,-.617,'pulse');
     this.glide(t+.041,.674,[1318,718,493.883,330,246,164.81],.076,.489,-.693,'mist');
     this.hiss(t+.363,.146,2786,.471,-.482);
   }
   if(i===47)this.glide(t+.073,1.544,[123.471,110.09,96.114,87.71,70.443,59],.073,.449,-.669,'signal');
   if(i===50)this.glide(t+.159,1.015,[293.62,392,494,587.32,658,658,581.29],.068,-.522,-.713,'pipe');
   if(i<42||i>50){
     if(i%8===3)this.note(n[4]+12,t+.037,.072,2.391,'wire',side);
     if(i%8===7)this.note(n[3]+12,t,.057,1.283,'box',-side);
   }
 }
 millSound(state,t){
   const c=this.ctx;
   if(!inWorks(state.world)||state.high>.989){
     if(this.furnace){
       for(let [source,g] of this.furnace){
         automate(g,0,t,.047);source.stop(t+.296);
       }
       this.furnace=null;
     }
     return;
   }
   if(!this.furnace){
     this.furnace=[];
     for(let x of [-1,1])for(let [hz,rate,type] of [[236,.68,'lowpass'],[893,1.114,'bandpass'],[3591,1.32,'bandpass']]){
       const gate=gainNode(c,pan(c,this.motion,x*(hz>300?.663:.352)),0);
       const eq=toneFilter(c,gate,type,hz,.814);
       const source=noiseSource(c,this.airBuffer,eq,t,rate+x*.037,true,x>0?1.495:.571);
       this.furnace.push([source,gate.gain,eq.frequency,x,hz]);
     }
   }
   let {age,s}=state,near=[0,0];
   for(let [x,y,mark,yaw,size,beat,hold] of pours){
     let side=x<0?0:1,d=(mark-s-6)/24.018;
     near[side]+=tilt(age,beat,hold).flow/(1+d*d);
   }
   let level=windowed(-2.395,.149,21.45,24.579,age);
   let press=windowed(3.282,5.784,9.253,10.677,age)*(.5+.5*cos(10.472*age));
   for(let [src,g,f,x,hz] of this.furnace){
     let flow=near[x<0?0:1],power=hz<300?.183+.372*flow+.068*press:hz<1000?.031+.126*flow:.009+.064*flow;
     let flicker=1+.084*cos(age*4.523+x)+.111*sin(age*20.164+x)+.054*cos(age*23.47);
     automate(g,power*level*flicker,t,.082);
     automate(f,hz*(.83+.276*flow+.113*sin(age*2.191+x)),t,.093);
   }
 }
 waterworks(state,t){
   const c=this.ctx;
   if(!inSewer(state.world)||state.high>.988){
     if(this.river){
       for(let [src,g] of this.river){
         automate(g,0,t,.039);src.stop(t+.254);
       }
       this.river=null;
     }
     return;
   }
   if(!this.river){
     this.river=[];
     for(let s of [-1,1]){
       for(let [hz,speed,kind] of [[338,.674,'lowpass'],[2147,1.238,'bandpass']]){
         const amp=gainNode(c,pan(c,this.motion,s*(hz>500?.749:.397)),0);
         const eq=toneFilter(c,amp,kind,hz,.733);
         const noise=noiseSource(c,this.airBuffer,eq,t,speed+s*.018,true,s>0?.448:1.913);
         this.river.push([noise,amp.gain,eq.frequency,s,hz]);
       }
     }
   }
   const {age,s}=state;
   let on=windowed(-2.127,-.354,22.30,24.621,age);
   for(const [src,amp,f,x,hz] of this.river){
     const level=fallVolume(s-7.738,x);
     const pulse=(1.+.098*sin(4.917*age+x)+.048*sin(15.622*age));
     automate(amp,on*pulse*(hz<500?.104+.286*level:.021+.064*level),t,.108);
     automate(f,hz*(.821+.326*level+.048*sin(age*3.23)),t,.181);
   }
 }
 droplet(t,hz,pan,power){
   // Rising resonance of the air pocket followed by a quieter return
   // from the opposite wall.
   for(let j of [0,1]){
     let d=j===0?.089:.117,p=pan*(j?-1:1);
     this.glide(t+.173*j,d,[hz*.678,hz,hz*1.481,hz*1.724],power*(j?.229:1),p,.88*p,'box');
   }
 }
 luceReply(t,x=-.441){
   // A little rising major sixth with an airy throat underneath. Luce
   // gets the answering phrase when the passenger rings the handbell.
   this.glide(t,.443,[298,326,369,438,466,436,397],.137,x,x+.153,'ooh');
   this.glide(t+.037,.329,[154,167,184,221,218],.067,x,x+.124,'mist');
   this.glide(t+.422,.692,[347,391,553,594,582,589,574,495],.135,x+.117,x-.08,'pipe');
   this.note(86,t+.656,.086,2.046,'box',x);
   for(let i=0;i<4;i++)this.droplet(t+.712+.115*i,[554,660,830,987][i],x+.241*i,.067-i*.005);
 }
 regatta(t,i){
   // The three bells swing out of phase, ringing across the canal
   // from left to right. Their last two notes return high in the air.
   if(i===10)this.bell(t+.129,329.628,.627,-.529);
   if(i===13)this.bell(t+.134,659.255,.811,.664);
   if(i===16)this.bell(t+.138,369.994,.923,-.69);
   if(i===19)this.bell(t+.116,739.989,.932,.61);
   if(i===21){this.bell(t+.009,293.665,1.121,.087);this.bell(t+.037,587.33,.572,-.318);}
   if(i===24)this.bell(t+.132,440,.564,-.291);
   if(i===2||i===26){
     let p=i===2?-.779:.551;
     this.glide(t,i===2?.457:.374,[940,1066,1403,1382,1293,1106,822],.023,p,p*.69);
     this.glide(t+.081,.421,[1886,2628,2778,2306,1598],.009,p,p*.673);
   }
   // A low bow wave, the hiss of spray and several short spatter echoes.
   if(i===30||i===40||i===42||i===60||i===70){
     let x=i===30||i===60?-.794:.873,volume=i===40?.48:1;
     let at=t+(i===42?.186:i===30?.103:.021);
     this.hiss(at,.519*volume,341,1.68,x,'lowpass');
     this.hiss(at+.081,.171*volume,1327,1.313,x*.719);
     this.hiss(at+.283,.129*volume,3399,1.758,x*.887);
     for(let k=0;k<8;k++){
       let g=hash(i,k);
       this.hiss(at+.093+.123*k,volume*(.06+.128*g),518+659*g,.206+g*.302,x*(.569+.495*g));
     }
   }
   if(i===31){
     this.glide(t+.094,1.285,[127,146,185,224,283,298,295,277,204],.114,-.788,.518,'ooh');
     this.glide(t+.427,.981,[342,440,578,579,551,395],.067,-.46,.739,'pipe');
   }
   if(i===44){
     this.glide(t,.838,[162,186,247,301,295,261,221],.082,.649,-.261,'mist');
     this.note(81,t+.537,.069,1.79,'box',-.247);
   }
   if(i===48){
     this.glide(t+.02,.566,[268,288,331,372,323,293],.113,-.371,-.417,'ooh');
     this.glide(t+.548,.668,[300,354,438,494,491,493,417],.101,-.528,-.268,'pipe');
     this.droplet(t+.993,830,-.43,.059);
   }
   if(i===74)this.bell(t,440,.385,.163);
   if(i===77)this.bell(t,587.33,.29,-.398);
   // Water from the millrace spreads to a wide bed as the train passes.
   if(i===59||i===65){
     const c=this.ctx;
     for(let k of [0,1]){
       const second=i===65,side=k?-.79:-.37;
       const a=gainNode(c,pan(c,this.motion,side),0);
       const f=toneFilter(c,a,k?'bandpass':'lowpass',k?3282:714,.563);
       const wave=noiseSource(c,this.airBuffer,f,t,1.037,true,k);
       a.gain.setValueAtTime(0,t);
       a.gain.linearRampToValueAtTime((k?.044:.142)*(second?1:.412),t+(second?.857:1.674));
       a.gain.linearRampToValueAtTime(k?.026:.078,t+1.915);
       a.gain.linearRampToValueAtTime(0,t+2.996);
       wave.stop(t+3.015);
     }
   }
 }
 baronReply(t){
   this.glide(t,.328,[84.1,141.38,146.83,138,104],.104,-.63,-.39,'reed');
   this.glide(t+.374,.541,[101,168,174,185,193,196,127],.077,-.58,-.369,'reed');
   for(let j=0;j<3;j++)this.droplet(t+.626+j*.104,[494,586,739][j],-.463,.096-j*.011);
 }
 tugReply(t){
   for(let [k,long] of [[0,.231],[.294,.422]]){
     this.glide(t+k,long,[531,657,661,657,589],.062,-.468,-.702,'pipe');
     this.glide(t+k+.011,long,[778,977,989,983,964],.021,-.514,-.739,'mist');
     this.hiss(t+k,.081,2931,long,-.511);
   }
 }
 underCity(t,i,n,pan){
   let beat=i%8;
   // A heel-and-toe bass part on the narrow waters and a little concertina
   // at the quay. The steam launch and the Baron have short answering calls.
   if(i<32||i>=51&&i<68){
     if(beat%4===0){
       this.note(beat===0?n[0]:n[1]-12,t+.019,.128,.74,'reed',-.076);
     }else if(beat%4===2){
       for(let j of [2,3]){
         let pitch=midi(n[j]);
         this.glide(t+.017*j,.176,[pitch*.978,pitch,pitch,pitch*.991],.037,j===2?-.347:.421,pan,'reed');
       }
     }
   }
   if((beat===1||beat===4||beat===7)&&i<73){
     let pitch=midi(n[beat===1?2:4]+12);
     this.droplet(t+hash(i,105)*.168,pitch,pan<0?-.773:.767,.071);
   }
   if(i===1||i===5)this.bell(t+.026,493.883,.257,-.517);
   if(i===6)this.tugReply(t+.091);
   if(i===14||i===15||i===54){
     this.glide(t+.047,.144,[417,659,621,447],.038,-.637,-.51,'reed');
   }
   if(i>=18&&i<=30){
     let side=i%2===0?-.623:.693,p=smooth(17,23,i)*smooth(32,28,i);
     this.tap(t+.045,.137*p,.469,side);
     this.tap(t+.143,.151*p,1.632,side*.84);
     this.hiss(t+.092,.151*p,778,.513,side,'lowpass');
     if(i%4===1)this.glide(t,.379,[87,130,117,85],.039,side,side*.67,'signal');
   }
   if(i===31||i===49){
     this.hiss(t+.073,.221,622,1.081,-.476,'lowpass');
     this.hiss(t+.135,.123,1620,.837,-.71);
   }
   if(i===35)this.baronReply(t+.024);
   if(i>=46&&i<=49){
     this.droplet(t,midi(n[3]+12),-.571,.089);
     this.droplet(t+.125,midi(n[5]+12),-.471,.062);
   }
   if(i>=53&&i<66){
     if(i%2===1){
       this.tap(t+.013,.127,.574,pan);
       this.tap(t+.143,.078,2.164,-pan);
     }
     if(i===54||i===60||i===61)this.hiss(t,.143,2722,.711,pan);
     if(i===58||i===62)this.bell(t+.038,i===58?329.63:493.883,.413,i===58?.417:-.395);
     if(i===59)this.glide(t,1.838,[69,84,99,102,97,74],.042,-.422,.49,'reed');
   }
   if(i===66||i===67)this.tap(t,.22,i===66?.388:.631,pan);
   if(i===76)this.bell(t+.126,246.941,.387,-.488);
 }
 // Two filtered streams follow the listener past the actual ledges.
 // Their sources fade out and stop when the scenery leaves the stage.
 waterfallSound({s,high,world,whitewater},t,inside){
   const alpine=inMountain(world);
   const active=(whitewater||alpine||inVale(world))&&high<.991;
   if(!active){
     if(this.brooks){
       for(const layer of this.brooks){
         automate(layer.gain,0,t,.094);
         layer.rumble.stop(t+.62);layer.hiss.stop(t+.62);
       }
       this.brooks=null;
     }
     return;
   }
   if(!this.brooks){
     const c=this.ctx;
     this.brooks=[-1,1].map(k=>{
       const bus=gainNode(c,pan(c,this.motion,k*.734),0);
       const low=toneFilter(c,bus,'lowpass',721,.637);
       const high=toneFilter(c,gainNode(c,bus,.231),'bandpass',3729,.79);
       const rumble=noiseSource(c,this.airBuffer,low,t,1.024+.18*k,true,.697+.472*k);
       const hiss=noiseSource(c,this.airBuffer,high,t,1.419+.216*k,true,.952-.181*k);
       return {gain:bus.gain,rumble,hiss,low};
     });
   }
   const level=whitewater||(alpine?fallsLevel(s):[0,0]);
   if(!alpine&&!whitewater)for(const [x,d,h,width] of spills){
     const delta=(.956*s-9)-d;
     const strength=clamp(width/12,.64,1.3)/(1+delta*delta*.0032);
     level[x<=0?0:1]+=strength;
   }
   this.brooks.forEach(({gain,low},i)=>{
     const rush=min(1,level[i]);
     automate(gain,(.021+.156*rush)*(1-inside*.89)*(1-high),t,.135);
     automate(low.frequency,417+1391*rush,t,.097);
   });
 }
 wildlife(t,id,i,n,pan){
   const k=i%8,j=floor(i/8),side=.66*sin(j*2.499)+pan*.19;
   if(id===6){
     if(i%16===3||i%16===5){
       const hz=midi(n[2]+12);
       this.glide(t,.39,[hz*.681,hz*1.78,hz*1.13],.042,side,.29);
       this.tap(t+.01,.054,1.775,side);
     }
   }else if(id===7){
     if(k===1||k===5||k===6)this.note(n[k===6?2:4]+(k===1?7:0),t,.072,.76,'box',k===5?-.572:.591);
     if(i%16===7)this.tap(t+.076,.079,3.74,side);
   }else if(id===8){
     if(i%16===4||i%16===10){
       let hz=midi(n[1]+12);
       this.glide(t,1.442,[hz*.814,hz*1.501,hz,hz*1.123],.046,side,.42);
       this.hiss(t,.046,1972,1.812,side);
     }
   }else if(id===9){
     if(i%24===5){
       let hz=midi(n[1]-12);
       this.glide(t,2.45,[hz*.46,hz,hz*.663,hz*.5],.087,side,.511);
       this.hiss(t,.089,421,2.501,-side);
     }
     if(k===7)this.note(n[1]-12,t,.066,1.561,'pipe',side);
   }else if(id===10){
     if(k===2||k===5){
       this.note(n[k===2?2:4],t+.085,.098,.726,'harp',-side);
       this.note(n[k===2?4:5],t+.167,.07,1.26,'box',side);
     }
   }else if(id===11){
     const z=choirKeys[k];
     this.note(n[z]+12,t,.074,1.777,'box',sin(i*1.57)*.74);
     if(!k)this.note(n[1],t,.086,2.928,'pipe',side);
   }else if(id===13){
     if(k===0||k===5)this.note(n[k===0?2:4]+12,t+.143,.073,2.896,'box',k===0?.581:-.583);
     if(k===6&&i%16===6)this.note(n[5]+12,t+.129,.046,2.616,'box',side);
     // Two rounded, pitched breaths bounce off the opposite ice wall.
     if(i===28||i===32){
       const long=i===28,len=long?1.164:.869,at=t+(long?.136:.184);
       const voice=long?[95,124,157,146,148,158,199,220,201,163,125]:[164,201,224,219,187,151,147,142,109];
       this.glide(at,len,voice,long?.154:.132,-.301,-.608,'ooh');
       this.glide(at+.021,len*.98,voice.map(x=>x*.502),.096,-.28,-.527,'mist');
       this.glide(at+.282,len,voice,.043,.635,.284,'pipe');
       this.hiss(at,.077,741,.794,-.47);
     }
     if(i===31||i===34||i===37){
       const notes=i===31?[81,86,88]:i===34?[78,81,85]:[76,81,86];
       for(let j=0;j<3;j++)this.note(notes[j],t+.071*j,.071-.012*j,1.776,'box',-.551+.466*j);
     }
     if(i===58)this.note(n[1],t+.062,.093,3.593,'pipe',-.239);
   }else if(id===seafloor){
     // The calf answers a long, low call as the pair crosses overhead.
     if(i===1){
       const call=[68,82,119,146,148,147,168,195,189,146,110,98];
       this.glide(t,3.18,call,.131,-.61,.75,'ooh');
       this.glide(t+.15,3.01,call.map(h=>h*.503),.093,-.59,.61,'mist');
       this.glide(t+1.31,1.7,[146,164,221,293,332,329,294,220,165],.073,-.75,.28,'ooh');
     }
     // The arch opens on the city, then the rays pass overhead.
     if(i===23||i===39){
       for(const [j,k] of [1,2,3,4,5,2,3,4,5].entries()){
         this.note(n[k]+(j<5?12:24),t+j*.076,.059,2.08,'harp',.68-j*.17);
       }
     }
     if(i===20||i===65||i===72){
       const hz=midi(n[1]-12);
       this.glide(t,2.67,[hz*.83,hz,hz*1.48,hz*1.51,hz*1.45,hz],.082,-.67,.49,'mist');
       this.glide(t+.23,1.95,[hz*2,hz*2.96,hz*3,hz*2.97,hz*2.28],.039,-.53,.28,'ooh');
     }
     if(k===1||k===2||k===5){
       const hz=midi(n[k===1?1:k===2?3:5]+12);
       this.droplet(t+.13*hash(i,472),hz,side,.042);
       if(k===2)this.droplet(t+.142,hz*1.5,side*.83,.028);
     }
     if(k===0||k===6)this.note(n[k===0?4:2]+12,t+.05,.066,2.34,'box',-side);
     if(i===55||i===59)this.bell(t+.09,i===55?293.665:369.995,.46,-.69);
     if(i===76||i===78){
       const side=i===76?-1:1;
       for(let j=0;j<5;j++)this.droplet(t+j*.096,midi(n[j+1]+12),side*(.77-.081*j),.047);
     }
   }else if(id===20){
     // Interlocking plucked steps answer the rider across the terraces.
     const cavern=j>=2&&j<=3,step=[2,3,4,5,3,2,4,3][k];
     const peak=n[step]+(k===3||k===6?24:12);
     this.note(peak,t+.018,cavern?.091:.053,cavern?1.489:.426,'box',side);
     if(k===1||k===5||cavern)this.note(n[step]+12,t+.166,.035,.469,'harp',-side);
     if(k%2===0&&j<9)this.note(n[[1,2,3,2][k/2]]+12,t+.091,.023,.238,'chip',-.4*side);
     if(i>=60&&i<=69){
       this.tap(t+.136,.125,.668,-.714);
       this.tap(t+.223,.066,1.513,-.467);
     }
     if(i===38||i===43||i===49){
       this.glide(t+.042,.483,[371,554,605,608,587,475],.052,-.434,-.624,'pipe');
     }
   }else if(id===18){
     this.magnetosphere(t,i,n,pan);
   }else if(id===17){
     this.inTheMill(t,i,n,pan);
   }else if(id===16){
     this.underCity(t,i,n,pan);
   }else if(id===15){
     this.atMeridian(t,i,n,pan);
   }else if(id===14){
     if(i===37)this.foghorn(t+.266);
     const under=boreAt(i*5.4-12.138,6,8,2.3);
     if(under>.3&&k%2===0){
       this.tap(t+.045,.137*under,.643,-.736);
       this.tap(t+.151,.091*under,1.762,.782);
     }
     if(i===17||i===24||i===48||i===72)this.petrel(t,i);
     if(i===14||i===49||i===71)this.note(n[2]+7,t+.065,.062,3.219,'box',-.677);
     if(i===13||i===46||i===70)this.note(n[1],t+.182,.084,3.714,'pipe',.435);
   }
 }
 step(q,when){
   const i=mod(q,120),bar=floor(i/8),j=i%8,leg=floor(q/120),id=biomeAt(leg),air=bar>=10;
   if(id===piano&&!air){
     for(const {pitch,gain,duration,delay} of duet[i])pianoNote(this,pitch,when+delay,gain,duration);
     return;
   }
   const orbit=i>=90&&i<108;
   const chord=air?airChart[bar-10]:chart[id][bar],notes=chords[chord];
   if(id===laundry&&!air||i>=112&&inLaundry(leg+1)){
     laundryScore(this,air?i-120:i,when,notes);
     return;
   }
   if(id===canyon&&!air||i>=112&&inCanyon(leg+1)){
     canyonScore(this,air?i-120:i,when,notes,floor((air?leg+1:leg)/circuit)%2);return;
   }
   if(id===petri&&!air||i>=112&&inPetri(leg+1)){
     petriScore(this,air?i-120:i,when,notes,floor((air?leg+1:leg)/circuit)%2);return;
   }
   if(id===lanterns&&!air||i>=112&&inLanterns(leg+1)){
     lanternScore(this,air?i-120:i,when,notes,floor((air?leg+1:leg)/circuit)%2);return;
   }
   if(id===skywhale&&!air||i>=112&&inSkywhale(leg+1)){
     whaleScore(this,air?i-120:i,when,notes,floor((air?leg+1:leg)/circuit)%2);return;
   }
   if(id===arcade&&!air||i>=111&&inArcade(leg+1)){
     arcadeScore(this,air?i-120:i,when,notes,floor((air?leg+1:leg)/circuit)%2);return;
   }
   if(id===mountain&&!air||i>=112&&inMountain(leg+1)){
     mountainScore(this,air?i-120:i,when,notes);return;
   }
   if(id===magitech&&!air||i>=112&&inMagitech(leg+1)){
     muralScore(this,air?i-120:i,when,notes,floor((air?leg+1:leg)/circuit)%2);return;
   }
   if(id===library&&!air||i>=112&&inLibrary(leg+1)){
     libraryScore(this,air?i-120:i,when,notes);
     return;
   }
   if(id===oilfield&&!air||i>=112&&inOilfield(leg+1)){
     oilScore(this,air?i-120:i,when,notes);
     return;
   }
   if(id===caverns&&!air||i>=112&&inCaverns(leg+1)){
     cavernScore(this,air?i-120:i,when,notes);
     return;
   }
   if(id===jungle&&!air||i>=112&&inJungle(leg+1)){
     jungleScore(this,air?i-120:i,when,notes);
     return;
   }
   if(id===junction&&!air||i>=112&&inJunction(leg+1)){
     junctionScore(this,air?i-120:i,when,notes,air?leg+1:leg);
     return;
   }
   if(id===moon&&!air||i>=112&&inMoon(leg+1)){
     lunarScore(this,air?i-120:i,when,notes);
     return;
   }
   if(id===sun&&!air||i>=112&&inSun(leg+1)){
     solarScore(this,air?i-120:i,when,notes);
     return;
   }
   if(id===embers&&!air||i>=112&&inEmbers(leg+1)){
     embersScore(this,air?i-120:i,when,notes,this.ashes);
     return;
   }
   if(id===castle&&!air){
     castleScore(this,i,when,notes,this.siege);
     return;
   }
   if(id===maw&&!air){
     mawScore(this,i,when,notes);
     return;
   }
   if(id===rumble&&!air){
     riftScore(this,i,when,notes);
     return;
   }
   if(i>112&&inRumble(leg+1))riftScore(this,i-120,when,notes);
   const level=air?.81:1,pan=(hash(q,203)-.5)*.873;
   const passage=orbit?encounter(leg):-1;
   if(orbit)this.passage(when,i,passage,notes);
   if((i===89&&id===seafloor)||(i===109&&inReef(leg+1))){
     this.hiss(when,.22,440,.82,-.39,'lowpass');
     this.hiss(when+.14,.14,1503,.64,.37);
   }
   if(id===19&&i<=84)this.stormScore(when,i);
   if(i>109&&inSquall(leg+1))this.stormScore(when,i-120);
   if(id===0&&!air)this.regatta(when,i);
   if(id===12&&!air)this.skyline(when,i,notes,pan);
   else if(id>=6&&!air)this.wildlife(when,id,i,notes,pan);
   if(j===0){
     this.note(notes[0],when,.084,3.49,'pad',-.127);
     for(let z=1;z<=4;z++)this.note(notes[z],when+.028*z,.0325*level,3.75,'pad',z%2?.45:-.44,z%2?3.4:-4);
   }
   if(!air||i>109){
     const amplitude=(i>75?.29:.937)*(id===seafloor&&!air?.39:1);
     if(i%4===0){
       this.tap(when,.148*amplitude,.892,-.27);
       this.tap(when+.106,.099*amplitude,1.23,.22);
     }else if(i%4===2){
       this.tap(when,.105*amplitude,.969,.23);
       this.tap(when+.128,.067*amplitude,1.063,-.21);
     }
     if(i<65)this.hiss(when,.035+.019*(j%2),1160+131*pan,.31,pan);
   }
   // A double curtain click at each exposure, the ticket punch, and a
   // softer buckle when the observer lowers their goggles.
   if(i===(leg===0?8:23)||i===44||i===97){
     const vol=orbit?.69:1;
     this.tap(when-.006,.118*vol,2.616,.366);
     this.hiss(when+.012,.109*vol,3950,.109,.341);
     this.tap(when+.068,.097*vol,3.175,.366);
   }
   if(i===21){
     this.tap(when+.028,.089,2.126,-.098);
     this.tap(when+.089,.052,2.883,-.146);
   }
   if(i===71||(leg&&i===5))this.tap(when+.014,.124,3.54,-.437);
   if(i===55&&id!==0&&id!==18&&id!==seafloor)this.whistle(when,false);
   if((id===0||id===4)&&(i===9||i===34||i===53))this.birdsong(when,pan>.0?.71:-.63);
   if(id===3&&(i===7||i===38))this.note(86,when,.074,3.74,'box',pan*.9);
   if(i===(id===18?64:58)&&id!==seafloor)this.whistle(when,true);
   if(i===78||i===111)this.hiss(when,.271,370,1.31,.16,'lowpass');
   if(i===73||i===74||i===75){
     this.note([81,85,90][i-73],when,.054,2.67,'box',pan);
   }
   const arp=orbit?crossingArps[passage]:air?crossingArps[0]:[1,3,2,4,3,2,4,5];
   if((!air&&j!==3&&j!==7)||air){
     let n=notes[arp[j]]+(air?12:0);
     let loud=(.092+.021*(j%4===0))*(air?1.09:1);
     if(orbit)loud*=passage===fold?.61-.53*sin((i-90)*TAU/36):.626;
     const plucked=passage===flotilla||passage===umbra||passage===express;
     if(id===12&&!air){
       this.note(n+12,when+.006,loud*.696,.988,'wire',pan,4);
       if(j%2===0)this.note(n,when+.162,loud*.477,.716,'wire',-pan,-3);
     }else this.note(n,when+.006,loud,air?2.92:1.87,(air||id===3||id===13)&&!plucked?'box':'harp',pan);
   }
   if(!air&&bar<8&&(id!==18||i<38||i>53)){
     for(let [at,n,duration] of melodies[chord])if(j===at){
       const high=(id===2||id===3||id===4||id===8||id===11)?12:0;
       const style=id===12?'mist':id===2||id===3||id===7||id===11||id===13?'box':id===4||id===6||id===10?'harp':'pipe';
       this.note(n+high,when+.022,style==='pipe'?.073:.094,.49+duration*.337,style,.169);
       if(j===0&&id===0)this.note(n+12,when+.031,.036,2.48,'box',-.294);
     }
   }
   if(air&&!orbit&&j%2===1)this.note(notes[4]+12+(j===7?12:0),when+.111,.058,3.61,'box',-.67*pan);
 }
 // Trigger the sounds from the physical travelling positions. This also
 // runs backwards, so a lock releases at the start of the return stroke.
 mechanics(cam,t){
   const last=this.lastCam;
   if(last===cam)return;
   this.lastCam=cam;
   const reverse=last>cam;
   const crossed=x=>reverse?cam<=x&&last>x:cam>=x&&last<x;
   const c=this.ctx;
   const metal=(s,vol,pitch,side)=>noiseSource(c,this.catch,gainNode(c,pan(c,this.motion,side),vol),t+s,pitch);
   if(last!==undefined&&Math.abs(cam-last)<.14){
     if(crossed(.082)||crossed(1.014)){
       metal(.006,.202,.711,-.363);metal(.053,.168,.814,.407);
       this.hiss(t,.072,1623,.442,.305);
     }
     // The runner wheels take each rib through the rack.
     for(let i=0;i<12;i++){
       if(crossed(1.392+i*.161))metal(.012,i%3===0?.073:.049,1.645+.185*(i%3),i%2?.353:-.389);
     }
     if(crossed(2.404)||crossed(2.909)||crossed(3.028))metal(.011,.093,1.041,-.108);
     if(crossed(3.305)||crossed(4.027)){
       metal(.007,.224,.825,.315);
       this.tap(t+.026,.184,.78,-.234);
       this.hiss(t,.077,976,.434,-.135);
     }
     if(crossed(4.854))metal(.013,.115,.943,-.209);
     if(crossed(5.069)){
       this.tap(t+.007,.369,.574,-.067);
       metal(.027,.274,.644,.083);
       if(!reverse)this.hiss(t,.219,1943,.712,.137);
     }
     if(crossed(5.251)||crossed(5.396)||crossed(5.51))metal(.008,.097,1.338,-.138);
     if(crossed(5.624)){
       metal(.003,.344,.869,.185);metal(.052,.231,.725,-.186);
       this.tap(t+.061,.291,.694,.013);
       if(reverse)this.hiss(t,.213,1849,.793,-.056);
       else this.note(90,t+.047,.061,1.2,'box',.127);
     }
   }
   const pod=windowed(.064,.334,.848,1.028,cam);
   const rack=windowed(.716,1.56,2.806,3.323,cam);
   const slide=windowed(3.352,3.581,3.833,4.038,cam);
   const fold=windowed(4.065,4.396,4.858,5.075,cam);
   const bolt=windowed(5.113,5.208,5.5,5.631,cam);
   let speed=pod*.514+rack*.736+slide*.879+fold*.631+bolt*.318;
   const pitch=(reverse?108:79)+speed*129+14*sin(cam*4.04)+2.73*sin(cam*34.1);
   automate(this.reducer.frequency,pitch,t,.032);
   automate(this.gears.gain,.037*speed*(1+.157*sin(cam*66.4)),t,.026);
   automate(this.pump.gain,.054*pod+.059*rack+.113*slide+.139*fold+.05*bolt,t,.032);
   automate(this.air.frequency,476+1361*speed+173*sin(cam*6.04),t,.036);
 }
 playKey(pitch){
   const c=this.ctx;
   if(this.enabled&&this.active&&c?.state==='running')pianoNote(this,pitch,c.currentTime+.009,.98,1.18);
 }
 greeting(cat,voice,side,hail){
   const c=this.ctx;
   if(!this.enabled||!this.active||!c||c.state!=='running')return;
   const t=c.currentTime+.012;
   const local=mod(this.elapsed+4,36)-4;
   if(!cat&&inLaundry(floor((this.elapsed+4)/36))&&local<24.38){
     laundryReply(this,t);return;
   }
   if(!cat&&inCanyon(floor((this.elapsed+4)/36))&&atRiver(local)){
     canyonWhistle(this,t,local);return;
   }
   if(!cat&&inPetri(floor((this.elapsed+4)/36))&&inDrop(local)){
     petriReply(this,t);return;
   }
   if(!cat&&inLanterns(floor((this.elapsed+4)/36))&&canWave(local)){
     lanternReply(this,t);return;
   }
   if(!cat&&inSkywhale(floor((this.elapsed+4)/36))&&withinEarshot(local)){
     whaleReply(this,t,local);return;
   }
   if(!cat&&inArcade(floor((this.elapsed+4)/36))&&local<22.5){
     arcadeReply(this,t,local);return;
   }
   if(!cat&&inMountain(floor((this.elapsed+4)/36))&&local<25.01){
     mountainReply(this,t,local);return;
   }
   if(!cat&&inMagitech(floor((this.elapsed+4)/36))&&local<25.12){
     muralReply(this,t,local,floor((this.elapsed+4)/(36*circuit)),voice,side);return;
   }
   if(!cat&&inLibrary(floor((this.elapsed+4)/36))&&local<24.54){
     libraryReply(this,t,local);return;
   }
   if(!cat&&inOilfield(floor((this.elapsed+4)/36))&&local<24.54){
     fieldReply(this,t,local);return;
   }
   if(!cat&&inCaverns(floor((this.elapsed+4)/36))&&local<24.54){
     cavernReply(this,t,local);return;
   }
   if(!cat&&inJungle(floor((this.elapsed+4)/36))&&local<24.54){
     jungleReply(this,t);return;
   }
   if(!cat&&inJunction(floor((this.elapsed+4)/36))&&atJunction(local)){
     junctionReply(this,t,local,voice,side,hail);return;
   }
   if(!cat&&inMoon(floor((this.elapsed+4)/36))&&onApproach(local)){
     lunarReply(this,t,local);return;
   }
   if(!cat&&inSun(floor((this.elapsed+2.5)/36))&&mod(this.elapsed+2.5,36)<27){
     solarReply(this,t);return;
   }
   if(!cat&&inEmbers(floor((this.elapsed+2.5)/36))&&mod(this.elapsed+2.5,36)<27){
     answeringBell(this,t);return;
   }
   if(!cat&&inCastle(floor((this.elapsed+2.5)/36))&&mod(this.elapsed+2.5,36)<27.4){
     fanfare(this,t);return;
   }
   if(!cat&&inMaw(floor(this.elapsed/36))&&mod(this.elapsed,36)>6&&mod(this.elapsed,36)<17.86){
     this.whistle(t,false);
     this.growl(t+.167,.744,74,.116,-.18,-.53);
     return;
   }
   if(!cat&&inRumble(floor((this.elapsed+2.5)/36))&&mod(this.elapsed+2.5,36)<27.4){
     riftReply(this,t);
     return;
   }
   if(!cat&&inPiano(floor(this.elapsed/36))&&mod(this.elapsed,36)<24.9){
     encore.forEach((pitch,i)=>pianoNote(this,pitch,t+i*flourish,.87,.72));
     return;
   }
   this.note(cat?88:81,t,.114,.796,'box',cat?.21:-.346);
   this.note(cat?93:88,t+.113,.078,1.037,'box',cat?.315:-.19);
   if(!cat&&inReef(floor(this.elapsed/36))&&mod(this.elapsed,36)<24.9){
     for(let i=0;i<4;i++)this.droplet(t+.152+i*.127,[370,440,554,740][i],-.6+.18*i,.081);
     const at=mod(this.elapsed,36);
     if(at>8.44&&at<14.72)
       this.glide(t+.27,.744,[293,440,554,557,493,440],.092,-.47,-.18,'ooh');
     if(at>20.77){
       this.glide(t+.14,.67,[293,392,444,440,390],.079,-.69,-.37,'pipe');
       this.glide(t+.46,.67,[369,493,558,554,493],.072,.74,.46,'pipe');
     }
   }
   if(!cat&&inBellamar(floor(this.elapsed/36))){
     const at=mod(this.elapsed,36);
     if(at>8.836&&at<25.39)this.luceReply(t+.153,at>20.41&&at<22.62?.418:-.422);
     else if(at<8.836)this.bell(t+.123,at<3.4?659.26:440,.692,.38-.15*at);
   }
   if(!cat&&inVale(floor(this.elapsed/36))&&mod(this.elapsed,36)<24.9){
     for(let j=0;j<4;j++)this.note([74,78,81,86][j],t+.154+j*.093,.101-.012*j,1.132,'box',-.651+.29*j);
     if(mod(this.elapsed,36)>9.57&&mod(this.elapsed,36)<16.57)
       this.glide(t+.629,.522,[402,481,607,726,670,435],.086,-.512,-.419,'pipe');
   }
   if(!cat&&inSquall(floor(this.elapsed/36))&&mod(this.elapsed,36)<25.54){
     this.bell(t+.042,369.99,.534,-.452);
     this.bell(t+.312,554.365,.451,.636);
     const a=mod(this.elapsed,36);
     if(a>10.53&&a<16.93)this.glide(t+.51,.563,[512,782,881,851,741,619],.093,-.526,.21,'pipe');
   }
   if(!cat&&inDunes(floor(this.elapsed/36))&&mod(this.elapsed,36)<24.4){
     this.receiverCall(t+.161,-.482,1.491);
     this.glide(t+.538,.711,[492.7,659.26,739.82,882.21,880,878.5],.057,-.623,.241,'pipe');
   }
   if(!cat&&inWorks(floor(this.elapsed/36))){
     const at=mod(this.elapsed,36);
     if(at>9.361&&at<15.37){
       this.hiss(t+.179,.131,1623,1.11,-.66);
       this.glide(t+.184,.457,[196,262,277,293,294,287],.095,-.64,-.43,'horn');
       this.glide(t+.563,.665,[344,363,390,393,395,388,352],.084,-.43,-.34,'horn');
       this.bell(t+.757,587.33,.452,-.24);
     }
   }
   if(!cat&&inSewer(floor((this.elapsed+.72)/36))){
     const at=mod(this.elapsed+.72,36)-.72;
     if(at>9.36&&at<15.37)this.baronReply(t+.178);
     else if(at<4.636)this.tugReply(t+.169);
     else if(at>15.78&&at<21.138)this.bell(t+.17,493.88,.442,.391);
   }
   if(!cat&&inMeridian(floor((this.elapsed+.756)/36))&&mod(this.elapsed+.756,36)<11.18){
     this.bell(t+.19,329.63,.864,-.27);this.bell(t+.631,440,.614,.35);
   }
   if(!cat&&inAtlantic(floor(this.elapsed/36))&&mod(this.elapsed,36)>11.52&&mod(this.elapsed,36)<17.759){
     this.foghorn(t+.286,true);
   }
   if(!cat&&inBlizzard(floor(this.elapsed/36))&&mod(this.elapsed,36)>7&&mod(this.elapsed,36)<12.76){
     this.glide(t+.265,.618,[109,147,164,198,222,220,214],.101,-.62,-.475,'ooh');
     this.note(90,t+.482,.085,1.61,'box',.43);
     this.note(86,t+1.337,.128,1.59,'box',-.198);
     this.note(93,t+1.379,.062,1.213,'box',-.096);
   }
 }
 update(state){
   this.elapsed=state.t;
   this.arcadeStars=state.arcadeStars;
   this.siege=state.siege;
   this.ashes=state.ashes;
   const c=this.ctx;
   if(!c||!this.enabled||!this.active||c.state!=='running')return;
   let t=c.currentTime;
   if(this.roomBuffer&&t>=this.wetAt){
     this.ambience.buffer=buffer(c,this.roomBuffer);
     this.roomBuffer=null;
   }
   const {fire,boost,high,space,seal,age}=state;
   const endTick=floor((state.t+.156)/beat);
   if(this.next<0||endTick-this.next>2){
     this.next=endTick;
     const where=mod(endTick,120),k=biomeAt(floor(endTick/120));
     const ch=chords[where<80?chart[k][floor(where/8)]:airChart[floor(where/8)-10]];
     if(k===piano&&where<80){
       pianoNote(this,ch[0],t+.022,.58,1.38);
     }else this.note(ch[4]+12,t+.049,.049,2.94,'box',.21);
     if((k!==piano||where>=80)&&where%8>1&&where%8<7){
       for(let i=0;i<4;i++)this.note(ch[i],t+.028,.042,2.26,'pad',.12*(i-2));
     }
   }
   while(this.next<=endTick){
     this.step(this.next,t+max(.012,this.next*beat-state.t));this.next++;
   }
   this.mechanics(state.cam,t);
   const city=inCity(state.world),district=city?1-high:0,squall=inSquall(state.world),downpour=squall?rainfall(age)*Math.sqrt(rainLayers):0;
   // Mix the stereo rain in short blocks on the way to either rainy stop. A direct
   // jump or a late unmute gets a little more mixing time in each frame.
   if(!this.rain&&!this.rainPad&&(city||squall||inCity(state.world+1)||inSquall(state.world+1))){
     if(!this.mixer)this.mixer=this.makeRain();
     const due=performance.now()+((city||squall)?1.47:.38);
     do{
       if(this.mixer.next().done){this.mixer=null;break}
     }while(performance.now()<due);
   }
   if(t<this.continuous)return;
   this.continuous=t+.045;
   if((district||downpour)&&this.rainPad)this.weatherBus();
   if(this.rain){
     const inside=enclosed(state.s-10,0,0,6);
     automate(this.rain.gain,downpour*.374+district*(.291+.026*sin(state.t*1.54))*(1.-.87*inside),t,.098);
     automate(this.rainTone.frequency,squall?7621+1140*wind(age):6130-4811*inside,t,.108);
     automate(this.returnSound.gain,inside*.392*district,t,.097);
   }
   this.snowSound(state,t);
   this.seaSound(state,t);
   this.waterworks(state,t);
   this.millSound(state,t);
   this.fieldSound(state,t);
   this.stormSound(state,t);
   const forge=inWorks(state.world)?windowed(-1.263,.427,20.168,21.513,age):0;
   const drains=inSewer(state.world)?windowed(-1.63,-.17,22.78,24.045,age):0;
   const terminal=inJunction(state.world)?windowed(1.87,5.476,17.961,21.36,age):0;
   const hall=inMeridian(state.world)?windowed(-1.379,-.35,22.479,23.761,age):0;
   const vale=inVale(state.world);
   const geode=vale?windowed(5.27,6.045,8.698,10.06,age):0;
   this.waterfallSound(state,t,geode);
   const dive=state.submerged?windowed(-3.09,-2.54,26.74,27.31,age):0;
   const gorge=inMaw(state.world)?windowed(-1.81,.43,21.54,24.21,age):0;
   const vacuum=inMoon(state.world)?windowed(-3.42,-1.66,23.45,25.72,age):0;
   const corona=inSun(state.world)?windowed(-3.11,-1.3,22.74,25.28,age):0;
   const heat=corona*activity(age);
   const flight=inSkywhale(state.world)?windowed(-2.439,.73,19.947,23.72,age):0;
   const ravine=inCanyon(state.world)?windowed(-2.96,-.914,23.77,25.93,age):0;
   const span=ravine*acrossBridge(age);
   const alpine=inMountain(state.world)?windowed(-2.94,-1.011,23.73,25.23,age):0;
   const mural=inMagitech(state.world)?windowed(-2.07,-.73,23.4,25.19,age):0;
   const reading=inLibrary(state.world)?windowed(-2.4,-.7,23.8,25.73,age):0;
   const cavern=inCaverns(state.world)?windowed(-2.81,-1.36,23.94,25.98,age):0;
   const ashes=inEmbers(state.world)?windowed(-2.88,-1,22.56,24.87,age):0;
   automate(this.hallSend.gain,hall*.539+terminal*.39+drains*.656+forge*.506+geode*.733+dive*.47+gorge*.41+ashes*.26+corona*.46+cavern*.695+reading*.513+mural*.627+alpine*.321+flight*.381+ravine*.45,t,.137);
   let steel=(1-high*.938)*(1-seal*.54);
   if(this.storm)steel*=(.671+.313*lee(state.s-9))*min(1,.48+.52*state.v/18);
   steel*=1-.194*ravine+.225*span;
   if(inPetri(state.world))steel*=1-.68*windowed(-2.885,-1.54,24,26.23,age);
   if(inLanterns(state.world))steel*=1-.546*windowed(-2.851,-.95,23.4,25.406,age);
   if(flight)steel*=1-.736*flight;
   if(alpine)steel*=1-.41*alpine;
   if(inArcade(state.world))steel*=1-.688*windowed(-2.97,-1.451,23.834,25.48,age);
   if(mural)steel*=1-.624*mural;
   if(reading)steel*=1-.537*reading;
   if(cavern)steel*=1-.406*cavern;
   if(vale)steel*=.444+.442*state.v/18;
   if(dive)steel*=.52+.26*state.v/18;
   if(inPiano(state.world))steel*=1-.79*windowed(-1.3,.2,23.2,25.12,age);
   if(inCastle(state.world))steel*=.37+.38*state.v/18;
   if(vacuum)steel*=1-.43*vacuum;
   if(ashes)steel*=1-.71*ashes;
   if(inRumble(state.world))steel*=.39+.33*state.v/18;
   if(gorge)steel*=mix(1,.169+.407*state.v/18,gorge);
   if(terminal)steel*=mix(1,.354+.418*state.v/18,terminal);
   if(hall)steel*=.514+.39*state.v/18;
   if(squall)steel*=.512+.386*state.v/18;
   if(inDunes(state.world))steel*=.348+.459*state.v/18;
   if(forge)steel*=.523+.373*state.v/18;
   if(drains)steel*=.364+.51*state.v/18;
   automate(this.rolling.gain,.167*steel,t);
   automate(this.wind.gain,(.063+span*.027+ravine*.004+fire*.111+corona*.093+heat*.144+flight*(.037+.013*sin(.79*age)))*(1-space*.849)*(1-vacuum)*(1-.27*terminal),t);
   automate(this.windTone.frequency,mix(568+span*446+1760*boost+heat*1247,178+23*sin(age),dive),t,.19);
   automate(this.jet.gain,fire*(.287+.093*boost)*(1-space*.909),t);
   automate(this.jetTone.frequency,132+fire*214+boost*108,t);
   automate(this.motor.frequency,51+boost*37+sin(state.t*5.03)*1.27,t);
   automate(this.hum.gain,.039+fire*.034-space*.054+heat*.057,t);
   automate(this.whirr.gain,(.012+.011*vacuum)*seal*(1-.539*space),t);
   automate(this.turbine.frequency,mix(174+seal*139+boost*322,293.665,vacuum),t,.22);
 }
}

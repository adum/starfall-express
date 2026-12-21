import {mod,abs,sin,min,smooth,windowed} from '../math.js';
import {beat} from '../resonance.js';
import {strike} from './gusher.js';
import {truckAt} from './truck.js';
import {flareSites} from './flares.js';
import {SPEED} from '../track.js';

// Two slide-guitar phrases give way to the free reeds as the road ends.
// Each tuple gives the eighth, target pitch, held beats and initial bend.
const bends=new Map([
 [-7,57,2.17,-3],[-4,61,1.28,-.8],[-3,64,.91],[-2,66,2.01,-2],
 [0,69,2.748,-1.977],[3,66,.94],[4,64,1.32,-.8],[6,62,1.357,-.6],[7,57,.794],
 [8,62,3.331,-1.889],[12,64,1.437,.29],[14,66,1.121,-1.038],[15,69,.767],
 [31,57,.772],[32,59,2.339,-2],[34,62,1.575,-.558],[36,67,3.87,-2.47],
 [40,71,1.871,-2.312],[43,69,.937],[44,67,1.081],[45,64,.977],[46,62,1.843,.416],
 [63,57,.737],[64,61,1.531,-1.07],[66,64,.961],[67,69,2.381,-2.149],[70,71,1.771,-1.31],
 [72,74,3.681,-2.486],[76,71,1.124,-.213],[77,69,1.844],[79,64,1.281]
].map(([i,...phrase])=>[i,phrase]));
const harp=new Map([
 [16,[67,2.141,1.638]],[18,[69,.861,.72]],[19,[71,2.272,1.613]],
 [22,[69,.849,.47]],[23,[67,.618,.69]],[24,[66,2.91,1.14]],
 [27,[64,.788,.939]],[28,[62,2.678,.226]],
 [48,[74,3.569,2.273]],[52,[69,1.564,.963]],[54,[66,1.168,.368]],[55,[64,.668,.722]],
 [56,[62,2.334,1.399]],[59,[59,2.776,1.309]],[62,[57,.737,.68]]
]);

const hz=n=>440*2**((n-69)/12);
function pan(s,side){
 const p=s.ctx.createStereoPanner?.();
 if(p){p.pan.value=side;p.connect(s.music)}
 return p||s.music;
}

// Pluck the higher wire modes hard. A lightly damped cone around 810 Hz
// keeps ringing after the pick, while the slide approaches the fret.
function steel(s,n,t,g,d,side,bend){
 const c=s.ctx,out=pan(s,side);
 const cone=c.createBiquadFilter();
 cone.type='peaking';cone.frequency.value=811;cone.Q.value=1.518;cone.gain.value=4.37;
 cone.connect(out);
 const shift=min(.164,.283*d);
 for(const [multiple,weight,decay] of [[1,1,1],[2.003,.278,.632],[3.009,.254,.46],[5.013,.143,.19],[7.017,.124,.121]]){
   const freq=hz(n)*multiple;
   const tone=c.createOscillator(),amp=c.createGain();
   tone.frequency.setValueAtTime(hz(n+bend)*multiple,t);
   tone.frequency.exponentialRampToValueAtTime(freq*1.004,t+shift);
   tone.frequency.linearRampToValueAtTime(freq,t+shift+.036);
   for(let q=shift+.118;q<d;q+=.051){
     const depth=.009*smooth(.157,.479,q);
     tone.frequency.linearRampToValueAtTime(freq*(1+depth*sin((q-.223)*33.469)),t+q);
   }
   const length=.083+decay*d;
   amp.gain.setValueAtTime(0,t);
   amp.gain.linearRampToValueAtTime(g*weight,t+.009);
   amp.gain.exponentialRampToValueAtTime(.21*g*weight,t+length*.691);
   amp.gain.exponentialRampToValueAtTime(.00005,t+length);
   tone.connect(amp);amp.connect(cone);
   tone.start(t);tone.stop(t+length+.009);
 }
}
function harmonica(s,n,t,g,d,side,dip){
 const c=s.ctx,out=pan(s,side);
 for(const k of [0,1]){
   const reed=c.createOscillator(),amp=c.createGain();
   reed.setPeriodicWave(s.waves.reed);
   const f=hz(n+.071*k);
   reed.frequency.setValueAtTime(hz(n-dip),t);
   amp.gain.setValueAtTime(0,t);
   for(let j=1;j<=23;j++){
     const a=j/23,l=a*d;
     const tremolo=sin(l*32.36+.421*k);
     const rise=smooth(.019,.139,l);
     const call=(.761+.117*tremolo)*windowed(0,.241,.66,1,a);
     reed.frequency.exponentialRampToValueAtTime(f*(1-.044*(1-rise)+.014*tremolo*rise-.068*smooth(.847,1,a)),t+l);
     amp.gain.linearRampToValueAtTime(g*(k?.334:.864)*call,t+l);
   }
   reed.connect(amp);amp.connect(out);
   reed.start(t);reed.stop(t+d+.01);
 }
}

// A hollow barrel head dropping in pitch, plus the much shorter rim.
function barrel(s,n,t,g,d,side){
 const c=s.ctx,out=pan(s,side);
 for(const [k,w,fall] of [[1,1,1],[1.687,.348,.76],[3.129,.281,.56],[6.731,.266,.291]]){
   const osc=c.createOscillator(),amp=c.createGain();
   osc.frequency.setValueAtTime(hz(n)*k*1.218,t);
   osc.frequency.exponentialRampToValueAtTime(hz(n)*k,t+.049);
   amp.gain.setValueAtTime(0,t);
   amp.gain.linearRampToValueAtTime(w*g,t+.004);
   amp.gain.exponentialRampToValueAtTime(.0001,t+d*fall);
   osc.connect(amp);amp.connect(out);
   osc.start(t);osc.stop(t+d*fall+.014);
 }
}
function horn(s,t){
 for(const h of [293.665,369.994]){
   s.glide(t,.209,[.957*h,h,h,.982*h],.063,.56,.721,'horn');
   s.glide(t+.279,.428,[h,.995*h,.969*h,.927*h],.059,.721,.883,'horn');
 }
}
export function fieldReply(s,t,age){
 const side=age<4?.47:age>14&&age<20?-.624:.36;
 s.hiss(t,.076,636,.764,side);
 s.hiss(t+.178,.075,1256,.637,-side);
 if(abs(truckAt(age)-age*SPEED)<39)horn(s,t+.061);
 else{
   s.note(69,t,.124,.374,harmonica,side,1.817);
   s.note(74,t+.344,.127,.704,harmonica,-side,1.184);
   s.note(66,t+.433,.051,.42,harmonica,.236,.787);
 }
}

// A pressure wave rolls into a sustained wash, then falls to a low
// churning sound as the pool slips past on the left of the train.
function spray(s,n,t,g,d,side){
 const c=s.ctx,source=c.createBufferSource(),amp=c.createGain();
 const p=c.createStereoPanner?.();
 if(p){p.pan.value=side;p.connect(s.motion)}
 amp.connect(p||s.motion);
 source.buffer=s.airBuffer;
 source.playbackRate.value=.851;
 for(const [freq,q,weight] of [[151,1.29,1.431],[495,.809,.926],[1768,.668,.513]]){
   const filter=c.createBiquadFilter(),level=c.createGain();
   filter.type='bandpass';filter.Q.value=q;
   filter.frequency.setValueAtTime(freq,t);
   filter.frequency.exponentialRampToValueAtTime(freq*1.262,t+.24*d);
   filter.frequency.exponentialRampToValueAtTime(freq*.691,t+d);
   level.gain.value=weight;source.connect(filter);filter.connect(level);level.connect(amp);
 }
 for(let j=0;j<=28;j++){
   const a=j/28;
   const u=windowed(0,n===1?.049:.32,.528,1,a);
   amp.gain.linearRampToValueAtTime(g*u*(1+.112*sin(32.32*a+n)),t+a*d);
 }
 source.start(t,.173*n);source.stop(t+d+.017);
}
const wash=new Map([[48,.172],[54,.247],[60,.294],[65,.135]]);
function machines(s,i,t){
 const a=i*beat;
 if(i===6)horn(s,t+.042);
 if(i===7){
   s.hiss(t,.135,319,.943,.718,'lowpass');
   s.glide(t,.631,[116,109,97,84,73],.063,.496,.876,'mist');
 }
 // Combustion passes on alternate sides of the carriage.
 for(const [z,x,h] of flareSites){
   const at=z/SPEED-.239;
   if(at<a||at>=a+beat)continue;
   const side=x>0?.742:-.742;
   s.hiss(t+at-a,2.189/h,614,1.093,side);
 }
 if(i===33||i===43){
   s.tap(t+.174,.131,.613,-.714);
   s.tap(t+.289,.128,.581,.711);
 }
 if(a<=strike&&strike<a+beat){
   const at=t+strike-a;
   s.note(1,at,.219,2.783,spray,-.41);
   s.note(39,at,.232,.729,barrel,-.388);
   s.glide(at,1.373,[55,69,78,98,122,147],.062,-.44,-.639,'mist');
   s.hiss(at+.751,.209,1046,1.24,-.471);
 }
 if(wash.has(i)){
   const jet=wash.get(i);
   s.note(i%4+2,t,jet,2.753,spray,-.683);
   s.hiss(t+.131,.527*jet,2197,1.254,-.619);
 }
}

export function oilScore(s,i,t,n){
 const step=mod(i,8),off=step%2===1;
 const pick=t+(off?.077:0);
 const near=i<0?.681:i>74?.87:1;
 machines(s,i,t);
 if(step===0||step===4){
   s.note(n[0]+(step?7:0),t,.18*near,2.086,'harp',-.183);
   s.note(step?40:37,t,.135*near,.519,barrel,.381);
   s.tap(t+.054,.059*near,.701,-.449);
 }
 if(step===2||step===6){
   for(let k=1;k<5;k++)s.note(n[k],t+.017*k,.051*near,.794,'wire',.421);
   s.hiss(t,.073*near,2674,.361,.312);
   s.tap(t+.021,.147*near,1.586,.433);
 }
 if(off){
   s.tap(pick,.049*near,3.64,-.516);
   if(step!==3)s.note(n[step===1?1:3],pick,.051*near,.562,'harp',-.673);
 }
 if(bends.has(i)){
   const [note,length,bend=0]=bends.get(i);
   s.note(note,pick,.119*near,beat*length,steel,-.298,bend);
 }
 if(harp.has(i)){
   const [note,length,bend]=harp.get(i);
   s.note(note,pick,.132,beat*length,harmonica,.231,bend);
 }
}

import {clamp,sin,cos,PI,TAU,min,max,rng} from './math.js';

// Synthesize a short set of piano strings on demand, spaced a fourth
// apart. Each damped mode has a slight stretch and dies away at its own
// rate. The unison strings beat together after the felt attack subsides.
function stringBank(c,key){
 const rate=24000,low=clamp((76-key)/36),seconds=2.84+1.65*low;
 const buffer=c.createBuffer(1,Math.round(seconds*rate),rate);
 const out=buffer.getChannelData(0),rand=rng(379+key);
 const hz=440*2**((key-69)/12),stiff=.000199+.00038*(hz/600)**1.83;
 const mode=(f,decay,level,phase)=>{
   const w=TAU*f/rate,radius=Math.exp(-decay/rate);
   const a=2*radius*cos(w),b=radius*radius;
   let y=level*sin(phase),last=level*sin(phase-w);
   const count=min(out.length,Math.ceil(6*rate/decay));
   for(let n=0;n<count;n++){
     out[n]+=y;
     const next=a*y-b*last;
     last=y;y=next;
   }
 };
 const bass=low**1.51,metal=clamp(355/hz,.32,1);
 const weights=[.776-.52*bass,.296+.263*bass,.128+.35*bass,.111+.246*bass,.068+.231*bass,.047+.187*bass,.016+.098*bass,.014,.077,.093,.088,.057,.054,.038,.023,.017];
 for(let i=0;i<weights.length;i++){
   const h=i+1,f=h*hz*Math.sqrt(1+stiff*(h*h-1));
   if(f>rate*.446)break;
   const decay=(.52+.000883*hz+.021*h*h+.336*i)*rand(.61,1.49);
   const level=weights[i]*rand(.8,1.22)*(i?metal:1),phase=rand(-PI,PI);
   // Two decay rates mimic energy travelling through the bridge. The
   // direct polarization falls away quickly, leaving a quieter sustain.
   mode(f,decay*1.72,level*.437,phase);
   mode(f*1.001146,decay*.764,level*.298,phase+.166);
   mode(f*.999114,decay*1.18,level*.228,phase-.286);
   mode(f*1.00178,9+decay*1.08,.417*level+.259*rand(.51,1.42)/Math.sqrt(h)*Math.min(1,2540/f),phase);
 }
 // The soundboard and the short free lengths between bridge and pins
 // colour the first few milliseconds, especially above middle C.
 for(const f of [94,162,215,319,372,426,552,671,971,1181,1722,2448,3112])
   mode(f,rand(39,94),rand(.021,.077),rand(-PI,PI));
 let thud=0,wool=0;
 for(let n=0;n<out.length;n++){
   const t=n/rate;
   thud=.66*thud+.34*rand(-1,1);
   wool=.79*wool+.21*thud;
   const hammer=(.268*thud+.599*wool)*Math.exp(-t*111);
   out[n]=(out[n]*min(1,t*(171-75*low))+hammer)*min(1,t*1600,(seconds-t)*14);
 }
 return buffer;
}

export function pianoNote(audio,pitch,when,strength,duration){
 const c=audio.ctx,key=5*Math.round(pitch/5);
 const cache=audio.strings??=new Map();
 if(!cache.has(key))cache.set(key,stringBank(c,key));
 const sample=c.createBufferSource(),a=c.createGain();
 sample.buffer=cache.get(key);
 const rate=sample.playbackRate.value=2**((pitch-key)/12);
 const t=max(when,c.currentTime),release=t+min(.19+1.31*duration,sample.buffer.duration/rate-.09);
 a.gain.setValueAtTime(.163*strength,t);
 a.gain.setTargetAtTime(0,release,.139);
 sample.connect(a);
 if(c.createStereoPanner){
   const side=c.createStereoPanner();
   side.pan.value=clamp((pitch-62)*.016,-.44,.46);
   a.connect(side);side.connect(audio.music);
 }else a.connect(audio.music);
 sample.start(t);sample.stop(release+.86);
}

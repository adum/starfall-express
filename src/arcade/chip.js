import {min,floor,sin,clamp,exp,rng,TAU} from '../math.js';

// Fractional edge correction on each side of a pulse. The narrow
// setting keeps its nasal colour without folding a bright whistle
// back into the treble when a pickup plays in the sixth octave.
function pulseEdge(p,step){
 if(p<step){
   const t=p/step;
   return 2*t-t*t-1;
 }
 if(p>1-step){
   const t=(p-1)/step;
   return 1+2*t+t*t;
 }
 return 0;
}

// Envelopes have 16 levels and pitch changes on a 60 Hz clock.
// Render at the device rate. Only the tiny per-note samples in use
// are made, and the same key can be retriggered in another channel.
export function chipSamples(rate,n,length,settings){
 const {width=.25,triangle=false,saw=false,noise=false,hold=.53,fall=2.7,slide=[0],
   vibrato=0,cutoff=5480}=settings;
 const size=Math.ceil(length*rate);
 const pcm=new Float32Array(size);
 const random=rng(12371+n*3171);
 const filter=1-exp(-TAU*cutoff/rate);
 let tick=-1,step=0,level=0,phase=0,held=0,low=0,dc=0;
 for(let i=0;i<size;i++){
   const bin=floor(i*60/rate);
   if(bin!==tick){
     tick=bin;
     const t=bin/(60*length);
     const d=slide[min(bin,slide.length-1)];
     const wobble=bin>8?vibrato*sin((bin-8)*.818):0;
     const hz=440*2**((n+d+wobble-69)/12);
     step=min(.479,hz/rate);
     level=Math.round(15*(hold+(1-hold)*exp(-t*fall)))/15;
     if(i===0&&noise)held=random.sign();
   }
   let sample;
   if(triangle){
     const stair=floor(32*phase);
     sample=(stair<16?stair:31-stair)/7.5-1;
   }else if(saw)sample=2*phase-1-pulseEdge(phase,step);
   else if(noise)sample=held;
   else{
     const square=phase<width?2-2*width:-2*width;
     sample=.714*(square+pulseEdge(phase,step)-pulseEdge((1+phase-width)%1,step));
   }
   phase+=step;
   if(phase>=1){
     phase-=1;
     if(noise)held=random.sign();
   }
   low+=filter*(sample-low);
   dc+=(low-dc)*(noise?.113:.0021)*48000/rate;
   const gate=min(1,i/(.00153*rate),(size-1-i)/(.00648*rate));
   pcm[i]=(low-dc)*gate*level;
 }
 return pcm;
}

function channel(settings){
 const cache=new WeakMap();
 return function play(s,n,t,gain,length,side){
   const c=s.ctx;
   let table=cache.get(c);
   if(!table){table=new Map();cache.set(c,table)}
   const name=n+'/'+length;
   let clip=table.get(name);
   if(!clip){
     const pcm=chipSamples(c.sampleRate,n,length,settings);
     clip=c.createBuffer(1,pcm.length,c.sampleRate);
     clip.getChannelData(0).set(pcm);
     table.set(name,clip);
   }
   const source=c.createBufferSource();
   const amp=c.createGain();
   source.buffer=clip;
   amp.gain.value=gain;
   source.connect(amp);
   if(c.createStereoPanner&&side){
     const pan=c.createStereoPanner();
     pan.pan.value=clamp(side,-1,1);
     amp.connect(pan);pan.connect(s.music);
   }else amp.connect(s.music);
   source.start(t);
 };
}

export const lead=channel({width:.25,hold:.664,vibrato:.214,cutoff:4760});
export const thinPulse=channel({width:.125,hold:.454,fall:1.947,cutoff:4560});
export const square=channel({width:.5,hold:.531,vibrato:.137,cutoff:3950});
export const reed=channel({saw:true,hold:.71,fall:3.1,cutoff:2120,vibrato:.167});
export const bass=channel({triangle:true,hold:.821,fall:3,cutoff:1880});
export const plink=channel({width:.5,hold:.071,fall:3.69,cutoff:4982});
export const ping=channel({width:.173,hold:.165,fall:4.117,cutoff:6330});
export const kick=channel({triangle:true,hold:0,fall:3.554,slide:[22,11,6,3,1,0],cutoff:1390});
export const snare=channel({noise:true,hold:0,fall:3.752,slide:[6,0,-5,-12,-12,-17]});
export const tick=channel({noise:true,hold:0,fall:3.9,cutoff:8410});
export const spring=channel({width:.5,slide:[0,-1,-3,-1,3,7,12,15,18,21,23,24],hold:.167,fall:1.396});
export const laser=channel({width:.25,slide:[0,1,-4,-12,-19,-23,-27,-30,-34,-36],hold:.079,fall:2.247});
export const crackle=channel({noise:true,hold:0,fall:3.998,slide:[0,-3,-6,-9,-13,-15,-22,-26],cutoff:3270});
export const swoop=channel({width:.125,hold:.073,fall:2.657,slide:[0,0,3,4,7,11,12,0,-5,-12,-17]});

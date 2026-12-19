import {sin,hash} from './math.js';
import {beat} from './resonance.js';
import {boils,bursts,activity} from './sun-cycle.js';

// A short pressure release in the glass, distinct from the longer
// rumble of the mass ejections. The smaller drops patter back down.
function boilSound(s,t,age){
 for(const {x,height,pop} of boils){
   const side=Math.sign(x)*.64,pitch=20/height;
   const delay=pop-age;
   if(delay>=1.12&&delay<1.12+beat){
     s.glide(t+delay-1.12,1.16,[55,61,67,93,130,152].map(hz=>hz*pitch),.093,side*.46,side,'mist');
   }
   if(delay<0||delay>=beat)continue;
   const at=t+delay;
   s.glide(at,.294,[161,226,94,56,42].map(hz=>hz*pitch),.254,side,side*.34,'pulse');
   s.hiss(at+.022,.374,695,.95,side,'lowpass');
   s.hiss(at+.063,.21,2693,.457,side);
   s.glide(at+.096,.716,[83,66,57,43,36],.132,side,.02,'mist');
   for(let j=0;j<8;j++){
     const q=hash(j,height*10);
     s.hiss(at+.416+.116*j,.073+q*.087,956+2764*q,.154+q*.116,side*(.46+.79*q));
   }
 }
}

// The response splits into two voices which rise away from the train.
export function solarReply(s,t){
 for(const side of [-1,1]){
   const f=side===1?1.5:1;
   s.glide(t+.068,1.53,[147,195,294,439,583,591,588].map(hz=>f*hz),.062,0,side*.88,'ooh');
   s.hiss(t+.173,.269,1183,1.23,side*.57);
   s.note(side===1?81:74,t+.487,.071,2.06,'wire',side*.77);
 }
}

export function solarScore(s,i,t,notes){
 const age=i*beat,j=i&7,heat=activity(age);
 const side=.65*sin(1.43*i);
 boilSound(s,t,age);
 if(!j){
   s.note(notes[0],t,.16,3.43,'pad',-.084);
   for(const k of [1,3,4])s.note(notes[k],t+k*.043,.042,3.11,'pad',.214*(k-2));
 }
 // Short repeated fifths under long, drifting upper partials.
 if(j===0||j===3||j===6){
   s.note(notes[0]+(j===3?7:12),t,.129,.862,'pulse',side*.41);
   s.note(notes[j===6?4:2]+12,t+.066,.041,2.35,'wire',-side);
 }
 if(i>=0&&j===1){
   const hz=440*2**((notes[4]-69)/12);
   s.glide(t,2.38,[.963,.995,1,1.007,1,.983].map(v=>v*hz),.035,side,-side,'ooh');
 }
 if(heat>.32&&i%2===0){
   s.hiss(t+.021,.153*heat,653+hash(i,3)*1289,.61,side);
   s.note(notes[3+j%3]+12,t+.093,.026*heat,1.79,'harp',-side);
 }
 // Trigger the updraft and the pressure wave at precise fractions of
 // each eruption. Schedule each onset once, even between musical beats.
 for(const {x,start,duration} of bursts){
   const pan=Math.sign(x)*.69;
   const rise=start+.112*duration-age;
   if(rise>=0&&rise<beat){
     s.glide(t+rise,1.89,[46,59,95,129,143,146,146,117],.132,pan*.4,pan,'mist');
     s.glide(t+rise,2.41,[147,178,219,294,440,586,591,588],.057,pan,pan*.56,'wire');
   }
   const blast=start+.291*duration-age;
   if(blast>=0&&blast<beat){
     const at=t+blast;
     s.glide(at,1.49,[128,67,45,41,38,35],.281,pan*.326,0,'pulse');
     s.hiss(at,.76,517,2.83,pan,'lowpass');
     s.hiss(at+.079,.316,1473,2.04,pan*.381);
     s.hiss(at+.183,.147,4640,1.26,pan);
     s.glide(at+.18,3.112,[73,81,86,79,66,55,49,41],.142,pan,-pan*.41,'mist');
     for(let k=0;k<7;k++){
       const f=hash(i,k);
       s.hiss(at+.113+k*.168,.12*f,2223+f*3947,.163+.32*f,pan*(1-k*.171));
     }
   }
 }
 if(i===16||i===57){
   // The sound of the plasma arches crossing over the glass.
   s.glide(t,2.68,[98,130,147,195,213,197,146,110,98],.078,-.84,.85,'horn');
   s.hiss(t+.728,.281,1041,1.68,-.61,'lowpass');
   s.hiss(t+1.112,.286,613,1.684,.732,'lowpass');
 }
 if(i===71){
   for(const hz of [110,164.81,220])s.glide(t,3.56,[.5,.72,.96,1,1,1.5,2].map(f=>f*hz),.051,.38,-.27,'ooh');
 }
}

import {TAU,mod,sin,smooth} from '../math.js';
import {beat} from '../resonance.js';
import {chainage} from './line.js';
import {gorge} from './rock.js';

const crossings=[chainage(gorge),chainage(gorge+TAU)];
// Follow the same stream as it goes from ahead to behind the train.
export function fallsLevel(s){
 const [low,high]=crossings;
 const d=s+19-(s+19<(low+high)/2?low:high);
 const rush=1.071/(1+.0038*d*d);
 const pan=smooth(-23,12,d);
 return [rush*(.36+.64*pan),rush*(.79-.541*pan)];
}

// Horn pickup, a skipping tune in the village, then its longer answer
// above the tree line. The two-bar climb returns an octave higher.
const air=new Map([
 [-8,50,2],[-6,57,2],[-4,62,3],[-1,64,1],
 [0,66,3],[3,69,1],[4,74,2],[6,73,1],[7,69,1],
 [8,71,3],[11,67,1],[12,62,2],[14,64,1],[15,66,1],
 [16,69,3],[19,74,1],[20,76,2],[22,74,2],
 [24,73,2],[26,69,1],[27,64,1],[28,61,3],
 [31,64,1],[32,66,2],[34,71,2],[36,74,4],
 [40,76,3],[43,78,1],[44,79,3],[47,76,1],
 [48,74,3],[51,71,1],[52,67,3],[55,69,1],
 [56,78,3],[59,81,1],[60,86,2],[62,85,1],[63,81,1],
 [64,83,2],[66,81,1],[67,76,1],[68,74,3],[71,76,1],
 [72,81,3],[75,78,1],[76,74,4]
].map(([i,...notes])=>[i,notes]));

function alpenhorn(s,t,pitch,len,gain,x){
 const f=440*Math.pow(2,(pitch-69)/12);
 s.glide(t,len,[f*.959,f*.992,f,f*1.003,f*.995],gain,x,.83*x,'horn');
 s.glide(t+.014,len*.947,[2*f*.984,2*f,2*f,2*f*.994],gain*.21,x,x,'mist');
}

export function mountainScore(s,i,t,chord){
 const j=mod(i,8),wide=i>=32&&i<56;
 const part=air.get(i);
 if(part){
   const [pitch,n]=part;
   const d=n*beat;
   if(i<0||wide)alpenhorn(s,t,i<0?pitch:pitch-12,d+.096,.088,-.474);
   if(i>=0){
     s.note(pitch,t+.023,pitch>80?.042:wide?.056:.08,d+.129,'pipe',.09);
     if(i>55)s.note(pitch-12,t+.071,.062,d+1.028,'box',.386);
     if(n>=3&&!wide)s.note(pitch-12,t+.196,.042,d+.883,'harp',-.394);
   }
 }
 if(i<0)return;
 // Broken triplets give the rail rhythm a gentle lift.
 if(!(j%2)){
   const pan=.492*sin(i*.626);
   s.note(chord[j===0?0:j===2?2:j===4?1:3],t,.09,1.334,'harp',pan);
   if(j%4===0)s.note(chord[0],t+.016,.044,1.254,'pad',-.098);
   s.note(chord[3],t+.204,.051,.981,'harp',-.391);
   s.note(chord[j===6?5:4],t+.407,.052,.884,'harp',.426);
   s.tap(t+.013,.04,j%4?.84:1.083,-pan);
 }
 if(i===0||i===4||i===8)s.bell(t+.072,[587.33,440,293.66][i/4],.167,-.714);
 if(i===26||i===28){
   s.note(i===26?76:81,t,.063,1.296,'box',.623);
   s.tap(t,.089,1.253,.719);
 }
 if(i===34||i===50){
   const k=i===34?1:.944;
   s.glide(t+.163,.721,[1337*k,1714*k,1531*k,1263*k,1043*k],.012,.746,.446,'pipe');
 }
 if(i===72||i===76)s.bell(t,i===72?440:587.33,.126,-.324);
}

export function mountainReply(s,t,age){
 const high=age>12;
 for(const [j,pitch] of (high?[62,69,74]:[57,62,66]).entries()){
   const len=j===2?.794:.246;
   alpenhorn(s,t+.223*j,pitch,len,.114,-.21);
   s.note(pitch+12,t+.694+.223*j,.048,len+.197,'pipe',.711);
   s.note(pitch,t+.949+.223*j,.042,len+.415,'harp',-.76);
 }
 s.bell(t+.402,high?587.33:440,.136,.41);
}

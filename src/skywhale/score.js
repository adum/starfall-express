import {TAU,sin,smooth,mod} from '../math.js';
import {beat} from '../resonance.js';
import {breaths} from './breath.js';

export const tide=[7,3,4,0,1,2,3,7,4,6];
// The seven lights along the flank share their heights and timing
// with this phrase, including while the ride is muted.
export const starNotes=[81,86,74,76,88,81,86];
export const starDelay=.36,starStep=beat*.5;

// The adult pitches up to the tonic on a long breath. The calves have
// a quick slide and a falling chirrup in the register above the flute.
function call(s,t,root,len,gain,pan,calf=false){
 const f=440*2**((root-69)/12);
 const notes=[];
 for(let i=0;i<=48;i++){
   const k=i/48,u=k*len;
   const pressure=calf?
     .69+.42*smooth(0,.37,k)-.11*smooth(.36,.541,k)-.29*smooth(.64,1,k):
     .676+.319*smooth(.01,.389,k)+.083*smooth(.53,.69,k)-.417*smooth(.72,.988,k);
   const vibrato=(.004+.019*k)*sin(TAU*u*(calf?7.34:4.17)+k**3*6.48);
   notes.push(f*(pressure+vibrato+.012*sin(21.17*k)));
 }
 const end=pan*.61;
 s.glide(t,len,notes,gain,pan,end,calf?'pipe':'mist');
 s.glide(t+.038,len*.948,notes.map(h=>h*2.011),gain*(calf?.099:.288),pan,end,'ooh');
 s.glide(t+.258,len*1.013,notes.map(h=>h*.507),gain*.316,-pan*.67,-end,'mist');
 if(calf)s.glide(t+len*.8,.286,[f*.94,f*1.02,f*.938,f*.676],gain*.52,end,pan,'pipe');
}

function exhale(s,t,x,gain,reply=false){
 s.hiss(t,.151*gain,437,.88,x);
 s.hiss(t+.091,.083*gain,2461,1.47,x*.83);
 s.hiss(t+.438,.05*gain,4801,1.81,x*.53);
 if(reply){
   starNotes.forEach((pitch,i)=>s.note(pitch,t+starDelay+starStep*i,.061,1.11,'box',.54-.18*i));
   return;
 }
 for(let j=0;j<5;j++){
   s.note([74,81,88,90,93][j],t+.388+.107*j,.036*gain,1.36-j*.12,'box',x+.108*(j-2));
 }
}

export function whaleReply(s,t,age){
 const high=age>12;
 exhale(s,t,.481,1.073,true);
 call(s,t+.09,high?54:50,1.629,.142,.397);
 call(s,t+.691,high?71:69,.87,.078,-.645,true);
 call(s,t+1.219,high?74:76,.738,.052,-.317,true);
 s.bell(t+.062,high?493.88:440,.16,-.33);
}

// An eight-note rise spanning the whole animal, then a quieter reprise.
// Leave space at the crests of the tune for the three pairs of voices.
const tune=new Map([
 [-8,57,2],[-6,62,3],[-3,64,1],[-2,69,3],
 [2,66,3],[5,69,2],[7,74,4],[11,71,2],[13,69,1],[14,67,3],
 [17,66,1],[18,67,3],[21,71,1],[22,76,2],[24,74,6],
 [31,69,2],[33,64,2],[35,61,1],[36,64,3],[39,66,6],
 [45,62,1],[46,66,1],[47,69,1],[48,71,4],[52,74,2],[54,79,3],
 [57,78,2],[59,74,1],[60,69,4],[65,67,1],[66,64,3],[69,62,3],
 [72,64,1],[73,69,1],[74,74,1],[75,76,1],[76,81,4]
].map(([tick,...voice])=>[tick,voice]));

export function whaleScore(s,i,t,chord,moon){
 const j=mod(i,8);
 const part=tune.get(i);
 if(part){
   const [n,steps]=part,d=steps*beat;
   s.note(n,t,moon?.052:.076,d+.209,'pipe',.129);
   if(steps>1)s.note(n-12,t+.075,.052,d+.746,'pad',-.232);
   if(moon||i>42)s.note(n+(moon?12:0),t+.203,.036,d+1.172,'box',-.443);
 }
 if(breaths.includes(i)){
   const gain=i===25?1:.749;
   exhale(s,t,.449,gain);
   call(s,t+.144,i===54?55:50,2.34,.143*gain,.412);
 }
 if(i===17||i===30||i===50||i===69){
   call(s,t,i===50?71:69,.969,.056,-.61,true);
   if(i===30||i===69)call(s,t+.855,i===30?76:64,.775,.046,-.25,true);
 }
 if(i<0)return;
 if(j===0||j===4){
   s.note(chord[0],t,.104,2.57,'pad',-.048);
   s.note(chord[1],t+.055,.047,1.917,'pad',.257);
   s.tap(t+.01,.053,j?.757:.608,-.137);
 }
 // Broken strings lean into the swell in a three-against-two pulse.
 if(!(j%2)){
   const pan=.579*sin(i*.497);
   s.note(chord[j===0?0:j===6?3:1],t,.093,1.493,'harp',pan);
   s.note(chord[j===4?4:2],t+.211,.065,1.184,'harp',-.271);
   s.note(chord[j===6?5:4]+(moon?12:0),t+.405,.049,1.507,'harp',.532);
 }
 if(i===0||i===24||i===64||i===76)s.bell(t+.028,i===76?440:293.66,.147,-.536);
}

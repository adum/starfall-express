import {TAU,mod,sin} from '../math.js';
import {beat} from '../resonance.js';

export const caravan=[8,9,8,10,8,9,10,9,8,7];
// D, Eb, F#, G form the low tetrachord. The flute repeats the carpet
// motif up an octave as the train leaves the market, then the strings
// play it in reverse at the palace steps. Durations are eighth notes.
const verse=new Map([
 [-8,57,1],[-7,62,1],[-6,63,1],[-5,66,1],[-4,67,2],[-2,66,1],[-1,63,1],
 [0,62,4],[4,57,2],[6,62,1],[7,63,1],
 [8,66,3],[11,67,1],[12,69,2],[14,70,1],[15,69,1],
 [16,67,2],[18,66,3],[21,63,2],[23,62,1],
 [24,60,2],[26,58,1],[27,57,3],[30,58,1],[31,60,1],
 [32,62,5],[37,66,1],[38,67,1],[39,69,1],
 [40,74,3],[43,75,1],[44,78,2],[46,79,1],[47,78,1],
 [48,75,3],[51,74,1],[52,72,2],[54,70,1],[55,69,1],
 [56,67,3],[59,66,1],[60,63,1],[61,62,3],
 [64,57,1],[65,62,1],[66,63,1],[67,66,1],[68,67,2],[70,69,2],
 [72,74,3],[75,76,1],[76,81,4]
].map(([i,...entry])=>[i,entry]));

// Two slightly separated courses, a short pick transient and the
// resonance of the hollow body.
function pluck(s,n,t,gain,pan,length=1.14){
 s.note(n,t,gain,length,'oud',pan,3.7);
 s.note(n,t+.006,gain*.69,length*.97,'harp',pan-.034,-4.3);
 s.note(n+12,t+.002,gain*.26,.391,'oud',pan+.037);
}

function flute(s,n,t,d,side){
 const hz=440*2**((n-69)/12);
 const tone=Array.from({length:27},(_,j)=>{
   const u=j/26;
   return hz*(1-.036*(1-u)**24+.0071*sin(u*d*TAU*5.65)*u);
 });
 s.glide(t,d,tone,.139,side,side+.21,'pipe');
 s.glide(t+.017,d*.983,tone.map(f=>f*2.003),.026,side+.212,side,'ooh');
 s.hiss(t,.019,2270,d*.888,side);
}

function drum(s,t,low,loud){
 if(low){
   s.glide(t,.219,[176,116,103,96,91,83],.196*loud,-.136,-.142,'pipe');
   s.tap(t,.081*loud,.767,-.13);
 }else{
   s.glide(t,.106,[482,384,348,311],.081*loud,.39,.334,'ooh');
   s.hiss(t,.064*loud,4670,.081,.435);
 }
}

export function lanternScore(s,i,t,notes,dawn){
 const j=mod(i,8),portion=verse.get(i);
 if(portion){
   const [n,len]=portion;
   const pan=.32*sin(i*.291);
   if(i<0||i>=16&&i<32||i>=56&&i<72||dawn)pluck(s,n,t,.143,pan,len*beat+.741);
   if(i>=0&&(i<24||i>=32&&i<64||i>=68))flute(s,n,t+.013,len*beat+.113,.192-pan);
   if(len>2&&i>0){
     const end=t+(len-1)*beat;
     pluck(s,n,end,.086,pan+.16,.986);
     pluck(s,n,end+.089,.057,pan,.693);
   }
 }
 if(i<0)return;
 if(!j){
   s.note(notes[0],t,.108,3.14,'pad',-.043);
   s.note(notes[2],t+.055,.049,2.756,'pad',.231);
 }
 if(j===0||j===3||j===4||j===6)pluck(s,notes[j===0?0:j===4?1:2],t,.112,-.456);
 if(j%2===1&&i>6&&i<72){
   const high=notes[j===3?3:4]+(dawn?12:0);
   s.note(high,t+.142,.054,1.21,'box',.467);
 }
 if(i<72){
   if([0,1,3,4,6].includes(j))drum(s,t,j===0||j===4,i<16?.49:.876);
   if(j===7||j===2&&i>=24&&i<62)drum(s,t+.151,false,.49);
 }
 if(i===13||i===28||i===44||i===62||i===73){
   s.hiss(t,.137,1132,.799,-.36);
   s.hiss(t+.177,.064,2960,.812,.43);
   s.bell(t+.061,i===62?440:587.33,.131,.412);
 }
}

export const replyNotes=[62,63,66,69,74,75,78,81,86],noteGap=.111;
export function lanternReply(s,t){
 replyNotes.forEach((n,i)=>{
   const pan=.612*sin(i*.96);
   s.note(n,t+i*noteGap,.084,1.491,'box',pan);
   if(i%2===0)pluck(s,n-12,t+.025+i*noteGap,.076,-pan,.987);
 });
 s.bell(t+.946,1174.66,.141,-.23);
 s.hiss(t,.127,3172,1.389,.386);
}

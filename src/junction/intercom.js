import {floor,hash,windowed} from '../math.js';
import {boards,drum,flip} from './terminal/announcements.js';
import {player} from './ensemble.js';

// The living loudspeakers have two chambers. The first opens with
// the beak, the second gives the call a thin, slightly metallic edge.
const formants=[[423,892],[856,1446],[363,2133]];
export function syllable(end,vowel){
 return (s,n,t,p,d,x,cents)=>{
   const {osc,level,c,gain}=player(s,n,t,d+.023,x,cents);
   osc.type='sawtooth';
   osc.detune.setValueAtTime(-61,t);
   osc.detune.linearRampToValueAtTime(86,t+.27*d);
   osc.detune.linearRampToValueAtTime((end-n)*100,t+d*.875);
   osc.detune.linearRampToValueAtTime((end-n)*100-94,t+d);
   const f=formants[vowel];
   for(const [i,hz] of f.entries()){
     const bell=c.createBiquadFilter();
     bell.type='bandpass';bell.Q.value=i?3.26:2.67;
     bell.frequency.setValueAtTime(hz*.76,t);
     bell.frequency.exponentialRampToValueAtTime(hz,t+d*.327);
     bell.frequency.exponentialRampToValueAtTime(hz*(i?1.122:.863),t+d);
     osc.connect(bell);bell.connect(level);
   }
   gain.setValueAtTime(0,t);
   gain.linearRampToValueAtTime(p,t+d*.133);
   gain.linearRampToValueAtTime(p*.763,t+d*.767);
   gain.linearRampToValueAtTime(0,t+d+.017);
 };
}

export function announcements(cue){
 for(const {time,side,words,rows} of boards){
   for(let j=0;j<rows.length;j++){
     const x=side*(.38+j*.047);
     cue(flip(time,j),(s,t)=>{
       s.tap(t,.097,1.78+j*.168,x);
       s.catchPlate(t+.179*drum,.073,1.95,x);
       s.tap(t+drum*.739,.148,2.482,x);
     });
   }
   for(const [i,[delay,duration,n,end,vowel]] of words.entries()){
     const x=side*(.294+.289*delay);
     const voice=syllable(end,vowel);
     cue(time+delay,(s,t)=>{
       if(i%3===0)s.hiss(t,.054,3964,.074,x);
       s.note(n,t,.19,duration,voice,x);
     });
   }
 }
}

// Snatches of conversations on the two islands. Keep the pitches near
// the underlying chord, and leave space for the public announcements.
// The cast changes on a new circuit, but a seek hears the same words.
export function murmur(s,t,i,notes,visit){
 const room=windowed(13,18,56,64,i);
 if(!room)return;
 const level=room*(1-.652*windowed(22,24,28,30,i))*(1-.616*windowed(41,42,47,49,i));
 const pick=k=>hash(visit,i,k);
 const side=(i%2?1:-1)*(.43+.413*pick(0));
 const when=t+pick(1)*.137;
 const n=notes[1+floor(pick(2)*4)];
 const pitch=440*2**((n-69)/12);
 const kind=floor(pick(5)*4);
 if(kind===0){
   s.glide(when,.442,[.93,1,1.18,.89].map(a=>a*pitch),.032*level,side,side*.816,'reed');
   s.hiss(when+.071,.037*level,768,.421,side);
 }else if(kind===1){
   s.tap(when,.083*level,1.435,side);
   s.hiss(when+.186,.042*level,1797,.286,side);
   s.tap(when+.211,.087*level,1.702,side);
 }else{
   const k=kind===2?0:2;
   s.note(n,when,.061*level,.153,syllable(n+3,k),side);
   s.note(n+4,when+.167,.048*level,.113+.094*pick(6),syllable(n-2,1),side*.9);
 }
}

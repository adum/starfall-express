import {sin,mod} from '../math.js';
import {beat} from '../resonance.js';

// A four-note question from the little metal keys. The wind takes the
// tune at the first reading table, then the keys answer in the high vault.
const song=new Map([
 [-6,64,1.7],[-4,69,1.12],[-3,71,.97],[-2,74,2.11],
 [0,73,2.48],[3,69,.91],[4,66,2],[6,64,1],[7,62,1],
 [8,67,2.82],[11,66,.98],[12,62,2.1],[14,59,1.544],
 [16,66,2.107],[18,69,1.176],[19,71,2.48],[22,73,1.82],
 [24,76,3.062],[27,73,1.164],[28,69,2.142],[30,64,1.328],
 [32,67,3.581],[36,71,1.75],[38,76,1.932],
 [40,78,2.418],[43,74,1],[44,73,2.236],[46,69,1.859],
 [48,71,2.25],[50,74,1.024],[51,78,2.461],[54,74,1.787],
 [56,76,1.977],[58,74,.951],[59,69,1.201],[61,64,.926],[62,62,1.816],
 [64,66,2.291],[67,69,.947],[68,73,.957],[69,74,2.543],
 [72,71,1.723],[74,69,1.811],[76,64,2.418],[79,62,2.493]
].map(([i,...event])=>[i,event]));

// Short attack, nearly harmonic first two modes, a much shorter metallic
// strike and a quiet beating pair at the fundamental.
function celesta(s,n,t,level,length,side){
 const c=s.ctx,p=c.createStereoPanner?.();
 if(p){p.pan.value=side;p.connect(s.music)}
 const base=440*2**((n-69)/12);
 for(const [multiple,gain,k] of [[1,1,1],[1.003,.281,.859],[2.018,.177,.66],[3.937,.086,.331],[5.267,.056,.118]]){
   const tone=c.createOscillator(),amp=c.createGain();
   const end=t+.055+k*length;
   tone.frequency.value=base*multiple;
   amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(gain*level,t+.007);
   amp.gain.exponentialRampToValueAtTime(gain*level*.224,t+(end-t)*.328);
   amp.gain.exponentialRampToValueAtTime(.000016,end);
   tone.connect(amp);amp.connect(p||s.music);tone.start(t);tone.stop(end+.006);
 }
}

function pages(s,t,pan,loud){
 // Turn, catch and settle, with the soft, lower thump of the binding.
 for(const [delay,weight,pitch,width] of [[0,.48,1551,.254],[.082,1,3979,.196],[.129,.626,5231,.153],[.197,.774,1836,.164]]){
   s.hiss(t+delay,.689*loud*weight,pitch*(1+.082*pan),width*(1.02-.14*pan),pan);
 }
 s.tap(t+.246,.434*loud,.964,pan);
}

function room(s,i,t){
 if(i===-6){
   s.glide(t,1.07,[130.81,146.83,174.61,220,261.63,293.66],.045,-.57,.591,'mist');
   pages(s,t+.243,-.526,.13);
 }
 if(i===1||i===5||i===8){
   const side=i===5?.636:-.668;
   s.tap(t,.086,.766,side);s.tap(t+.18,.065,.579,side);
 }
 if(i===13||i===17||i===21||i===24||i===50||i===52||i===68||i===76)
   pages(s,t+.078,i%2===0?-.608:.716,i===68?.215:.122);
 if(i===28||i===30){
   s.note(74,t,.058,2.741,celesta,i===28?-.456:.456);
   s.note(62,t,.041,2.323,'box');
 }
 if(i===37||i===51||i===57||i===71){
   const pan=i===37||i===57?-.764:.638;
   s.hiss(t,.124,2311,.891,pan);
   s.glide(t,1.126,i===57?[370,439,558,443,369]:[219,328,439,659],.039,pan,-pan,'pipe');
 }
 if(i===66||i===70){
   const root=i===66?294:370;
   s.glide(t+.042,.597,[root*.802,root,root*.942,root*.838],.049,.427,.142,'pipe');
 }
}

export function libraryScore(s,i,t,chord){
 const j=mod(i,8),section=i<0?.714:i>74?.794:1;
 const star=i>=32&&i<48;
 room(s,i,t);
 if(j===0){
   s.note(chord[0],t,.156*section,2.184,'harp',-.187);
   for(const k of [1,2,3,4])s.note(chord[k],t+.014*k,.032*section,2.634,'pad',k%2?-.431:.453);
 }
 if(j===4)s.note(chord[0]+12,t,.089*section,1.51,'harp',.154);
 // A rocking harp ostinato changes register with each room.
 const degree=(star?[1,3,5,4,2,5,4,3]:[1,2,4,3,5,2,3,4])[j];
 s.note(chord[degree]+(star&&j%2?12:0),t+.013,(j%2?.063:.081)*section,1.642,
   star&&j%2?celesta:'harp',.52*sin(i*.693));
 if(j===2||j===6){
   const arp=chord[j===2?5:4];
   s.note(arp+12,t+.154,.029*section,1.02,'box',.684);
 }
 const event=song.get(i);
 if(event){
   const [n,d]=event,wind=i>=12&&i<30||i>=48&&i<64;
   s.note(n,t+.015,.097*section,wind?d*beat+.136:1.132+d*.283,wind?'pipe':celesta,wind?.142:-.158);
   if(wind&&d>1.78)s.note(n+12,t+.067,.031,1.609,celesta,-.492);
   if(!wind&&d>=2)s.note(n-12,t+.092,.047,d*beat+.353,'pipe',.231);
 }
}

export function libraryReply(s,t,local){
 const atlas=local>8.19&&local<13.83;
 const dragon=local>=13.83&&local<18.873;
 const picks=atlas?[71,74,78,81,86]:dragon?[67,71,74,76,79]:[62,66,69,73,76];
 pages(s,t,-.55,.141);
 pages(s,t+.309,.489,.112);
 for(let i=0;i<5;i++)s.note(picks[i],t+.094*i,.079-.006*i,1.477,celesta,-.714+.357*i);
 if(dragon)s.glide(t+.243,.811,[392,588,784,663,588],.048,-.637,.438,'pipe');
 if(local>=18.873)s.glide(t+.421,.666,[241,294,287,240],.081,-.198,.286,'pipe');
}

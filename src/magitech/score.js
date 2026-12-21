import {sin,mod} from '../math.js';
import {beat} from '../resonance.js';
import {firstPlate,spacing} from './kit.js';
import {lead,gallery} from './motion.js';

// Music-box escapement, with a high answering voice that swings from
// side to side. Each brush stroke is timed to its wall, between beats.
const theme=new Map([
 [-6,69,1],[-5,71,1],[-4,74,3],[-1,76,1],
 [0,78,2.6],[3,74,.97],[4,71,1.68],[6,66,1.88],
 [8,69,1.55],[10,71,1],[11,69,1],[12,67,2.35],[15,64,1],
 [16,66,2],[18,69,1],[19,73,1],[20,74,3],[23,78,.96],
 [24,76,2],[26,74,1],[27,71,1],[28,69,2.04],[30,66,1.95],
 [32,64,2.45],[35,67,1],[36,71,3.7],
 [40,73,1],[41,74,1.91],[43,78,1],[44,76,2.44],[47,73,1],
 [48,71,2.87],[51,67,1],[52,69,2],[54,71,1.97],
 [56,74,1.631],[58,76,.92],[59,74,1],[60,73,2],[62,69,2],
 [64,66,2.96],[67,69,.91],[68,71,1.87],[70,74,1.88],
 [72,76,2],[74,78,1],[75,76,1],[76,74,3.722]
].map(([k,...event])=>[k,event]));
function awaken(s,t,chord,pan){
 s.hiss(t,.091,1736,.345,pan);
 s.hiss(t+.173,.104,4836,.417,pan);
 s.tap(t+.209,.081,1.377,pan);
 s.glide(t+.248,.907,[184,247,370,440,554,554,493],.021,pan,pan*.476,'mist');
 for(let j=0;j<5;j++)s.note(chord[j+1]+12,t+.354+j*.093,.042,.948,'box',pan*(1-.091*j));
 s.note(chord[2]+24,t+.912,.053,1.586,'harp',pan*.39);
}
export function muralScore(s,i,t,chord,mirror){
 const j=mod(i,8),vol=i<0?.702:i>76?.777:1;
 if(j===0){
   s.note(chord[0],t,.151*vol,2.208,'harp',.014);
   for(let k=1;k<=4;k++)s.note(chord[k],t+.021*k,.032*vol,2.673,'pad',k%2?-.48:.48);
 }
 if(j===4)s.note(chord[0]+12,t,.096*vol,1.48,'harp',-.27);
 const part=i>=32&&i<56;
 const d=(part?[2,3,5,4,2,5,4,1]:[1,3,2,4,3,2,5,3])[j];
 s.note(chord[d],t+.017,(j%2?.052:.081)*vol,1.284,'harp',.552*sin(i*.799));
 if(j%2===0)s.tap(t+.047,.041,j%4?.948:1.21,j%4?.578:-.531);
 if(j===1||j===5||j===7)s.note(chord[d]+12,t+.15,.033,.503,'box',j===1?-.724:.71);
 const m=theme.get(i);
 if(m){
   const [pitch,len]=m;
   s.note(pitch,t+.017,.082*vol,len*beat+.201,part?'box':'pipe',-.114);
   if(len>1.93)s.note(pitch-12,t+.083,.048*vol,len*beat+.517,part?'pipe':'box',.312);
 }
 for(let k=0;k<7;k++){
   const launch=(firstPlate+k*spacing-lead)/18+.145,dt=launch-i*beat;
   if(dt>=0&&dt<beat){
     awaken(s,t+dt,chord,(k%2?.75:-.75)*(mirror?-1:1));
     if(k===6)awaken(s,t+dt+.102,chord,mirror?-.69:.69);
   }
 }
}
const answers={
 koi:[69,74,78,81,78,74],
 hare:[74,69,74,78,81,86],
 squid:[71,74,78,83,81,78,74,71],
 bird:[78,83,81,86,83,88],
 fox:[69,73,76,78,71,74],
 ship:[62,66,69,74,76,81],
 dragon:[66,69,74,78,81,86]
};

export function muralReply(s,t,local,lap,voice,side){
 // A tap speaks for the selected print. At the keyboard, let the
 // most recent arrival answer from its own side of the aisle.
 const plates=gallery(lap);
 let latest=plates[0];
 for(const p of plates)if(p.start+.831<=local)latest=p;
 const who=voice??latest.kind,pan=side??latest.side*.623;
 const phrase=answers[who],tempo=who==='hare'?.144:who==='bird'?.066:.091;
 s.hiss(t,.085,2714,.383,pan);
 for(let j=0;j<phrase.length;j++){
   const x=j/(phrase.length-1),a=t+j*tempo;
   s.note(phrase[j],a,.081-.005*j,1.381,who==='fox'?'wire':'box',pan*(1-.748*x));
   s.note(phrase[j]-12,a+.041*x,.057,1.162,'harp',-pan*x);
   if(who==='hare')s.tap(a,.104,j%2?1.64:1.18,pan);
 }
 if(who==='koi'){
   for(let j=0;j<4;j++)s.glide(t+.105+j*.129,.128,[311+j*71,519+j*162,657+j*184],.035,pan,.162);
 }else if(who==='bird'){
   s.glide(t+.023,.253,[739,986,1319,1175],.048,pan,.223);
   s.glide(t+.313,.184,[987,1479,1175],.041,.142,pan);
 }else if(who==='squid'){
   s.glide(t+.236,.767,[494,740,988,880,1175,988],.048,pan,-pan);
 }else if(who==='fox'){
   s.glide(t+.076,.444,[494,659,740,659,494],.052,pan,0);
 }else if(who==='ship'){
   for(const hz of [220,329.63])s.glide(t+.127,.763,[hz*.928,hz,hz,hz*.97],.041,pan,.117,'horn');
 }else if(who==='dragon'){
   s.glide(t+.087,1.147,[147,220,294,370,294],.054,-.741,-.193,'mist');
   s.glide(t+.301,1.086,[220,294,370,440,587],.046,.724,.226,'pipe');
 }
}

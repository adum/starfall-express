import {floor} from '../math.js';
import {beat} from '../resonance.js';
import {dots,creditTime,keyTime,blocks,coinOffsets,checkpoints,rocks,bugs,strikes,reels,jackpot,boardAt,fireTime} from './round.js';
import {lead,thinPulse,square,plink,ping,kick,snare,tick,spring,laser,crackle,swoop} from './chip.js';

// The scheduler visits every eighth note just once. Assign the
// off-grid events to the preceding visit and retain the sample offset.
const events=new Map();
function cue(at,kind,index=0){
 const step=floor(at/beat+.00001);
 if(!events.has(step))events.set(step,[]);
 events.get(step).push({delay:Math.max(0,at-step*beat),kind,index});
}

dots.forEach((at,i)=>cue(at,'dot',i));
cue(keyTime,'lock');
for(const [i,at] of blocks.entries()){
 for(const [j,d] of coinOffsets.entries())cue(at+d,'dot',i*5+j);
 cue(at,'box',i);
 cue(checkpoints[i]+.143,'leap',i);
}
cue(checkpoints[4],'launch');
for(const [kind,times] of [['rock',rocks],['bug',bugs],['metal',strikes]]){
 times.forEach((at,i)=>{
   cue(fireTime(at),'shoot',i);
   cue(at,kind,i);
 });
}
for(const [i,at] of reels.entries())cue(at,'wheel',i);
cue(jackpot,'win');

function startButton(s,i,t){
 if(i===-9){
   s.tap(t,.12,1.576,.316);
   s.note(81,t+.047,.092,.081,ping,-.113);
   s.note(86,t+.128,.096,.349,plink,.122);
 }
 if(i===-8||i===-7){
   for(let j=0;j<4;j++){
     const n=(i===-8?[57,64,69,73]:[64,69,73,76])[j];
     s.note(n,t+.075*j,.042,.07,thinPulse,j*.267-.4);
   }
 }
 if(i===Math.round(creditTime/beat)){
   s.tap(t,.113,1.874,.297);
   s.note(88,t,.079,.075,ping,.145);
   s.note(93,t+.073,.063,.176,plink,.102);
 }
 if(i===-6){
   s.note(57,t,.061,.129,square,-.521);
   s.tap(t+.144,.162,.913,.341);
   s.note(106,t+.156,.047,.081,snare,.336);
 }
 if(i===-5){
   s.note(76,t,.083,.322,laser,-.053);
   s.note(108,t+.077,.051,.383,crackle,.046);
 }
 if(i>=-5&&i<0){
   const phrase=[45,52,57,61,64,69,73,76,81,85];
   for(let j=0;j<2;j++){
     const k=(i+5)*2+j;
     s.note(phrase[k],t+.15*j,.066,.137,j?lead:square,-.61+.133*k);
   }
   if(i===-2||i===-1)s.note(98,t+.05,.042,.068,tick);
 }
}

function sparkle(s,t,notes,side,step=.066,gain=.057){
 for(let j=0;j<notes.length;j++){
   const last=j===notes.length-1;
   s.note(notes[j],t+step*j,last?gain*1.135:gain,last?.329:step*.93,last?plink:ping,side*(1-j*.169));
 }
}

function pickup(s,t,index,chord,sky,late){
 const pitch=chord[[1,2,3,4,3,2,5,3][index%8]]+24;
 const pan=sky?-.296:(index%2?-.17:.173);
 s.note(pitch-7,t,.038,.041,plink,pan);
 s.note(pitch,t+.034,sky?.044:.05,index%5===4?.197:.112,late?plink:ping,pan);
}

const rumbleSide=[.21,.6,-.59,-.61,.418,-.549];
const wingSide=[.632,-.112,.213,.512,.143,.63,-.496,-.713];
export function cabinetCues(s,i,when,chord,late){
 if(i<0){startButton(s,i,when);return}
 if(i===64){
   s.note(57,when,.092,.295,laser);
   s.note(31,when+.163,.164,.376,kick);
 }
 for(const {delay,kind,index:k} of events.get(i)||[]){
   const t=when+delay;
   if(kind==='dot')pickup(s,t,k,chord,i>=24,late);
   if(kind==='leap'){
     s.note(k%2?54:57,t,.085,.224,spring,-.27);
     s.note(82,t,.035,.084,snare,-.191);
   }
   if(kind==='lock'){
     s.tap(t+.041,.165,1.44,.052);
     s.note(101,t+.128,.058,.227,crackle,.063);
     sparkle(s,t+.017,[69,73,76,81,86],.285,.066,.075);
   }
   if(kind==='box'){
     s.note(56,t,.073,.121,kick,-.135);
     s.note(113,t,.057,.057,snare,.061);
     sparkle(s,t+.031,[[78,81,86],[74,78,83],[71,74,79],[76,79,81,88]][k],.271,.071,.067);
   }
   if(kind==='launch'){
     s.note(55,t,.112,.367,spring,-.22);
     s.note(98,t+.037,.057,.489,crackle,-.461);
     for(let j=0;j<6;j++)s.note(40+7*j,t+.073*j,.041,.055,lead,-.62+j*.13);
   }
   if(kind==='shoot'){
     const side=k%2?.364:-.395;
     s.note(87-(k%3)*2,t,.065,.154,laser,side);
   }
   if(kind==='rock'){
     const side=rumbleSide[k];
     s.note(101-k%3*3,t,.087,.249,crackle,side);
     s.note(33+k%2*6,t,.104,.214,kick,side*.62);
     s.note(67,t+.062,.026,.171,laser,-side);
   }
   if(kind==='bug')s.note(68+(k%3)*5,t,.05,.184,swoop,wingSide[k]);
   if(kind==='metal'){
     s.note(102,t,.031,.126,snare,.103);
     s.note(50,t+.012,.041,.113,laser,-.108);
   }
   if(kind==='wheel')sparkle(s,t+.021,[[76,81,85],[73,76,81],[69,73,76]][k],(k-1)*.328,.062,.06);
   if(kind==='win'){
     s.note(103,t,.097,.487,crackle,-.128);
     sparkle(s,t+.054,[62,66,69,74,78,81,86],.549,.081,.072);
     for(let j=0;j<9;j++)s.note([86,81,78][j%3],t+.127+j*.112,.023,.133,ping,j%2?.713:-.748);
   }
 }
}

export function arcadeReply(s,t,age){
 const board=boardAt(age);
 const phrase=[[71,74,78,83],[74,78,81,86],[76,79,83,88]][board];
 s.note(57,t,.048,.232,[swoop,spring,laser][board],-.203);
 sparkle(s,t+.076,phrase,-.473,.087,.089);
 s.note(phrase[3]-12,t+.456,.064,.285,square,.419);
}

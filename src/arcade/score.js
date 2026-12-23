import {floor,mod} from '../math.js';
import {beat} from '../resonance.js';
import {lead,thinPulse,square,reed,bass,plink,ping,kick,snare,tick} from './chip.js';
import {cabinetCues} from './effects.js';

// Ten measures, three for each board and one for the payout.
// Sixteenths in D. 0 closes the gate and -1 ties a note across a cell.
export const changes=[0,3,1,0,2,3,4,2,6,7];
const melody=[
 [74,-1,69, 0,71,74,-1,78, 0,76,74,-1,69,-1, 0,66],
 [67,-1,71, 0,74,-1,71,74, 0,76,79,-1,-1,78,76, 0],
 [73,76,81,-1, 0,76,73,69,71,73,-1,76, 0,81,78,76],
 [74,-1,69, 0,71,74,-1,78, 0,81,-1,-1,78,76,74, 0],
 [71,-1,66, 0,69,71,-1,74, 0,78,-1,76,74,-1,-1, 0],
 [79,78,76, 0,74,-1,71,69,67,71,74,-1,79,-1,81, 0],
 [ 0, 0, 0,71,76,-1,-1, 0,79,78,76, 0,71,-1,67,71],
 [74,-1,-1,66,71,-1, 0, 0,74,73,71, 0,66, 0,74,78],
 [76, 0,69,76, 0,78,81,-1, 0,76,81, 0,78,81,85,-1],
 [86,-1,81, 0,78,76,74,-1, 0,69,74,78,81,-1,-1,-1]
];
const thirds={1:4,2:3,4:3,6:4,7:3,9:3,11:4};

function theme(s,bar,cell,t,late){
 const row=melody[bar],n=row[cell];
 if(n<=0)return;
 let count=1;
 while(row[cell+count]===-1)count++;
 const length=count*beat*.5-(count===1?.041:.024);
 const upper=bar>=3&&bar<6;
 const solo=upper?(late?lead:square):bar>=6&&bar<9?reed:lead;
 const side=late?.189:-.174;
 s.note(n,t,n>=81?.066:.083,length,solo,side);
 // The other pulse channel takes a third below the jumping tune.
 // In the vector field it answers with a short delayed octave.
 if((upper&&cell%4<2)||(bar===9&&cell>=6))
   s.note(n-thirds[n%12],t+.004,.046,length,thinPulse,-side);
 if((bar<3||bar===8)&&count>1)
   s.note(n-12,t+.221,.034,.169,square,-side*3.19);
}

const walking=[
 [0,0,12,7,0,7,12,7],
 [0,7,12,7,0,12,7,12],
 [0,12,0,7,12,0,7,0]
];

function rhythm(s,t,i,chord,late){
 const bar=floor(i/8),j=mod(i,8),board=Math.min(2,floor(i/24));
 const base=chord[0]+(chord[0]<36?12:0);
 const n=base+walking[board][j];
 const run=board===2;
 const sync=j===2||j===5;
 const slide=late?-1:1;
 s.note(n,t,j%2?.093:.123,sync?.126:.249,bass,-.06);
 s.note(n+12,t,run?.051:.022,run?.162:.114,run?reed:square,-.149);
 if(sync||run&&j%2===1)s.note(base+(j%2?12:7),t+.15,.081,.116,bass,.056);
 if(j%4===0||j===3&&board!==1||j===7&&run){
   s.note(31,t,run?.188:.152,.174,kick);
   s.note(103,t,.031,.047,snare);
 }
 if(j%4===2){
   s.note(107,t,.072,.13,snare,.134);
   s.note(51,t,.066,.117,kick,.057);
 }
 s.note(119,t+.15,j%2?.022:.016,j%4===3?.083:.047,tick,slide*.433);
 if(run&&j%2)s.note(116,t+.231,.015,.042,tick,-slide*.337);
 if(j===7&&(bar===2||bar===5||bar===8)){
   for(let q=0;q<3;q++)s.note(96+4*q,t+.075*(q+1),.049+.013*q,.067,snare,slide*(q-1)*.44);
 }
}

// Rapid chord runs on one channel give the impression of harmony.
function brokenChord(s,t,i,chord,late){
 const j=i%8;
 if(i<48&&j%2===0)return;
 if(i>=48&&(j%4===2||j===0))return;
 const climb=[1,2,4,3];
 const roll=late?[3,2,1,2]:climb;
 const fast=i>=48;
 const up=fast?.05625:.075;
 const gain=fast?.024:.029;
 const shift=(i<24&&j%4===1||fast)?12:0;
 const count=fast?4:3;
 for(let k=0;k<count;k++){
   const n=chord[roll[(k+(i%4===1?1:0))%4]]+shift;
   const side=(late?-1:1)*(j%4<2?.568:-.526);
   s.note(n,t+.027+up*k,gain,up-.005,fast?square:thinPulse,side);
 }
}

export function arcadeScore(s,i,t,chord,late){
 cabinetCues(s,i,t,chord,late);
 if(i<0)return;
 const bar=floor(i/8),cell=i%8*2;
 theme(s,bar,cell,t,late);
 theme(s,bar,cell+1,t+beat/2,late);
 if(i<75){
   rhythm(s,t,i,chord,late);
   brokenChord(s,t,i,chord,late);
   if(i===49||i===68)s.tap(t+.019,.047,1.676,.45);
 }else{
   if(i===75){
     s.note(38,t,.129,.522,bass);
     s.note(30,t,.15,.321,kick);
     s.note(104,t,.071,.263,snare);
   }
   if(i===77||i===78){
     const perfect=s.arcadeStars===3;
     const run=perfect?[74,78,81,86,90,86,81,86]:[66,69,74,78,81,78,76,74];
     for(let j=0;j<4;j++){
       const k=(i-77)*4+j;
       s.note(run[k],t+j*.075,.067,k===7?.547:.095,perfect?ping:plink,-.414+.118*k);
     }
   }
   if(i===79){
     for(let j=0;j<3;j++)s.note([50,57,66][j],t+.073*j,.043,1.047,'box',-.43+.43*j);
   }
 }
}

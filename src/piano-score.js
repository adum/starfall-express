import {beat} from './resonance.js';

// Ten bars in D major. Note positions are in eighths, including the little
// crushed notes, triplets and the two-handed run up to the last chord.
export const harmony=[0,3,4,1,2,5,3,4,6,0];
const melody=[
 [[0,69],[1,74],[2,78,1.62],[4,76],[5,74],[6,81,1.72]],
 [[0,79,2.46],[3,78],[4,74,1.51],[6,71],[7,69]],
 [[0,67],[.5,71],[1,76],[2,78],[2.5,76],[3,74],[4,71],[5,67],[6,66],[7,64]],
 [[0,69,1.96],[2,73],[3,76],[4,81,1.57],[6,76],[6.5,78],[7,81]],
 [[0,83,1.36],[1.5,81,.49],[2,78],[3,74],[4,73,.22],[4.22,74,1.29],[6,71],[7,74]],
 [[0,73,1.34],[1.5,69,.49],[2,66],[3,64],[4,66,1.41],[6,69],[6.5,73],[7,76]],
 [[0,79,1.44],[1.5,78,.46],[2,74],[3,71],[4,74,.67],[4.67,78,.67],[5.33,79,.67],[6,83,1.75]],
 [[0,83],[.5,81],[1,79],[1.5,78],[2,76],[2.5,74],[3,71],[3.5,69],[4,67],[5,71],[6,76],[7,79]],
 [[0,81,1.44],[1.5,76,.5],[2,74],[3,73],[4,69],[4.33,73],[4.67,76],[5,78],[5.33,81],[5.67,85],[6,88],[6.33,90],[6.67,93],[7,97]],
 [[0,98,2.81],[3,93],[4,90,2.8],[6,81,1.94]]
];
const left=[
 [38,45,50,54,57,61],[31,38,43,50,54,59],[40,47,52,55,59,62],[33,40,45,52,57,61],
 [35,42,47,50,54,59],[30,37,42,49,52,57],[31,38,43,50,54,59],[40,47,52,55,59,62],
 [33,40,45,52,57,62],[26,38,45,50,54,61]
];
export const duet=Array.from({length:80},()=>[]);
export const score=[];
function write(bar,step,pitch,gain,duration,hand){
 const slot=bar*8+Math.floor(step);
 const delay=(step%1)*beat;
 const note={pitch,gain,duration,hand,delay,at:slot*beat+delay};
 duet[slot].push(note);score.push(note);
}
for(let bar=0;bar<10;bar++){
 const dynamics=[.84,.78,.81,.89,.76,.67,.89,.98,1.04,1][bar];
 const bass=(step,k,gain=.7,len=1.18)=>write(bar,step,left[bar][k],gain*dynamics,len,0);
 for(const [step,pitch,length=.86] of melody[bar]){
   const strength=step%4===0?1:step%2===0?.91:step%1===0?.79:.69;
   write(bar,step,pitch,strength*dynamics,.216+beat*length,1);
 }
 bass(0,0,1,2.04);
 if(bar===9){
   for(let k=1;k<=5;k++)bass(.072*k,k,.79,2.31);
   write(bar,.43,66,.66,2.21,1);
   write(bar,.52,74,.63,2.18,1);
 }else if(bar>=4&&bar<=6){
   // Stride bass for the solo. The chord falls just behind the beat.
   bass(2,3);bass(2.055,4,.53);bass(2.1,5,.47);
   bass(4,1,.82,1.33);bass(6,3,.62);bass(6.063,4,.51);
 }else{
   const walk=[1,2,3,4,3,5,3];
   walk.forEach((k,j)=>bass(j+1,k,j===3?.71:.53,1.36-.09*j));
   if(bar===8){bass(4,0,.8);write(bar,4.06,61,.5,.87,0)}
 }
}
score.sort((a,b)=>a.at-b.at);
export const encore=[74,78,81,86,85,86,93];
export const flourish=.103;
export const naturals=[0,2,4,5,7,9,11];
export const hasSharp=k=>k!==2&&k!==6;
// An 88-key grand starts at A0 and ends at C8. The keyboard rings use
// the same spacing, including the break between the two end keys.
export const grandKeys=Array.from({length:52},(_,i)=>i<51&&hasSharp((i+5)%7));

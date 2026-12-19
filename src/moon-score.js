import {sin,cos,windowed} from './math.js';
import {beat} from './resonance.js';
import {pads,bound} from './moon-plan.js';
import {trains,wagonOffset} from './moon-trains.js';
import {bucketPeriod} from './moon-wheel.js';
import {seatTime} from './moon-crane.js';

// A whistle in the receiver. The pilot echoes the station's rising call
// an octave higher, with two short carrier clicks at the end.
export function lunarReply(s,t,age){
 const side=age<3.7||age>9&&age<12||age>18.7?-.54:.54;
 s.hiss(t,.125,2571,.211,.067);
 s.note(74,t+.037,.113,.593,'chip',.04);
 s.note(81,t+.188,.093,.572,'chip',.13);
 s.hiss(t+.319,.112,1277,.965,side);
 s.glide(t+.361,.82,[209,288,295,291,238,177],.074,0,side,'mist');
 for(const [i,n] of [86,93,90].entries()){
   s.note(n,t+.721+.157*i,.084,1.034,'box',side);
 }
 s.hiss(t+1.301,.073,3126,.093,side);
 s.hiss(t+1.39,.077,2641,.112,side);
}

// Transmitted through the rails and the hull. The pad numbers can be
// picked out by counting the radio pips just before touchdown or liftoff.
function operations(s,t,i){
 const at=(age,f)=>{
   if(Math.floor(age/beat)===i)f(t+age-i*beat);
 };
 for(const [j,{x,land,launch}] of pads.entries()){
   const side=Math.sign(x)*.679;
   const time=land||launch;
   at(time-(launch?.845:1.428),when=>{
     for(let k=0;k<=j;k++)s.note(81,when+.133*k,.076,.53,'chip',side);
     const pitches=launch?[39,48,54,56,73,82,98]:[98,82,73,61,55,52,48];
     s.glide(when,launch?2.73:1.596,pitches,.123,side,.365*side,'pulse');
   });
   at(time,when=>{
     s.glide(when,.375,[122,73,44,37],.167,side,side*.3,'mist');
     s.tap(when,.575,.471,side);
     s.catchPlate(when+.088,.31,.623,side*.67);
     s.hiss(when+.029,.451,489,1.236,side,'lowpass');
     if(launch){
       s.glide(when+.319,2.73,[55,66,82,99,146.8,220,293.66],.084,side,.12,'ooh');
       s.glide(when+.644,2.381,[147,169,220,292,441,440],.043,side,-.22,'wire');
     }else s.note(86,when+.24,.076,1.76,'wire',side);
   });
 }
 at(seatTime,when=>{
   s.tap(when,.619,.642,.567);
   s.catchPlate(when+.057,.271,.91,.647);
   s.catchPlate(when+.14,.216,1.19,.719);
   s.note(78,when+.231,.068,1.397,'box',.674);
 });
 for(const train of trains){
   const side=Math.sign(train.speed),local=side===1;
   at(train.pass-.849,when=>{
     const f=local?329.628:146.832;
     s.glide(when,1.989,[1.087,1.08,1,.928,.921].map(q=>q*f),.069,
       -.854*side,.89*side,local?'pipe':'horn');
     s.glide(when+.213,1.795,[1.62,1.52,1.38].map(q=>q*f),.042,
       -.75*side,.913*side,'mist');
   });
   for(let j=0;j<train.cars;j++){
     const time=train.pass+wagonOffset(train,j)/Math.abs(train.speed);
     at(time,when=>{
       const pan=side*(.67-1.34*j/(train.cars-1));
       s.tap(when,local?.123:.185,local?1.145:.659,pan);
       s.tap(when+.076,.081,local?1.391:.814,pan+.04*side);
     });
   }
 }
 // The courier's sample scanner signs off as all four feet touch down.
 at(bound.start+bound.duration,when=>{
   s.tap(when,.173,.787,.392);
   s.glide(when+.077,.155,[587,735,740],.054,.451,.419,'chip');
   s.glide(when+.253,.209,[741,881,881],.048,.407,.38,'chip');
 });
 // One muted knock for each bucket passing the base of the digger.
 for(let k=23;k<=29;k++)at(k*bucketPeriod,when=>{
   s.tap(when,.284,.561,.642);
   s.hiss(when+.021,.313,551,.48,.712,'lowpass');
   s.catchPlate(when+.111,.071,.931,.58);
 });
}

// Eight subdivisions to a bar. Carry D, A, F# from the radio beacon
// through the assembly yard, stretch it into long glassy notes inside
// the gardens, then climb back to orbit in open fifths.
const tune=[
 [74,0,81,78,0,0,76,73],
 [69,0,0,76,73,0,0,69],
 [71,74,0,78,81,0,0,78],
 [76,0,73,69,0,0,76,0],
 [71,0,78,0,0,79,0,78],
 [74,0,0,0,81,0,0,78],
 [76,0,0,69,0,0,74,0],
 [71,0,74,0,78,0,74,71],
 [74,0,81,78,0,74,0,76],
 [76,0,81,0,86,0,88,0]
];
export function lunarScore(s,i,t,notes){
 const j=i&7,bar=Math.floor(i/8);
 const glass=windowed(31,37,46,51,i);
 const pan=.581*sin(.716*i);
 operations(s,t,i);
 if(j===0){
   s.note(notes[0],t,.143,3.441,'pad',-.063);
   for(const k of [1,2,4,5]){
     s.note(notes[k],t+.068*k,.04,3.149,'pad',.267*(k-3),k%2?3:-3);
   }
 }
 if(i<0){
   if(j%3===0)s.note([74,81,78][j/3],t,.069,1.545,'box',.31*j-1);
   return;
 }
 const n=tune[bar][j];
 if(n){
   s.note(n,t,.121-.062*glass,2.187,'box',pan*.619);
   s.note(n-12,t+.037,.055+.032*glass,glass?1.769:.983,'pipe',-pan*.61);
 }
 if(j===0||j===3||j===5){
   s.note(notes[0]+(j===3?7:12),t,.129-.082*glass,1.222,'pulse',.171*pan);
 }
 if(j%2||glass>.198){
   const k=[1,2,4,3,5,4,3,1][j];
   s.note(notes[k]+12,t+.081,.049+.017*cos(i),1.593,'harp',-pan);
 }
}

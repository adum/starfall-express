import {mod,rng} from './math.js';

const ends=[['fair','abbey'],['abbey','works'],['works','fair'],
            ['fair','works'],['works','abbey'],['abbey','fair']];
const passages=['station','road','truss'];
const shore=['ferry','clock','harbour'];
const grove=['plane','radio','wind'];
const fires=['logs','drum','kettle','brazier','hearth'];

// Neighbouring visits use different landmarks in all five places. Shuffle
// the two ends independently of the middle, never repeating a skyline
// within a ride. Everything in one visit is stable under seek and resize.
export function emberPlan(seed){
 const r=rng(seed+6357),[first,last]=ends[mod(seed,ends.length)];
 const pick=(choices,period)=>choices[mod(seed+Math.floor(seed/period),choices.length)];
 const districts=[first,pick(passages,7),pick(shore,5),pick(grove,11),last];
 const wind=r.sign()*r(.62,1.46),mist=r(.36,.96);
 const side=r.sign();
 // The camera can see all the way down some of the side streets.
 // Leave these fires well back from the railway. Keep the sheltered
 // groups close enough to greet, with long dark gaps between them.
 const outerPier=mod(seed,3)!==0;
 const places=[
   [-22,-1,2,3,21,29], [10,1,4,5], [36,side,1,3,28,36], [53,-side,0,1,47,62],
   [85,1,3,5], [106,-1,3,4,39,55], [127,1,1,2,13,15], [150,-1,4,5],
   [173,1,0,3,24,30], [207,1,4,5,...(outerPier?[39,47]:[11,14])],
   [240,-1,2,4,...(outerPier?[10,14]:[18,21])], [267,1,1,3,21,29],
   [293,1,3,4,44,61], [325,-1,4,5], [351,-1,1,2,24,34], [382,-1,3,5],
   [403,1,0,2,22,29], [428,1,4,5,12,19], [464,-1,2,3,36,48], [501,1,1,2,48,68]
 ];
 const sites=[];
 let next=r.int(0,4);
 for(const [station,bank,lo,hi,inner=10.4,outer=12.7] of places){
   if((station===53||station===173||station===351||station===403)&&r()<.54)continue;
   const s=station+r(-4,4),count=r.int(lo,hi);
   const pier=station===207||station===240;
   const size=count>=4?r(1.01,1.21):count===0?r(.48,.72):r(.73,1.04);
   const x=bank*r(inner,outer);
   const kind=count?fires[next]:r.pick(['scrap','drum']);
   const shelter=station===85||station===150||station===382?
     r.pick(['tarp','tent','wall']):'';
   sites.push({s,x,count,size,kind,shelter,pier,seed:r.int(0,2147483646)});
   next=(next+r.int(1,4))%fires.length;
 }
 return {seed,districts,sites,wind,mist,side,copper:r(.38,.93),boat:mod(seed,2)===0};
}

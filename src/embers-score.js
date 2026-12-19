import {sin,hash,abs,smooth} from './math.js';
import {emberPlan} from './embers-plan.js';
import {beat} from './resonance.js';

export function answeringBell(s,t){
 s.bell(t+.063,146.83,.42,-.28);
 s.bell(t+.651,110,.197,.52);
 s.hiss(t+.19,.142,846,1.08,.38,'lowpass');
}

// Keep each sound on the bank where its source is visible.
function distant(s,kind,t,pan){
 if(kind==='abbey'){
   s.bell(t,123.47,.238,pan);
   s.bell(t+.973,92.5,.116,pan*.7);
 }else if(kind==='fair'){
   // A turning axle and the last three notes of a music box.
   s.glide(t,1.82,[242,265,224,254,238,161],.032,pan,pan*.79,'mist');
   for(const [j,key] of [76,71,74].entries())s.note(key,t+j*.479,.046,2.18,'box',pan,-14+j*4);
 }else if(kind==='works'){
   s.hiss(t,.247,474,2.76,pan,'lowpass');
   s.glide(t,2.24,[86,81,79,68,61],.052,pan,pan,'mist');
 }else if(kind==='ferry'){
   for(const hz of [73.4,110])s.glide(t,2.71,[.93,1,1,.987,.93].map(f=>f*hz),.064,pan,pan*.73,'horn');
 }else if(kind==='clock'){
   for(let k=0;k<3;k++)s.bell(t+.743*k,146.83,.212-k*.05,pan);
 }else if(kind==='harbour'){
   s.glide(t,1.91,[182,257,240,268,221,138],.026,pan,pan,'mist');
   for(let k=0;k<6;k++)s.tap(t+.347*k,.064,2.25+k*.11,-pan);
 }
}

export function embersScore(s,i,t,notes,plan=emberPlan(0)){
 const side=.67*sin(i*1.43);
 // Leave long silences between the bell and the thin, wavering fifth.
 if(i%8===0){
   s.note(notes[0],t,.112,4.52,'pad',-.19);
   s.note(notes[2],t+.18,.029,4.05,'pad',.39,-6);
   s.hiss(t,.174,312+72*sin(i),2.33,side,'lowpass');
 }
 const [first,crossing,shore,grove,last]=plan.districts;
 if(i===4)distant(s,first,t,plan.side*.63);
 if(i===67)distant(s,last,t,-plan.side*.63);
 if(i===34)distant(s,shore,t,-.61);
 if(plan.boat&&(i===39||i===43))s.hiss(t,.152,701,.721,.72,'lowpass');
 if(i===21){
   if(crossing==='station')s.bell(t,220,.154,.06);
   const count=crossing==='road'?2:crossing==='truss'?4:8;
   for(let j=0;j<count;j++)s.tap(t+j*.32,.091,1.14+.367*(j%2),j%2?.29:-.31);
 }
 if(i===41){
   s.bell(t,92.5,.18,side);
   s.bell(t+.817,92.5,.067,-side);
 }
 if(i===50){
   if(grove==='radio'){
     for(const dt of [0,.24,.96,1.68])s.glide(t+dt,.177,[587,584,552],.028,.55,.53);
   }else if(grove==='wind'){
     for(const dt of [0,1.14,2.28])s.hiss(t+dt,.204,422,.81,.52,'lowpass');
   }else s.glide(t,2.74,[130,132,116,91,72,62],.039,.61,.35,'mist');
 }
 if(i===10||i===32||i===52||i===69){
   const hz=i===32?185:i===69?146.83:123.47;
   s.glide(t,3.23,[.96,1,1.005,.995,1,1,1.01,.988].map(k=>hz*k),.038,side,-side,'ooh');
   s.note(notes[3],t+.48,.022,3.26,'pad',-.57);
 }
 // Irregular sharp cracks over a soft bed of burning wood. Offset the
 // listener toward the rear coach, where the camera rides.
 for(const {s:station,x,size} of plan.sites){
   const d=station-i*beat*18+5,near=smooth(23,1,abs(d));
   if(!near)continue;
   const range=Math.hypot(x,d,6);
   const pan=x/range;
   const gain=size*near*Math.min(1,15/range)**1.6;
   const roll=hash(i,station);
   if(i%2===0)s.hiss(t,.114*gain,789,.78,pan,'lowpass');
   if(roll>.22){
     const at=t+.184*hash(station,i);
     s.hiss(at,.128*gain,2230+4580*roll,.023+.051*roll,pan);
     if(roll>.63)s.hiss(at+.048,.064*gain,3540,.033,pan);
     if(roll>.82)s.tap(at,.067*gain,2.65,pan);
   }
 }
}

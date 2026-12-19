import {hash,mod,max,min,abs,windowed,smooth} from './math.js';
import {beat} from './resonance.js';
import {gong} from './siege-plan.js';

// A pipe and tabor in D, with a drone and an answering pair of horns.
// Leave rests for the slings and the ringing of the gate chains.
const tune=[
 [74,76,78,81,78,0,76,74],
 [69,0,74,76,78,76,74,0],
 [71,73,74,78,76,74,71,69],
 [67,71,74,76,74,71,69,0],
 [74,0,69,74,78,0,81,0],
 [81,79,78,74,76,0,74,0],
 [71,0,69,0,74,76,78,0],
 [76,0,74,71,69,0,0,0],
 [67,69,71,74,79,78,76,74],
 [76,78,81,76,74,0,69,0]
];
function call(s,t,hz,gain,pan,d){
 s.glide(t,d,[.911,.989,1,1.002,1,.997,1.001,.993,.971].map(k=>k*hz),gain,pan,pan*.78,'signal');
 s.glide(t+.014,d*1.038,[.97,1.002,.999,.994,.98].map(k=>k*hz*.5),gain*.742,pan*.86,pan,'horn');
}
export function fanfare(s,t){
 call(s,t,293.665,.128,-.54,.284);
 call(s,t+.273,440,.108,.49,.217);
 call(s,t+.487,587.33,.143,-.45,1.053);
 s.bell(t+.692,880,.206,.316);
}

// Schedule by absolute time within the stop. Rapid manual replays replace
// this plan alongside the moving engines, so the sound follows each shot.
export function siegeCues(plan,i,play){
 const from=i*beat;
 function near(kind,at,period,id){
   const delay=mod(at-from,period);
   if(delay<beat)play(kind,delay,id);
 }
 for(let j=0;j<plan.shots.length;j++){
   const q=plan.shots[j];
   near('fling',q.fire,q.period,j);
   near('wall',q.fire+q.duration,q.period,j);
 }
 plan.volleys.forEach((a,j)=>near('bow',a+.147,plan.interval,j));
 plan.rams.forEach((a,j)=>near('gate',a,gong,j));
}

function battle(s,plan,i,t){
 const sec=i*beat,focus=windowed(7,12,21,24,sec),ear=-140+15.5*(sec-9);
 siegeCues(plan,i,(which,delay,j)=>{
   const at=t+delay;
   if(which==='gate'){
     const gain=windowed(12.3,16.02,19.54,22.9,sec)*(j?.491:1);
     if(gain<.007)return;
     const side=[-.114,-.74,.72][j];
     s.tap(at,.54*gain,.516,side);
     s.hiss(at,.466*gain,367,.357,side,'lowpass');
     s.glide(at,.254,[132,72,55,47,43],.185*gain,side,side,'mist');
     s.catchPlate(at+.038,.197*gain,.476,side);
     s.tap(at+.112,.15*gain,.746,-side);
   }else if(which==='bow'){
     if(focus<.04)return;
     const pan=(j-4)*.19;
     s.hiss(at,.073*focus,2665,.127,pan);
     s.glide(at+.093,.247,[1831,1457,1121,914,634],.014*focus,pan,-pan,'pipe');
     s.tap(at+.03,.073*focus,2.44,pan);
   }else{
     const shot=plan.shots[j],dx=(which==='wall'?shot.mark:shot.x)-ear;
     const pan=max(-.86,min(.85,dx*.014));
     const volume=(.171+.84*windowed(2.6,8.2,21.7,24,sec))*(1-.863*smooth(9,101,abs(dx)));
     if(volume<.06)return;
     if(which==='fling'){
       s.tap(at,.32*volume,.627,pan);
       s.hiss(at,.23*volume,813,.414,pan);
       s.glide(at,.284,[112,144,181,141,64],.049*volume,pan,-.4*pan,'reed');
     }else{
       s.tap(at,.36*volume,.533,pan);
       s.hiss(at,.414*volume,617,.409,pan,'lowpass');
       s.glide(at,.321,[119,62,49,38,36],.113*volume,pan,.59*pan,'mist');
       s.tap(at+.121,.146*volume,1.328,pan+.1);
     }
   }
 });
}

export function castleScore(s,i,t,n,plan){
 const j=i%8,bar=Math.floor(i/8),side=j%2?-.36:.365;
 if(plan)battle(s,plan,i,t);
 if(j===0){
   for(const k of [1,2])s.note(n[k]-12,t,.057,2.941,'pad',k===1?.29:-.35);
   s.note(38,t,.087,2.871,'ooh',.11);
 }
 const pitch=tune[bar][j];
 if(pitch){
   const len=tune[bar][j+1]===0?.756:.42;
   s.note(pitch,t,.116,len,'pipe',-.346);
   s.note(pitch-12,t,.083,len*2.346,'harp',.417);
   if(i<35&&j%3===1)s.note(pitch+2,t+.235,.057,.331,'harp',.476);
 }
 if(i%2===0){
   s.note(n[j===0?0:j===2?2:j===4?1:3],t,.187,1.214,'harp',side);
   if(i>7&&i<69){
     s.glide(t,.215,[127,102,86,73,68,64],.126,-.104,-.12,'mist');
     s.tap(t,.191,.852,-.106);
   }
 }
 if(i>11&&i<67&&j%4===3){
   s.hiss(t,.131,1341,.213,.206);
   s.tap(t+.021,.145,1.48,.237);
   if(j===7)s.tap(t+.164,.092,1.722,.22);
 }
 if(i===0||i===5||i===74)s.bell(t,i===5?440:587.33,.184,.541);
 if(i===8||i===16||i===32||i===48||i===64)call(s,t,i===48?293.665:220,.071,-.59,1.36);
 if(i===11||i===19||i===34||i===50||i===67)call(s,t,i===50?440:293.665,.083,.436,.96);
 if(i>=14&&i<36||i>=69&&i<80){
   const pan=i<36?.49:-.35;
   for(const [lag,speed,force] of [[.014,.78,.159],[.111,1.16,.113],[.173,.987,.103]]){
     s.tap(t+lag,force,speed+.143*hash(i,43),pan);
   }
 }
}

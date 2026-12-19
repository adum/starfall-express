import {rng,mod,smooth,v,sin,cos,mix} from './math.js';

// The train sweeps through the gap in the batteries. A few leading
// machines have a firing window so the rider always sees them work.
// Other volleys are independent across the valley.
export const batteries=[
 // x, z, target x, size, first featured release, counterweight
 [-86,55,-54,1,13.33,true],[-57,48,-27,1.09,15.46,false],
 [-111,109,-58,.99,9.92,true],[-96,126,-18,.97,7.53,true],
 [-147,51,-91,1.1,4.64,false],[-29,105,13,.97,6.53,true],
 [27,101,9,1.073,8.69,true],[79,82,54,1,14.79,true],
 [51,56,26,1.09,19.11,false],[94,61,65,.921,21.41,true],
 [-67,95,-42,1.064,6.4,false],[12,123,31,1.121,11.51,true]
];
export const rams=[0,-80,78];
export const ladders=[-88,-73,-49,-37,-31,-26,26,31,36,41,67,73,85,90];
export const gong=1.8;
export const ramAt=(t,i,plan)=>mod(t-plan.rams[i],gong);
export const volleyAt=(t,bank,plan)=>mod(t-plan.volleys[bank],plan.interval);

export function battlePlan(seed){
 const r=rng(seed);
 const shots=batteries.map(([x,z,to,size,at,heavy],i)=>{
   const delay=(i===0||i===1||i===8?.37:1.79);
   const fire=at+r(-delay,delay),period=r(heavy?5.83:4.18,heavy?7.031:5.74);
   const mark=to+r(-3.486,3.486);
   const yaw=Math.atan2(x-to,z);
   const duration=r(heavy?3.14:2.43,heavy?3.92:2.98)+.01*(z-50);
   return {x,z,heavy,size,mark,yaw,fire,period:Math.max(period,duration+1.51),duration,heat:r(0,1),key:r.int(1,74793)};
 });
 const interval=r(2.41,3.29);
 // The centre and the two wings follow separate volley calls.
 const calls=[r(0,interval),r(0,interval),r(0,interval)];
 const volleys=Array.from({length:8},(_,i)=>calls[i<3?0:i<5?1:2]+r(0,.271));
 return {seed,shots,interval,volleys,wind:r(.774,1.26),
   rams:[18.11+r(-.17,.17),r(0,1.8),r(0,1.8)],bridges:[r(12.33,13.56),r(17.1,18.6)],
   charge:r(.79,1.25),phase:r(0,22),cavalry:r(-.86,.86),birds:r(15.14,16.62)};
}

// Time is relative to release. The sling, stone, impact and score all
// use this same phase even when the viewer jumps or drops a frame.
export const cycle=(t,s)=>mod(t-s.fire+.822,s.period)-.822;
export const pivot=heavy=>heavy?13.924:5.01;
export const length=heavy=>heavy?12.6:7.433;
export function lever(t,heavy){
 const ready=heavy?-.847:-.382,swing=heavy?.596:.387;
 const fling=smooth(-swing,.305,t),release=smooth(-swing,.305,0);
 const angle=mix(ready,heavy?1.037:1.062,fling/release);
 const draw=smooth(heavy?.691:.482,heavy?3.73:2.887,t);
 const recoil=t>.29?.104*Math.sin((t-.29)*16)*Math.exp(-4.526*(t-.29)):0;
 const sling=mix(-2.489,1.251,smooth(-swing,.035,t)/smooth(-swing,.035,0));
 return {angle:mix(angle+recoil,ready,draw),sling:mix(sling,-2.489,draw)};
}
export function cradle(heavy,{angle,sling}){
 const l=length(heavy);
 return v(0,pivot(heavy)+l*sin(angle)+(heavy?3.66*sin(sling):.855*cos(angle)),
   l*cos(angle)+(heavy?3.66*cos(sling):-.855*sin(angle)));
}

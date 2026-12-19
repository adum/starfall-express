import {clamp,max,mod,smooth} from '../math.js';
import {frame} from './map.js';

// Signed distance from the end of an eased braking interval. Integrating
// the speed makes the axles stop at the same marks on every frame rate.
export function roll(t,duration){
 const u=clamp(t/duration);
 return duration*u*u*u*(1-u*.5)+max(0,t-duration);
}
export const petalTime=i=>5.727+.237*(i-1);
export function openPetals(t,i){
 const delay=.237*(i-1);
 return smooth(petalTime(i),petalTime(i)+1.306,t)*(1-smooth(16.646-delay*.664,17.971-delay*.664,t));
}

export const distanceToStop=t=>15.59*roll(11.26-t,4.851);
export const kiteRun={cars:9,pitch:10.4,lead:3.07};
export const kitePosition=t=>162+38*(t-21.48)+36*roll(t-21.48,1.586);

export function timetable(lines){
 const {tide,hive,bloom,march,halo}=lines;
 return [
   {id:'tide',cars:6,pitch:13.7,lead:4.09,span:8.1,
    position:t=>tide.joints[3]+15.5-18.37*roll(3.76-t,3.81)},
   {id:'hive',cars:8,pitch:10.2,lead:2.44,span:5.34,
    position:t=>hive.joints[3]+72-27.96*roll(12.14-t,3.912)+24*roll(t-16.57,4.5)},
   {id:'bloom',cars:7,pitch:13.83,lead:1.82,span:8,
    position:t=>bloom.joints[2]-13.639-16.74*roll(5.86-t,3.87)+19.92*roll(t-18.29,4.01)},
   {id:'march',cars:6,pitch:14.42,lead:2.583,span:8.64,
    position:t=>march.joints[2]-45-distanceToStop(t)},
   ...[0,1,2].map(i=>({
     id:'halo',cars:8,pitch:9.6,lead:.89,span:5.364,
     position:t=>mod(52.7*t+(i+.32)*halo.length/3,halo.length)
   })),
   {id:'kite',...kiteRun,span:6,runout:48,
    position:kitePosition}
 ].map(service=>({...service,line:lines[service.id]}));
}
export function carriage(service,t,i){
 const {line,position,pitch,lead,span}=service;
 const s=position(t)-i*pitch-(i?lead:0);
 return {...frame(line,s,span),s};
}

import {smooth,windowed,sin} from './math.js';

// Shared by scene and score. The steel hits the die at age zero.
export const smithBeat=10.856,cycle=1.8;
export const presses=[
  [-17.42,111,.276,1.079,3.27],
  [17.825,131,-.142,1.057,4.77],
  [-19.77,155,.196,1.163,5.37],
  [17.551,171,-.227,.789,6.27]
];
export const pours=[
 // trunnion x, height, track mark, slew, scale, time of tilt and hold
 [-17.966,12.838,53,-.416,1.124,.083,1.974],
 [25.254,11.895,74,.267,1.067,1.748,2.095],
 [-20.793,11.192,91,-.336,.861,3.393,1.22],
 [25.274,12.351,198,.429,1.078,9.65,2.179],
 [21.443,12.889,277,.494,1.152,14.392,2.152],
 [-20.872,12.77,305,-.528,1.132,15.965,1.825],
 [17.234,11.973,326,.462,.954,16.842,1.694]
];
export function tilt(t,beat,hold){
 const f=windowed(beat-1.59,beat-.059,beat+hold,beat+hold+1.774,t);
 return {angle:.067+f*(.761+.072*sin((t-beat)*2.19-.535)),flow:smooth(.289,.638,f)};
}

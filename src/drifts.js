import {sin,cos,abs,clamp,max,windowed} from './math.js';

// Rail distance increases toward the nose. The edge of each wing reaches a
// point on the line just after the centre knife has divided the snow.
export const blade=39.18,swath=3.32;
export const winterBend=(s,n)=>.476*sin((s-91)*.02748+sin(n*1.96)*.19)+.093*sin((s-76)*.0527);
export const shelf=s=>windowed(-98,-52,430,477,s);
export const groundLine=s=>windowed(-68,-38,416,454,s);
export function depth(s){
 const ridge=(x,w)=>{let k=(s-x)/w;return k*k<1?(1-k*k)**2:0};
 const powder=.48+.4*sin(s*.154)+.217*cos(s*.28)+.122*sin(s*.483);
 return groundLine(s)*max(.013,powder+
   1.07*ridge(-20,13)+1.413*ridge(24,15)+1.876*ridge(64,16)+
   1.36*ridge(109,16)+1.872*ridge(133,23)+1.21*ridge(165,10)+
   1.77*ridge(207,18)+1.662*ridge(259,23)+1.29*ridge(295,14)+
   1.82*ridge(341,25)+1.213*ridge(390,18)+.739*ridge(419,16));
}
// The wind comes off the glacier on the right and tears across the track.
export function gust(age){
 return clamp(.573+.212*sin(age*1.133+.472)+.1*sin(age*2.781-.893)+.068*cos(age*4.281)
   +.261*windowed(6,8,9.14,10.83,age)+.337*windowed(15.47,17.26,18.35,20.5,age));
}
export function cover(age){return windowed(-.73,8.44,17.7,20.13,age)}
export const camps=[[10,-12.388,1.186,1.124],[101,-12.347,1.132,1.073],[237,-13.712,1.382,.942],[370,-12.131,1.241,.818]];
export const nearRefuge=s=>camps.some(([d])=>abs(s-d)<12.94);
export const iceSpans=[157,218,306,317];
// A short braking curve past the lamp keeper. The two ramps on either
// side give back precisely the lost distance before the rocket sequence.
export function passShift(t){
 const ramp=(a,b)=>{const q=clamp((t-a)/(b-a));return q*q*(3-2*q)};
 return 10.62*ramp(5.114,8.02)-35.42*ramp(7.58,13.46)+24.8*ramp(13.42,20.42);
}
export function passSpeed(t){
 const slope=(a,b)=>{const q=clamp((t-a)/(b-a));return 6*q*(1-q)/(b-a)};
 return 18+10.62*slope(5.114,8.02)-35.42*slope(7.58,13.46)+24.8*slope(13.42,20.42);
}
export const keeperAt=200.75;
export const cavern=s=>windowed(133,181,207,223,s);
export const shelfSpace=s=>windowed(128,162,212,229,s);
export function lee(s){
 const [a,b,c,d]=iceSpans;
 return windowed(a-4,a+2,b-2,b+4,s)+windowed(c-4,c+2,d-2,d+4,s);
}


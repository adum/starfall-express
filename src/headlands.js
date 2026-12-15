import {sin,cos,abs,min,max,smooth,windowed,mod,TAU} from './math.js';

export const tide=-10.33;
export const cuts=[[29,57],[163,195],[327,367]];
export const station=319,offshore=53;
export function skerry(route){
  const p=route.at(station);
  p.x-=offshore;p.y=0;
  return p;
}
export function capeTurn(s,i){
 const change=i===14?0:.108*sin(3.114*i)+.118*cos(i*1.965);
 return -.313*sin((s-31)*.0285+change)+.036*sin((s-42)*.046-change);
}
export function boreAt(s,before=3,after=4,edge=0){
 let w=0;
 for(const [a,b] of cuts)w=max(w,windowed(a-before,a+edge,b-edge,b+after,s));
 return w;
}


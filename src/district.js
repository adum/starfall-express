import {TAU,sin,smooth,windowed} from './math.js';

// The express line threads two megablocks. The bores, the rail alignment,
// the rain shadow and the tunnel acoustics all use these same chainages.
export const portals=[[144,186],[302,346]];
export function subwayTurn(s,n){
 const strength=1+.088*sin(n*4.1);
 return strength*(
  -.378*sin(TAU*(s-62)/155)*smooth(144,124,s)
  +.445*sin(TAU*(s-186)/116)*windowed(186,201,285,302,s)
  -.504*sin(TAU*(s-346)/127)*smooth(346,359,s));
}
export function enclosed(s,lead=0,tail=0,edge=5){
 let value=0;
 for(const [a,b] of portals)value+=windowed(a-lead-edge,a-lead,b+tail,b+tail+edge,s);
 return value;
}

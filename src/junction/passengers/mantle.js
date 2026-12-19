import {v,PI,TAU,cos,sin,place,tint} from '../../math.js';
import {Shape} from '../../shape.js';
import {skin,steps,tube} from '../form.js';
import {coat,trim,hide} from '../palette.js';
import {gold,honey,ice} from '../kit.js';

// A fluted mantle hanging from the shoulders. The lining faces out
// behind the moving system of moons. Each tip has a tiny gold weight.
export function robe(){
 const b=new Shape();
 const at=(u,t)=>{
   const a=(.61-.514*t)*(1-2*u)+TAU*u;
   const wave=sin(13*PI*u)**2;
   const r=.563+(1-t)*(.572+.136*wave);
   return v(r*sin(a),-.096-(2.007+.106*wave)*(1-t),.826*r*cos(a)-.174*(1-t));
 };
 skin(b,39,6,at,(u,t)=>t<.1?trim:tint(coat,.461+.551*t),.477);
 for(const u of [0,1])tube(b,steps(8,t=>at(u,t)),.051,gold,.544,5);
 const hem=steps(39,u=>at(u,.067));
 tube(b,hem,.052,gold,.59,5);
 for(let i=0;i<13;i++){
   const p=at((i+.5)/13,.004);
   b.orb(p,.064,.081,.064,honey,6,4,-.473);
 }
 return b;
}

// Each forelimb is a folded star chart. Taking the opposite edge
// through a larger arc unfurls both curtains in salute.
export function mantle(){
 const b=new Shape();
 const at=(u,t)=>{
   const v0=sin(PI*t),w=.251*(1.061-t)+.374*v0;
   return v(.236*v0+.117*t+(2*u-1)*w,
     -1.528*t-.112*(1-u)*v0,.427*t+.287*v0+.12*sin(u*PI)+.077*sin(5*PI*u));
 };
 skin(b,10,8,at,(u,t)=>u===0||u===1?trim:tint(hide,.691+.309*t),.514);
 for(const u of [0,1])tube(b,steps(8,t=>at(u,t)),.045,gold,.557,6);
 let prev;
 for(const [u,t] of [[.218,.498],[.437,.284],[.741,.392],[.506,.592],[.711,.711]]){
   const p=place(at(u,t),0,0,.064);
   b.orb(p,.053,.063,.056,trim,6,4,-.814);
   if(prev)b.rod(prev,p,.017,ice,5,-.704);
   prev=p;
 }
 const point=at(.5,1);
 b.orb(point,.156,.161,.169,gold,8,5,.437);
 b.orb(place(point,0,-.107,.044),.147,.193,.144,trim,8,5,-.54);
 return b;
}

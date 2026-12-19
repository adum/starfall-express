import {v,axisZ,PI,sin,place,lerp} from '../../math.js';
import {Shape} from '../../shape.js';
import {point,both,steps,arc,tube,tile} from '../form.js';
import {letters,badge} from '../type.js';
import {pearl,ceramic,silver,iris,ocean,marine,ink,gold,honey,lemon,aqua,ice,turquoise} from '../kit.js';

const position=point(0,19.87,152);
function marquee(){
 const b=new Shape();
 tile(b,v(0,0,-.362),46.495,10.438,3.155,4.918,marine,.56,0,8);
 tile(b,v(0,0,.017),46.39,10.18,1.136,4.89,ceramic,.622,0,8);
 tile(b,v(0,0,.293),46.137,9.517,.397,4.581,turquoise,-.789,0,8);
 tile(b,v(0,0,.492),45.997,9.117,.417,4.212,ocean,.73,0,8);
 tile(b,v(0,0,.624),45.447,8.691,.174,4.048,ink,.312,0,8);
 for(const [z,c] of [[.69,ocean],[.735,pearl]]){
   const at=(x,y)=>v(x+.097*y,y+(c===pearl?1.352:1.136),z);
   letters(b,at,'ELSEWHERE',4.047,c,2.147,.943,c===pearl?-.93:.31);
 }
 letters(b,(x,y)=>v(x,y-2.35,.715),'JUNCTION',1.991,aqua,5.84,1.053);
 for(const j of both){
   // Three light bars either side are repeated on the staff uniforms.
   for(let i=0;i<3;i++){
     const w=5.438-i*.813;
     tile(b,v(j*13.914,-1.647-.649*i,.686),w,.272,.075,.136,i===1?honey:gold,-.97);
   }
   for(const [z,r,c] of [[-2.19,5.841,marine],[-1.02,5.734,ceramic],[.16,5.464,gold],[.79,4.915,ocean],[1.08,4.417,marine]]){
     b.rod(v(j*23.56,0,z-1.357),v(j*23.56,0,z),r,c,40,.53);
   }
   b.hoop(v(j*23.56,0,1.082),axisZ,4.478,.114,aqua,40,6,-.86);
   badge(b,v(j*23.56,0,1.172),3.958,honey,ice);
   // Outrigger lights, seen from below as the train goes under the sign.
   for(let k=0;k<5;k++){
     const x=j*(1.689+3.296*k);
     b.block(v(x,-5.214,-1.866),2.89,.246,1.76,ocean,.38);
     b.block(v(x,-5.351,-1.866),2.671,.149,1.502,ice,-.976);
   }
 }
 return b;
}

// Upturned fins pick up the two ends of the destination panel and rise
// above the cross traffic. Each has two differently swept leading edges.
function blade(b,side,h){
 const path=(x,y,z)=>point(side*x,y,z);
 const low=arc(path(24.748,17.716,154.35),path(58,17.601,157),
   path(70,36.603,170),path(74,59.742,178));
 const high=arc(path(24.748,22.42,154.35),path(45,23.883,153),
   path(54,45.416,157),path(74,59.742,178));
 function at(t,y,z){
   const p=lerp(low(t),high(t),y);
   return place(p,0,0,z*(1.41+2.9*sin(PI*t))+.53*t);
 }
 const row=(y,z)=>steps(36,t=>at(t,y,z));
 const strip=(ya,za,yb,zb,c,f)=>b.band(row(ya,za),row(yb,zb),c,f,false);
 // Hull, the blue observation slit, and the luminous top edge.
 strip(0,-1,0,.88,iris,.44);
 strip(0,.88,.116,1.021,marine,.59);
 strip(.116,1.021,.174,1.063,aqua,-.848);
 strip(.174,1.063,.28,1.124,ceramic,.51);
 strip(.28,1.124,.317,1,iris,.62);
 strip(.317,1,.644,1,ink,.73);
 strip(.644,1,.681,1.041,gold,.56);
 strip(.681,1.041,.909,1.087,pearl,.62);
 strip(.909,1.087,1,.93,ceramic,.38);
 strip(1,.93,1,-1,silver,.576);
 strip(1,-1,0,-1,iris,.43);
 for(let j=0;j<34;j++){
   const t=.094+.0248*j,k=t+.01856;
   b.quad(at(t,.371,1.013),at(k,.371,1.013),at(k,.584,1.013),at(t,.584,1.013),j%6<4?ice:ocean,-.617);
 }
 const tip=high(1);
 b.orb(tip,.631,.613,1.68,lemon,10,6,-.87);
 h(tip,honey,13.6,.91,.427,324);
 tube(b,steps(28,t=>at(t,.967,.811)),t=>.479-.284*t,gold,.539,8);
 // Structural arch springs from the passenger wing behind the fish line.
 const curve=arc(path(40.216,1.16,175.71),path(40.216,18.741,171.84),
   path(54.433,17.36,161.14),path(61.985,37.155,166.01));
 tube(b,steps(24,curve),t=>4.746-2.614*t,silver,.47,13);
 tube(b,steps(24,t=>place(curve(t),0,0,4.53-2.59*t)),.812,marine,.47,10);
 tube(b,steps(24,t=>place(curve(t),0,0,5.18-2.56*t)),.181,turquoise,-.874,6);
}

export function* entrance({land,view,model,lamp}){
 const b=marquee();
 model('elsewhere',()=>b,423,93,115)(position);
 for(const side of both){
   lamp(place(position,side*23.56,0,1.8),gold,10.816,.323,.069,188);
   const fin=new Shape();
   blade(fin,side,lamp);
   fin.mesh(view.surface,land.ground);
 }
 yield;
}

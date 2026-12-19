import {v,PI,TAU,cos,sin,mod,smooth} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,lathe,pose,join,tile,steps,tube} from '../form.js';
import {frame,orbitTilt} from '../map.js';
import {letters} from '../type.js';
import {emblem} from '../symbols.js';
import {marine,ink,ocean,ceramic,pearl,gold,lemon,aqua,lime} from '../kit.js';

const moss=0x158559;
function stator(){
 const b=new Shape(),ring=new Shape();
 lathe(ring,v(),[
   [-2.421,8.373],[-1.882,10.478,ceramic],[-1.269,10.666,marine],
   [-1.096,10.731,gold],[.898,10.726,moss],[1.273,10.612,marine],
   [1.931,10.421,pearl],[2.373,8.288,ceramic],[2.218,7.921,marine],
   [1.849,7.734,lime,-.926],[-1.846,7.734,ink],[-2.216,7.96,lime,-.793],
   [-2.421,8.373,moss]
 ],32);
 join(b,ring,pose(v(),0,PI*.5));
 for(let i=0;i<12;i++){
   const a=i*TAU/12;
   const p=(r,d,x=0)=>v(r*cos(a)-x*sin(a),r*sin(a)+x*cos(a),d);
   b.rod(p(10.379,-1.739),p(10.379,1.739),.977,marine,7,.477);
   b.rod(p(11.123,-1.393),p(11.123,1.393),.481,i%3?lime:lemon,6,-.944);
   for(const j of both)b.orb(p(10.364,1.733*j),.694,.694,.419,gold,8,5,.583);
 }
 return b;
}
function sign(side){
 const b=new Shape();
 const label=new Shape();
 tile(label,v(),21.979,9.168,1.966,4.412,ceramic,.61);
 tile(label,v(0,0,.387),21.18,8.437,1.298,4.112,moss);
 tile(label,v(0,0,.648),20.434,7.651,.963,3.813,marine);
 letters(label,(x,y)=>v(x+3.329,y,.764),'05',5.642,lime);
 emblem(label,'halo',v(-6.22,.01,.767),3.053,pearl);
 // The guideway stands on end here. Hold the lettering upright in
 // station gravity, with the platform number facing the approach.
 for(const y of [1.946,10.3]){
   b.rod(v(9.32,y),v(14.31,y),1.426,moss,8,.441);
 }
 join(b,label,pose(v(14.311,3.82),PI*.5-orbitTilt*side,0,-side*PI*.5));
 return b;
}

// Two sets of induction collars feed the orbital rail through the lower
// decks. The green chase lights run ahead of a train approaching a collar.
export function* induction(station,train,height){
 const {land,view,effects}=station;
 const {line,active}=train;
 const collar=stator(),lamps=[];
 for(const side of both){
   const s=(side>0?.25:.75)*line.length;
   const b=new Shape(),q=frame(line,s);
   join(b,sign(side),q.m);
   for(const k of both){
     const p=frame(line,s+16.37*k);
     join(b,collar,p.m.setPosition(p.xyz(0,height)));
     b.bar(p.xyz(0,16.117),q.xyz(0,25.632,k*5.134),7.293,6.478,ocean,.441,q.r);
     b.bar(p.xyz(1.355,17.019),q.xyz(1.356,26.47,k*4.751),4.913,5.773,ceramic,.567,q.r);
     for(const j of both){
       const path=steps(17,t=>frame(line,s+(t-.5)*32.748).xyz(9.974*j,height+4.195*k));
       tube(b,path,1.187,marine,.564,8);
       tube(b,path.map(p=>p.addScaledVector(q.r,.967*j)),.452,k===1?lime:gold,-.761,6);
     }
   }
   b.bar(q.xyz(0,19.763),q.xyz(0,33.927),14.081,13.778,moss,.456,q.r);
   for(let i=-3;i<=3;i++){
     const d=s+5.487*i;
     const p=frame(line,d);
     lamps.push({d,p:p.xyz(11.881,height-5.532),sign:p.xyz(12.456,height+5.508)});
   }
   b.mesh(view.surface,land.ground);
   yield;
 }
 effects.push(({age:t},lights)=>{
   if(t>6.36)return;
   for(const {p,sign,d} of lamps){
     let bright=0;
     for(const q of active)if(!q.index){
       const delta=mod(q.s-d+148,line.length)-148;
       bright=Math.max(bright,smooth(-43,-6,delta)*smooth(24,6,delta));
     }
     const a=(.24+.496*bright)*smooth(6.36,4.94,t);
     lights.add(p,9.216,9.216,lime,a,.18);lights.add(sign,8.75,8.75,aqua,a,.17);
   }
 });
}

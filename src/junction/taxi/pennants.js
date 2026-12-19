import {v,sin,cos} from '../../math.js';
import {Shape} from '../../shape.js';
import {steps,tube,skin,pose} from '../form.js';
import {flex} from '../flex.js';
import {aqua,lemon,honey,gold} from '../kit.js';
import {liveries} from './rays.js';

const length=10.079;

function train(i){
 const b=new Shape(),[shadow,body,bright]=liveries[i];
 for(const j of [-1,1]){
   const at=(t,h=0)=>v((.536+.971*t+.167*sin(5.92*t))*j,h,-length*t);
   tube(b,steps(21,t=>at(t)),t=>.097+.512*(1-t)**3,body,.457,8);
   tube(b,steps(19,t=>at(t,.104+.437*(1-t)**3)),t=>.063-.037*t,i===1?aqua:honey,-.752,6);
   // Forked banners carried clear of the saddle.
   skin(b,4,12,(u,t)=>{
     const p=at(.413+.559*t);
     p.x+=j*(.293+u*.671)*sin(t*3.142);
     p.y+=.131-.286*u;
     return p;
   },(u,t)=>u>.669?bright:shadow,.454);
   for(const t of [.281,.671,.923]){
     const q=at(t),r=t<.4?.331:.166;
     b.rod(q,at(t+.04),r,gold,8,.591,r*.938);
   }
   const tip=at(.979);
   b.orb(tip,.214,.211,.331,lemon,9,5,-.787);
 }
 return b;
}

export function pennants(station,i){
 const {view,land}=station;
 const strip=flex(train(i),view.surface,land.ground,length,20);
 return q=>{
   strip.mesh.visible=!!q;
   if(!q)return;
   const {phase,gait,greet,size,m}=q;
   const bend=(.384+.891*gait+.333*greet);
   const root=m.clone().multiply(pose(v(0,0,-4.583)));
   strip.update(z=>{
     const k=z/length;
     const a=phase*1.124-4.817*k;
     const p=v(.794*k*sin(a),bend*k*cos(.66*a)+.243*k,-z+.36*k*k);
     return root.clone().multiply(pose(p,k*.412*cos(a),.379*k*sin(.66*a),.144*sin(a)));
   },v(0,0,-4.998).applyMatrix4(root),7.129*size);
 };
}

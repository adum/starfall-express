import {v,PI,TAU,sin,cos,blend} from '../../math.js';
import {Shape} from '../../shape.js';
import {skin,both} from '../form.js';
import {aqua,pearl,lemon,honey} from '../kit.js';
import {child} from '../tailor.js';
import {nursery} from './nursery.js';
import {cab,sleeper,canopy} from './sleeper.js';

// The hollow in the moon is the difference between two offset arcs.
// Give it a soft round section, brightest along the inner edge.
function crescent(){
 const b=new Shape();
 skin(b,12,28,(u,t)=>{
   const a=.172*PI+t*1.427*PI;
   const s=sin(PI*t)**.873,r=1.263-.298*s*(1+cos(TAU*u));
   return v(r*cos(a),r*sin(a),.321*s*sin(TAU*u));
 },(u,t)=>blend(0xff8246,lemon,.573+.417*cos(TAU*u)), -.682,true);
 return b;
}
function twinkle(){
 const b=new Shape();
 for(let i=0;i<4;i++){
   const a=i*PI/2;
   const p=v(.694*cos(a),.694*sin(a));
   const x=v(.211*cos(a+.785),.211*sin(a+.785)),y=v(.211*cos(a-.785),.211*sin(a-.785));
   for(const j of both){
     const q=v(0,0,j*.244);
     b.tri(q,y,p,pearl,-.97);
     b.tri(q,p,x,aqua,-.888);
   }
 }
 return b;
}

export function* cradle(station){
 const {b,glass}=sleeper();
 const {batch,target}=station;
 const hull=batch(b,1,{far:224,shadow:88,mirror:67});
 const windows=batch(glass,1,{far:164,shadow:0,mirror:0,material:station.view.junctionFX.pane});
 yield;
 const roof=batch(canopy(),1,{far:203,shadow:83,mirror:57});
 const opt={far:138,shadow:0,mirror:0};
 const moon=batch(crescent(),1,opt),star=batch(twinkle(),1,opt);
 yield;
 const kids=nursery(station),light=v();
 station.effects.push(({age:t},lights)=>{
   if(t<7.71||t>17.866)return;
   lights.add(light,3.521,3.731,honey,.371,.478);
 });
 return q=>{
   const {body,t,hello}=q;
   const m=child(body,cab);
   hull(m);windows(m);roof(m);kids(m,q);
   target(m,4.057,6.414,'stars');
   const yaw=-.482+.531*sin(1.49*t);
   const lamp=child(m,v(0,11.856),yaw,0,-.387+.095*sin(3.14*t));
   moon(lamp);
   const ray=child(lamp,v(.407,.431+.097*sin(3.891*t)),0,0,.258*t+.531*hello,.937);
   star(ray);
   light.setFromMatrixPosition(ray);
 };
}

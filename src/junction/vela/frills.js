import {v,PI,sin,cos,blend,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {steps,skin,tube,both} from '../form.js';
import {aqua,honey,pearl} from '../kit.js';
import {jade,peacock,indigo,floss} from './velvet.js';
import {child} from '../tailor.js';

// Cupped ears in three overlapping lobes. Each lobe carries its own
// rim and constellation, so the markings travel as the fan opens.
function plume(){
 const b=new Shape();
 const at=(u,t)=>{
   const s=u*2-1,r=Math.max(.0001,sin(PI*t));
   return v(2.628*t-.111*s*r,.082*t+.241*r+.498*s*r**.67,-.843*t+.172*r*(s*s-1));
 };
 skin(b,6,13,at,(u,t)=>{
   const lining=blend(indigo,jade,.101+.89*t);
   return blend(lining,floss,.839*(1-(u*2-1)**2)*sin(PI*t));
 },.326);
 for(const j of both){
   tube(b,steps(12,t=>at(.5+j*.5,t)),t=>.092-.067*t,peacock,.391,6);
 }
 tube(b,steps(9,t=>at(1,t*.691+.296)),.037,aqua,-.631,5);
 for(let i=0;i<5;i++){
   const p=place(at(.699,.429+.104*i),0,0,.033);
   const r=i===2?.064:i%2?.042:.051;
   b.orb(p,r,r,.038,i===2?honey:pearl,7,4,-.667);
 }
 return b;
}

export function fanning(station){
 const ear=station.batch(plume(),6,{far:157,shadow:66,mirror:31});
 return ({head,t,hello,shake,sniff,startle})=>{
   for(const j of both){
     const base=.231+.129*sin(t*3.33+.642*j)+.093*sniff+.286*startle;
     const spread=.298+.133*shake+.206*startle+.054*hello;
     for(let k=-1;k<=1;k++){
       const p=v(j*(2.776-.094*k),.547+k*.189,-.207-.158*k);
       const yaw=.102+.092*k+.036*cos(3.657*t+j);
       const tilt=base+k*spread+.107*hello*sin(13.26*t-1.258*k);
       ear(child(head,p,j*yaw,.043-.031*k,j*tilt,v(j*(.95-.163*k*k),1,.96)));
     }
   }
 };
}

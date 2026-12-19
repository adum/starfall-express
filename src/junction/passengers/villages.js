import {v,axisX,cos,sin} from '../../math.js';
import {both,pose} from '../form.js';
import {tailor,child,button} from '../tailor.js';
import {footfall,walk} from '../step.js';
import {strut} from '../pivot.js';
import {carapace,skull,antler,leg,foot} from './terrapin.js';
import {microcosms} from './microcosm.js';

export function villages(station,count){
 const {outfit,detail}=tailor(station,count);
 const city=microcosms(station,count);
 const torso=outfit(carapace()),neck=outfit(skull());
 const horns=outfit(antler(),2),eyes=detail(button(),2);
 const shin=outfit(leg(),6),sole=outfit(foot(),6);
 return ({basis,time:k,colors,style,distance,speed,glance,hello,tilt,blink})=>{
   const stride=1.577;
   const {moving,weight,swing,phase,up}=walk(distance,stride,speed);
   const sway=.032*weight+.017*cos(2.694*k);
   const pivot=v(.052*weight,1.057+.082*up+.048*sin(2.462*k),0);
   const gait=pose(pivot,.057*swing,.023*swing,sway);
   const m=basis.clone().multiply(gait);
   torso(m,colors);
   city(child(m,v(0,.486,-.261)),k,style,hello,colors);
   const high=.486+.156*hello+.046*sin(5.018*k);
   const head=child(m,v(.102*glance,high,1.819),glance*.584,tilt*.893,.087*cos(k*1.703));
   neck(head,colors);
   for(const j of both){
     const fold=.169+.159*sin(4.43*k+j)+hello*(.351+.277*sin(11.29*k));
     horns(child(head,v(j*.473,.369,.053),-j*.194,0,-j*fold,v(j,1,1)),colors);
     eyes(child(head,v(j*.437+.049*glance,.113,.701),.318*j,-.062,0,v(.214,.232*(1-.917*blink),.193)));
     // A front and rear foot on one side move with the opposite
     // middle foot. Three points support the shell throughout the step.
     for(let i=-1;i<=1;i++){
       const {along,lift,tilt:toe}=footfall(phase,i?j:-j);
       const x=i?.67:1.297;
       const hip=v(j*x*.87,.038,i*.981-.108).applyMatrix4(gait);
       const foot=v(j*x,.219+.286*moving*lift,i*.993-.091+along*stride*moving);
       shin(basis.clone().multiply(strut(hip,foot,axisX)),colors);
       sole(child(basis,foot,.307*j*(i?1:1.561),toe*moving*.686),colors);
     }
   }
 };
}

import {v,sin,cos,atan2,PI} from '../../math.js';
import {sprout,husk,vine,boot} from './sprout.js';
import {both,pose} from '../form.js';
import {satchels} from './satchels.js';
import {walk,footfall} from '../step.js';

// The same orchard traveller can cross an inclined leaf, stand in a
// doorway or sit above the wheels. Leg phase remains in metres while
// the head tracks the Express independently of the shoulders.
export function growers(station,count,detailed=true){
 const {batch}=station;
 const near={far:detailed?81:58,shadow:detailed?51:0,mirror:detailed?42:0};
 const arms=both.map(side=>batch(vine(side),count,near));
 const faces=[0,1,2].map(id=>batch(sprout(id,detailed),count,near));
 const coats=[0,1,2].map(id=>batch(husk(id),count,near));
 const boots=batch(boot(),count*2,near);
 const pack=detailed?satchels(station,count):null;
 const level=()=>0;
 return ({id,basis,time,scale=1,glance=0,greeting=0,seat=false,distance=0,speed=0,slope=level,bag=0,target=true})=>{
   const stride=scale*1.938;
   const {phase,moving,swing,weight,up}=walk(distance,stride,speed);
   const bob=.067*up+.064*sin(2.949*time);
   const sway=-.106*weight+.036*sin(time*2.812);
   const root=basis.clone().scale(v(scale,scale,scale));
   const pivot=v(.069*weight,(seat?.307:1.292)+bob,0);
   const body=root.clone().multiply(pose(pivot,.132*swing,.083*moving-.119*greeting,sway));
   const head=body.clone().multiply(pose(v(0,1.037,.092),glance,.092*cos(3.811*time)+.137*greeting,
     -.56*sway+.11*sin(3.152*time)));
   faces[id](head);coats[id](body);
   if(bag&&pack)pack(body.clone().multiply(pose(v(0,-.036,-.563),PI,-.146,0,.929)),bag);
   if(detailed&&target)station.target(head,1.491*scale,0,'seed');
   for(let i=0;i<2;i++){
     const side=both[i],action=i===0?greeting:0;
     const wave=.29*sin(14.121*time);
     const yaw=side*(.08+.23*greeting);
     const pitch=(seat?.61:.744)+side*.393*swing-action*(1.752+wave);
     const roll=side*(.03+.254*action);
     arms[i](body.clone().multiply(pose(v(0,.166),yaw,pitch,roll)));
     const {along,lift,tilt}=footfall(phase,side);
     const z=seat?.73:stride*along*moving;
     const height=slope(z);
     const slopeAngle=atan2(slope(z-.14)-slope(z+.14),.28);
     const step=v(side*.336,seat?-.851:(height/scale+.296*moving*lift),z/scale);
     boots(root.clone().multiply(pose(step,side*.139,seat?-.286:slopeAngle+tilt*moving)));
   }
 };
}

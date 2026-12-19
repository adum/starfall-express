import {T,v,PI,sin,cos,windowed,smooth,abs} from '../../math.js';
import {Shape} from '../../shape.js';
import {beat} from '../../resonance.js';
import {steps,tube,arc} from '../form.js';
import {ahead,honey,ice} from '../kit.js';
import {trim} from '../palette.js';
import {tailor} from '../tailor.js';
import {calls} from '../refrain.js';

// Music drifting up from a trumpet or a singer's beak. The stem and flag
// face the passing car and tumble in the plane of the window.
function quaver(){
 const b=new Shape();
 b.orb(v(-.093,-.257),.186,.139,.086,trim,9,5,-.87);
 b.rod(v(.046,-.259),v(.046,.423),.044,trim,7,-.831);
 const flag=arc(v(.046,.371),v(.186,.256),v(.337,.292),v(.204,.013));
 tube(b,steps(6,flag),u=>.083-.059*u*u,trim,-.827,6,true);
 b.orb(v(-.136,-.217,.073),.059,.046,.042,ice,6,4,-.95);
 return b;
}

export function notation(station,count){
 const {embroidery}=tailor(station,count),draw=embroidery(quaver(),4);
 return (q,source,forward,events=calls)=>{
   const {camera}=station;
   const {t,p,actor,colors,scale}=q;
   if(actor.outer||actor.bridge||ahead(camera,p)<.57||p.distanceToSquared(camera.position)>43*43)return;
   const right=v(1).applyQuaternion(camera.quaternion);
   const offset=source.clone().sub(p).dot(right)/scale;
   function release(d,j){
     const u=d/.79;
     if(u<.001||u>=1)return;
     const h=windowed(.013,.238,.697,.994,u)*scale;
     if(h<.01)return;
     const side=abs(offset)>.82?Math.sign(offset):j%2?-1:1;
     const move=source.clone().addScaledVector(forward,.597*sin(PI*.586*u));
     move.y+=u*u*scale*1.947;
     const out=side*(1.653+.357*sin(3.18*u+j))-offset;
     move.addScaledVector(right,out*scale*smooth(0,.274,u));
     const size=1.048*h;
     const m=new T.Matrix4().makeRotationFromQuaternion(camera.quaternion);
     m.multiply(new T.Matrix4().makeRotationZ(.383*cos(5.281*u+j)));
     m.scale(v(size,size,size)).setPosition(move);
     draw(m,side>0?[colors[0],colors[1],honey]:colors);
   }
   for(let i=0;i<events.length;i++){
     const d=t-events[i][0]*beat;
     if(d<0)break;
     if(d<.79)release(d,i);
   }
 };
}

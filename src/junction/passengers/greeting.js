import {T,v,PI,max,min,mix,cos,sin,smooth,windowed,clamp} from '../../math.js';
import {Shape} from '../../shape.js';
import {tile,join,pose} from '../form.js';
import {trim} from '../palette.js';
import {ink,pearl,ice} from '../kit.js';
import {runes} from '../symbols.js';
import {heart} from '../post/airmail.js';

// A personal greeting turns over in the same way as the departure board.
// The first side says HI in the station script. The other needs no text.
function sign(){
 const b=new Shape();
 tile(b,v(0,0,.096),2.461,1.693,.192,.737,trim,-.776);
 tile(b,v(0,0,.113),2.323,1.555,0,.686,ink,.298);
 runes(b,v(0,0,.127),'HI',.903,ice);
 tile(b,v(0,0,-.106),2.323,1.555,0,.686,ink,.298,PI);
 join(b,heart(),pose(v(0,.056,-.126),PI,0,0,.646));
 for(const j of [-1,1]){
   const x=.862*j;
   b.orb(v(x,0,-.124),.076,.099,.049,pearl,7,5,-.836);
 }
 b.tri(v(-.256,-.749),v(.24,-.748),v(.044,-1.16),trim,-.779);
 return b;
}

export function greeting(station){
 const draw=station.batch(sign(),1,{far:64,shadow:0,mirror:0,colors:true});
 const {camera}=station;
 const facing=new T.Matrix4();
 return ({p,scale,size,colors},age,hail)=>{
   const pop=windowed(.026,.216,.908,1.321,age);
   if(pop<.01)return;
   const flip=smooth(.316,.642,age);
   const h=size+.816+.554*age+.251*sin(7.29*age);
   // Once the passenger is next to us, the greeting breaks loose
   // and drifts up beside the window. Retain its original bearing so
   // we can still read the translation as the passenger goes by.
   const top=p.clone();top.y+=h*scale;
   top.applyMatrix4(camera.matrixWorldInverse);
   const {0:fx,5:fy}=camera.projectionMatrix.elements;
   const near=1-smooth(7.1,17.6,-top.z);
   const float=near*smooth(.013,.451,age);
   const d=clamp(-top.z,4.261,29.7);
   const at=max(2.131,-top.z);
   const x=mix(top.x*fx/at,hail.x+.058*sin(3.15*age),float);
   const y=mix(top.y*fy/at,hail.y+.366+.436*age,float);
   top.set(clamp(x,-.802,.802)*d/fx,clamp(y,-.67,.717)*d/fy,-d).applyMatrix4(camera.matrixWorld);
   const sizeAtEye=min(clamp(d/19,.848,1.356),d*.144/max(fy,fx));
   const s=pop*sizeAtEye*(1+.087*sin(age*13.821));
   const m=pose(v(),PI*flip,0,.137*cos(age*6.417),s);
   m.premultiply(facing.makeRotationFromQuaternion(camera.quaternion));
   draw(m.setPosition(top),colors);
 };
}

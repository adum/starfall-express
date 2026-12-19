import {T,v,turn,place,atan2,cos,sin,lerp,smooth,windowed,clamp} from './math.js';
import {Shape} from './shape.js';
import {white,frost,steel,ink,graphite,yellow,orange,cyan,ice,teal,casing,sides} from './moon-kit.js';
import {foot} from './moon-array.js';
import {bound} from './moon-plan.js';
import {rubble} from './moon-ice.js';

// The mine's four-legged sample courier can cross the rough lip of the
// excavation in a single bound. The blue baskets are latched to its back.
function frame(){
 const b=new Shape();
 casing(b,v(0,.473),2.25,1.568,4.077,.596,white);
 casing(b,v(0,.926),2.363,.754,3.912,.487,yellow);
 casing(b,v(0,1.341),1.572,.291,2.772,.281,graphite);
 for(let j=0;j<5;j++)b.block(v(0,1.487,j*.46-.92),1.052,.118,.221,steel,.53);
 for(const j of sides){
   const x=1.353*j;
   for(const k of sides){
     b.rod(v(.638*j,0,1.383*k),v(1.224*j,0,1.383*k),.471,graphite,10,.438);
   }
   casing(b,v(x,.953,-.314),1.182,1.148,2.017,.312,teal);
   casing(b,v(x,1.52,-.314),1.311,.194,2.072,.272,graphite);
   b.block(v(x+.563*j,.986,-.341),.082,.759,.276,white,.554);
   b.block(v(x+.564*j,.986,-.341),.087,.292,1.031,white,.554);
   b.add(rubble(j+1),v(x,1.531,-.314),.624,j);
 }
 b.rod(v(0,.558,1.195),v(0,1.602,2.13),.818,graphite,10,.478,.776);
 b.rod(v(0,.969,1.566),v(0,1.196,1.789),.877,orange,10,.485);
 return b;
}
function head(){
 const b=new Shape();
 casing(b,v(),2.623,2.052,2.225,.583,yellow);
 casing(b,v(0,.028,.548),2.729,1.896,1.687,.474,white);
 casing(b,v(0,.057,1.219),2.321,1.48,.655,.267,ink,.748);
 for(const j of sides){
   b.orb(v(.562*j,.219,1.563),.174,.344,.081,cyan,10,6,-.951);
   b.orb(v(.513*j,.398,1.634),.086,.096,.038,ice,7,4,-.996);
   b.block(v(.848*j,-.256,1.549),.338,.074,.091,orange,-.612);
   b.rod(v(.979*j,.085),v(1.442*j,.085),.638,steel,12,.611);
   b.rod(v(1.42*j,.085),v(1.508*j,.085),.429,orange,12,.548);
   b.rod(v(1.498*j,.085),v(1.523*j,.085),.268,ice,12,-.714);
 }
 casing(b,v(0,-.594,1.632),1.195,.657,.777,.261,white);
 casing(b,v(0,-.329,2.031),.577,.353,.418,.164,graphite,.675);
 b.block(v(0,-.866,2.03),.389,.088,.067,ink,.21);
 return b;
}
function ear(){
 const b=new Shape();
 b.rod(v(),v(0,1.692),.447,graphite,7,.44,.192,false);
 b.rod(v(0,.254),v(0,1.694),.456,orange,7,.458,.271,false);
 b.orb(v(0,1.663),.269,.268,.269,yellow,8,4,.47);
 b.bar(v(0,.528,.423),v(0,1.515,.284),.204,.111,ink,.531);
 b.bar(v(0,1.254,.371),v(0,1.534,.323),.144,.067,cyan,-.887);
 return b;
}
function tail(){
 const b=new Shape();
 b.rod(v(),v(0,2.314),.154,steel,7,.572,.228);
 b.cyl(v(0,1.829),.259,.628,white,8,.517,.316);
 b.orb(v(0,2.279),.323,.407,.323,orange,9,5,-.871);
 return b;
}

const link=1.397;
function piston(lower){
 const b=new Shape();
 b.orb(v(),.396,.402,.397,graphite,9,5,.48);
 b.cyl(v(0,-.683),.246,1.306,lower?frost:yellow,9,.545,.34);
 b.cyl(v(0,-.991),.309,.271,lower?teal:orange,9,.518);
 return b;
}
function shoe(){
 const b=new Shape();
 casing(b,v(0,.196,.131),1.064,.393,1.352,.279,graphite);
 casing(b,v(0,.408,.119),.913,.333,1.151,.297,white);
 b.block(v(0,.337,.711),.478,.229,.114,orange,.516);
 return b;
}

export function* courier(plant){
 const {land,batch,updates,pose,particles}=plant;
 const body=land.actor('sample courier',frame,v());
 plant.vehicles.push({node:body,radius:3.64,y:1.118});
 const face=batch(head(),1),aerial=batch(ear(),2),beacon=batch(tail(),1);
 const thigh=batch(piston(false),4),shin=batch(piston(true),4),pad=batch(shoe(),4);
 const first=foot(32.262,289.283),last=foot(19.13,285.24);
 const yaw=atan2(last.x-first.x,last.z-first.z);
 const neck=new T.Matrix4(),end=new T.Matrix4(),lamp=v();
 const {start:launch,duration}=bound;
 yield;
 updates.push(({age:t,s,wave})=>{
   body.visible=s>88&&s<367;
   if(!body.visible)return;
   const elapsed=clamp(t-launch,0,duration),u=elapsed/duration;
   const crouch=windowed(-.619,-.288,-.249,.034,t-launch)+windowed(-.044,.164,.206,.628,t-launch-duration);
   const spring=4*u*(1-u);
   const altitude=.81*elapsed*(duration-elapsed);
   const h=2.271-.68*crouch+altitude;
   const p=lerp(first,last,u);
   const at=(x,y,z)=>turn(v(x,y,z),yaw).add(p);
   body.position.copy(p);body.position.y+=h;
   body.rotation.y=yaw;body.updateMatrix();
   const cheer=windowed(.03,.271,1.67,2.643,wave);
   const eye=land.view.camera.position,look=atan2(eye.x-p.x,eye.z-p.z)-yaw;
   const tilt=-.294+.147*sin(t*5.4)+.121*(u-.5)-.276*cheer;
   neck.copy(pose(at(0,h+1.779,2.131),yaw+clamp(look,-.83,.83),tilt,.223*cos(t*3.72)));
   face(neck);
   for(const j of sides){
     const flutter=.16*sin(12.821*t+j)+cheer*.156*cos(t*18.6);
     const ear=pose(v(j*.964,.711,-.13),0,-.27-.687*spring+flutter,-j*(.292+flutter));
     aerial(end.multiplyMatrices(neck,ear));
   }
   end.copy(pose(at(0,h+.493,-1.872),yaw,-.711+.177*sin(t*6.1),(.571+.321*cheer)*sin(t*10.57)));
   beacon(end);lamp.set(0,2.279,0).applyMatrix4(end);
   // Two equal-length links. Solve to a planted foot at either end and
   // stretch the front and rear pairs in opposite directions in flight.
   for(const j of sides)for(const k of sides){
     const x=j*1.197,z=k*1.383;
     const dz=k*(.17+1.572*spring)+.207*spring*sin(t*5.532+j);
     const rise=spring*(1.117+.276*j*k)+altitude;
     const ground=at(x,0,z+dz);
     const footY=foot(ground.x,-ground.z).y-p.y+rise;
     const dy=h-footY-.373;
     const pitch=-atan2(dz,dy);
     const bend=k*Math.acos(clamp(Math.hypot(dy,dz)/(2*link)));
     const hip=pitch+bend;
     thigh(pose(at(x,h,z),yaw,hip));
     shin(pose(at(x,h-link*cos(hip),z-link*sin(hip)),yaw,pitch-bend));
     pad(pose(at(x,footY,z+dz),yaw,-k*.563*spring));
   }
 });
 particles.push(({age:t},lights,dust)=>{
   const contact=t-launch-duration;
   if(contact>0&&contact<.789){
     for(let j=0;j<16;j++){
       const q=clamp(contact/(.537+.252*cos(j*2.37)));
       if(q===1)continue;
       const r=1.83+q*(1.531+.441*sin(7*j));
       const p=place(last,r*cos(j*2.4),.283+1.83*q*(1-q),r*sin(j*2.4));
       dust.add(p,2+q*2.36,.771+q,0xd4dcff,.437*smooth(0,.146,q)*(1-q),j*.07);
     }
   }
   if(body.visible)lights.add(lamp,3.686,3.686,0xff6a0b,.613+.33*sin(16*t),.155);
 });
}

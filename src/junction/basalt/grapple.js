import {v,PI,place,axisY,dir,cross} from '../../math.js';
import {Shape} from '../../shape.js';
import {pose,join,lathe,both} from '../form.js';
import {strut} from '../pivot.js';
import {shelf} from './vault.js';
import {shoulder,headset,boom} from './freight.js';
import {opal,coal,onyx,indigo,iris,grape,orchid,prism,verdigris,teal,brass,amber} from './stone.js';
import {lemon,ice} from '../kit.js';
import {emblem} from '../symbols.js';

function footing(){
 const b=new Shape();
 lathe(b,v(shoulder.x,shelf,shoulder.z),[
   [-.022,1.454],[.181,1.519,amber],[.387,1.359,onyx],
   [.487,1.349,prism,-.619],[1.397,1.092,indigo],[1.401,.001,teal]
 ],10);
 for(let i=0;i<3;i++){
   const p=v(.113+1.721*i,shelf+.477,-4.817);
   b.cyl(p,.733,.947,onyx,8,.518,.669,false);
   b.cyl(place(p,0,.361,0),.729,.187,amber,8,.711,.637,false);
   opal(b,p,place(p,.141,1.767+i*.189,.297),.613,i===1?grape:teal,prism,6);
 }
 return b;
}

// Local X runs along each axle. The two links share the same axle
// directions, including at full extension over the platform edge.
function axle(){
 const b=new Shape();
 const p=(x,y=0,z=0)=>v(x,y,z);
 b.rod(p(-1.141),p(1.141),1.014,coal,12,.579);
 const cover=new Shape();
 cover.rod(v(),v(0,0,.369),1.096,indigo,8,.692,.993,false);
 cover.rod(v(0,0,.279),v(0,0,.419),.92,amber,8,.729,.819,false);
 cover.rod(v(0,0,.397),v(0,0,.533),.722,onyx,8,.513,.666,false);
 emblem(cover,'march',v(0,0,.597),.511,prism);
 for(const j of both)join(b,cover,pose(p(.954*j),PI*.5*j));
 return b;
}

function arm(high){
 const b=new Shape();
 const color=high?grape:verdigris;
 const s=high?.665:.574;
 const p=t=>v(0,0,t);
 b.rod(p(.068),p(.908),s,onyx,8,.632,s*.837,false);
 b.rod(p(.119),p(.557),1.164*s,color,8,.67,s*1.129,false);
 b.rod(p(.536),p(.611),1.182*s,amber,8,.667,s*1.157,false);
 b.rod(p(.566),p(.591),1.207*s,lemon,8,-.671,s*1.207,false);
 b.rod(p(.617),p(.94),s*.692,prism,8,.786,s*.702,false);
 for(const j of both){
   const x=j*(s+.128);
   b.bar(v(x,0,.091),v(x,0,.894),.221,.536,amber,.592);
   b.bar(v(x*1.141,0,.169),v(x*1.141,0,.742),.147,.222,coal,.61);
   for(let i=0;i<5;i++){
     const z=.196+i*.104;
     b.block(v(x*1.236,.01,z),.08,.158,.058,i%2?teal:orchid,-.73);
   }
 }
 return b;
}

function yoke(){
 const b=new Shape();
 b.orb(v(),1.124,.79,1.133,indigo,12,7,.581);
 b.cyl(v(0,-.481),1.036,.452,amber,12,.618);
 b.cyl(v(0,-headset+.123),.937,.246,coal,10,.582,.816,false);
 b.cyl(v(0,-.721),.973,.073,teal,10,-.753);
 for(const j of both){
   const p=v(1.687*j,-.519,0);
   b.bar(v(.516*j,.114,0),p,.62,.599,amber,.627);
   b.rod(place(p,0,0,-.494),place(p,0,0,.494),.532,onyx,8,.681,.502,false);
   b.orb(place(p,0,0,.491),.282,.282,.137,ice,8,4,-.648);
 }
 return b;
}
function jaw(j){
 const b=new Shape();
 const p=(x,y,z=0)=>v(j*x,y,z);
 b.bar(v(),p(1.124,-.958),.459,.478,brass,.658);
 b.rod(p(.013,-.014),p(1.216,-1.046),.371,iris,7,.681,.348,false);
 b.bar(p(1.211,-.946),p(1.211,-2.326),.679,.607,amber,.593);
 b.block(p(1.337,-1.984),.418,.813,1.136,coal,.646);
 b.block(p(1.157,-2.389),.547,.748,1.174,grape,.649);
 b.block(p(1.174,-2.401),.583,.231,1.178,teal,-.523);
 b.block(p(.942,-2.429),.17,.564,.716,onyx,.516);
 return b;
}

export function grapple(train){
 const {batch}=train;
 const opt={far:213,shadow:61,mirror:62};
 const mount=batch(footing(),2,opt);
 const bearing=batch(axle(),4,opt),swing=batch(arm(true),2,opt),reach=batch(arm(false),2,opt);
 const grip=batch(yoke(),2,opt),claws=both.map(j=>batch(jaw(j),2,opt));
 const b=new Shape();
 b.cyl(v(),.794,.143,lemon,11,-.863);
 const lamp=batch(b,2,opt);
 return (m,{elbow,claw,close,wrist,grip:locked})=>{
   const x=cross(dir(shoulder,claw),axisY).normalize();
   const local=a=>m.clone().multiply(a);
   const axis=strut(shoulder,elbow,x);
   mount(m);
   swing(local(axis));
   reach(local(strut(elbow,claw,x)));
   axis.scale(v(1,1,1/boom));
   bearing(local(axis));
   bearing(local(axis.setPosition(elbow)));
   const palm=local(pose(claw,wrist));
   grip(palm);
   if(locked>.01)lamp(palm.clone().multiply(pose(v(0,-.756,0),0,0,0,v(1.261,locked,1.261))));
   for(let i=0;i<2;i++){
     const j=both[i];
     const p=v(1.687*j,-.519);
     claws[i](palm.clone().multiply(pose(p,0,0,.816*j*(1-close))));
   }
 };
}

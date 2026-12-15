import {T,v,axisY,min,max,sin,cos,PI,TAU,atan2,abs,sqrt,dir,place,lerp,smooth,windowed,mix,clamp,mod,hash} from './math.js';
import {Shape} from './shape.js';
import {starGift} from './gift.js';
import {keeperAt} from './drifts.js';
import {keeperFace} from './keeper-face.js';
import {boots,body,scarf,sleeve,fist,paw,beacon} from './keeper-body.js';

// Articulated lamp keeper. One hand carries the weight of a free-swinging
// beacon, the other waves. All motion is a function of the train clock.
export function* keeper(land){
 const {view,route}=land,mat=view.keeper;
 const part=(root,create)=>{
   let node;
   if(create){
     const shape=create instanceof Shape?create:new Shape();
     if(typeof create==='function')create(shape);
     node=shape.mesh(mat,root);
   }else{
     node=new T.Group();root.add(node);
   }
   return node;
 };
 const rail=route.frame(keeperAt),home=rail.xyz(-10.67,1.274);
 const base=part(land.ground);
 base.name='Lantern keeper';
 base.userData.mobile=true;base.position.copy(home);
 base.rotation.y=-atan2(rail.f.x,-rail.f.z);
 const feet=part(base,boots);feet.rotation.y=.419;
 const upper=part(base);
 part(upper,body);
 const ribbon=part(upper,scarf);
 ribbon.position.set(-1.626,6.641,2.864);
 yield;
 const {head,express}=yield* keeperFace(part,upper);
 const arms=[];
 for(let k of [-1,1]){
   const shoulder=part(upper,b=>sleeve(b,false));
   const elbow=part(upper,b=>sleeve(b,true));
   const hand=part(upper,k<0?paw:fist);
   arms.push({shoulder,elbow,hand});
   yield;
 }
 const lamp=part(upper,beacon);
 const lampCenter=v(),muzzle=v(),eye=v();
 const gift=starGift(land,lamp);
 const grip=arms[1].hand,salute=arms[0].hand;
 const signal=[{node:head,radius:3.51},{node:upper,y:5.74,radius:3.18},{node:salute,radius:2.08,y:1.22},{node:grip,radius:1.493},{node:lamp,radius:1.429,y:-2.623}];
 function bone(obj,a,b){
   obj.position.copy(a);
   obj.quaternion.setFromUnitVectors(axisY,dir(a,b));
   obj.scale.y=a.distanceTo(b)/2.538;
 }
 function arm(i,start,joint,wrist){
   const {shoulder,elbow}=arms[i];
   bone(shoulder,start,joint);
   bone(elbow,joint,wrist);
 }
 let awake=0,warm=0,call=0,reply=0;
 base.visible=false;
 land.updaters.push((state)=>{
   const {age:t,s}=state;
   const u=view.u;
   u.den.value.copy(home);
   base.visible=s>68&&s<231;
   if(!base.visible){u.keeperLamp.value.w=0;return}
   const lift=windowed(7.218,9.136,12.26,14.316,t);
   awake=windowed(6.644,8.56,12.311,14.76,t);
   warm=windowed(7.256,8.897,12.236,13.473,t);
   const wave=windowed(7.86,9.027,12.72,14.22,t);
   reply=windowed(.169,.562,1.378,2.023,state.wave)*windowed(6,7.22,12.94,14.2,t);
   call=max(windowed(8.466,8.903,9.196,9.61,t),.719*windowed(9.761,10.026,10.228,10.524,t),.82*reply);
   const breathe=sin(3.441*t+.361);
   const rock=sin(5.11*t+.661);
   const cheek=sin(8.92*t-.17)*reply;
   const toss=(1-.433*reply)*sin(5.783*t+1.32)+.642*reply*sin(8.92*t+.23);
   const peek=windowed(10.456,11.157,11.408,12.407,t);
   const bow=.128*peek+.083*reply+.049*call;
   // Turn toward the rear coach as it draws even, with a slight lag
   // between head and shoulders. Use the camera only for the point of focus.
   eye.copy(view.camera.position);base.worldToLocal(eye);
   const focus=atan2(eye.x,eye.z);
   const yaw=.142+focus*.76+.034*rock+.068*peek;
   upper.rotation.set(.01+.054*bow,yaw,-.029+.023*rock*awake,'YXZ');
   upper.position.set(.172*sin(t*2.44),-.577*(1-awake)+.091*breathe-.626*bow+.099*cheek,.087*sin(t*2.931));
   head.position.set(-.063+.146*sin(3.256*t),8.979+.066*breathe+.116*call-.18*bow,.179+.362*bow);
   head.rotation.set(.072+.176*peek+.079*sin(t*3.72)+.28*(1-awake)+.11*cheek,focus-yaw+.074+.139*peek+.046*sin(t*2.721),
      -.097+.122*sin(t*2.608)+.05*reply,'YXZ');
   express(t,call,warm,wave,reply);
   ribbon.rotation.set(-.108+.076*cos(t*4.41),.15+.131*sin(t*3),-.056-.27*awake+.148*sin(t*3.47),'YXZ');

   const wag=wave*toss;
   const reach=v(-5.575-.516*wag,3.417+4.492*wave+.192*rock,1.189+1.274*wave+.285*sin(t*5.144));
   const hinge=v(-4.614-.81*wave-.213*wag,4.643+1.35*wave+.177*rock,.82+.544*wave);
   arm(0,v(-2.588,5.667,-.117),hinge,reach);
   salute.position.copy(reach);
   salute.rotation.set(-.147+.105*sin(t*4.93),-.061+.141*sin(t*3.19),2.58*(1-wave)+.174+.452*wag,'YXZ');
   const cast=cos(t*3.539-.12);
   grip.position.set(4.443+.136*cast+.147*lift,4.998+3.141*lift+.142*rock+.136*call+.183*reply,2.671+.285*cast);
   const wrist=place(grip.position,-.094,-.427,-.926);
   arm(1,v(2.609,5.659,-.154),v(4.564+.376*lift,4.191+1.249*lift,1.183+.129*rock),wrist);
   grip.rotation.set(.114,.035,-.135+.206*cast,'YXZ');
   lamp.position.copy(grip.position);
   lamp.rotation.set(.097*sin(3.57*t)+.023+.075*reply,focus-yaw+.123*cast,.132*sin(4.318*t+.144)+.074*cheek,'YXZ');
   base.updateMatrixWorld(true);
   lampCenter.set(0,-2.566,.005).applyMatrix4(lamp.matrixWorld);
   muzzle.set(.19,-.911,2.876).applyMatrix4(head.matrixWorld);
   const strength=.346+.826*warm+.384*call+.428*reply+.049*sin(t*17.21);
   u.keeperLamp.value.set(lampCenter.x,lampCenter.y,lampCenter.z,strength);
   if(s>134&&s<212)view.keeperTarget=signal;
 });
 land.keeperFx=(state,lights,steam)=>{
   gift(state,lights);
   if(!base.visible)return;
   const t=state.age;
   const strength=view.u.keeperLamp.value.w;
   // Offset the bloom toward the camera, clear of the lantern's cage.
   const halo=lampCenter.clone().addScaledVector(dir(lampCenter,view.camera.position),1.291);
   lights.add(halo,7.41,7.41,0xff8d19,.531*strength,.073);
   lights.add(halo,3.728,3.728,0xffc647,.386*strength,.423,t*.076);
   // Only a handful of golden embers climb up around the raised
   // light. A wave from the train sends a second, wider spiral.
   for(let i=0;i<42;i++){
     const h=hash(i,42),angle=h*TAU+4.82*t;
     const age=mod(t*(.394+.455*hash(i,726))+i*.4267,1);
     const a=windowed(0,.22,.66,1,age);
     const length=1.147+age*(1.414+1.417*reply)*(.51+.65*h);
     const p=place(lampCenter,length*cos(angle)+age*1.41,age*(5.21+2.473*h)-1.017,length*sin(angle));
     const w=(.319+.539*hash(i,78))*(.71+.2*cos(t*11+i)+.641*reply);
     lights.add(p,w,w,0xffbe36,.926*warm*a,.726+reply*.126,cos(angle)*.328);
   }
   if(reply>.001){
     for(let i=0;i<27;i++){
       const a=TAU*i/27+t*.314;
       const radius=3.286+.599*cos(a*5+.098*t)+1.172*state.wave;
       const p=v(radius*cos(a),radius*sin(a),1.308+.21*sin(a*3)).applyMatrix4(head.matrixWorld);
       const w=i%3?.638:1.461;
       lights.add(p,w,w,0xffce4a,reply*1.318,.859,t*.121);
     }
   }
   for(let i=0;i<9;i++){
     const a=mod(t*1.044+i/9,1),id=t-.963*a;
     const mist=max(windowed(8.463,8.798,9.104,9.394,id),.686*windowed(9.856,10.046,10.233,10.389,id),.42*reply);
     if(!mist)continue;
     const p=place(muzzle,-a*1.774+.271*sin(i*42.42),a*(.643+.392*sin(i*2.14)),a*3.824+.088);
     const size=.927+2.971*a;
     steam.add(p,size,size*.744,0xe9f9ff,mist*.316*windowed(.013,.217,.323,.988,a),2.725+hash(i,11),i*1.554);
   }
 };
 return {home,base};
}

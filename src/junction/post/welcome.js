import {v,axisX,axisY,cos,sin,mod,windowed,smooth,mix,lerp,turn} from '../../math.js';
import {pose,both} from '../form.js';
import {child} from '../tailor.js';
import {sea,rabbit,ears} from './courier.js';
import {jewel} from '../face.js';
import {strut,hinge} from '../pivot.js';
import {sleeve,hand,leg,cuff,mailCoat,jackboot} from './postal.js';
import {reception,sole} from './embrace.js';

// Each arm has a target on the letter. Before contact, open both hands
// in anticipation. Once it lands, carry the weight underneath the body
// so all six of the smaller arms can reach out.
function embraceArm(q,j){
 const {t,hug,torso,turn:yaw,spin}=q;
 const awaitJump=smooth(7.531,9.281,t);
 const start=v(j*.603,.271,.064).applyMatrix4(torso);
 const open=v(j*(.961+.206*awaitJump),1.329+.336*awaitJump+.086*sin(t*5.688+j),.532+.62*awaitJump);
 const grip=v(j*mix(.724,.587,spin),-.146-.347*spin,.077+.157*spin);
 const support=turn(grip,yaw).add(q.position);
 const tip=lerp(open,support,hug);
 const outside=turn(v(j*.854,-.918,.063),yaw);
 const elbow=hinge(start,tip,outside,.878,.918);
 return {start,elbow,tip};
}

export function welcome(station){
 const {batch}=station;
 const opt={far:139,shadow:57,mirror:53};
 const head=batch(rabbit(),1,opt),ear=batch(ears(),4,opt);
 const eyes=batch(jewel(sea),2,{far:94,shadow:0,mirror:0});
 const coat=batch(mailCoat(),1,opt),boot=batch(jackboot(),2,opt);
 const thigh=batch(leg(),2,opt),arm=batch(sleeve(),2,opt);
 const forearm=batch(cuff(),2,opt),glove=batch(hand(),2,opt);
 const world=m=>reception.clone().multiply(m);
 return (q,wave)=>{
   const {t,turn,neck,torso,spin,recoil,jump}=q;
   coat(world(torso));
   const hello=windowed(.123,.347,1.118,1.71,wave);
   const angle=turn+.253-.741*spin+.317*smooth(10.431,10.979,t);
   const pitch=(.351+.131*q.cuddle-.234*jump)*(1-spin)-.223*spin-.069*hello+.153*recoil;
   const roll=.053*cos(5.314*t)+.167*spin;
   const cap=world(pose(neck,angle,pitch,roll));
   head(cap);station.target(cap,1.468,0,'letter');
   const blink=windowed(9.897,10.041,10.219,10.369,t)+windowed(.083,.16,.209,.293,mod(t,3.879));
   for(const j of both){
     const size=v(.26,.281*(1-.923*blink),.261);
     eyes(child(cap,v(j*.401,.074,.766),j*.293,-.1,0,size));
     for(let i=0;i<2;i++){
       const lift=.12*sin(t*6.13+i+j)+.131*hello;
       const pitch=.268-.493*i+.431*recoil;
       const scale=v(j*(1-.173*i),1-.169*i,.83-.244*i);
       ear(child(cap,v(j*.733,.273-i*.193,-.212),.235*j,pitch,j*(lift-.697*i),scale));
     }
     const foot=sole(t,j);
     const shoe=pose(foot.p,foot.angle,foot.tip);
     boot(world(shoe));
     const ankle=v(0,.493,-.057).applyMatrix4(shoe);
     const hip=v(.342*j,-.171).applyMatrix4(torso);
     thigh(world(strut(hip,ankle,axisX)));
     const {start,elbow,tip}=embraceArm(q,j);
     arm(world(strut(start,elbow,axisY)));
     forearm(world(strut(elbow,tip,axisY)));
     glove(world(pose(tip,turn-j*.447,-.837*spin,.217*j)));
   }
 };
}

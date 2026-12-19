import {T,v,PI,sin,cos,mix,lerp,smooth,windowed,hash} from '../../math.js';
import {pose} from '../form.js';
import {child} from '../tailor.js';
import {anvil,jaw,pivot,handle} from './punch.js';
import {pass,mark,confetti} from './pass.js';
import {star} from '../post/airmail.js';
import {punch} from './cues.js';

export function check(q){
 const {t}=q;
 const at=t-punch;
 const hold=windowed(-.821,-.391,.336,.713,at);
 const align=windowed(-.696,-.39,.335,.598,at);
 const insert=windowed(-.39,-.136,.116,.335,at);
 const give=windowed(.182,.719,1.24,1.993,at);
 const paper=v(-.621+.317*hold+.319*give,-.781+.14*hold+.061*sin(5.73*t),2.613+.31*hold+.841*give);
 const pitch=mix(-.176+.119*cos(3.497*t),-1.146,hold);
 const yaw=-.091+.141*give-.07*hold;
 const roll=.093*sin(4.796*t)+.124*give;
 const ticket=pose(paper,yaw,pitch,roll);
 const fingers=child(ticket,v(-1.706,-.117,.017),0,.14,.019,v(-1,1,1));
 // The hinged jaws share the plane of the ticket throughout contact.
 // Withdraw the tool before tilting the card towards the passenger.
 const flat=pose(paper,yaw,-1.146,roll);
 const strike=child(flat,v(mark+.981*(1-insert),0,0),0,PI/2);
 const waiting=v(1.663+.097*sin(t*4.361),-.887-.728*give,2.649+.114*cos(t*2.49));
 const p=lerp(waiting,v().setFromMatrixPosition(strike),align);
 const neutral=new T.Quaternion().setFromEuler(new T.Euler(.067,-.314,.096*sin(6.9*t)));
 neutral.slerp(new T.Quaternion().setFromRotationMatrix(strike),align);
 const fish=new T.Matrix4().makeRotationFromQuaternion(neutral).setPosition(p);
 const palm=child(fish,handle);
 const gap=.366+.27*insert+.071*sin(t*11.71);
 const bite=smooth(-.144,-.011,at)*smooth(.143,.041,at);
 const beak=child(fish,v(pivot,0,0),0,0,-gap*(1-bite));
 return {ticket,fingers,fish,palm,beak,at,give};
}

export function inspector(station,arm){
 const {batch}=station;
 const opt={far:121,shadow:51,mirror:38};
 const paper=batch(pass(),1,opt),base=batch(anvil(),1,opt),top=batch(jaw(),1,opt);
 const stamp=batch(confetti(),1,{far:117,shadow:0,mirror:0});
 const burst=batch(star(),11,{far:80,shadow:0,mirror:0});
 const pop=v();
 station.effects.push(({age:t},lights)=>{
   const a=t-punch;
   if(a<0||a>.427)return;
   const f=windowed(0,.056,.097,.394,a);
   lights.add(pop,3.429,3.433,0xffea68,f*.943,.791);
 });
 return q=>{
   const {m,hello,t}=q;
   const {ticket,fingers,fish,palm,beak,at}=check(q);
   const show=local=>m.clone().multiply(local);
   const card=show(ticket);
   arm(m,2,-1,fingers);arm(m,2,1,palm);
   const tool=show(fish);
   paper(card);base(tool);top(show(beak));
   station.target(tool,1.124,0,'punch');
   station.target(card,1.439,0,'punch');
   pop.set(mark,-.777,.049).applyMatrix4(card);
   if(at<=.03){stamp(card);return}
   if(at>1.08)return;
   // Out of the jaws, spin end-over-end with the foil glints.
   const u=smooth(.03,1.107,at);
   const size=1-smooth(.618,1.031,at);
   if(size>.002){
     const p=v(mark+.867*u,-2.619*u,1.721*u+1.331*sin(PI*u));
     const turn=child(card,p,-u*PI*3,4.3*u,-PI*2*u,size);
     stamp(child(turn,v(-mark)));
   }
   const x=.871+hello*.48;
   for(let i=0;i<11;i++){
     const a=at-hash(i,13)*.191;
     const f=windowed(.019,.184,.253,.742,a);
     if(f<.004)continue;
     const r=.296+2.417*a;
     const k=i*2.397;
     const p=v(mark+r*cos(k),-.667+r*sin(k),.46+r*.48);
     burst(child(card,p,0,.361,3.219*a,.177*x*f));
   }
 };
}

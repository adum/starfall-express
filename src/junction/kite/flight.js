import {v,sin,cos,mix,windowed} from '../../math.js';
import {Shape} from '../../shape.js';
import {steps,both,pose,tube,arc} from '../form.js';
import {claret,scarlet,butter,quill,ocellus} from './quill.js';
import {gold,honey} from '../kit.js';

const wrist=v(8.173,.571,.468);
const shoulder=v(4.221,7.693,-.484);

function arm(){
 const b=new Shape();
 // Upper arm and primaries separate at the little gilt wrist. The leading
 // edge is arched up and forward so there is always a silhouette on edge.
 const path=steps(17,arc(v(-.621,-.469,-1.65),v(3.463,1.252,-3.147),
   v(5.32,1.21,1.242),wrist));
 tube(b,path,t=>1.448-.518*t,claret,.69,11,true);
 tube(b,path.map(p=>p.add(v(0,.16,.711))),t=>1-.444*t,scarlet,.438,10);
 tube(b,path.map(p=>p.add(v(0,.07,.724))),t=>.214-.067*t,honey,-.623,6);
 b.orb(wrist,1.137,.989,1.078,gold,14,8,.748);
 for(let i=0;i<=5;i++){
   const root=path[3+i*2];
   const end=v(3.216+1.573*i,-1.973+.512*i,-7.128-.819*i);
   const bow=v(.036,1.071,.347);
   const span=v(1.62,.18,.284);
   quill(b,root,end,bow,span,i%2?0:5,2);
   const midway=root.clone().lerp(end,.674);
   midway.y-=.439;
   quill(b,root,midway,v(.269,-.955,.264),span,i===2||i===5?3:1,1);
   const upper=root.clone().lerp(end,.753);
   upper.y+=.713;
   quill(b,root,upper,v(.239,.989,.618),span,0);
 }
 return b;
}

function hand(){
 const b=new Shape();
 const spine=steps(14,arc(v(-.635),v(3.371,.717,.653),v(7.23,1.106,-.78),v(10.657,.274,-3.519)));
 tube(b,spine,t=>.78-t*.539,scarlet,.597,9);
 tube(b,spine.map(p=>p.add(v(0,.124,.574))),t=>.213-.179*t,butter,-.597,6);
 for(let i=0;i<=6;i++){
   const root=v(i*.917,.116,-.194*i);
   const end=v(1.984+i*1.37,-.183+.181*i,-9.318+.818*i);
   const across=v(1.481,.351,1.133);
   quill(b,root,end,v(.63,.278,.872),across,i%2?2:3);
   for(const j of both){
     const tip=end.clone().lerp(root,.361).add(v(.312,.427*j,.393));
     quill(b,root,tip,v(.613,j*1.192,.318),across,i%3?1:0);
   }
 }
 return b;
}

// The long flight feathers flex after the wrist. The three groups keep
// different angles of attack, opening the gaps between their golden tips.
function fan(k){
 const b=new Shape();
 for(let n=0;n<3;n++){
   const i=n+3*k,a=.025+i*.157;
   const length=15.73-.159*(i-2)**2;
   const root=v(3.861-.378*i,.099,-.089*i);
   const end=v(length*cos(a),.842-.33*i,-length*sin(a)-.827);
   const bow=v(.563,1.183-.142*i,1.167);
   const wide=v(sin(a)*1.72,.27,cos(a)*1.631);
   const at=quill(b,root,end,bow,wide,i%3===1?1:0,2);
   if(i<5&&i%2===0)ocellus(b,at,.711,.753);
 }
 return b;
}

export function* flight(station){
 const {batch}=station;
 const opt={far:621,shadow:112,mirror:0};
 const upper=batch(arm(),2,opt),outer=batch(hand(),2,opt);
 yield;
 const fans=[0,1,2].map(i=>batch(fan(i),2,opt));
 return (q,t,wave)=>{
   // Stream both wings back while threading the portal. On the level
   // section the inside wing comes up, clearing the approaching Express.
   const fold=1-windowed(26,62,307,353,q.s);
   const salute=windowed(.093,.349,.712,1.239,wave);
   const climb=windowed(20.756,21.483,21.997,22.687,t);
   const show=windowed(20.187,20.764,21.36,21.779,t);
   const beat=4.736*(t-20.532);
   for(const j of both){
     const bank=j*(-.13+.059*sin(2.15*t));
     const lift=.263+.391*sin(beat)+.116*show+bank;
     const rise=mix(lift,j>0?.426:.703,climb)+.157*salute;
     const shoulderRoll=mix(rise,.186,fold);
     const yaw=mix(.012+.148*cos(beat)-.212*show,.125,fold);
     const root=q.m.clone().multiply(pose(shoulder.clone().setX(j*shoulder.x),
       j*yaw,.176-.569*show,j*shoulderRoll,v(j,1,1)));
     const sweep=mix(-.32+.256*sin(beat-.827),j<0?.074:.21,climb);
     const carpal=root.clone().multiply(pose(wrist,mix(-.077,.478,fold),.078,mix(sweep,-.139,fold)));
     upper(root);outer(carpal);
     for(let i=0;i<fans.length;i++){
       const d=sin(beat-1.382-.194*i);
       const curl=-.112+.137*d;
       fans[i](carpal.clone().multiply(pose(v(),mix(.022*d*i,.538-.334*i,fold),.104*d,curl)));
     }
   }
 };
}

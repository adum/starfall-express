import {v,TAU,sin,cos,mod,hash,smooth,windowed} from '../../math.js';
import {pose,both} from '../form.js';
import {wing,mantle,joint,sill,hold} from './elytra.js';
import {court} from './regent.js';
import {aqua,honey,lemon,lilac} from '../kit.js';

export const release=9.134;
export function* investiture(station){
 const {batch}=station;
 const opt={far:279,shadow:88,mirror:71};
 const base=batch(mantle(),1,opt);
 const wings=both.map(j=>batch(wing(j),1,opt));
 yield;
 const monarch=court(station);
 const axis=pose(v()),heart=v();
 // A double helix of sparks connects the regent to the coil in its
 // carriage. Hailing it sets a travelling pulse off round the rim.
 station.effects.push(({age:t,wave=Infinity},lights)=>{
   if(t<9.51||t>13.151)return;
   const power=windowed(9.539,10.336,11.878,12.96,t);
   const reply=windowed(0,.239,1.16,1.789,wave);
   for(let i=0;i<2;i++){
     for(let n=0;n<13;n++){
       const u=mod(n/13+t*.671,1),a=(.714*u+.317*t+i*.5)*TAU;
       const r=1.864-1.459*u;
       const p=v(r*sin(a),8.295,hold+r*cos(a)).lerp(heart,u*(.392+.142*reply));
       p.applyMatrix4(axis);
       const k=windowed(0,.162,.681,1,u);
       const d=(.837+.417*sin(a))*k;
       lights.add(p,d,d,i?lilac:aqua,k*power*.739,.429);
     }
   }
   const wake=t-10.461;
   const k=wave<1.472?wave:wake;
   if(k<=0||k>1.628)return;
   for(let i=0;i<19;i++){
     const u=(k-.248*hash(i,13))/1.347;
     if(u<0||u>1)continue;
     const phi=TAU*i/19+.687*u;
     const r=(2.359+3.729*hash(i,41))*(.595+u);
     const p=heart.clone().add(v(r*cos(phi),3.911*u+r*.643*sin(phi),r*.711*sin(phi))).applyMatrix4(axis);
     const spark=windowed(0,.229,.471,1,u);
     const s=.848+1.981*hash(i,39);
     lights.add(p,s,s,i%3===0?lemon:i%2?lilac:honey,.866*spark*power,.926);
   }
 });
 return (m,t,wave)=>{
   base(m);
   for(let i=0;i<2;i++){
     const j=both[i],delay=i*.097;
     const open=smooth(release+delay,release+1.251+delay,t);
     const lift=windowed(9.7,10.153,10.257,10.85,t-delay);
     const root=v(j*joint,sill,hold);
     wings[i](m.clone().multiply(pose(root,0,0,-j*(1.463*open+.061*lift))));
   }
   if(t<9.274)return;
   const up=smooth(9.478,10.874,t);
   const bow=windowed(10.833,11.192,11.39,11.927,t);
   const answer=windowed(.078,.358,1.154,1.748,wave);
   const hello=Math.max(bow,answer);
   const blink=windowed(.173,.266,.333,.443,mod(t+.167,3.823));
   const height=9.532+5.397*up+(.373*sin(3.754*t)-.369*hello)*up;
   const yaw=.169+up*(.683+.159*sin(.989*t));
   const tilt=.087+.158*up+.081*hello;
   axis.copy(m);
   heart.set(1.091*up,height,hold-.19*up);
   const seat=pose(heart,yaw,tilt,.091*sin(t*3.481),.475+.592*up);
   const body=m.clone().multiply(seat);
   monarch(body,t,up,hello,blink);
   if(up>.181&&t<13.37)station.target(body,3.88,0,'regent');
 };
}

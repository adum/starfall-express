import {v,place,sin,cos,smooth,windowed,mod} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,pose,tube,steps,arc} from '../form.js';
import {jewel} from '../face.js';
import {opal,coal,onyx,grape,orchid,prism,verdigris,teal,brass,amber} from './stone.js';
import {aqua,lemon,honey} from '../kit.js';

function pincer(j){
 const b=new Shape();
 const p=(x,y,z)=>v(j*x,y,z);
 b.orb(v(),1.191,1.167,1.19,onyx,12,8,.634,false);
 const path=[p(0,0,0),p(.638,-.052,1.331),p(.621,.071,2.181),p(.361,.601,3.277),
   p(-.033,1.461,3.993),p(-.419,2.173,4.397)];
 tube(b,path,t=>.937-.521*t,brass,.644,8,true);
 tube(b,path.map(q=>place(q,.489*j,-.123,.07)),t=>.523-.353*t,amber,.709,7);
 tube(b,path.map(q=>place(q,-.384*j,.018,.328)),t=>.663-.525*t,amber,.687,8);
 tube(b,path.map(q=>place(q,.131*j,-.372,.313)),t=>.566-.383*t,coal,.426,7);
 for(let k=0;k<2;k++){
   const x=k?1.569:-1.163;
   const u=path[k+2];
   const tip=place(u,x*j,.916,1.421);
   b.rod(u,tip,.713,amber,7,.607,.091,false);
   opal(b,u,place(tip,0,.354,.384),.493,k?grape:teal,prism,6);
 }
 const tip=p(-.832,3.679,4.221);
 opal(b,path[4],tip,.62,verdigris,prism,7);
 const at=(x,y,z)=>p(x+.879,y+.089,z+1.013);
 b.rod(at(-.49,0,0),at(.672,0,0),.756,onyx,9,.693,.593,false);
 b.rod(at(.624,0,0),at(.793,0,0),.633,amber,9,.724,.587,false);
 b.orb(at(.787,.071,0),.229,.387,.387,aqua,9,6,-.713);
 return b;
}

const tip=j=>v(2.269*j,3.627,-.068);
function antenna(j){
 const b=new Shape(),end=tip(j);
 const p=arc(v(),v(.477*j,1.476,.151),v(2.364*j,2.227,.612),end);
 tube(b,steps(12,p),t=>.316-.199*t,onyx,.613,7);
 tube(b,steps(11,t=>place(p(t),.118*j,.047,.134)),t=>.163-.087*t,teal,-.59,6);
 for(const [u,r,c] of [[0,.491,brass],[.073,.392,amber],[.671,.311,amber],[.918,.277,honey]]){
   b.rod(p(u),p(u+.073),r,c,9,.637,r*.98,false);
 }
 b.orb(end,.549,.539,.56,amber,10,7,.615);
 opal(b,place(end,0,-.416,0),place(end,.453*j,1.779,.482),.713,grape,orchid,6);
 b.orb(place(end,0,.146,.493),.417,.421,.248,lemon,9,5,-.851);
 return b;
}

export function face(station){
 const {batch}=station;
 const opt={far:219,shadow:86,mirror:67};
 const mandibles=both.map(j=>batch(pincer(j),1,opt));
 const antennae=both.map(j=>batch(antenna(j),1,opt));
 const eye=batch(jewel(teal,14),2,{far:163,shadow:0,mirror:64});
 const glints=both.map(()=>v());
 let light=0;
 station.effects.push(({age:t},lights)=>{
   if(t>5.583&&t<12.414)for(const p of glints){
     lights.add(p,2.76,2.76,orchid,.375+.497*light,.613);
   }
 });
 return (m,t,wave)=>{
   const glance=smooth(7.16,10.75,t);
   const blink=windowed(.05,.156,.189,.287,mod(t+.182,3.409));
   const hello=windowed(.066,.482,.873,1.867,wave);
   const bow=windowed(8.683,9.811,10.239,11.836,t);
   light=Math.max(hello,bow);
   for(let i=0;i<2;i++){
     const j=both[i];
     const open=.043+.181*sin(t*2.41)+.209*bow+.246*hello;
     const nod=.261+.102*sin(t*2.881)+.106*hello;
     mandibles[i](m.clone().multiply(pose(v(j*3.118,5.358,5.938),j*open,nod,.031*j,.886)));
     const feel=m.clone().multiply(pose(v(j*3.392,9.203,4.406),-.133*glance,
       .197+.237*bow+.171*glance+.136*sin(3.612*t+j),-.067*j+.093*cos(3.916*t)+j*(.221*hello+.302*glance)));
     antennae[i](feel);
     glints[i].copy(tip(j)).add(v(0,.146,.671)).applyMatrix4(feel);
     const height=1.471*(1-.917*blink);
     eye(m.clone().multiply(pose(v(2.667*j+.116*glance,7.05,6.627),
       .441*j+.186*glance,.011,.124*j,v(1.364,height,1.114))));
   }
 };
}

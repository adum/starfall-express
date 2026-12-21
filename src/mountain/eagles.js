import {T,v,lerp,PI,cos,sin,atan2,smooth,windowed,tint} from '../math.js';
import {Shape} from '../shape.js';

const umber=0x4c2620,coffee=0x301922,coal=0x181827,warm=0xa35329;
const tawny=0xde8c3c,cream=0xffe7ad,ivory=0xfff3d9,gold=0xffb322;
const signs=[-1,1];

// A feather has a cambered vane, an asymmetric tip and a raised shaft.
function feather(b,p,q,w,c,tip=c){
 const shaft=q.clone().sub(p);
 const side=v(-shaft.z,0,shaft.x).normalize();
 const pt=(t,x,h=0)=>lerp(p,q,t).addScaledVector(side,x*w).addScaledVector(v(0,1),h);
 const a=pt(.384,.914),d=pt(.232,-1.076),e=pt(.774,.671),f=pt(.827,-.769);
 const spine=pt(.66,0,w*.271);
 b.tri(p,a,spine,c);
 b.tri(p,spine,d,tint(c,.847));
 b.tri(a,e,spine,c);
 b.tri(spine,f,d,tint(c,.909));
 b.tri(e,q,spine,tip);
 b.tri(spine,q,f,tint(tip,.792));
}

function torso(){
 const b=new Shape();
 for(let j=-5;j<=5;j++){
   const a=j*.114;
   feather(b,v(0,.036,.298),v(.97*sin(a),.061-.097*a*a,.34+cos(a)),.119,ivory,umber);
 }
 b.orb(v(0,0,.085),.278,.254,.729,umber,11,7,.086,false,.741);
 b.orb(v(0,.09,-.214),.297,.251,.416,warm,10,6,.11,false);
 for(const k of signs){
   b.orb(v(k*.128,-.178,.395),.127,.118,.214,coffee,7,4);
   for(let i=0;i<3;i++)b.rod(v(k*(.109+i*.031),-.226,.379),v(k*(.079+i*.049),-.223,.741),.036,gold,5,.16,.012);
 }
 for(let i=0;i<9;i++){
   const a=(i-4)*.377;
   feather(b,v(.183*sin(a),.163*cos(a)+.098,-.686),v(.344*sin(a),.289*cos(a)+.086,-.283+.047*sin(i*2)),.094,tawny,cream);
 }
 b.orb(v(0,.096,-.57),.235,.23,.292,tawny,12,7,.079,false);
 b.orb(v(0,.076,-.778),.154,.112,.199,gold,8,6,.256);
 b.rod(v(0,.082,-.895),v(0,-.068,-1.031),.081,gold,7,.173,.017);
 for(const k of signs){
   b.orb(v(.165*k,.129,-.742),.058,.061,.064,coal,7,4,.378);
   b.bar(v(k*.146,.184,-.781),v(k*.224,.186,-.596),.084,.043,cream);
 }
 return b;
}
function arm(k){
 const b=new Shape();
 const p=(x,y,z)=>v(k*x,y,z);
 b.quad(p(.051,0,-.314),p(1.182,.112,-.29),p(1.146,0,.322),p(.081,0,.443),coffee);
 for(let j=0;j<=10;j++){
   const t=j*.1;
   const x=.113+1.078*t;
   feather(b,p(x,.031+t*.11,-.244),p(x*1.12,-.063+.041*t,.684-.16*t),.126,j%2?umber:coffee,coal);
   feather(b,p(x,.09+.063*t,-.256),p(x+.11,.049,.414-.072*t),.107,j%3?cream:ivory,warm);
   feather(b,p(x,.124+.081*t,-.368),p(x+.107,.126,.213-.063*t),.114,j%2?warm:tawny,umber);
 }
 b.orb(p(.591,.081,-.176),.648,.142,.214,umber,10,4,.086,false);
 return b;
}
function pinions(k){
 const b=new Shape(),p=(x,y,z)=>v(x*k,y,z);
 // Individually splayed primaries bend up at their tips.
 b.tri(p(-.1,0,-.37),p(.972,.029,-.171),p(.031,0,.428),coffee);
 for(let i=0;i<9;i++){
   const u=i/8;
   const d=.911+.411*sin(PI*u)-.241*u;
   const z=-.472+1.248*u;
   const end=p(d,.148+.056*cos(i*2),z);
   feather(b,p(-.152,.009,-.314+.67*u),end,.128,i%3?coffee:umber,coal);
   feather(b,p(-.057,.076,-.322+.631*u),p(d*.657,.101,z*.864),.112,i%2?warm:umber,coffee);
 }
 b.orb(p(.194,.067,-.114),.41,.089,.254,umber,9,4,.097);
 return b;
}

// The birds catch the updraft on the outside of the turn, banking
// out over the lake before the lift wires and diving past the summit.
function soar(route,age,i){
 const t=age-i*.64;
 const approach=smooth(1,-2.37,t);
 const crossing=windowed(2.4,5.91,8.8,12.56,t+i*1.41);
 const panorama=windowed(8.91,14.51,16.98,20.62,t);
 const leave=smooth(22.43,26.41,t);
 const ahead=21.42+i*8.71+3.151*cos(t*1.141+i)+4.23*panorama+leave*6.386;
 const span=13.53+5.49*i+2.391*sin(t*1.378)-3.63*approach+15.74*crossing+13.471*panorama+26.4*leave;
 const height=2.64+3.059*i+4.184*cos(t*1.265+i*.56)+crossing*3.179
   -6.711*panorama+6.171*approach-12.265*leave;
 const f=route.frame(18*age+ahead,3);
 const p=f.p.addScaledVector(f.r,span);
 p.y+=height;
 return p;
}
export function eagleFlight(route,state,i){
 const {age,wave}=state;
 const p=soar(route,age,i);
 const vel=soar(route,age+.047,i).sub(soar(route,age-.047,i)).normalize();
 const yaw=atan2(-vel.x,-vel.z);
 const reply=windowed(.021,.531,1.33,2.238,wave-i*.233);
 const t=age*1.374+.93*i;
 const beat=age*12.4-i*2;
 const push=windowed(.02,.381,.79,.986,.5+.5*sin(t*1.536));
 const stroke=.126+.529*push+.279*reply;
 const flap=.169+stroke*sin(beat);
 const bend=-.056+stroke*.731*sin(beat-1.259);
 const pitch=Math.asin(vel.y)*.659+.041*sin(beat-1.16)*stroke;
 const bank=.271+.228*sin(t)+.173*cos(.447*t+.13);
 if(reply)p.y+=2.73*reply;
 p.y-=.176*stroke*sin(beat-.488);
 return {p,yaw,pitch,bank:bank+reply*.49,flap,bend};
}

export function* eagles(land){
 const cast=land.cast;
 const body=cast.piece(torso,2,false);
 const wings=signs.map(k=>({
   k,wing:cast.piece(arm(k),2,false),tips:cast.piece(pinions(k),2,false)
 }));
 yield;
 const birds=[0,1].map(()=>{
   const node=new T.Object3D();
   land.atmos.add(node);land.targets.push({node,radius:2.321});
   return node;
 });
 cast.callbacks.push(state=>{
   for(const i of [0,1]){
     const {p,yaw,pitch,bank,flap,bend}=eagleFlight(land.route,state,i);
     const root=cast.pose(p,yaw,i?.843:1.13,pitch,bank).clone();
     cast.put(body,root);
     birds[i].position.copy(p);
     for(const {k,wing,tips} of wings){
       const shoulder=cast.pose(v(k*.108,.041),0,1,0,k*flap,root).clone();
       cast.put(wing,shoulder);
       cast.stamp(tips,shoulder,v(1.069*k,.084,0),0,1,0,k*bend);
     }
   }
 });
}

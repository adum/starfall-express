import {v,place,lerp,axisX,axisY,axisZ,sin,cos,PI,TAU,max,mod,smooth,windowed} from '../math.js';
import {Shape} from '../shape.js';
import {yard,grade,ink,gun,steel,chrome,brass,cream,gold,oxide,teal,rust,plank,wood,pad,pipe,flange,wheel,stencil,rodShape} from './kit.js';
import {principal,discovery,decks} from './derrick.js';
import {strike} from './gusher.js';

function flag(){
 const b=new Shape();
 b.rod(v(0,-.553),v(0,1.782),.053,wood,7,.235);
 b.orb(v(0,1.805),.097,.113,.097,brass,7,4,.453);
 const at=(i,t)=>v(-i*.251,1.668-t*1.018+.088*sin(i*.96)-.045*i,.133*sin(2.33-i*1.053+t*.53));
 for(let i=0;i<7;i++)for(let j=0;j<3;j++){
   const a=j/3,d=(j+1)/3;
   b.quad(at(i,a),at(i+1,a),at(i+1,d),at(i,d),j===1?cream:0xff391c,-.144);
 }
 return b;
}
function lookout(land){
 const {cast}=land;
 const signal=cast.piece(flag(),8);
 const stand=()=>{
   const b=new Shape();
   for(const k of [-1,1]){
     for(const j of [-1,1])b.block(v(1.809*k,.411,1.188*j),.298,.881,.374,plank);
     b.bar(v(1.808*k,.13,-1.18),v(1.808*k,.762,1.18),.113,.184,wood);
     b.block(v(0,.673,k*1.241),4.117,.286,.117,plank);
   }
   for(let j=0;j<6;j++)b.block(v(0,.889,1.3-.519*j),4.219,.226,.502,j%2?plank:wood);
   b.block(v(0,.775,1.546),4.296,.431,.126,gold,.242);
   stencil(b,v,0,.562,1.613,4.233,.43,6);
   return b;
 };
 for(const [s,x,id,a] of [[-2,-7.68,2,.49],[49,-8.57,0,.599],[151,7.69,3,-.341],[328,-9.43,1,.58],[405,7.68,2,-.724]]){
   const {p,yaw,at}=yard(land,s,x,0,a);
   land.put('watch',stand,p,1,yaw);
   land.crew({s,p:at(.043,1.004),yaw},id,1.087,({t,base,left,right,hello})=>{
     const u=t*4.853+s*1.125;
     const high=.491+.468*sin(u);
     left.set(-.989+.334*high,2.441+1.171*high,1.069-.323*high);
     right.set(.888+hello*.42,1.816,.39);
     cast.stamp(signal,base,left,.32*sin(u),1,.128,.89-.979*high);
   });
 }
}
function rigDeck(land){
 const {cast}=land;
 const lever=cast.piece(rodShape(.077,chrome),principal.length);
 const ball=cast.piece(()=>{
   const b=new Shape();
   b.orb(v(),.213,.217,.213,oxide,9,6,.611);
   return b;
 },principal.length);
 for(const [i,[s,x,k,id,angle]] of principal.entries()){
   if(s===discovery)continue;
   const site=yard(land,s,x,0,angle),sign=x<0?1:-1;
   const crew=(u,z,yaw,kind,act,free)=>{
     const p=site.at(k*u,k*decks[id],z*k);
     land.crew({s,p,yaw:site.yaw+yaw},kind,k*.932,act,free);
   };
   const p=site.at(k*3.693*sign,k*decks[id],k*3.821);
   const stick=site.at(k*3.764*sign,k*(decks[id]+.943),k*4.92);
   land.put('console',()=>{
     const b=new Shape();
     b.block(v(0,.548),1.55,1.088,.875,steel,.358);
     b.block(v(0,.996),1.759,.278,1.117,gold,.425);
     b.block(v(.214,.55,.484),.817,.372,.109,ink);
     for(let j=0;j<3;j++)b.block(v(.161,.41+j*.151,.537),.649,.066,.077,chrome);
     return b;
   },site.at(k*3.764*sign,k*decks[id],k*4.92),k,site.yaw);
   land.crew({s,p,yaw:site.yaw},(i+2)%4,k*.926,a=>{
     const u=sin(2.269*a.t+i),h=v(-.406,2.292+.285*cos(u),1.094+.707*u);
     a.left.copy(h);a.lean=.114+.219*u;a.look=-.331*sign;
     const pos=h.applyMatrix4(a.base);
     cast.span(lever,null,stick,pos);cast.stamp(ball,null,pos);
   });
   crew(1.957*(-sign),5.823,.437*sign,i%4,a=>{
     const u=sin(a.t*3.716+a.phase);
     a.look=.187*sign;a.right.set(.98,2.814+.87*u,.878);
     a.left.set(-.724,1.639,.423);
   },1);
 }
}
function dial(b,p){
 const at=(x,y,z)=>place(p,x,y,z);
 b.rod(at(0,0,-.288),at(0,0,.188),.773,brass,17,.483);
 b.rod(at(0,0,.159),at(0,0,.23),.681,cream,17,-.112);
 b.hoop(at(0,0,.224),axisZ,.701,.056,gun,17,4);
 for(let i=0;i<15;i++){
   const a=-.704+i*.314,pt=r=>at(r*cos(a),r*sin(a),.246);
   b.bar(pt(i%2?.519:.451),pt(.646),.051,.055,i<4?oxide:ink);
 }
 b.orb(at(0,0,.271),.123,.127,.069,ink,8,4,.606);
}
function manifold(){
 const b=new Shape();
 pad(b,v(.641),6.158,4.252);
 const y=1.203,z=1.662;
 for(const x of [-1.846,2.897])b.block(v(x,.623,z),.662,.98,.934,steel,.44);
 pipe(b,[v(-3.629,-.664,z),v(-3.629,y,z),v(4.426,y,z),v(4.426,-.618,z)],.327,gun,.553,11);
 for(const x of [-2.377,-1.493,1.248,3.214])flange(b,v(x,y,z),axisX,.326,steel,6);
 for(const [x,h] of [[0,2.258],[2.436,3.656]]){
   b.cyl(v(x,(h+y)/2,z),.308,h-y,teal,10,.438);
   b.orb(v(x,y,z),.543,.539,.519,rust,10,6,.416);
   flange(b,v(x,y+.451,z),axisY,.337);
 }
 dial(b,v(2.436,3.656,z));
 b.rod(v(0,2.258,z-.582),v(0,2.258,z+.35),.182,brass,10,.43);
 b.orb(v(0,2.258,z),.371,.364,.388,gun,10,5,.45);
 b.block(v(2.476,.341,1.971),1.817,.209,.231,gold);
 return b;
}
function valves(land){
 const {cast}=land;
 const valve=cast.piece(()=>{
   const b=new Shape();
   wheel(b,v(),axisZ,1.008,0xff3819,6,.114);
   for(const k of [-1,1])b.rod(v(k*1.008,0,-.244),v(k*1.008,0,.132),.089,chrome,7,.543);
   return b;
 },6);
 const needle=cast.piece(()=>{
   const b=new Shape();
   b.tri(v(0,-.093),v(.557),v(0,.081),0x9d1c24);
   return b;
 },6);
 for(const [s,x,kind,angle] of [[30,-9.411,3,.364],[114,9.651,0,-.25],[233,-9.457,1,.634],[310,-9.756,2,.354],[369,10.131,0,-.456]]){
   const {p,yaw,at}=yard(land,s,x,0,angle);
   land.put('manifold',manifold,p,1,yaw);
   const dialP=at(2.436,3.656,1.942),handP=at(0,2.258,1.132);
   land.crew({p:at(0,.235),s,yaw},kind,1,a=>{
     const u=sin(3.334*a.t+s),crank=u*.816;
     a.left.set(-1.008*cos(crank),2.024-1.008*sin(crank),.994);
     a.right.set(1.008*cos(crank),2.024+1.008*sin(crank),.994);
     a.tilt=.162*u;a.lean=.112-.056*u;a.look=.314+.289*sin(1.471*a.t);
     cast.stamp(valve,null,handP,yaw,1,0,crank);
     cast.stamp(needle,null,dialP,yaw,1,0,1.061+.751*u+.113*cos(25*a.t));
   });
 }
}

export function* shifts(land){
 lookout(land);
 rigDeck(land);
 yield;
 valves(land);
 yield;
 welding(land);
 fitters(land);
 payday(land);
 yield;
}

function hollow(b,x,y,z,r,length,ax=axisX){
 const p=v(x,y,z),end=k=>p.clone().addScaledVector(ax,k*length/2);
 b.rod(end(-1),end(1),r,gun,12,.635);
 for(const k of [-1,1]){
   const face=end(k);
   const ext=h=>face.clone().addScaledVector(ax,h*k);
   b.rod(ext(-.149),ext(.051),1.109*r,k>0?rust:chrome,12,.514);
   b.rod(ext(.046),ext(.063),.875*r,ink,12,.132);
 }
}
function table(){
 const b=new Shape();
 for(let k of [-1,1]){
   b.block(v(k*2.674,.176,1.39),.752,.363,2.411,steel,.33);
   for(const j of [-1,1])b.bar(v(k*2.674,.101,1.39+j*1.06),v(k*2.674,1.194,1.39+j*.254),.306,.242,gold);
   b.block(v(k*2.674,1.066,1.39),.746,.286,1.485,steel,.34);
   hollow(b,k*2.483,1.618,1.39,.467,4.963);
   b.hoop(v(k*2.679,1.618,1.39),axisX,.477,.065,gold,12,4);
 }
 b.hoop(v(0,1.618,1.39),axisX,.491,.072,steel,16,5,.594);
 // Portable generator and the lead back to the torch.
 b.block(v(-2.291,.528,-.471),1.497,1.124,1.192,0xb32d19,.449);
 b.block(v(-2.291,.572,.119),1.118,.729,.081,gun);
 for(let i=0;i<3;i++)b.block(v(-2.29,.407+i*.153,.161),.944,.074,.032,ink);
 pipe(b,[v(-2.306,1.052,-.437),v(-2.306,1.741,-.437),v(-1.247,1.742,-.437),v(-1.03,.236,-.088),v(-.87,.224,.446),v(-.812,1.244,.687)],.061,ink);
 return b;
}
function welding(land){
 const {cast}=land;
 const torch=cast.piece(rodShape(.081,chrome),6);
 const arc=(t,s)=>v(0,1.616+.489*cos(.731*sin(3.13*t+s)),1.39+.489*sin(.731*sin(3.13*t+s)));
 for(const [s,x,angle] of [[86.4,-9.97,.367],[177.2,10.256,-.335],[271.4,-8.906,.218],[394,-10.446,.392]]){
   const site=yard(land,s,x,0,angle);
   land.put('bench',table,site.p,1,site.yaw);
   land.crew(site,4,1.041,a=>{
     const joint=arc(a.t,s).multiplyScalar(1/1.041);
     const palm=place(joint,-.563,.403,-.421);
     a.lean=.241;a.nod=.609;a.look=-.035;
     a.left.copy(palm);
     a.right.copy(place(joint,.483,.22,-.484));
     cast.span(torch,a.base,palm,joint);
   },1);
   land.emitters.push(({s:d,age:t},light,dust)=>{
     const show=windowed(-24,-12,59,99,s-d);
     if(!show)return;
     const u=arc(t,s),p=site.at(u.x,u.y,u.z);
     const live=time=>smooth(-.846,-.46,sin(time*4.081+s));
     const on=show*live(t)*(.861+.128*sin(47*t+s)+.16*sin(t*67.74));
     light.add(p,3.614,3.617,0x54cdff,on*.968);
     light.add(p,1.375,1.878,0xd4f8ff,on*1.454,.33);
     light.add(p,5.482,.259,0xd1ffff,on,.341);
     for(let j=0;j<26;j++){
       const age=mod(t*1.448+.713*j,1);
       const w=3.19+sin(j)*2.784;
       const a=TAU*j*.619;
       const sp=place(p,w*age*cos(a),age*(6.04+1.47*sin(a)-10.46*age),w*age*sin(a));
       if(sp.y<grade)continue;
       const strength=show*1.25*(1-age)*live(t-age/1.448);
       light.add(sp,.122,.452,j%3?0xffb73d:0xfffbb1,strength,.156,-Math.atan2(w*cos(a),6.04-20.92*age));
     }
     for(let j=0;j<6;j++){
       const a=mod(t*.547+.373*j,1);
       const w=1.048+a*2.242;
       dust.add(place(p,a*a*2.713,a*4.128,.419*sin(j)),w,w,0xabc4c8,show*.367*(1-a),3.7+j*1.261,j+a);
     }
   });
 }
}

function tongs(){
 const b=new Shape();
 b.hoop(v(),axisY,.569,.121,chrome,13,5,.567);
 b.block(v(-.733,0),.612,.393,.484,oxide,.476);
 b.rod(v(-.88),v(-3.916),.127,oxide,9,.51,.093);
 b.rod(v(-2.377),v(-3.941),.143,leatherGrip,9,.228);
 b.cyl(v(-.697,.164),.144,.183,brass,7,.538);
 return b;
}
const leatherGrip=0x532b21;
function wellhead(){
 const b=new Shape();
 pad(b,v(1.171,.062,.358),6.973,4.473);
 b.cyl(v(0,1.562),.453,3.144,gun,12,.575);
 b.cyl(v(0,.772),.674,1.153,oxide,11,.47);
 for(const h of [.371,1.247,2.748,3.236])flange(b,v(0,h),axisY,h<1.5?.723:.544,steel,8);
 b.cyl(v(0,3.269),.649,.118,brass,10,.472);
 for(const k of [-1,1]){
   const p=v(1.426*k,.889);
   b.rod(v(0,.889),p,.387,steel,9,.454);
   flange(b,p,axisX,.434,gun);
   pipe(b,[p,v(2.138*k,.889),v(2.138*k,-.337)],.297,teal);
 }
 return b;
}
function fitters(land){
 const {cast}=land;
 const wrench=cast.piece(tongs(),4);
 for(const [s,x,angle] of [[103.2,-10.821,.183],[197.873,9.728,-.221],[341,8.323,-.337]]){
   const {p,yaw,at}=yard(land,s,x,0,angle);
   land.put('head',wellhead,p,1,yaw+PI);
   const bend=t=>.249*sin(3.84*t+s);
   land.crew({s,p:at(-3.213,.275,-1.327),yaw},2,1.067,a=>{
     const u=bend(a.t),grip=r=>v(3.213-r*cos(u),1.862,1.327+r*sin(u)).multiplyScalar(1/1.067);
     a.left.copy(grip(3.778));a.right.copy(grip(2.621));
     a.lean=.262+u;a.look=.646;a.nod=.193;
     cast.stamp(wrench,null,at(0,2.137),yaw+u);
   });
   land.crew({s,p:at(1.247,0,-1.197),yaw:yaw-.442},0,.984,a=>{
     const u=cos(3.84*a.t+s);
     a.left.set(-1.286,2.911+.343*u,.807);
     a.right.set(.843,1.79,.569);
     a.look=-.391;a.nod=.05-.137*u;
   });
 }
}

// Two hands on the far side see the well come in. The second looks
// up just in time to see the first throw her hard hat into the air.
function payday(land){
 const rig=yard(land,354.121,9.913,0,-.486);
 for(let i=0;i<2;i++){
   const p=rig.at(i?1.533:-1.538,0,.198);
   land.crew({s:rig.s,p,yaw:rig.yaw},i?2:1,1.146,a=>{
     const t=a.t-strike-1.634-i*.561;
     const up=max(0,sin(t*6.711));
     const joy=windowed(0,.694,6.793,7.361,t);
     const wave=joy*(.872+.128*up);
     a.jump=.645*up*joy;
     a.left.lerp(v(-1.341+.391*cos(t*7.816),3.479+up*.342,.541),wave);
     a.right.lerp(v(1.232+.326*sin(t*8.874),3.493+up*.174,.386),wave);
     a.nod=-.331-.232*up;
     a.look=-.378+.419*sin(t*1.711);
     a.tilt=.076*sin(t*6.711);
     if(!i){
       const u=mod(t+1.213,2.857);
       a.hat=joy*max(0,10.642*u-6.47*u*u);
     }
   },i?1:-1,!i);
 }
}

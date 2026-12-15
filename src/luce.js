import {T,v,axisY,axisX,axisZ,PI,TAU,sin,cos,place,lerp,blend,min,max,floor,dir,clamp,windowed,smooth,cross} from './math.js';
import {Shape} from './shape.js';
import {blinking} from './puppets.js';
import {sea,ink,gold,red,brass,lemon,pearl} from './bellavia.js';

// Luce is the patron of the regatta. A sea dragon with the colours of
// the festival, a carillon bell under her chin and a sun on her brow.
const jade=0x0dc6ae,lagoon=0x0a9dba,night=0x084477,teal=0x0b7787,
 seafoam=0x94fbd6,milk=0xfff1c9,tooth=0xfffeec,gilt=0xffad13,honey=0xffd74b,
 mango=0xff651e,flame=0xf33516,rose=0xed3d46,lava=0xb31339,iris=0x391543,black=0x170e31;
const sides=[-1,1];
export function spline(A,u){
 const step=clamp(u)*(A.length-1),j=min(floor(step),A.length-2),q=step-j,t=q*q,r=t*q;
 let a=A[max(0,j-1)],b=A[j],c=A[j+1],d=A[min(j+2,A.length-1)];
 return b.clone().multiplyScalar(1-2.5*t+1.5*r).addScaledVector(c,.5*q+2*t-1.5*r)
  .addScaledVector(a,t-.5*q-.5*r).addScaledVector(d,.5*r-.5*t);
}
// A tapered sweep, gently faceted at the tip like a brushstroke.
function lock(b,path,r,c,tip,flat=.86,n=9,joints=10,shine=.19,up=axisY){
 let prev,N;
 for(let i=0;i<=joints;i++){
   const t=i/joints,p=spline(path,t),f=dir(spline(path,t-.0021),spline(path,t+.0021));
   let side=cross(f,up);
   if(side.lengthSq()<.002)side=cross(f,axisZ);
   side.normalize();
   let lift=cross(side,f),w=(typeof r==='function'?r(t):r*(.7+.34*sin(t*PI))*(1-t**2.33)+.007);
   let row=[],norms=[];
   for(let k=0;k<n;k++){
     let a=k*TAU/n;
     row.push(p.clone().addScaledVector(side,w*cos(a)).addScaledVector(lift,flat*w*sin(a)));
     norms.push(side.clone().multiplyScalar(cos(a)).addScaledVector(lift,sin(a)/flat).addScaledVector(f,t*.54).normalize());
   }
   if(i)b.band(prev,row,blend(c,tip,smooth(.21,1,(i-1)/joints)),shine,true,N,norms,blend(c,tip,smooth(.21,1,t)));
   else b.cap(row,c,shine);
   N=norms;prev=row;
 }
}
function bead(b,p,r,c,f=.42){b.orb(p,r,r,r,c,8,5,f)}
function brow(){
 let b=new Shape();
 b.orb(v(0,.004,-.43),3.01,2.791,3.022,jade,28,16,.29,true,.64);
 b.orb(v(0,.474,-.42),2.883,2.44,2.909,lagoon,24,14,.33,true,.71);
 // The lower part of the face is creamy, from the ruff to the muzzle.
 b.orb(v(0,-.814,.331),2.737,1.84,2.643,milk,23,14,.125);
 for(let k of sides){
   const p=(x,y,z)=>v(k*x,y,z);
   b.orb(p(1.743,-.667,1.116),1.234,1.274,1.48,seafoam,15,10,.24);
   b.orb(p(1.574,-.973,1.483),1.188,1.069,1.536,milk,15,9,.21);
   // A fin-shaped fringe, pale at the roots and tipped with tangerine.
   lock(b,[p(2.093,-1.023,1.377),p(2.971,-.683,.294),p(3.849,-.54,-.497),p(4.676,.251,-1.089)],.957,pearl,honey,.706,10,9);
   lock(b,[p(1.77,-1.478,1.13),p(2.813,-1.409,.529),p(3.541,-1.433,-.112),p(4.332,-1.077,-1.037)],.742,tooth,pearl,.704);
   lock(b,[p(1.639,-1.853,1.071),p(2.787,-2.102,-.413),p(3.596,-2.519,-1.283)],.631,pearl,honey,.7);
   // Freckles just under the eyes.
   for(let [x,y,z] of [[2.383,-.61,2.482],[2.539,-.369,2.262],[2.673,-.682,2.146]]){
     bead(b,p(x,y,z),.106,gilt,.32);
   }
   b.orb(p(1.91,-.558,2.824),.394,.192,.139,0xff8581,11,6,-.251);
   for(let i=0;i<3;i++){
     const y=i*.133;
     lock(b,[p(.478,1.597+y,2.126),p(1.243,1.966+y,1.979),p(2.297+i*.132,1.803+y,1.264),p(3.492+.113*i,1.934+y*2,.26-i*.41)],.391,0x0888b7,night,.982,8,9);
   }
 }
 // Blunt nose with two little ink-coloured nostrils and a proud bridge.
 b.orb(v(0,.024,2.021),1.082,.791,1.166,jade,18,11,.31);
 b.orb(v(0,-.627,2.942),1.978,.868,1.304,pearl,21,12,.226);
 b.orb(v(0,-.161,3.373),1.498,.684,1.026,seafoam,20,11,.31);
 for(let k of sides){
   b.orb(v(.669*k,.043,4.113),.288,.197,.193,teal,12,7,.29);
   b.orb(v(.693*k,.101,4.173),.159,.139,.173,night,10,6,.24);
   b.rod(v(k*1.221,-.989,3.403),v(1.122*k,-1.882,3.304),.237,tooth,10,-.155,.018);
 }
 b.orb(v(0,-1.481,2.528),1.813,1.168,1.165,0x681737,22,13,-.09);
 for(let k of sides){
   b.orb(v(1.521*k,-1.37,1.953),.534,.588,.78,milk,14,7,.12);
 }
 // A matching compass rose on the brow and the train's tailboard.
 b.orb(v(0,1.748,1.96),.751,.881,.51,night,17,11,.377);
 for(let k of sides){
   b.tri(v(0,2.884,1.941),v(.514*k,1.751,2.452),v(0,1.759,2.622),k<0?lemon:gilt,-.151);
   b.tri(v(0,.775,2.489),v(.514*k,1.751,2.452),v(0,1.759,2.622),k<0?gilt:lemon,-.151);
 }
 bead(b,v(0,1.777,2.587),.221,tooth,-.738);
 // Crown of flared gold-tipped fins.
 for(let j=0;j<4;j++){
   const y=2.288-.381*j,z=1.228-1.066*j;
   lock(b,[v(0,y,z),v(.082,y+1.119,z-.641),v(0,y+1.586,z-1.646),v(-.108,y+2.743-j*.193,z-2.292)],1.162,j===0?honey:mango,flame,.586,10,10,.233,axisX);
 }
 return b;
}
function horns(){
 let b=new Shape();
 for(let k of sides){
   const p=(x,y,z)=>v(k*x,y,z);
   lock(b,[p(1.573,1.588,-.599),p(2.474,2.942,-1.451),p(2.788,3.945,-2.523),p(3.537,4.716,-3.611),p(3.838,5.624,-4.197)],t=>.632*(1-t)**.68+.026,brass,lemon,.986,12,16,.536);
   lock(b,[p(2.206,2.604,-1.207),p(2.967,3.178,-1.481),p(3.817,3.458,-1.588),p(4.646,4.333,-2.547)],.376,gilt,lemon,1,10,10,.487);
   lock(b,[p(2.846,4.014,-2.623),p(2.702,4.957,-3.157),p(2.233,5.471,-3.375)],.227,gilt,lemon,1,8,7,.53);
   let A=p(1.598,1.697,-.676),D=p(2.284,2.66,-1.274);
   for(let j of [0,1,2])b.rod(lerp(A,D,.26+j*.17),lerp(A,D,.389+j*.17),.724-j*.034,j===1?red:honey,15,.489);
 }
 return b;
}
function facePart(k){
 let b=new Shape();
 b.orb(v(0,.041,-.128),.979,1.012,.44,night,22,11,.222);
 b.orb(v(0,0,-.029),.843,.936,.418,tooth,22,13,-.221);
 // Outer lid sweeps back to meet the ears.
 lock(b,[v(.163*k,.917,-.131),v(.756*k,.673,-.083),v(1.214*k,.718,-.378)],.142,night,night,.931,8,6);
 return b;
}
function pupil(){
 let b=new Shape();
 b.orb(v(),.652,.787,.288,iris,20,13,.252);
 b.orb(v(0,-.057,.083),.53,.638,.249,0xd25816,16,10,-.222);
 b.orb(v(0,-.203,.157),.46,.456,.191,0xffa91b,18,9,-.532);
 b.orb(v(0,.064,.139),.458,.58,.232,black,18,11,.189);
 for(let [x,y,z,r] of [[-.192,.344,.318,.197],[.21,-.238,.334,.078],[-.389,.018,.291,.056]])bead(b,v(x,y,z),r,tooth,-.937);
 return b;
}
function eyebrow(k){
 let b=new Shape();
 const p=(x,y,z)=>v(x*k,y,z);
 lock(b,[p(-.827,-.09,0),p(.016,.29,.14),p(.842,.192,.022),p(1.686,.726,-.714)],.253,pearl,pearl,.962,10,10,.147);
 return b;
}
function ear(k){
 let b=new Shape(),p=(x,y,z)=>v(k*x,y,z);
 lock(b,[p(-.348,0,.173),p(.786,.67,-.378),p(1.689,1.024,-1.014),p(2.797,1.282,-1.519)],.934,teal,jade,.703,11,10,.34);
 lock(b,[p(.292,.306,.468),p(.966,.767,.201),p(1.683,1.1,-.589),p(2.394,1.231,-1.293)],.47,flame,honey,.606,8,8,.187);
 b.hoop(p(1.307,.518,-.514),axisZ,.495,.091,honey,17,6,.68);
 bead(b,p(1.27,-.031,-.489),.19,rose,.62);
 return b;
}
function mane(k){
 let b=new Shape(),p=(x,y,z)=>v(k*x,y,z);
 for(let j=0;j<9;j++){
   let a=j*.372+.093,x=2.096*sin(a),y=2.086*cos(a);
   let len=1.513+.26*cos(j*.276);
   const A=p(.83*x,.907*y,.319),B=p(x*1.318,y*1.417,-.437);
   const C=p(x*len,y*len,-1.583-.149*j),D=p(x*(len+.433),y*(len+.268)+.677,-3.519-.182*j+cos(j*1.681));
   let c=j%3===0?gilt:j%3===1?flame:mango;
   lock(b,[A,B,C,D],1.024,c,j%2===0?honey:rose,.63,9,9,.23);
   lock(b,[place(A,0,0,.516),place(B,.44*k,.153,.477),place(C,.24*k,.243,.48),D],.281,lemon,flame,.587,7,8,.177);
 }
 return b;
}
function chin(){
 const b=new Shape();
 b.orb(v(0,-.37,1.196),1.938,.621,1.86,milk,22,12,.136);
 b.orb(v(0,-.072,1.41),1.776,.423,1.487,0x76173a,18,10,-.23);
 b.orb(v(0,.103,2.075),1.049,.379,.913,0xff636a,16,9,-.281);
 for(let k of sides){
   b.rod(v(1.351*k,-.147,2.019),v(1.391*k,.238,1.979),.157,tooth,12,-.211,.029);
   lock(b,[v(.122*k,-.713,1.731),v(.686*k,-1.147,1.586),v(.711*k,-1.478,.713),v(.284*k,-1.614,-.382)],.543,pearl,honey);
 }
 return b;
}
function medal(){
 let b=new Shape();
 b.hoop(v(0,-.518,0),axisZ,.386,.106,red,16,6);
 b.orb(v(0,-1.483,0),.947,.971,.913,gilt,18,12,.61);
 b.hoop(v(0,-1.47),axisY,.934,.096,honey,22,6);
 b.rod(v(0,-1.823,.71),v(0,-1.87,.94),.223,0x722023,12,.195);
 b.block(v(0,-2.079,.747),.126,.438,.17,0x77202a);
 return b;
}
function add(parent,b,land,p=v()){
 let m=b.mesh(land.view.surface,parent);
 m.position.copy(p);return m;
}
export function* dragonHead(land,swim){
 const n=new T.Group();
 swim.add(n);
 add(n,brow(),land);yield;
 add(n,horns(),land);yield;
 const lower=add(n,chin(),land,v(0,-1.432,1.027));
 const bell=add(n,medal(),land,v(0,-2.208,-.11));
 const eyes=[];
 for(let k of sides){
   let pos=v(1.432*k,.667,2.127);
   let lid=add(n,facePart(k),land,pos);
   let oval=add(lid,pupil(),land,v(-.103*k,0,.318));
   let tuft=add(n,eyebrow(k),land,v(1.517*k,1.792,2.294));
   let fin=add(n,ear(k),land,v(2.021*k,1.105,-.017));
   let plume=add(n,mane(k),land,v(0,0,-1.559));yield;
   lid.rotation.y=k*.577;tuft.rotation.y=k*.543;
   eyes.push({k,lid,oval,tuft,fin,plume});
 }
 function animate(t,w){
   const hey=windowed(0,.381,1.163,1.986,w);
   const trill=windowed(.123,.411,.497,.848,w)+windowed(.629,.849,1.117,1.51,w);
   const breath=.5+.5*sin(4.31*t-.98);
   const call=windowed(13.836,14.522,14.655,15.246,t)+windowed(15.526,15.964,16.279,16.742,t);
   lower.rotation.x=.059+.123*breath+.156*call+.238*trill;
   bell.rotation.x=.421*sin(4.341*t);bell.rotation.z=.26*cos(4*t)+.413*hey*sin(9.831*w);
   const blink=blinking(t,2.548,.014)*blinking(t,4.911,2.961)*(1-.941*windowed(.348,.462,.491,.687,w));
   for(let {k,lid,oval,tuft,fin,plume} of eyes){
     lid.scale.y=.041+.963*blink;
     oval.position.x=-.086*k+.068*sin(t*2.576+.4)+.098*smooth(14.32,15.619,t);
     oval.position.y=-.074+.064*sin(t*3.139)+.084*hey;
     tuft.rotation.z=k*(-.108+.074*cos(t*3.232)+.213*trill);
     tuft.position.y=1.76-.153*(1-blink)+.227*trill+.091*breath;
     fin.rotation.z=k*(.127*sin(t*4.497)+.282*hey*sin(w*9.48));
     fin.rotation.y=k*(.123*cos(t*3.636)+.36*call);
     plume.rotation.y=k*.11*sin(t*6.93);plume.rotation.z=k*.063*cos(t*4.737);
   }
 }
 return {head:n,animate};
}

import {v,axisX,axisY,axisZ,TAU,PI,cross,lerp,mix,clamp,sin,cos,abs,max,min,floor,place,dir,orient,turn} from './math.js';
import {Shape} from './shape.js';
import {brass,trim,iron,ivory,sky,navy,white,curve} from './astronomy.js';
import {Trails} from './wakes.js';

const blue=0x133c98,silver=0x86cfea,turquoise=0x13b7c5,glaze=0x162855,pearl=0xffedc8;
const signal=0xf998ff,beam=0xffecac;
const pitch=14;
function expressCar(powered,trimColor,tail=false){
 const b=new Shape();
 const ring=(z,r=1,h=1,y=0)=>{
   const loop=[];
   // Rolled, lacquered roof with a tucked skirt and radiused corners.
   for(let [x,t] of [[0,.426],[1.54,.426],[1.97,.692],[2.084,1.423],[2.084,3.85],[2.029,4.387],[1.811,4.81],[1.242,5.21],[.654,5.39],[0,5.451],[-.654,5.39],[-1.242,5.21],[-1.811,4.81],[-2.029,4.387],[-2.084,3.85],[-2.084,1.423],[-1.97,.692],[-1.54,.426]])
     loop.push(v(x*r,2.63+(t-2.63)*h+y,z));
   return loop;
 };
 let rear=ring(6.671),front=ring(powered?-2.18:-6.671);
 const shell=(a,d,head=false)=>{
   for(let i=0;i<a.length;i++){
     let n=(i+1)%a.length,q=min(i,17-i);
     let c=q<=1?iron:q===2?trimColor:q===3?blue:q===4?silver:pearl;
     if(head&&q>=5)c=trimColor;
     b.quad(a[i],a[n],d[n],d[i],c,.72);
   }
 };
 shell(rear,front);
 b.cap(rear,navy,.473);
 if(powered){
   for(let [z,r,h,y] of [[-3.22,.96,.965,-.072],[-4.578,.902,.847,-.286],[-5.743,.793,.612,-.587],[-6.52,.58,.478,-.794],[-6.91,.318,.278,-.903],[-7.07,.066,.078,-.93]]){
     const ring2=ring(z,r,h,y);
     shell(front,ring2,true);front=ring2;
   }
   for(let side of [-1,1]){
     const roof=[ring(-3.22,.96,.965,-.072),ring(-4.578,.902,.847,-.286),ring(-5.743,.793,.612,-.587)];
     const pane=(k,u)=>{
       const a=roof[u<1?0:1],d=roof[u<1?1:2],j=side===1?9-k:9+k;
       const p=lerp(a[j],d[j],u<1?u:u-1);
       return place(p,k===0?side*.056:side*.039,.043,-.071);
     };
     for(let k=0;k<3;k++){
       for(let [a,d] of [[.193,1],[1,1.599]]){
         b.quad(pane(k,a),pane(k+1,a),pane(k+1,d),pane(k,d),glaze,.925);
         if(k===0||k===2)b.rod(pane(k===0?0:3,a),pane(k===0?0:3,d),.051,brass,6,.642);
       }
       for(let u of [.193,1.599])b.rod(pane(k,u),pane(k+1,u),.072,trim,6,.657);
     }
     b.rod(v(side*1.442,2.741,-5.67),v(side*1.442,2.741,-6.423),.37,brass,12,.72);
     b.rod(v(side*1.442,2.741,-6.429),v(side*1.442,2.741,-6.534),.289,white,12,-1);
     for(let j=0;j<3;j++){
       b.rod(v(side*2.092,1.98+j*.154,-2.16),v(side*1.26,1.82+j*.139,-6.235),.067,trim,5,-.55);
     }
   }
   b.rod(v(0,2.966,-5.8),v(0,2.966,-6.992),.806,iron,18,.762);
   b.hoop(v(0,2.966,-6.968),axisZ,.69,.144,brass,22);
   b.orb(v(0,2.966,-7.019),.598,.598,.223,white,14,6,-1);
 }else b.cap(front,navy,.492);
 for(let side of [-1,1]){
   const n=powered?4:7,x=2.089*side,start=powered?-2.074:-6.609;
   b.block(v(x,1.803,(start+6.61)*.5),.091,.117,6.61-start,brass,.762);
   b.block(v(x,1.442,(start+6.61)*.5),.092,.16,6.61-start,sky,-.987);
   b.block(v(x,3.834,(start+6.615)*.5),.117,.128,6.613-start,trim,-.272);
   b.block(v(x,2.909,(start+6.619)*.5),.069,1.629,6.619-start,trimColor,.836);
   for(let j=0;j<n;j++){
     const z=powered?j*1.72-.527:j*1.803-5.48;
     b.block(v(x*1.023,2.989,z),.154,1.411,1.472,iron,.66);
     b.block(v(x*1.052,2.98,z),.068,1.286,1.321,j%4===1?0xffbd61:0xffee99,-.942);
     b.block(v(x*1.068,3.383,z),.041,.067,1.32,glaze);
     b.block(v(x*1.066,2.98,z-.351),.047,1.298,.063,brass,.59);
   }
   for(let s of [-1,1]){
     const z=s*(powered?3.863:4.377);
     b.block(v(1.09*side,.637,z),.591,.997,2.572,iron,.568);
     for(let z1 of [z-.6,z+.6])b.rod(v(1.086*side,.546,z1),v(1.482*side,.546,z1),.547,navy,9,.517);
   }
   if(tail){
     b.rod(v(side*1.355,2.613,6.626),v(side*1.355,2.613,6.957),.455,brass,9,.61);
     b.orb(v(side*1.355,2.613,6.996),.316,.316,.16,0xff2743,9,6,-.929);
   }
 }
 for(let s of [-1,1]){
   let vent=powered?-1.32:-5.64;
   b.rod(v(s*.69,5.426,vent),v(s*.69,5.426,5.929),.173,trimColor,8,.712);
 }
 b.block(v(0,5.484,2.12),1.57,.18,4.52,glaze,.663);
 for(let j=0;j<5;j++)b.block(v(0,5.598,.46+.79*j),1.28,.09,.5,sky,-.633);
 return b;
}

// The second line comes in broadside from the right, banks down over our
// track and follows the left shoulder for a moment before climbing away.
// A one-metre arc-length table keeps the whole consist at constant speed.
function crossing(pass){
 const path=[],p=pass.at(826,-13.4,3.419);
 const k=pass.alt?pass.rand(.894,1.24):1;
 let prior=v(-632,154,487),cursor=0,previous=prior.clone(),mark=0;
 path.push(prior);
 function bend(a,b,c){
   let start=prior;
   const steps=Math.ceil((start.distanceTo(a)+a.distanceTo(b)+b.distanceTo(c))*1.75);
   for(let i=1;i<=steps;i++){
     let q=i/steps,r=1-q;
     const next=start.clone().multiplyScalar(r**3).addScaledVector(a,3*r*r*q).addScaledVector(b,3*q*q*r).addScaledVector(c,q**3);
     let d=previous.distanceTo(next);
     while(cursor+d>=path.length)path.push(lerp(previous,next,(path.length-cursor)/d));
     cursor+=d;previous=next;
   }
   prior=c;
 }
 bend(v(-381,104,152),v(-135,69,158),v(-65,26,99));
 bend(v(-39,.36,65),place(p,-6.421,-2.382,33),p);
 mark=cursor;
 bend(place(p,5.838,2.166,-30),v(-27,13*k,-68),v(-19,18*k,-97));
 bend(v(-5,26.75*k,-147),v(71,27*k,-154),v(135,18,-137));
 bend(v(301,-7, -93),v(460,168,-214),v(647,236,-368));
 const at=q=>{
   const u=clamp(q+mark,0,path.length-1.00001),i=floor(u);
   return lerp(path[i],path[i+1],u-i);
 };
 const bank=q=>clamp((dir(at(q+2),at(q+11)).x-dir(at(q-11),at(q-2)).x)*.386,-.211,.211);
 const frame=q=>{
   const origin=at(q),f=dir(at(q-1),at(q+1)),r=cross(f,axisY).normalize(),u=cross(r,f);
   const angle=bank(q),x=r.clone().multiplyScalar(cos(angle)).addScaledVector(u,sin(angle)),y=cross(x,f);
   const pos=(a,b)=>origin.clone().addScaledVector(x,a).addScaledVector(y,b);
   return {f,x,y,pos};
 };
 return {at,bank,frame,lo:Math.ceil(2-mark),hi:floor(path.length-mark-3)};
}
function* track(pass,route){
 const trails=new Trails();
 const z0=max(-696,route.lo),z1=min(719,route.hi);
 for(let start=z0;start<z1;start+=48){
   const end=min(z1,start+48),b=new Shape();
   const rim=(f,s,x,h,w,t)=>[[x-w,h+t],[x+w,h+t],[x+w,h-t],[x-w,h-t]].map(([u,v])=>f.pos(s*u,v));
   for(let k=start;k<end;k+=3){
     const f=route.frame(k),next=route.frame(k+3);
     for(let j=0;j<2;j++){
       let t=j?route.frame(k+1.5):f;
       b.box(t.pos(0,-.381),t.x.clone().multiplyScalar(2.527),t.y.clone().multiplyScalar(.128),t.f.clone().multiplyScalar(-.168),k%9===0?brass:navy,.478);
     }
     for(let side of [-1,1]){
       b.band(rim(f,side,1.224,-.09,.124,.115),rim(next,side,1.224,-.09,.124,.115),beam,-.938);
       b.band(rim(f,side,2.014,-.483,.117,.169),rim(next,side,2.014,-.483,.117,.169),blue,.729);
       b.band(rim(f,side,2.199,-.56,.069,.097),rim(next,side,2.199,-.56,.069,.097),signal,-.86);
       if((k-z0)%24===0){
         b.rod(f.pos(1.83*side,-.49),f.pos(2.81*side,-1.27),.19,brass,6,.61);
         b.orb(f.pos(2.81*side,-1.27),.332,.41,.332,pearl,7,4,-.987);
         pass.lamp(pass.root,f.pos(2.841*side,-1.27),3.729,signal,.63,.49,.175);
       }
     }
   }
   pass.mesh(b);
   yield;
 }
 for(let side of [-1,1]){
   trails.add(u=>route.frame(mix(z0,z1,u)).pos(side*2.189,-.56),376,1.454,signal,.487,-1.84,side*.671);
 }
 trails.mesh(pass);
}
export function* midnightLimited(pass){
 const route=crossing(pass);
 yield;
 const trimColor=pass.alt?0x9e3884:turquoise;
 const engine=pass.geometry(expressCar(true,trimColor));
 const coach=pass.geometry(expressCar(false,trimColor));
 yield;
 const rear=pass.geometry(expressCar(false,trimColor,true));
 const bellows=new Shape();
 bellows.block(v(),2.69,3.478,1.84,iron,.413);
 bellows.block(v(),2.817,3.589,.227,navy,.641);
 const connector=pass.geometry(bellows);
 yield;
 const n=pass.alt?pass.rand.int(8,13):11,velocity=pass.alt?pass.rand(66,85):71;
 const cars=[];
 for(let i=0;i<n;i++){
   const o=pass.mesh(i===0?engine:i===n-1?rear:coach);
   if(i){
     cars.push({o:pass.mesh(connector),offset:(i-.5)*pitch,half:1.2});
   }else{
     pass.lamp(o,v(0,2.946,-7.221),11,0xffda94,.583,.307,.079);
     pass.lamp(o,v(0,2.946,-7.221),3.9,white,.767,.469,.118);
     for(let side of [-1,1])pass.lamp(o,v(side*1.442,2.741,-6.58),3.34,white,.579,.33);
   }
   if(i===n-1)for(let side of [-1,1])pass.lamp(o,v(side*1.355,2.613,6.99),4.37,0xff2642,.88,.51);
   cars.push({o,offset:i*pitch,half:4.893});
 }
 pass.animate(t=>{
   const engineZ=15.6-t*velocity;
   for(let {o,offset,half} of cars){
     const s=engineZ+offset,a=route.at(s+half),b=route.at(s-half),pt=lerp(a,b,.5);
     if(half<2)pt.y+=2.57;
     orient(o,pt,dir(a,b),-route.bank(s));
   }
 });
 yield* track(pass,route);
}

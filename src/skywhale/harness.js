import {v,PI,TAU,cos,sin,mix,smooth,abs,place,lerp,dir} from '../math.js';
import {Shape} from '../shape.js';
import {section,hide} from './body.js';

// A double thickness of felt, a vermilion cloth with three hanging
// points, then two broad cinches. Angles run out from the spine.
const leather=0x682e25,oxblood=0x471d2b,chestnut=0xaa4e29;
const gold=0xfec052,bright=0xffe292,brass=0xc1792a,jade=0x19c3b1;
const dark=0x152343,indigo=0x15385b,silk=0xf1d49f,crimson=0x941a22,red=0xd33721;
const edge=z=>.808+.213*(.5+.5*cos((z+1)*TAU/19))+.14*smooth(13,2,abs(z+1));
const drop=z=>.047*sin(z*1.29)+.028*cos(.77*z);
function cloth(z,a,h=.52){
 return hide(section(z),a,h+drop(z)*smooth(.18,.65,abs(a)));
}
function strip(b,point,count,c,finish=.12){
 let A=point(0,0),B=point(0,1);
 for(let i=1;i<=count;i++){
   const C=point(i/count,0),D=point(i/count,1);
   // A lozenge tapers to a point at either end. Use the surviving
   // triangle's normal there, even at grazing angles over the saddle.
   if(A.equals(B))b.tri(A,D,C,c,finish);
   else if(C.equals(D))b.tri(A,B,C,c,finish);
   else b.quad(A,B,D,C,c,finish);
   A=C;B=D;
 }
}
function cord(b,point,count,width,c,finish=.27){
 let last=point(0);
 for(let j=1;j<=count;j++){
   const p=point(j/count);
   b.rod(last,p,width,c,6,finish,width,true,false);
   last=p;
 }
}

function blanket(b,side){
 const wide=Shape.tile?68:108;
 const band=(a,t,c,h,finish)=>{
   const pt=(u,r)=>{
     const z=mix(-35.7,33.7,u);
     return cloth(z,side*(edge(z)-mix(a,t,r)),h);
   };
   strip(b,pt,wide,c,finish);
 };
 // Padded backing beneath the embroidered edge.
 band(-.039,.052,oxblood,.242);band(-.022,.03,brass,.476,.28);
 band(-.006,.029,gold,.593,.36);
 band(.026,.098,dark,.577);band(.058,.083,jade,.584);
 band(.094,.119,silk,.586);band(.116,.177,red,.561);
 band(.174,.201,gold,.564,.29);band(.198,.212,oxblood,.561);
 for(let i=0;i<10;i++){
   const pt=(u,r)=>{
     const z=mix(-35.7,33.7,u);
     return cloth(z,side*(edge(z)-.209)*(i+r)/10,.55);
   };
   strip(b,pt,wide,i<3?indigo:crimson);
 }
 // A repeated sawtooth border. Both edges of the braid are curved.
 for(let i=0;i<34;i++){
   const z=mix(-35.7,33.7,(i+.5)/34);
   const p=(s,h)=>cloth(z+s,side*(edge(z+s)-h),.642);
   b.tri(p(-.824,.111),p(.824,.111),p(0,.164),silk,.14);
 }
 for(const [angle,width,c] of [[.253,.05,brass],[.294,.025,silk],[.312,.043,indigo],[.351,.024,gold]]){
   strip(b,(t,r)=>cloth(mix(-35.7,33.7,t),side*(angle+width*r),.711),wide,c,.18);
 }
 // Paired lozenges wrap the rounded shoulder. These are appliqués,
 // subdivided to sit flush against the blanket instead of floating.
 for(let j=-3;j<=3;j++){
   const z=-1+9.5*j;
   const high=!(j%2),height=high?.23:.112,center=high?.671:.495;
   const diamond=(r,c,d)=>{
     for(let k=0;k<8;k++){
       const pt=(t,e)=>{
         const u=t*2-1;
         return cloth(z+r*4.17*u,side*(center+height*r*(1-abs(u))*((k+e)*.25-1)),d);
       };
       strip(b,pt,8,c,.18);
     }
   };
   diamond(1,bright,.61);diamond(.891,oxblood,.64);
   diamond(.729,high?jade:red,.675);diamond(.578,indigo,.712);
   diamond(.343,gold,.746);
   if(high)diamond(.182,silk,.781);
   if(!high)continue;
   for(const k of [-1,1]){
     const p=cloth(z+4.33*k,side*.482,.733);
     b.orb(p,.307,.307,.307,gold,7,4,.61);
   }
 }
}

function tassel(b,p,h,s){
 const axis=v(.115*s,-1,.344).normalize();
 const a=l=>p.clone().addScaledVector(axis,l*h);
 b.rod(p,a(.298),.071,bright,5,.31);
 b.orb(a(.223),.214,.214,.214,gold,7,4,.663);
 b.rod(a(.296),a(.953),.189,red,7,.112,.403);
 b.rod(a(.273),a(.402),.225,brass,8,.42,.261);
 b.rod(a(.323),a(.372),.263,bright,8,.67);
 b.rod(a(.721),a(.809),.375,gold,8,.432,.377);
}

function belt(b,z,side){
 const ring=z<0?-1:1;
 const curve=(da,dx=0,h=0)=>{
   const depth=.363+.651*smooth(1.336,.881,da);
   const off=ring*(.63*cos(da*2.35)+.394);
   return hide(section(z+off+dx),side*da,depth+h);
 };
 const length=Shape.tile?35:65;
 // Dark piping, raised faces, two rows of stitching and a brass buckle.
 for(const [a,t,h,c,r] of [
   [-1.87,1.87,0,oxblood,.167],[-1.618,1.618,.114,leather,.222],
   [-1.477,1.477,.154,chestnut,.221],[-1.271,1.271,.213,leather,.239]
 ]){
   strip(b,(u,w)=>curve(PI*u,mix(a,t,w),h),length,c,r);
 }
 for(const k of [-1,1]){
   strip(b,(u,w)=>curve(PI*u,k*(1.385+.201*w),.241),length,brass,.477);
   for(let j=0;j<42;j++){
     const a=(j+.5)*.052;
     const p=curve(a,1.097*k,.263),q=curve(a+.031,1.097*k,.263);
     b.bar(p,q,.093,.078,silk,.21);
   }
 }
 const point=(x,t,h=.566)=>curve(1.267+.058*t,x,h);
 for(const k of [-1,1]){
   cord(b,t=>point(k*2.174,mix(-2.064,2.064,t)),6,.371,gold,.72);
   cord(b,t=>point(mix(-2.174,2.174,t),k*2.064),5,.344,gold,.723);
   cord(b,t=>point(mix(-2.174,2.174,t),k*2.064,.776),5,.136,bright,.564);
   for(const j of [-1,1])b.orb(point(k*2.174,j*2.064),.425,.425,.425,brass,7,5,.68);
 }
 b.rod(point(-2.126,0),point(2.126,0),.26,brass,8,.61);
 b.rod(point(0,0,.741),point(0,2.271,.968),.176,bright,7,.767);
 b.orb(point(0,0,.814),.53,.53,.53,0x42d9bc,9,6,-.48);
 for(let j=0;j<4;j++){
   const a=1.517+j*.091,p=curve(a,0,.228);
   b.orb(p,.189,.215,.237,oxblood,7,5,.064);
   if(j===0)cord(b,u=>curve(a,mix(-1.63,1.63,u),.447),5,.239,gold);
 }
}

function tieDowns(b,side){
 // The stays gather into eyelets on the blanket. A line of shadow
 // under the side of the rail bed makes the raised frame read at speed.
 for(let z=-38;z<=38;z+=9.5){
   const a=cloth(z,side*.244,.832);
   const q=place(a,.31*side,.28,0);
   const normal=dir(hide(section(z),side*.244),q);
   b.hoop(q,normal,.662,.151,gold,15,6,.71);
   for(const k of [-1,1]){
     const end=v(2.064*side,-1.19,z+k*3.39);
     cord(b,t=>lerp(q,end,t).add(v(0,-.219*sin(t*PI),0)),6,.103,bright);
   }
 }
}
export function harness(parent,mat){
 const b=new Shape();
 for(const side of [-1,1]){
   blanket(b,side);
   for(let i=-9;i<=9;i++){
     const z=-1+i*3.16667;
     tassel(b,cloth(z,side*edge(z),.657),i%6===0?3.55:i%2?1.99:2.4,side);
   }
   belt(b,-33.22,side);
   belt(b,30.47,side);
   tieDowns(b,side);
 }
 return b.mesh(mat,parent);
}

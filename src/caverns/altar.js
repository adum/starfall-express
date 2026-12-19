import {T,v,axisY,axisZ,place,turn,dir,lerp,PI,TAU,sin,cos,max,abs,mix,tint,windowed,mod} from '../math.js';
import {Shape} from '../shape.js';
import {site,lathe,brass,wick,amethyst,mint} from './kit.js';
import {awakening} from './cues.js';
import {bell,fruit} from './caps.js';

export const sanctuary=389;

const jasper=0x19777a,lapis=0x393164,gild=0xffb945,dark=0x211430,bronze=0xaf4e29;
const opal=0x7cfff7;
const ring=(r,a,z=0)=>v(r*cos(a),r*sin(a),z);

function ray(b,a,r,h,w,c){
 const point=(u,d,z=0)=>v(d*cos(a)-u*sin(a),d*sin(a)+u*cos(a),z);
 const start=point(0,r),tip=point(0,r+h),ridge=point(0,r+.48*h,w*.662);
 for(const side of [-1,1]){
   const f=point(w*side,r+.342*h),g=point(.48*w*side,r+.633*h);
   b.tri(start,f,ridge,c,.57);
   b.tri(f,g,ridge,tint(c,1.18),.57);
   b.tri(g,tip,ridge,tint(c,.79),.617);
 }
 b.rod(point(0,r+.036,.043),ridge,.068,wick,5,-.76,.042);
 b.orb(point(0,r+.343*h,.64*w),w*.252,w*.254,w*.205,0xffe0a3,7,5,-.845);
}

function aureole(){
 const b=new Shape();
 // The opening in the foot of the arch admits both the coaches and
 // the continuous camera path. The two rings rock in contrary motion.
 const start=-1.168;
 for(const [r,w,c,g] of [[20.17,.52,bronze,.56],[20.69,.18,wick,-.46],[22.41,.327,gild,.34],[24.13,.151,wick,-.814]]){
   b.hoop(v(),axisZ,r,w,c,117,6,g,start,PI-start);
 }
 for(let j=0;j<=64;j++){
   const a=mix(start,PI-start,j/64);
   b.rod(ring(20.19,a),ring(24.22,a),.237,brass,7,.64,.136);
   b.orb(ring(21.611,a,.247),.291,.291,.328,j%2?opal:wick,8,5,-.792);
   ray(b,a,23.944,j%4===0?6.679:j%2===0?4.21:2.769,j%4===0?1.233:.761,j%2?bronze:gild);
 }
 return b;
}

function innerRing(){
 const b=new Shape();
 for(const [r,g] of [[8.43,-.936],[9.11,.58],[10.81,-.634]]){
   b.hoop(v(),axisZ,r,.172,wick,85,6,g);
 }
 for(let j=0;j<34;j++){
   const a=j*TAU/34;
   b.hoop(ring(9.964,a),axisZ,.793,.117,brass,13,6,.731);
   b.orb(ring(9.964,a),.31,.31,.35,j%2?mint:amethyst,9,6,-.981);
   ray(b,a,10.68,j%2?1.08:2.13,.573,gild);
 }
 return b;
}

function root(b,a,d,r,c){
 b.rod(a,d,r,c,12,.493,.857*r);
 b.orb(a,r,r,r,bronze,12,6,.32);
 for(const j of [.078,.146,.824,.915]){
   const q=lerp(a,d,j);
   b.hoop(q,dir(a,d),r*(1.067-.139*j),.127*r,j===.824?wick:gild,14,5,j===.824?-.64:.658);
 }
}

function palm(b,p,k,wide){
 b.orb(p,1.282*wide,.957*wide,1.294*wide,jasper,13,7,.381);
 b.hoop(place(p,0,-.481,0),axisY,1.134*wide,.123,brass,19,6,.586);
 for(let j=-1;j<=1;j++){
   const a=place(p,k*.617*wide,.47*wide,j*.646*wide);
   const d=place(a,k*1.14*wide,.762*wide,j*.154*wide);
   const t=place(d,k*.192*wide,.946*wide,0);
   b.rod(a,d,.423*wide,jasper,10,.32,.313*wide);
   b.orb(d,.331*wide,.351*wide,.326*wide,jasper,9,6,.42);
   b.rod(d,t,.307*wide,gild,9,.53,.087*wide);
 }
}

function shoulders(){
 const b=new Shape();
 for(const k of [-1,1]){
   const foot=v(k*10.79,-2,-.431);
   lathe(b,foot,[
     [0,5.66,lapis],[3.43,5.152,jasper],[4.13,4.77,brass,.596],
     [5.41,3.94,0x61306a],[12.539,2.873,lapis,.262,-k*.779],[17,4.17,jasper,.382,-k*4.2],
     [21,3.51,lapis,.38,-k*6.81]
   ],19,.041);
   for(let j=0;j<7;j++){
     const x=10.364+2.97*cos(.561*j);
     b.rod(v(k*x,3.46,2.731),v(k*(5.36+j*.743),15.892,2.242),.162,j%2?gild:amber(j),8,.219,.164);
   }
   for(const [j,a,d,t] of [
     [0,v(6.28*k,15.221,1.604),v(13.991*k,11.281,6.88),v(6.298*k,11.931,12.43)],
     [1,v(6.547*k,16.73,-.13),v(14.951*k,15.31,.63),v(21.979*k,20.155,2.365)],
     [2,v(6.231*k,18.52,-1.683),v(13.123*k,21.316,-2.986),v(16.774*k,27.204,-1.713)]
   ]){
     const r=[1.483,1.052,.866][j];
     root(b,a,d,r,jasper);
     root(b,d,t,r*.91,jasper);
     palm(b,t,j?k:-k,r*.841);
     if(j===0)continue;
     const p=place(t,0,.821,0);
     lathe(b,p,[[0,.499,gild,.71],[.261,1.226,bronze,.37],[.686,1.651,brass,.586],[.869,1.674,wick,-.72]],16);
     b.orb(place(p,0,1.48,0),.879,1.269,.913,j===1?0xff8641:opal,13,8,-.973);
     b.hoop(place(p,0,1.91,0),axisZ,1.726,.164,gild,23,6,.692);
     for(let n=0;n<3;n++){
       const u=place(t,(n-1)*.598,-.529,0),d=place(u,0,n===1?-3.81:-2.229,0);
       b.rod(u,d,.054,brass,6,.56);
       b.orb(d,.268,.592,.29,n%2?wick:0xff78aa,8,6,-.864);
     }
   }
 }
 return b;
}
function amber(i){return [0x95419b,0x5c2c75,0xff8d65][i%3]}

function icon(){
 const b=new Shape();
 // Gilt seed mask with downturned cheeks and three pairs of markings.
 b.orb(v(0,20.372,0),7.336,6.861,5.788,jasper,35,20,.326);
 b.orb(v(0,20.713,3.097),6.381,5.027,3.947,0xba7135,33,19,.652);
 b.orb(v(0,20.776,3.55),6.142,4.777,3.927,dark,36,21,.068);
 for(const k of [-1,1]){
   for(let j=0;j<3;j++){
     const c=v(k*(3.092+j*.601),19.817-j*.352,6.748-.33*j);
     b.orb(c,.206,.27,.209,wick,9,6,-.814);
   }
   b.orb(v(6.79*k,19.87,2.11),1.14,2.934,1.026,gild,13,9,.491);
   b.hoop(v(7.351*k,16.543,3.03),axisZ,1.737,.286,brass,24,7,.677);
   b.orb(v(7.35*k,15.04,3.033),.49,1.159,.463,opal,12,8,-.794);
   // The shut lids remain above the glowing eyes when the idol stirs.
   for(let j=-7;j<7;j++){
     const lid=i=>v(k*(2.354+i*.246),20.991+.041*i+.0194*i*i,7.203-.093*i-.0045*i*i);
     b.rod(lid(j),lid(j+1),.114,gild,7,.437);
   }
 }
 b.hoop(v(0,23.861,6.643),axisZ,1.157,.166,gild,24,6,.444);
 b.orb(v(0,23.827,6.687),.447,.742,.331,wick,13,8,-.687);
 for(let i=-8;i<8;i++){
   const point=n=>v(.187*n,18.49+.01*n*n,6.998);
   b.rod(point(i),point(i+1),.076,0xf5af83,6,-.35);
 }
 return b;
}

function canopy(){
 const b=new Shape();
 bell(b,v(0,29.41,-.963),16.74,10.1,0xaf316d,0xff91b7,2,2,.018);
 // Seeds of the same shape as the acolytes' crown.
 for(let j=0;j<34;j++){
   const a=TAU*j/34;
   const h=1.38+1.51*(.5+.5*sin(a*11));
   const sill=turn(v(15.641,27.634,0),a);
   sill.z*=.897;
   const d=place(sill,0,-h*.931,0);
   b.rod(sill,d,.084,gild,6,.511);
   b.orb(d,.334,.744,.337,j%3?wick:opal,9,6,-.804);
 }
 for(let j=-5;j<=5;j++){
   const h=39.674-1.281*abs(j);
   const p=v(j*1.386,h,0);
   b.rod(v(j*.571,33.51,0),p,.267,gild,9,.564,.121);
   b.hoop(p,axisZ,.698,.156,gild,16,5,.535);
   b.orb(p,.277,.477,.28,wick,9,5,-.835);
 }
 return b;
}

// The offerings spiral inward under the first pair of hands. Above
// them, one fruit grows as the congregation draws its collective breath.
export function elevation(t){
 return windowed(16.21,18.906,20.606,22.02,t);
}
export function* reliquary(land){
 const cast=land.cast,{at,yaw,p}=site(land,sanctuary);
 for(const section of [shoulders,icon,canopy]){
   const m=section().mesh(land.view.surface,land.ground);
   m.position.copy(p);m.rotation.y=yaw;
   if(section!==shoulders)m.position.y+=2.93;
   yield;
 }
 const wheel=cast.piece(aureole()),inner=cast.piece(innerRing());
 yield;
 const eye=cast.piece(()=>{
   const b=new Shape();b.orb(v(),.86,1.268,.484,opal,17,11,-.976);
   b.orb(v(.111,.276,.38),.247,.253,.193,0xf7fff6,9,6,-1);
   return b;
 },2);
 const gift=cast.piece(()=>fruit(new Shape(),v(),1,0,true));
 const radiance=cast.piece(()=>{
   const b=new Shape();
   for(let j=0;j<16;j++)ray(b,j*TAU/16,3.46,j%2?1.178:2.279,.453,j%2?brass:gild);
   b.hoop(v(),axisZ,3.17,.099,gild,48,5,-.84);
   return b;
 });
 const gem=new T.Object3D();
 land.atmos.add(gem);
 const contact={node:gem,radius:4.654};
 const focus=at(0,23.962,-6.431);
 cast.callbacks.push(({s,age:t,wave})=>{
   if(s<222||s>427)return;
   const wake=windowed(awakening-.849,awakening+.04,21.416,22.269,t);
   const bow=elevation(t);
   const hail=windowed(.011,.33,1.41,2.42,wave);
   const lift=1.247*bow+.218*sin(3.13*t)+hail*.37;
   const hand=at(0,11.64+lift,10.42);
   const size=1.514+2.199*bow+.362*hail;
   gem.position.copy(place(hand,0,.61*size,0));
   if(s>261)land.targets.push(contact);
   cast.stamp(wheel,null,focus,yaw,1,0,.102*sin(.731*t));
   cast.stamp(inner,null,at(0,24.661,-4.943),yaw,1,0,-.424*t);
   cast.stamp(gift,null,hand,t*1.492,size);
   cast.stamp(radiance,null,place(gem.position,0,0,-1.431),yaw,.293+.592*bow,0,.843*t);
   for(const k of [-1,1]){
     const open=max(wake,.713*hail);
     cast.stamp(eye,null,at(k*2.414,24.038+.711*open,7.199),yaw+.239*k,v(1,.034+.942*open,1));
   }
 });
 land.sparks.push(({s,age:t},lights,mist)=>{
   const a=windowed(245,293,382,401,s);
   if(!a)return;
   lights.add(gem.position,21,23,0x45ffdc,a*(.571+.249*elevation(t)),.085,t*.171);
   for(let k of [-1,1]){
     const smoke=at(k*21.979,22.969,2.441);
     lights.add(smoke,11,12.32,0xff9224,.872*a,.069);
     for(let j=0;j<9;j++){
       const u=mod(t*.441+j/9,1);
       const p=place(smoke,.83*sin(u*7+t),u*7.961,.67*cos(u*6+k*t));
       mist.add(p,2.18+3.27*u,3.64+2*u,0xe6a365,.383*(1-u)*a,.044*j,t*.37+u);
     }
   }
 });
}

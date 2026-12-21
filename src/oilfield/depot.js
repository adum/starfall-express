import {v,turn,place,axisX,axisY,axisZ,PI,TAU,sin,cos,abs,mod,windowed,tint} from '../math.js';
import {Shape} from '../shape.js';
import {letters} from '../junction/type.js';
import {levels,yard,oxide,rust,ink,gun,steel,chrome,brass,cream,gold,badge,pad,pipe,wheel,flange,stencil} from './kit.js';
import {relief} from './terrain.js';

const white=0xf3e0b2;
const ribbons=[0xb82b19,0x176365,0xf8a327];
function tank(id,near){
 const b=new Shape(),r=8.271,h=[15.571,11.42,18.662][id],band=ribbons[id],tin=[0xd8c59c,0xefdfb5,0x55505b][id];
 const at=(a,y,w=0)=>v((r+w)*sin(a),y,(r+w)*cos(a));
 b.cyl(v(0,-.668),r+.597,2.314,0x78534a,28,.155);
 b.cyl(v(0,.424),r+.321,.459,steel,32,.337);
 b.cyl(v(0,h/2),r,h,tin,32,.319);
 b.cyl(v(0,h*.6),r+.039,3.953,band,32,.383);
 for(const k of [-1,1])b.cyl(v(0,h*.6+2.451*k),r+.068,.349,band,32,.237);
 if(near)for(let j=0;j<6;j++){
   const y=.677+j*(h-.665)/5;
   b.hoop(v(0,y),axisY,r,.056,tint(tin,.842),32,4,.374);
 }
 if(near)for(let i=0;i<16;i++){
   const a=i*PI/8;
   b.rod(at(a,.479),at(a,h),.059,tint(tin,.781),5,.348,.059,true,false);
   for(const y of [.83,h-1.271])b.orb(at(a,y,.036),.146,.138,.146,brass,6,4,.373);
 }
 b.cyl(v(0,h+.427),r+.166,.992,gun,32,.441,1.083);
 b.cyl(v(0,h+1.233),.845,1.431,band,13,.563);
 b.cyl(v(0,h+1.978),1.103,.219,steel,14,.471);
 // Seam, catwalk and rail around the cone roof.
 b.cyl(v(0,h),r+.222,.297,band,32,.434);
 for(let j=0;j<18;j++){
   const a=j*TAU/18;
   b.rod(at(a,h,-.352),at(a,h+1.526,-.352),.077,steel,6,.477);
 }
 for(const y of near?[h+.819,h+1.522]:[h+1.522])b.hoop(v(0,y),axisY,r-.352,.061,gold,near?32:15,4,.55);
 // A helical stair to the parapet. Each tread has a level top.
 const count=near?Math.round(h*2.542):13;
 const stair=j=>-3.948+3.016*j/count;
 for(let j=0;j<count;j++){
   const a=stair(j+.5),y=h*(j+.624)/count;
   b.block(at(a,y,1.178),31.226/count,.221,2.492,j%2?gun:steel,.477,a);
   if(near&&j%3===0)b.rod(at(a,y,2.299),at(a,y+1.492,2.299),.068,gold,6,.355);
   if(near)for(const [w,z] of [[.149,-.271],[2.273,-.271],[2.307,1.482]]){
     const point=i=>at(stair(i),h*i/count+z,w);
     if(z>0)b.rod(point(j),point(j+1),.089,gold,6,.52,.089,true,false);
     else b.bar(point(j),point(j+1),.236,.433,steel,.427);
   }
 }
 b.add(badge(),at(0,h*.596,.204),3.184);
 const code=['12','04','36'][id];
 letters(b,(x,y)=>at((x+5.281)/r,h*.604+y,.147),code,2.694,id===2?ink:white,1.47,.771,.237);
 if(!near)return b;
 for(const k of [-1,1]){

   const p=at(k*.442,1.669,0);
   const toe=place(p,0,0,3.653);
   pipe(b,[p,toe,place(toe,0,-1.867,0)],.43,gun,.548,10);
   flange(b,place(p,0,0,.982),axisZ,.493,brass,6);
   b.cyl(place(p,0,.558,1.717),.24,1.027,oxide,9,.41);
   wheel(b,place(p,0,1.023,1.717),axisZ,.598,oxide,5,.073);
 }
 return b;
}
function column(){
 const b=new Shape();
 const h=29.917,r=2.673;
 b.cyl(v(0,1.181),3.428,4.35,steel,16,.357);
 b.cyl(v(0,h*.5),r,h,0xa7a3a0,18,.461);
 b.orb(v(0,h),r,1.888,r,0xd0b793,18,8,.478);
 for(let i=0;i<5;i++){
   const y=i*5.671+6.641;
   b.cyl(v(0,y-.546),r+.049,.326,rust,18,.494);
   b.cyl(v(0,y),r+.821,.281,gun,18,.519);
   b.hoop(v(0,y+1.294),axisY,r+.683,.076,gold,17,4,.388);
   for(let j=0;j<8;j++){
     const p=turn(v(0,y,r+.696),j*TAU/8);
     b.rod(p,place(p,0,1.294,0),.064,gold,6,.422);
   }
 }
 for(let k of [-1,1]){
   const x=4.68*k;
   pipe(b,[v(.681*k,h+1.336),v(.681*k,h+4.139),v(x,h+4.139),v(x,.889),v(x*1.63,.889),v(x*1.63,-.39)],.393,steel,.643,9);
   for(let j=0;j<4;j++)flange(b,v(x,4.711+j*7.086),axisY,.39,gun);
   b.rod(v(.613*k,1.33,3.897),v(.613*k,30.961,3.897),.067,gold,6,.39);
 }
 for(let j=0;j<39;j++){
   b.rod(v(-.613,1.183+j*.766,3.897),v(.613,1.183+j*.766,3.897),.048,chrome,5,.481,.048,true,false);
 }
 b.rod(v(0,h),v(0,h+5.913),.231,gun,9,.422);
 return b;
}

function* tankFarm(land){
 const shapes=[];
 for(const [i,[s,x,id,k,a]] of [
   [-18,-43,0,1.12,.5],[-2,23.34,1,.717,-.345],[51,-43.539,2,.937,.927],
   [80,37.3,0,1.169,-.579],[134.4,-18.621,1,.899,.671],
   [174.41,24.961,0,.99,-.782],[197.691,30.996,2,.672,-.45],
   [199,-33.687,2,1.06,.357],[213,-21.308,0,1.061,.592],[223.71,37.418,1,.944,.329],
   [240.66,-23.119,1,.867,.604],[249.146,-44.765,2,1.016,.133],[248.191,35.421,0,1.052,-.941],
   [280.923,-22.487,1,.638,.915],[300,43.946,2,1.14,-.631],
   [338,33.891,0,.803,-.469],[374.67,-40.183,1,.834,.622],[427,35.519,2,1.031,-.529],
   [472,28.61,0,1.119,-.349],[472,-40.54,1,1.164,.228]
 ].entries()){
   const site=yard(land,s,x,0,a);
   site.p.y=relief(land,site.p.x,site.p.z)+.044;
   if(!shapes[id])shapes[id]=levels(tank(id,true),tank(id,false),151);
   for(const model of shapes[id])land.props.put(model,site.p,k,site.yaw);
   if(i<3||i%8===0)yield;
 }
 const points=[];
 for(const [s,x,k] of [[155.65,33.046,.894],[173,46.46,1.267],[211,58,.935],[232,55,1.161],[219,-48.891,1.246],[237,-60.831,1.141],[256,-60.77,.931],[269,39,1.042]]){
   const p=land.route.at(s);p.x+=x;
   p.y=relief(land,p.x,p.z)-.467;
   land.put('fraction',column,p,k,.287*sin(s));
   points.push({s,p:place(p,0,35.671*k,0)});
 }
 land.emitters.push(({age:t,s:d},lights,dust)=>{
   for(const {p,s} of points){
     const show=windowed(-31,-10,86,171,s-d);
     if(!show)continue;
     for(let j=0;j<7;j++){
       const u=mod(t*.379+.671*j+s,1);
       const w=1.089+u*6.482;
       dust.add(place(p,u*u*10.491,7.43*u,u*sin(j)),w,w*.837,0xffdeb2,.389*show*(1-u),2.86+j*1.148,.64*j-u);
     }
   }
 });
 yield;
}

function gantry(id){
 const b=new Shape();
 const h=id?16.749:13.841,d=8.411;
 for(const k of [-1,1]){
   for(const j of [-1,1]){
     pad(b,v(k*d,0,2.201*j),1.876,1.784,.512);
     b.block(v(k*d,h*.5,2.201*j),.584,h,.511,id?steel:rust,.438);
     b.bar(v(k*d,h-3.689,2.201*j),v(k*(d-3.674),h,2.201*j),.415,.442,id?rust:gun,.41);
     b.block(v(k*d,1.821,2.204*j),.846,2.994,.767,gold,.274);
     for(let i=0;i<3;i++)b.block(v(k*d,1.021+i*.961,2.211*j),.864,.438,.791,ink,.31);
   }
   for(let i=0;i<4;i++){
     const y=h*.249*i;
     b.bar(v(k*d,y,2.168),v(k*d,y+h*.249,-2.168),.218,.292,gun,.44);
     b.bar(v(k*d,y,-2.168),v(k*d,y+h*.249,2.168),.218,.292,gun,.448);
   }
   const z=2.205*k;
   for(const y of [h,h+2.993])b.block(v(0,y,z),2.343*d,.492,.528,steel,.467);
   for(let j=0;j<11;j++){
     const a=2.344*d*(j/11-.5),x=a+2.344*d/11;
     b.bar(v(a,h+(j%2)*2.996,z),v(x,h+(1-j%2)*2.996,z),.263,.229,id?gold:oxide,.438);
   }
 }
 for(let i=-4;i<=4;i++)b.block(v(i*2.276,h),.363,.524,5.731,steel,.469);
 for(let j=-1;j<=1;j++){
   const z=j*1.31,y=h+.893;
   const x=11.633+j*1.492;
   const rx=id?x+3.574:x;
   const c=j>0?oxide:j===0?0xc8ab81:gun;
   pipe(b,[v(-x,-.61,z),v(-x,y,z),v(rx,y,z),v(rx,-.616,z)],.553,c,.437,11);
   for(const a of [-7.36,-3.41,3.43,7.469])flange(b,v(a,y,z),axisX,.554,gun);
   for(const a of [-x,rx])for(const u of [1.474,4.391,9.761])flange(b,v(a,u,z),axisY,.554,steel,5);
 }
 for(const k of [-1,1]){
   b.block(v(k*4.938,h-.088,2.566),7.926,.582,.127,gold,.354);
   stencil(b,v,k*4.938,h-.364,2.637,7.865,.57,10);
   b.block(v(k*5.391,h-.516),1.268,.578,1.271,gun,.441);
   b.orb(v(k*5.391,h-.817),.598,.269,.576,0xffdb79,11,5,-.93);
 }
 if(id){
   b.block(v(0,h+1.489,2.735),11.534,2.964,.335,cream,.316);
   b.block(v(0,h+1.484,2.929),11.235,2.613,.131,0x9c241e,.392);
   letters(b,(x,y)=>v(x,h+1.507+y,3.028),'REDROCK',1.861,cream,1.711,.813,-.229);
 }else{
   b.add(badge(),v(0,h+1.412,2.72),1.817);
 }
 return b;
}

export function* depot(land){
 yield* tankFarm(land);
 for(const [id,s] of [190.31,244.65].entries()){
   const site=yard(land,s);
   land.put('pipeRack'+id,()=>gantry(id),site.p,1,site.yaw);
   land.emitters.push(({s:d},light)=>{
     if(abs(d-s)>65)return;
     for(const k of [-1,1])light.add(site.at(k*5.391,id?15.75:12.86,0),5.893,5.894,0xffac19,.555,.183);
   });
   yield;
 }
}

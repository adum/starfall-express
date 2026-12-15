import {v,axisX,axisY,axisZ,TAU,PI,clamp,sin,cos,sqrt,place,orient,mix,lerp,dir,cross} from './math.js';
import {Shape} from './shape.js';
import {curve,brass,trim,iron,bronze,ivory,rose,navy,white,sky} from './astronomy.js';

const dial=(a,r,z)=>v(sin(a)*r,cos(a)*r,z);
function ring(b,r,w,d,z,c,f=.51,n=96){
 const edge=(radius,depth)=>Array.from({length:n},(_,i)=>dial(i*TAU/n,radius,depth));
 const a=edge(r-w/2,z+d/2),p=edge(r+w/2,z+d/2),q=edge(r+w/2,z-d/2),s=edge(r-w/2,z-d/2);
 b.band(a,p,c,f);b.band(p,q,c,f);b.band(q,s,c,f);b.band(s,a,c,f);
}
function* stationDial(){
 const b=new Shape();
 ring(b,33,6.74,2.372,0,iron);
 ring(b,30.183,.914,3.084,0,brass,.716);
 ring(b,30.787,.173,2.573,0,ivory,-.65);
 yield;
 ring(b,35.92,1.09,3.3,0,bronze,.64);
 ring(b,36.32,.502,2.064,1,brass,.72);
 ring(b,35.49,.215,.138,1.237,trim,-.33);
 yield;
 ring(b,34.27,.147,.103,1.23,brass,.74);
 ring(b,31.405,.165,.128,1.248,brass,.75);
 for(let i=0;i<60;i++){
   if(i%20===0)yield;
   const a=TAU*i/60,major=i%5===0;
   b.bar(dial(a,34.518,1.351),dial(a,major?35.461:35.091,1.351),major?.43:.174,.32,major?white:trim,-.64,axisZ);
   if(!major)continue;
   const mark=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5];
   const step=mark==='VIII'?.795:.992;
   const at=(x,y)=>dial(a+x/32.89,32.891+y,1.337);
   const stroke=(x,y,X,Y)=>b.bar(at(x,y),at(X,Y),.195,.228,0xffd882,-.886,axisZ);
   for(let j=0;j<mark.length;j++){
     const x=(j-.5*(mark.length-1))*step;
     if(mark[j]==='I'){
       stroke(x,-.833,x,.833);for(let k of [-1,1])stroke(x-.207,k*.831,x+.207,k*.831);
     }else if(mark[j]==='X'){
       stroke(x-.43,-.886,x+.43,.886);stroke(x-.43,.886,x+.43,-.886);
     }else{
       stroke(x-.49,.896,x,-.891);stroke(x+.49,.896,x,-.891);
     }
   }
   b.orb(dial(a,30.123,1.676),.461,.461,.363,0x56eeff,10,6,-.94);
   const p=dial(a,29.4,0),q=dial(a,26.56,0);
   b.rod(p,q,.751,brass,7,.67,.089,false);
   b.rod(p,dial(a,30.56,0),.751,bronze,7,.55,1.589,false);
   b.orb(q,.332,.332,.332,trim,8,4,-.82);
 }
 return b;
}
function* gear(r){
 const b=new Shape();
 ring(b,r,1.9,1.7,0,bronze,.62);
 ring(b,r-.076,1.517,.263,.816,brass,.775);
 ring(b,r,.582,.23,1.014,0xd16c29,.677);
 yield;
 for(let j=0;j<96;j++){
   const a=j/96*TAU;
   b.bar(dial(a,r+.856,0),dial(a,r+2.144,0),1.294,1.703,brass,.603,axisZ);
   if(j%2===1)b.orb(dial(a,r,1.14),.251,.25,.18,ivory,6,3,-.53);
   if(j%8===0)b.bar(dial(a,r-3.88,-.62),dial(a,r-.832,-.62),1.862,1.061,navy,.314,axisZ);
 }
 return b;
}
function* dome(){
 const b=new Shape(),p=y=>v(0,y,0);
 const drum=(a,d,r,s,c,f=.547)=>b.rod(p(a),p(d),r,c,24,f,s);
 drum(-21,-13,.142,2.4,brass);drum(-13,-8,2.4,5.1,iron);
 drum(-10,-9,4.1,5.1,brass);drum(-8,-6,5.8,7.83,rose);
 drum(-6,-5.47,7.86,8.05,trim);
 drum(-5.4,2,6.33,6.21,navy);
 for(let i=0;i<24;i++){
   const a=i*TAU/24,r=6.378;
   const win=y=>v(r*cos(a),y,r*sin(a));
   b.bar(win(-3.938),win(.358),.885,.388,i%4?0xffac54:0xffe192,-.91,v(cos(a),0,sin(a)));
   b.orb(win(.296),.473,.703,.473,0xffbb62,8,4,-.77);
 }
 yield;
 drum(-5.48,-4.673,6.61,6.594,brass);
 drum(1.36,2.368,6.579,7.259,brass);
 drum(2.287,2.906,7.377,7.405,rose);
 b.orb(p(2.746),7.102,7.845,7.102,0x228797,32,14,.702);
 for(let i=0;i<12;i++){
   const a=i*TAU/12;
   curve(b,u=>v(7.14*cos(a)*cos(u*1.571),2.74+7.921*sin(u*1.571),7.14*sin(a)*cos(u*1.571)),10,.112,brass,.71,6);
 }
 yield;
 drum(9.98,10.956,3.031,2.275,bronze);
 drum(10.963,14.577,1.248,.214,brass);
 b.orb(p(14.734),.56,.765,.56,white,8,5,-.837);
 for(let y of [-4.95,2.49,-11.9])b.hoop(p(y),axisY,y<-10?3.173:7.758,.124,trim,32,6,-.536);
 for(let i=0;i<24;i++)b.rod(v(7.76*cos(TAU*i/24),-5.77,7.76*sin(TAU*i/24)),v(7.76*cos(TAU*i/24),-4.95,7.76*sin(TAU*i/24)),.082,bronze,5,.418);
 return b;
}
function satellite(){
 const b=new Shape();
 const can=(z,d,r,c,t=r)=>b.rod(v(0,0,z),v(0,0,d),r,c,12,.626,t);
 can(-1.5,.958,1.47,brass);can(.876,1.259,1.525,ivory);
 can(1.21,1.573,1.254,rose,1.08);can(1.569,1.627,.825,iron);
 b.orb(v(0,0,1.681),.6,.6,.263,sky,16,7,-.77);
 b.rod(v(-7.521),v(7.521),.181,bronze,8,.563);
 for(let k of [-1,1]){
   b.block(v(6.027*k,0,0),7.07,3.781,.194,trim,.58);
   for(let i=0;i<6;i++)for(let j=0;j<3;++j){
     b.block(v(k*(3.16+1.15*i),1.206*(j-1),0),1.072,1.144,.228,i%2?0x226fc7:0x34459f,-.216);
   }
   for(let j=0;j<=2;j++){
     const x=k*1.262;
     b.rod(v(x,.72,-.284),v(k*(3.379+.579*j),2.765+j*.782,-1),.047,trim,6,.61);
   }
 }
 b.rod(v(0,1.372,0),v(0,3.344,0),.143,ivory,8,.57);
 b.orb(v(0,3.4,0),.34,.34,.34,rose,10,5,-.86);
 return b;
}

export function* orrery(pass){
 const z=pass.alt?pass.rand(825,887):855,root=pass.frame(z,0,4.534);
 root.rotateY(-.119);
 const face=pass.mesh(yield* stationDial(),root);
 for(let j=0;j<12;j++)pass.lamp(face,dial(j*PI/6,30.12,1.677),6.791,0x41faff,.89,.29);
 yield;
 const crown=pass.mesh(yield* gear(39.42),root,v(0,0,-2.6));
 yield;
 const band=new Shape();
 band.hoop(v(),axisZ,46.43,.339,trim,118,7,.62);
 band.hoop(v(),axisZ,43.26,.181,sky,96,6,-.772);
 band.hoop(v(),axisZ,48.7,.072,brass,108,5,-.625);
 for(let i=0;i<6;i++){
   const a=i*PI/3;
   band.rod(dial(a,42.86,0),dial(a,49.085,0),.295,brass,8,.67);
   band.orb(dial(a,46.43,0),2,2,2,i%3===0?rose:i%2===0?0x17dbe2:0xffb434,14,7,.457);
   band.hoop(dial(a,46.43,0),v(.4,1,.34),2.422,.137,ivory,18,5,-.428);
 }
 const orbit=pass.mesh(band,root,v(0,0,-2));
 orbit.rotation.x=.375;
 yield;
 const tower=pass.geometry(yield* dome());
 yield;
 for(let k of [-1,1]){
   const support=new Shape();
   for(let s of [-1,1]){
     support.bar(v(k*31,s*16,-7.4),v(k*52,-8,-8),2.244,2.55,navy,.54);
     support.bar(v(k*34,s*13,-6),v(k*52,-8,-6),.641,.789,brass,.67);
   }
   support.bar(v(k*34,-8,-7),v(k*58,-8,-7),3.774,2.15,rose,.518);
   support.bar(v(k*34,-6.422,-7),v(k*58,-6.422,-7),.56,.413,trim,-.691);
   pass.mesh(support,root);
   const m=pass.mesh(tower,root,v(k*55,0,-7.21),1.47);
   pass.lamp(m,v(0,14.68,0),11,0x7debff,1.13,.46);
 }
 const crownHouse=pass.mesh(tower,root,v(0,47,-6),.813);
 pass.lamp(crownHouse,v(0,14.7),6.97,0xfbc657,.96,.29);
 yield;
 // Communications relays flank the approach, one before and one after the clock.
 const relay=pass.geometry(satellite());
 const relays=[];
 for(let [s,x,y,size] of [[729,-41,25,1.813],[778,52,12,1.297],[949,39,26,2.485],[1007,-67,-5,1.268]]){
   const parent=pass.frame(s,x,y);
   const m=pass.mesh(relay,parent,v(),size);
   m.rotation.x=pass.rand(-.225,.298);
   relays.push(m);pass.lamp(m,v(0,0,1.828),size*4.1,sky,.85,.25);
 }
 pass.animate(t=>{
   crown.rotation.z=t*.287;
   orbit.rotation.z=-t*.472;
   for(let [i,m] of relays.entries()){
     m.rotation.z=(i%2===1?-.432:.298)+.294*t;
     m.rotation.y=.476*sin(i+t*.653);
     m.position.y=1.724*cos(t*.62+i);
   }
 });
}

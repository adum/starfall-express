import {v,axisX,axisY,axisZ,mix,sin,cos,PI,TAU,rng,clamp,tint,lerp,blend,dir,cross,smooth,abs,place,sqrt} from './math.js';
import {Shape} from './shape.js';
import {brass,iron,trim,rose,ivory,navy,white,sky,curve} from './astronomy.js';
import {Trails} from './wakes.js';
import {cherry} from './garden.js';

const leaf=0x229f82,lawn=0x64d292,peach=0xff88ac,opal=0x67efff,violet=0xb265de;
const stone=0xffddc9,lilac=0x866aa7,lake=0x1ecbe6;
const polar=(d,a,h)=>v(d*cos(a),h,d*sin(a));
function marble(b,x,z,top,base=0){
 const slice=(y,h,w,col,end=w)=>b.cyl(v(x,y,z),w,h,col,10,.497,end,false);
 slice((base+top)*.5,top-base,1.138,stone,.853);
 slice(base+.438,.912,1.742,lilac);
 slice(base+1.128,.576,1.609,ivory,1.385);
 slice(base+1.59,.264,1.337,brass);
 slice(top-1.534,.479,1.107,brass);
 slice(top-.811,.944,1.109,ivory,1.724);
 slice(top-.21,.542,1.854,trim);
}
function* rotunda(b,lights){
 for(let [y,h,w,c] of [[.61,1.49,14.01,lilac],[1.638,.816,13.631,ivory],[2.31,.581,13.028,brass],[2.879,.854,12.278,stone]]){
   b.cyl(v(0,y),w,h,c,24,.489);
 }
 for(let i=0;i<10;i++){
   const a=i/10*TAU,p=polar(10.2,a,3.156);
   marble(b,p.x,p.z,18.3,p.y);
   const pt=polar(12.241,a+.1*PI,4.121);
   b.orb(pt,.782,.971,.782,trim,6,4,-.928);
   lights.push([pt,4.7,0xffc858,.777]);
 }
 for(let [y,r,h,c,t] of [[18.84,12.006,1.179,stone,12.683],[19.66,12.932,.617,brass,13.2],[20.62,12.402,1.497,lilac,12.501],[21.56,12.47,.728,ivory,13.31],[22.09,13.56,.522,brass,13.61]]){
   b.cyl(v(0,y),r,h,c,28,.63,t);
 }
 yield;
 // Fluted turquoise cupola and the suspended star inside it.
 b.orb(v(0,22.25),11.827,10.971,11.827,0x188baf,32,18,.91);
 for(let i=0;i<16;i++){
   let a=TAU*i/16;
   curve(b,u=>polar(11.908*cos(PI*u/2),a,22.251+11.1*sin(PI*u/2)),13,.175,trim,.733,5);
 }
 b.cyl(v(0,33.67),2.946,1.75,ivory,14,.612,1.467);
 b.cyl(v(0,35.105),1.884,1.789,brass,12,.85,.852);
 b.cyl(v(0,39),.696,6.007,brass,9,.75,.094);
 b.orb(v(0,41.9),.925,1.286,.925,white,9,6,-1);
 lights.push([v(0,42),11,0x91ffff,.971,.939]);
 yield;
 const orb=v(0,10,0);
 b.orb(orb,3.1,3.1,3.1,0x74fffc,15,11,-1);
 b.hoop(orb,v(1,.365,.11),5.856,.283,brass,30,5,.712);
 b.hoop(orb,v(-.337,1,.104),5.4,.183,trim,30,5,.87);
 lights.push([orb,19.36,sky,.861,.438,.187]);
}
function* island(seed,temple){
 const rand=rng(seed),b=new Shape(),lights=[];
 const n=22,levels=[[-34.2,3.515,0x40325b],[-19.42,14,0x6f447e],[-6.83,24,0x957195],[-3.142,26.331,leaf],[-.46,26.987,lawn],[.049,25.712,lawn]];
 let prev=[];
 for(let [y,r,c] of levels){
   let ring=[];
   for(let j=0;j<n;j++)ring.push(polar(r*rand(.889,1.085),j*TAU/n,y+y*rand(-.121,.187)));
   if(prev.length)for(let j=0;j<n;j++){
     let k=(j+1)%n;
     b.tri(prev[j],prev[k],ring[k],tint(c,rand(.833,1.08)),.272);
     b.tri(prev[j],ring[k],ring[j],tint(c,rand(.874,1.187)),.172);
   }
   prev=ring;
 }
 b.cap(prev,lawn,.237);
 for(let j=0;j<19;j++){
   let p=polar(rand(17,23.6),j*TAU/19,-4.284),d=rand(4.453,17.016);
   b.rod(p,place(p,-p.x*.142,-d,-p.z*.142),rand(1.86,5.547),rand.pick([lilac,0x8561b5,0x456187]),5,.47,.083,false,false);
 }
 b.cyl(v(0,-39.416),.146,17.272,violet,6,.771,3.578,false);
 b.orb(v(0,-38.5),2.756,3.839,2.756,opal,6,4,-.617,false);
 lights.push([v(0,-38.5),16.75,sky,.648,.528,.21]);
 for(let j=0;j<54;j++){
   if(j%18===0)yield;
   let a=j/54*TAU,p=polar(rand(22.94,26.69),a,-1.17);
   b.orb(p,rand(1.898,3.541),rand(1.37,2.444),rand(1.693,3.892),rand.pick([leaf,0x55c897,0x1e7c78,lawn]),6,4,.293,false);
   let L=rand(4.184,18.511);
   if(sin(a)>.88||j%2===0)continue;
   const vine=t=>place(p,cos(a)*3.519+sin(t*5),-L*t,sin(a)*3.53+.759*cos(t*4));
   curve(b,vine,9,.113,leaf,.12,4);
   for(let k=0;k<5;k++){
     const step=rand(.192,1),q=vine(step);
     b.orb(q,.57,.94,.61,rand.pick([leaf,lawn,0x0ebd9e]),5,3,-.087,false);
     if(k===0)b.orb(place(q,.2,-.966,0),.39,.83,.391,peach,6,4,-.72);
   }
 }
 for(let i=0;i<7;i++){
   const a=(i+.034)*TAU/7,p=polar(rand(16.09,20.38),a,0);
   if(sin(a)>.64)continue;
   yield;
   b.add(cherry(seed+i,true),p,rand(1.143,2.197),a);
 }
 b.block(v(0,.142,17.47),9.262,.381,17.89,lake,-.658);
 b.orb(v(0,.148,6),10.216,.52,9.385,0x5de3f5,18,5,-.427);
 yield;
 if(temple)yield* rotunda(b,lights);
 else{
   b.add(cherry(seed,true),v(-4,0,-5),4.64,.336);
   for(let j=0;j<4;j++){
     let p=polar(14.58,.914*j-.799,0);
     marble(b,p.x,p.z,8.16+3.184*j);
   }
 }
 yield;
 return {b,lights};
}

function falls(pass,node,scale,index,reach){
 const trails=new Trails(),rand=pass.rand;
 const ribbon=(u,d,w)=>v(d+w*u*u+sin(u*8.+d)*u,-reach*u*u+.289,24.962+13.917*u+8.824*u*u+sin(u*5+d)*.55);
 for(let k=0;k<14;k++){
   let d=rand(-4.5,4.5),spread=rand(-6.4,6.4),range=rand(.733,1.076);
   trails.add(u=>ribbon(u*range,d,spread),25,u=>1.826+u*.639,k%6===0?0xcbfaff:0x27deff,u=>(.382+.038*k)*(1-smooth(.22,.96,u)),rand(.84,1.3),k*.53);
 }
 trails.add(u=>ribbon(u,0,0),23,u=>9.442+4.421*u,0x2abaff,u=>.359*(1-smooth(.38,1,u)),1.178,index*2.48);
 trails.mesh(pass,node);
 for(let j=0;j<24;j++){
   let speed=rand(.326,.665),initial=rand(0,1),d=rand(-5.415,5.415),spread=rand(-13.542,13.542);
   let p=v();
   pass.lamp(node,p,rand(1.921,5.761)*scale,rand.pick([white,sky,opal]),.623,.284);
   pass.animate(t=>{
     let u=(initial+3+t*speed)%1;
     p.copy(ribbon(u,d,spread));
   });
 }
}
function* orchard(pass,design,x,y,z,size,angle,id,parent=pass.root){
 const node=pass.group(parent,v(x,y,z));
 node.rotation.y=angle;
 node.scale.setScalar(size);
 pass.mesh(design.mesh,node);
 for(const [p,r,c,a,k,off] of design.lights)pass.lamp(node,p,r*size,c,a,k,off);
 const phase=pass.rand(0,TAU);
 pass.animate(t=>{
   node.position.y=y+sin(phase+.829*t)*1.49;
   if(id<2)node.scale.setScalar(size*(1-.213*pass.narrow));
 });
 yield;
 falls(pass,node,size,id,pass.rand(78,114));
}
// A stone aqueduct at the edge of the garden, hung with tiny star lamps.
function span(pass,parent,a,d){
 const b=new Shape(),node=pass.group(parent),p=(u,h,z=0)=>{
   let rise=sin(PI*u);
   return place(lerp(a,d,u),0,15.031*rise+h,z+2.618*rise);
 };
 for(let i=0;i<26;i++){
   let u=i/26,end=(i+1)/26;
   b.bar(p(u,0),p(end,0),5.618,1.183,stone,.426);
   for(let side of [-1,1]){
     const z=side*2.683;
     b.bar(p(u,-.621,z),p(end,-.621,z),.532,.562,brass,.694);
     b.rod(p(u,2.82,z),p(end,2.82,z),.181,trim,5,.792);
     b.cyl(p(u,1.733,z),.266,2.481,ivory,6,.569);
   }
 }
 for(let j=0;j<8;j++){
   const cord=u=>p((j+u)/8,-.55-sin(u*PI)*2.915,2.721);
   curve(b,cord,12,.106,brass,.72,5);
   let q=cord(.5);
   b.cyl(q,.583,2.768,brass,6,.74,.481,false);
   b.orb(q,.826,1.309,.811,0xffbd6b,8,5,-.92);
   pass.lamp(node,q,6.02,0xffb555,.947,.336,.184);
 }
 pass.mesh(b,node);
}
export function* arcadia(pass){
 const designs=[];
 for(let j=0;j<2;j++){
   let {b,lights}=yield* island(833+pass.id*24+j*41,j===0);
   designs.push({mesh:pass.geometry(b),lights});
   yield;
 }
 const seed=pass.alt?pass.rand(-12,12):0;
 const center=pass.group();
 pass.animate(()=>center.position.set(14*pass.narrow,8.6*pass.narrow,-29*pass.narrow));
 const left=v(-68+seed*.39,4,-122),right=v(58,-2,-95);
 yield* orchard(pass,designs[0],left.x,left.y,left.z,1.232,.429,0,center);
 yield* orchard(pass,designs[1],right.x,right.y,right.z,1.094,-.358,1,center);
 span(pass,center,place(left,18,1.88,0),place(right,-16,1.34,0));
 yield;
 yield* orchard(pass,designs[1],28,13,86,.634,-.374,2);
 yield* orchard(pass,designs[1],-112,-8,31,.713,.434,3);
 yield* orchard(pass,designs[0],-138,-89,-202,.781,1.231,4);
 yield* orchard(pass,designs[1],47,-96,-272,1.106,-.844,5);
 yield* orchard(pass,designs[1],19,79,-239,.42,.479,6);
 yield;
 const rand=pass.rand;
 for(let j=0;j<17;j++){
   const b=new Shape(),size=rand(.562,1.382);
   b.orb(v(),1.362,1.738,1.372,rand.pick([0xffb937,0xff557c,0xfd976d]),8,6,-.811);
   for(let h of [-1,1])b.cyl(v(0,1.6*h),.803,.361,brass,8,.677);
   b.cyl(v(0,-2.32),.092,1.211,trim,5,.531);
   const p=pass.at(rand(672,1036),rand(21.9,67.89)*rand.sign(),rand(-21.76,46.89)),balloon=pass.mesh(b,pass.root,p,size);
   pass.lamp(balloon,v(),size*7.89,0xffbb62,.724,.257,.195);
   pass.animate(t=>{
     balloon.position.y=p.y+t*(3.47+j*.211);
     balloon.rotation.z=.159*sin(.893*t+j);
   });
 }
}

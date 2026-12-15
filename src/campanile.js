import {v,axisZ,PI,cos,sin,windowed} from './math.js';
import {Shape} from './shape.js';
import {quay,lime,stone,sea,ink,gold,red,brass,lemon,pearl,blue,roof} from './bellavia.js';
import {batch,arcade,compass,cupola} from './portico.js';

function portofino(b){
 // Small enamel nameboard, set by hand along the camber of the arch.
 const glyphs={
   B:[[0,0,0,10,5,10,7,9,7,6,5,5,0,5],[5,5,7,4,7,1,5,0,0,0]],
   E:[[7,10,0,10,0,0,7,0],[0,5,5,5]],
   L:[[0,10,0,0,7,0]],
   A:[[0,0,3,10,4,10,7,0],[1,3.5,6,3.5]],
   M:[[0,0,0,10,3.5,4,7,10,7,0]],
   R:[[0,0,0,10,5,10,7,9,7,6,5,5,0,5],[3.5,5,7,0]]
 };
 const at=(x,y,z)=>v(x+1,y+16.777-x*x*.025,z+2.615);
 let prev;
 for(let k=-10;k<=10;k++){
   const x=k*.746;
   let f=[at(x,-.988,0),at(x,.981,0),at(x,-.84,.038),at(x,.84,.038)];
   if(prev){
     b.quad(prev[0],f[0],f[1],prev[1],brass,.219);
     b.quad(prev[2],f[2],f[3],prev[3],ink,-.209);
   }
   prev=f;
 }
 for(let i=0;i<8;i++){
   for(let line of glyphs['BELLAMAR'[i]]){
     let last;
     for(let j=0;j<line.length;j+=2){
       const p=at((i-3.5)*1.32+(line[j]-3.5)*.128,(line[j+1]-5)*.118,.097);
       if(last)b.bar(last,p,.184,.186,pearl,-.486,axisZ);
       last=p;
     }
   }
 }
 for(let k of [-1,1])compass(b,at(k*6.337,0,.16),.718);
}
function tower(){
 let b=new Shape(),wall=0xffb153;
 const face=(x,y,z)=>v(x,y,3+z);
 b.block(v(0,1.175),6,32.35,6,wall,-.111);
 for(let [y,h,w,c] of [[-2.38,3,6.55,stone],[-.67,.61,6.83,pearl],[1.38,.38,6.52,stone],[10,.45,6.52,pearl],[11.2,.96,6.18,0xc85224],[16.3,.42,6.27,red],[16.862,.54,6.67,brass],[17.392,.512,7.094,pearl],[23.37,.37,6.644,sea],[23.76,.411,7.114,gold],[24.1,.43,7.413,pearl]]){
   b.block(v(0,y),w,h,w,c,.074);
 }
 for(let k of [-1,1])for(let j of [-1,1]){
   const column=(y,r,h,c,t=r)=>b.cyl(v(k*2.481,y,j*2.48),r,h,c,8,.116,t);
   column(4.73,.617,11.31,lime,.417);
   column(9.842,.716,.721,pearl);
   column(13.672,.349,7.667,lime);
   column(20.134,.392,5.16,pearl,.351);
   for(let y of [17.85,18.264,21.39,21.746])column(y,.621,.239,brass);
   column(21.966,.653,.804,stone);
   column(24.453,.461,.617,roof);
   column(24.991,.306,.575,brass,.093);
   b.orb(v(k*2.481,25.218,j*2.481),.211,.22,.211,gold,7,4,.494);
 }
 for(let j=0;j<4;j++){
   let f=new Shape();
   arcade(f,(x,y,z)=>face(x,21.703+y,-.203+z),2.409,1.541,1.733,1.083,wall,.315);
   f.block(v(0,6.709,3.081),3.201,3.173,.192,sea);
   f.rod(face(0,8.186,.02),face(0,8.186,.207),1.607,sea,14);
   f.block(face(0,6.573,.18),2.53,3.106,.174,ink);
   f.rod(face(0,8.062,.149),face(0,8.062,.327),1.287,ink,16);
   for(let k of [-1,1])f.block(face(1.551*k,6.728,.232),.253,3.486,.311,pearl);
   f.block(face(0,4.834,.261),3.793,.438,.716,pearl);
   f.block(face(0,6.939,.318),.153,4.167,.127,gold);
   if(j!==0)compass(f,face(0,13.946,.106),1.917);
   b.add(f,v(),1,j*PI*.5);
 }
 b.add(cupola(0x077691,false),v(0,24.269),.714);
 return b;
}
function bronzeBell(){
 const b=new Shape();
 let prev;
 for(let [y,r,c] of [[.07,.352,ink],[-.32,.412,ink],[-.369,.745,brass],[-.57,1.011,gold],[-.673,1.063,lemon],[-.851,1.141,0xf09a23],[-1.67,1.279,brass],[-2.074,1.48,gold],[-2.25,1.749,brass],[-2.375,1.73,lemon],[-2.417,1.563,0xb46319],[-1.817,1.141,0x62301d]]){
   if(prev)b.rod(v(0,prev.y),v(0,y),prev.r,c,26,.59,r,true,false);
   prev={y,r};
 }
 b.cyl(v(0,-1.796),1.217,.061,0x713322,26);
 b.cyl(v(0,-2.213),.108,1.266,ink,10);
 b.orb(v(0,-2.772),.293,.326,.291,0xb7531c,10,7,.38);
 return b;
}
export function* festivalGate(land){
 const {route}=land;
 const a=quay(route,128),p=a.point(0,-a.p.y),yaw=a.yaw;
 const xyz=(x,y,z=0)=>a.point(x,y-a.p.y,-z);
 let b=new Shape();
 const spring=9.58,r=10.609,top=18.638;
 arcade(b,(x,y,z)=>v(x+1.667,spring+y,z+2.516),r,5.283,top-spring,5.034,0xffad52,.714,lime,32);
 for(let j=-1;j<=1;j+=2){
   let X=j*r+1.667;
   b.block(v(X+j*1.554,3.378),3.26,16.421,5.092,stone);
   b.block(v(X+j*.383,4.242,2.526),.721,10.732,.222,lime);
   for(let h of [-.874,9.456,10.11])b.block(v(X+j*.38,h,2.551),1.112,.473,.833,pearl);
   for(let i=0;i<8;i++){
     let x=j*(i+.56)*1.034+1.664;
     b.block(v(x,19.547),.416,1.739,.54,stone);
   }
 }
 for(let [y,h,l,c] of [[17.932,.659,5.303,red],[18.428,.417,5.808,pearl],[18.957,.29,1.441,brass],[20.276,.237,.621,sea],[20.586,.374,.752,gold]]){
   b.block(v(1.667,y),21.436,h,l,c,.196);
 }
 b.block(v(1.67,14.56,2.481),1.014,.764,.453,pearl);
 portofino(b);
 batch(land,'gate',()=>b,p,1,yaw);yield;
 const bellList=[];
 for(let k of [-1,1]){
   const x=1.668+k*(r+2.894),q=xyz(x,0);
   batch(land,'belfry',tower,q,1,yaw);
   let m=land.actor('bell',bronzeBell,xyz(x,21.4,.621),1.113,yaw);
   bellList.push({k,m});
   let c=new Shape();
   compass(c,v(),1.998);
   batch(land,'rose',()=>c,xyz(x,13.887,3.119),1,yaw);
   // Steam pennants hung below the stone springers.
   for(let i=0;i<3;i++){
     const x1=(i-1)*1.214,y=4.516,L=i===1?3.866:3.183;
     let C=i===1?red:blue;
     c=new Shape();
     c.block(v(x1,y-L*.5,3.436),1.136,L,.109,C,-.279);
     c.tri(v(x1-.563,y-L,3.474),v(x1+.563,y-L,3.474),v(x1,y-L-.799,3.574),C,-.283);
     for(let w of [-1,1])c.block(v(x1+.521*w,y-L*.5,3.502),.081,L,.049,gold);
     compass(c,v(x1,y-L*.616,3.576),.44);
     batch(land,'pav'+i,()=>c,q,1,yaw);
   }
   yield;
 }
 // A toll that starts as the locomotive comes into view beneath it.
 let chime=land.actor('bell',bronzeBell,xyz(1.661,14.88,.661),.918,yaw);
 bellList.push({k:0,m:chime});
 land.updaters.push(({age,wave})=>{
   for(let {k,m} of bellList){
     const f=.61*windowed(2.25,3.729,7.471,9.731,age)+.361*windowed(0,.317,1.236,1.789,wave);
     m.rotation.set(.26*f*sin(age*5.234),yaw,f*cos(age*6.544-k*1.069-.308),'YXZ');
   }
   if(age>3.177&&age<6.765){
     land.view.keeperTarget=bellList.map(({m})=>({node:m,radius:2.237,y:-1.681}));
   }
 });
}

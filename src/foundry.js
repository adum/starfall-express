import {T,v,axisY,axisX,axisZ,sin,cos,TAU,PI,sqrt,abs,max,min,mix,clamp,smooth,lerp,place,turn,blend,tint,rng,hash,noise,fbm,cross,dir,floor,ceil,mod} from './math.js';
import {Shape} from './shape.js';
import {Soil,scatter} from './ground.js';
import {boulder} from './foliage.js';
import {paint} from './stock.js';
const {gold,honey,navy,dark,red,bronze,sun,silk,steel}=paint;
const black=0x271f39,iron=0x3b3049,copper=0xcf6930,spark=0xff972c,brass=0xf4ad53;
function gear(n,gate=false){
 let b=new Shape(),R=10;
 const ring=(ri,ro,w,c,em=.54)=>{
   let prev;
   for(let j=0;j<=n*2;j++){
     let a=j*PI/n,x=cos(a),y=sin(a),p=(r,z)=>v(r*x,r*y,z);
     let current=[p(ri,-w),p(ri,w),p(ro,w),p(ro,-w)];
     if(j>0)b.band(prev,current,c,em);
     prev=current;
   }
 };
 ring(gate?8.227:7.764,9.556,.604,copper);
 ring(gate?8.519:7.915,9.188,.718,brass);
 ring(9.457,9.968,.446,bronze);
 ring(gate?8.08:7.686,gate?8.216:7.821,.719,spark,-.96);
 for(let i=0;i<n;i++){
   let a=TAU*i/n,r=v(cos(a),sin(a)),up=v(-sin(a),cos(a));
   b.box(r.clone().multiplyScalar(10.148),r.clone().multiplyScalar(.72),up.clone().multiplyScalar(13.817/n),v(0,0,.528),i%3===0?brass:copper,.63);
   if(i%2===0){
     b.box(r.clone().multiplyScalar(8.829),r.clone().multiplyScalar(.185),up.clone().multiplyScalar(.225),v(0,0,.822),bronze,.39);
   }
   if(!gate&&i%(n/6)===0){
     let p=r.clone().multiplyScalar(4.85);
     b.box(p,r.clone().multiplyScalar(3.493),up.clone().multiplyScalar(.511),v(0,0,.312),copper,.458);
     b.box(p,r.clone().multiplyScalar(3.493),up.clone().multiplyScalar(.055),v(0,0,.339),brass,.8);
   }
 }
 if(!gate){
   b.rod(v(0,0,-.739),v(0,0,.738),2.449,bronze,22,.464);
   b.rod(v(0,0,-.926),v(0,0,.926),2.021,copper,22,.664);
   b.rod(v(0,0,-1.06),v(0,0,1.06),1.57,black,16,.582);
   b.rod(v(0,0,-1.089),v(0,0,1.089),1.27,spark,14,-.993);
 }
 return b;
}
function stack(i){
 const b=new Shape(),r=rng(i*8394);
 let h=r(8.521,17.512),w=r(2.097,3.84);
 b.cyl(v(0,h*.316),w*1.276,h*.921,black,10,.51,w*.964,false);
 b.cyl(v(0,h*.655),w*.936,h*.394,iron,10,.48,w*.987,false);
 b.cyl(v(0,h*.923),w*.698,h*.51,black,10,.27,w*.771,false);
 for(let j=0;j<6;j++){
   let y=h*(.26+j*.0931),size=w*(1.223-j*.053);
   b.cyl(v(0,y),size,.136,j%2?bronze:copper,10,.46,size,false);
 }
 for(let y of [.841,1.106,1.144]){
   b.cyl(v(0,h*y),w*.801,.284,copper,10,.672);
   b.cyl(v(0,h*y+.214),w*.813,.124,spark,10,-.88);
 }
 for(let j=0;j<8;j++){
   let a=j*TAU/8,x=cos(a),z=sin(a);
   b.rod(v(w*1.061*x,0,w*1.061*z),v(w*1.061*x,.82*h,w*1.061*z),.257,i%3===0?brass:bronze,7,.534);
   b.block(v(w*.936*x,.804*h,w*.936*z),.524,1.063,1.199,0xff8033,-.91,-a);
 }
 return b;
}
function basalt(i){
 let r=rng(7432+i),b=new Shape();
 for(let j=0;j<8;j++){
   let x=j===0?0:r(-3.3,3.3),z=j===0?0:r(-3.3,3.3);
   let height=j===0?r(8,13.5):r(1.18,9.313),w=r(.996,2.666),offset=r(-.89,1.016);
   let n=r.int(5,7),col=r.pick([black,0x37223a,0x4b3141,0x403552,0x575479]);
   b.rod(v(x,-3,z),v(x+offset,height,z),w,col,n,.29,w*.812,false);
   b.rod(v(x+offset,height-.005,z),v(x+offset,height+.216,z),w*.828,tint(col,1.17),n,.04,w*.77,false);
   if(j%3===1){
     b.rod(v(x+offset*.53,height*.511,z),v(x+offset*.53,height*.52+.098,z),w*.943,0xe55120,n,-.69,w*.955,false);
   }
 }
 return b;
}
function bridgeGear(land,s){
 const f=land.route.frame(s),p=f.xyz(0,4.74);
 let b=new Shape();
 for(let side of [-1,1]){
   let x=24.951*side;
   b.rod(f.xyz(x,-28),f.xyz(x,4.64),3.719,iron,10,.36,2.817,false);
   for(let y of [-6.44,1,3.91]){
     b.rod(f.xyz(x,y),f.xyz(x,y+.41),3.33,copper,11,.55);
     b.rod(f.xyz(x,y+.381),f.xyz(x,y+.57),3.337,spark,11,-.87);
   }
   b.rod(f.xyz(x,4.74,-2.727),f.xyz(x,4.74,2.753),3.966,copper,16,.611);
   b.rod(f.xyz(x,4.74,-3.214),f.xyz(x,4.74,3.228),3.315,black,16,.611);
   b.rod(f.xyz(x,4.74,-3.318),f.xyz(x,4.74,3.347),1.886,spark,16,-.739);
 }
 b.mesh(land.view.surface,land.ground);
 const rot=Math.atan2(-f.f.x,-f.f.z);
 const hoop=land.actor('gateWheel',()=>gear(42,true),p,2.252,rot);
 const halo=new Shape();
 halo.hoop(v(),axisZ,17.714,.118,0xffb534,86,5,-.993);
 halo.hoop(v(),axisZ,17.311,.061,0xff4c23,86,5,-.787);
 const circle=halo.mesh(land.view.surface,land.ground);
 circle.position.copy(p);circle.rotation.y=rot;
 land.updaters.push(({t})=>{hoop.rotation.z=t*.195});
}
function mechanism(land,p,scale,yaw,sign){
 let b=new Shape(),offset=12.994;
 const P=(x,h,z=0)=>place(p,x*cos(yaw)+z*sin(yaw),h,-x*sin(yaw)+z*cos(yaw));
 for(let [x,h,k] of [[0,0,1],[offset,8.85,.516]]){
   let axis=turn(v(0,0,1),yaw);
   b.rod(P(x*scale,-46,-4.25*scale),P(x*scale,h*scale,-4.25*scale),1.328*scale,iron,8,.42);
   b.rod(P(x*scale,h*scale,-6*scale),P(x*scale,h*scale,1.74*scale),.952*scale,bronze,8,.456);
   b.orb(P(x*scale,h*scale,1.803*scale),.914*scale,.909*scale,.916*scale,gold,10,6,.55);
   let size=k*scale;
   let part=land.actor('gear'+k,()=>gear(k===1?30:18),P(x*scale,h*scale),size,yaw);
   land.updaters.push(({t})=>{part.rotation.z=(t*sign*.243+.1)*(k===1?1:-1.668)});
 }
 b.mesh(land.view.surface,land.ground);
}
export function* foundry(land){
 const {seed,route,level,rand:r}=land;
 const soil=new Soil(land,(x,z,d,s,k)=>{
   let a=fbm(x*.036,z*.036,k);
   return level-1.31+(a-.485)*29+smooth(23,165,d)*18.49+sin(s*.043)*1.56;
 },(x,y,z,k)=>{
   return blend(0xdb4e1c,blend(iron,black,noise(x*.089,z*.089,k)),smooth(level-.07,level+2.419,y));
 });
 yield* soil.build(3.214,338);
 const flares=[],sweeps=[];
 // Leave each wheel the space swept out by its teeth and its countershaft.
 function reserve(p,yaw,start,end,margin){
   const c=cos(yaw),s=sin(yaw);
   sweeps.push((q,r)=>{
     let x=(q.x-p.x)*c-(q.z-p.z)*s,z=(q.x-p.x)*s+(q.z-p.z)*c;
     return x>start-r&&x<end+r&&abs(z)<margin+r;
   });
 }
 for(let s of [126,363]){
   const f=route.frame(s);reserve(f.p,Math.atan2(-f.f.x,-f.f.z),-29,29,3.51);
   bridgeGear(land,s);yield;
 }
 for(let [s,side] of [[44,-1],[77,1],[181,-1],[245,1],[299,-1],[420,-1],[468,1]]){
   let f=route.frame(s),a=f.xyz(side*r(34,49)),scale=r(.713,1.365);
   a.y=r(1.677,9.927);
   if(land.range(a.x,a.z)<31.24)continue;
   let rot=Math.atan2(-f.f.x,-f.f.z)-side*.698;
   reserve(a,rot,-11*scale,18.86*scale,4.612*scale);
   mechanism(land,a,scale,rot,side);
   flares.push({p:a,d:6*scale});yield;
 }
 for(let j=0;j<14;j++){
   scatter(land,soil,j*45-49,j*45-4,2.121,22,208,(p,s,side,d)=>{
     if(d<25)return;
     let i=r.int(0,6),scale=r(.627,min(3.66,d*.054));
     if(r()<.27&&p.y>level-1.369){
       const yaw=r(0,TAU);
       if(!sweeps.some(over=>over(p,4.35*scale)))land.put('stack'+i,()=>stack(i),place(p,0,-.5,0),scale,yaw);
     }else{
       const tall=scale*r(.714,1.63),yaw=r(0,TAU);
       if(!sweeps.some(over=>over(p,5.96*scale)))land.put('basalt'+i,()=>basalt(i),p,v(scale,tall,scale),yaw);
     }
   });
   yield;
 }
 const steamVents=[];
 scatter(land,soil,-16,503,.879,4.44,68,(p,s,side,d)=>{
   let k=r.int(0,4),size=clamp(r(.556,2.514),.32,(d-2.58)*.58);
   if(p.y>=level-.448){
     land.put('slag'+k,()=>boulder(k,[0x372035,0x603140,0x4c3648,0x482338,0x393144][k]),p,v(size,size*1.424,size*1.157),r(0,TAU));
   }else if(r()<.183){
     p.y=level+.334;
     steamVents.push(p);
   }
 });
 yield;
 land.particles=(state,lights,steam)=>{
   if(state.high>.6)return;
   const {t,s}=state,eye=land.view.camera.position;
   for(let {p,d} of flares)if(p.distanceToSquared(eye)<170**2)lights.add(p,d,d,0xff662e,.636,.21);
   for(let p of steamVents){
     if(p.distanceToSquared(eye)>94**2)continue;
     let sec=t+p.x;
     for(let i=0;i<5;i++){
       let q=mod(sec*1.25+i,5);
       let size=1.33+q*1.13;
       steam.add(place(p,q*.491,2.916*q,0),size,size,0xa94145,.376*(1-q/5),.169);
     }
     lights.add(p,10,6,0xff451f,.877+.176*sin(sec*5.874),.16);
   }
   for(let j=0;j<370;j++){
     let a=hash(j,seed),n=hash(j,18),z=mod(hash(j,141)*99-s,99)-13,pt=route.at(s+z);
     pt.x+=(n-.49)*85+sin(.864*t+j);
     pt.y=level+mod(31*hash(j,51)+t*(2.1+4.75*a),31);
     let width=.096+.326*a;
     lights.add(pt,width,width*1.85,n>.591?0xff9148:0xff5118,1.384,.49);
   }
 };
}

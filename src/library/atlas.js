import {v,place,axisY,axisZ,TAU,PI,abs,max,hash,fbm,blend,mod,sin,cos,dir,rng,smooth,windowed} from '../math.js';
import {Shape} from '../shape.js';
import {aisle,star,halo,brass,gold,lightGold,paper,peacock,midnight,lilac,flame,glass,target} from './kit.js';
import {candle} from './light.js';
import {exhibit,velvet} from './display.js';

function planet(id){
 const b=new Shape(),n=id===4?76:29,m=id===4?42:18;
 const base=[0xf6590a,0xe14e38,0x32adb8,0xaf68ee,0x0e4f98,0xffbc5e][id];
 const stripe=[0xffb928,0xfb9f44,0xa6ffed,0xfca4cb,0x57cabd,0xffebe1][id];
 // Longitude closes around the globe. Each latitude shares its vertices
 // with both neighbouring bands, smoothing the coastline and cloud banks.
 for(let j=0;j<=m;j++){
   const t=(j/m-.5)*PI;
   for(let i=0;i<n;i++){
     const a=i*TAU/n;
     const p=v(cos(a)*cos(t),sin(t),-sin(a)*cos(t));
     const f=fbm(p.x*3+p.y*2.4,p.z*3+p.y*3,433+id);
     let c=blend(base,stripe,.334+.314*sin(j*1.99+f+p.z));
     if(id===4){
       const ocean=blend(base,stripe,.144+.79*f);
       const land=blend(0x249775,0xffd559,smooth(.53,.791,f));
       c=blend(ocean,land,smooth(.479,.536,f));
       const cloud=max(smooth(.788,.94,abs(p.y)),smooth(.627,.77,fbm(p.x*5-p.y*8,p.z*2+p.y*3,809)));
       c=blend(c,0xffeed1,cloud);
     }else if(!id)c=blend(base,stripe,f);
     const at=b.vert(p,p,c,id===0?-.723:-.152);
     if(j){
       const next=at+(i===n-1?1-n:1);
       b.idx.push(at-n,next-n,at,at,next-n,next);
     }
   }
 }
 if(id===2||id===3){
   const axis=v(.2,1,-.133);
   for(const [r,w,c] of [[1.38,.069,gold],[1.549,.097,stripe],[1.759,.045,gold],[1.922,.017,lightGold]])
     b.hoop(v(),axis,r,w,c,38,5,-.431);
 }
 return b;
}

function chart(){
 const b=new Shape();
 for(const r of [3.329,5.222,6.98]){
   b.hoop(v(),axisY,r,.053,gold,64,5,.473);
   for(let j=0;j<24;j++){
     const a=TAU*j/24;
     b.orb(v(r*sin(a),0,r*cos(a)),.094,.091,.089,lightGold,6,4,-.548);
   }
 }
 return b;
}

export function orbitPoint(t,i,reply=0){
 const angle=[1.145,2.97,4.41,1.18][i]+[.773,-.522,.323,.26][i]*(t-10.306)+reply;
 const radius=[3.329,5.222,6.98,6.98][i];
 return v(radius*sin(angle),0,radius*cos(angle));
}

function orrery(land){
 const a=aisle(land,204,-12.766,0,.543),{at,yaw}=a;
 const cast=land.cast;
 exhibit(land,a,3.354,midnight,1);
 velvet(land,a,7.077,0x79235b,1.216);
 const b=new Shape();
 b.cyl(v(0,7.521),.194,7.512,brass,10,.527);
 for(let j=0;j<3;j++){
   let prior;
   for(let i=0;i<=30;i++){
     const t=i/30;
     const r=3.746*(1-t)+.318,turn=t*TAU*1.091+j*TAU/3;
     const p=v(r*sin(turn),4.041+6.529*t,r*cos(turn));
     if(prior)b.rod(prior,p,.048,gold,6,.476,.048,true,false);
     if(i%4===0)b.orb(p,.156,.156,.156,glass,8,4,-.863);
     prior=p;
   }
 }
 land.put('observatory',()=>b,a.p,1,yaw);
 const plane=cast.piece(chart),sun=cast.piece(()=>planet(0)),planets=[1,2,3,5].map(id=>cast.piece(()=>planet(id)));
 const corona=cast.piece(()=>{
   const b=new Shape();
   for(let i=0;i<24;i++){
     const t=TAU*i/24;
     const pt=(u,r)=>v(r*sin(u),r*cos(u));
     b.tri(pt(t-.056,2.462),pt(t,i%2?2.872:3.322),pt(t+.056,2.462),lightGold,-.866);
   }
   b.hoop(v(),axisZ,2.52,.055,lightGold,42,4,-.661);
   return b;
 },1,false);
 const center=at(0,11.207);
 const hit=target(land,4.781);
 candle(land,a.s,center,0xffb75a,18,1.26);
 cast.callbacks.push(({age,s,wave})=>{
   if(s<a.s-129||s>a.s+31)return;
   const pulse=windowed(.026,.341,1.532,2.446,wave);
   center.y=a.p.y+11.307+.378*sin(2*age)+.809*pulse;
   const root=cast.pose(center,yaw,1,.431+.227*sin(age*1.913),.317*cos(age*1.433)).clone();
   cast.put(plane,root);
   cast.stamp(sun,null,center,.535*age,2.407);
   cast.stamp(corona,null,center,yaw,1,.05,.443*age);
   for(let i=0;i<4;i++){
     const p=orbitPoint(age,i,TAU*smooth(.102,2.35,wave));
     cast.stamp(planets[i],root,p,age*.513,[.738,1.059,.973,.588][i],.227,sin(age+i)*.34);
   }
   if(abs(s-a.s)<56)hit(center);
 });
 land.emitters.push(({s,age},lights)=>{
   const f=windowed(118,153,216,231,s);
   if(!f)return;
   const eye=land.view.u.eye.value;
   lights.add(center.clone().addScaledVector(dir(center,eye),4.625),15.989,15.989,flame,.427*f);
   for(let i=0;i<73;i++){
     const t=mod(i*.129+age*.288,1),r=(1-t)*4.122;
     const a=i*2.982+t*TAU,h=.203+.185*sin(i*4.636+age*3.78);
     const p=at(r*sin(a),4.706+6.11*t,r*cos(a));
     lights.add(p,h*3,h*3,i%2?glass:lightGold,.944*f,.937);
   }
 });
}

function globe(land){
 const a=aisle(land,228,12.083,0,-.699),{at,yaw}=a;
 exhibit(land,a,2.938,peacock,1);
 const b=new Shape(),r=4.763;
 b.cyl(v(0,4.222),1.302,1.436,brass,12,.463,.822);
 const p=v(0,9.613);
 for(const [axis,size,w] of [[axisZ,5.157,.154],[v(.146,1,.03),5.441,.071],[v(.139,.951,-.412),5.797,.112]]){
   b.hoop(p,axis,size,w,gold,64,6,.51);
 }
 for(let i=0;i<72;i++){
   const t=i*PI/36;
   const pt=r=>place(p,r*sin(t),r*cos(t),0);
   b.rod(pt(5.022),pt(i%3?5.416:5.816),i%3?.033:.064,lightGold,5,-.244);
   if(i%9===0)star(b,pt(6.073),.283,lightGold,4,-.616);
 }
 b.rod(place(p,-1.454,-5.411,0),place(p,1.622,5.969,0),.152,gold,8,.59);
 b.orb(place(p,1.622,5.969,0),.379,.379,.379,lightGold,10,6,.56);
 land.put('meridian',()=>b,a.p,1,yaw);
 const cast=land.cast,earth=cast.piece(()=>planet(4)),moon=cast.piece(()=>planet(5));
 const center=at(0,9.613);
 candle(land,a.s,center,0x84d9ff,15,1.04);
 halo(land,a.s,at(0,9.613,3.946),17.54,glass,.286);
 cast.callbacks.push(({s,age,wave})=>{
   if(s<102||s>252)return;
   const spin=TAU*smooth(.01,2.267,wave);
   const o=cast.pose(center,yaw,1,0,-.2618).clone();
   cast.stamp(earth,o,v(),age*.553+spin,r);
   const t=age*1.141+spin;
   cast.stamp(moon,o,v(6.51*cos(t),1.892*sin(t),6.51*sin(t)),t,1.071);
 });
}

export function* atlas(land){
 orrery(land);
 yield;
 globe(land);
 yield;
 sandGlass(land);
 yield;
 skyCharts(land);
 yield;
}

function sandGlass(land){
 const a=aisle(land,190,11.642,0,-.556),{at,yaw}=a,cast=land.cast;
 exhibit(land,a,2.685,lilac);
 velvet(land,a,5.404,midnight);
 const b=new Shape(),p=at(0,8.034);
 const enclosure=new Shape();
 for(const k of [-1,1]){
   for(const y of [4.373,4.71]){
     b.cyl(v(0,k*y),3.367,.276,brass,28,.577);
     b.cyl(v(0,k*(y+.143)),3.234,.091,gold,28,.411);
   }
   for(let i=0;i<15;i++){
     const width=t=>.146+2.682*sin(t*1.945)**1.322;
     enclosure.rod(v(0,k*i*.286),v(0,k*(i+1)*.286),width(i/15),paper,32,.141,width((i+1)/15),true,false);
   }
   for(let j=0;j<4;j++){
     const t=TAU*j/4+.774;
     const pt=y=>v(3.124*cos(t),y*k,3.124*sin(t));
     b.rod(pt(0),pt(5.936),.143,gold,9,.491);
     b.orb(pt(5.804),.263,.359,.263,brass,9,6,.539);
     b.orb(pt(3.87),.271,.467,.271,brass,9,6,.441);
   }
 }
 // A steady flow of starlight tapers into the throat. The cone below
 // grows while the top meniscus sinks as we pass the timer.
 const sand=0xffb932;
 b.cyl(v(0,1.145),.078,2.378,sand,23,-.699,2.122);
 b.hoop(v(0,0),axisY,.274,.086,brass,16,5,.53);
 b.cyl(v(0,-3.744),1.966,1.062,sand,21,-.571,2.539);
 const top=cast.piece(()=>{
   const b=new Shape();
   b.cyl(v(0,.5),2.132,1,sand,28,-.697,2.474);return b;
 });
 const cone=cast.piece(()=>{
   const b=new Shape();
   b.cyl(v(0,.5),2.558,1,sand,27,-.715,.091);return b;
 });
 land.put('sandglass',()=>b,p,1,yaw);
 const shell=cast.piece(enclosure,1,false);
 shell.material=land.view.libraryFX.crystal;
 candle(land,a.s,p,0xffab52,12,.941);
 const local=cast.pose(p,yaw).clone();
 cast.callbacks.push(({s})=>{
   if(s<93||s>221)return;
   const t=smooth(123,209,s);
   cast.put(shell,local);
   cast.stamp(top,local,v(0,2.218),0,v(1,1.16-t,1));
   cast.stamp(cone,local,v(0,-3.248),0,v(1,.874+1.072*t,1));
 });
 land.emitters.push(({s,age},lights)=>{
   const f=windowed(112,143,200,215,s);
   if(f<=0)return;
   for(let i=0;i<56;i++){
     const t=mod(i/56+age*1.093,1),r=(.075+.12*t*t)*hash(i,42);
     const q=place(p,r*sin(3.142*i),.346-2.755*t,r*cos(3.142*i));
     lights.add(q,.27,.467,lightGold,.863*f);
   }
   lights.add(p,6.45,7.05,flame,.473*f);
 });
}

function skyCharts(land){
 const r=rng(land.seed+162),cast=land.cast;
 const moon=cast.piece(()=>{
   const b=new Shape();
   for(let i=0;i<27;i++){
     const t=i/27,q=(i+1)/27;
     const a=t=>v(-2.129*sin(t*PI),2.12*cos(t*PI));
     const d=t=>v(-.343*sin(t*PI),2.125*cos(t*PI),.089);
     b.quad(a(t),a(q),d(q),d(t),lightGold,-.724);
   }
   star(b,v(1.293,.259),.769,paper,4,-.871,1.337);return b;
 },28,false);
 const b=new Shape();
 const pendants=[];
 for(let s=168;s<252;s+=9){
   for(const side of [-1,1]){
     const h=r(15.4,26.7),a=aisle(land,s,r(5.471,12.976)*side,h);
     b.rod(a.p,a.at(0,42-h),.036,brass,5,.427);
     for(let j=1;j<=4;j++){
       const col=j%2?glass:lightGold;
       star(b,a.at(0,j*2.306),.483,col,4,-.698);
       b.orb(a.at(0,j*2.306-1.021),.148,.148,.148,col,7,5,-.622);
     }
     if(sin(s+side)>.188)pendants.push(a);
     else star(b,a.p,1.16,side<0?glass:lightGold,6,-.735,1.183);
   }
 }
 for(let j=0;j<10;j++){
   const s=165+j*9.1;
   let prev;
   for(let k=-5;k<=5;k++){
     const p=aisle(land,s+r(-2.79,2.8),k*2.697,r(18.59,24)).p;
     if(prev)b.rod(prev,p,.029,0x7db9e6,5,-.491);
     b.orb(p,.142,.142,.142,glass,7,4,-.719);
     if(k%2===0)star(b,p,r(.163,.636),paper,4,-.743);
     prev=p;
   }
 }
 const mesh=b.mesh(land.view.surface,land.ground);
 mesh.layers.set(1);
 cast.callbacks.push(({s,age})=>{
   for(const a of pendants){
     if(s<a.s-94||s>a.s+22)continue;
     cast.stamp(moon,null,a.p,a.yaw+.435*sin(a.s+age),.727,0,.27*cos(a.s+age*1.363));
   }
 });
}

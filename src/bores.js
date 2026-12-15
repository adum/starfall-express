import {v,place,lerp,turn,PI,sin,cos,TAU,round,floor,axisX,axisZ,axisY} from './math.js';
import {Block,black,panel,steel,silver,hot,gold,volt,mint,lilac,stop} from './blocks.js';
import {portals} from './district.js';

// The tracks cut lengthwise through two buildings. A clear octagonal
// opening runs from one face to the other; no clipping plane or teleport.
function tunnel(land,lot,index){
 const {route,rand:r}=land;
 const [start,end]=portals[index];
 const a=route.at(start),z=route.at(end);
 const h=13.68,dx=11.85,bevel=3.477,L=end-start,level=index?1.22:.02;
 const neon=index?0xff3e22:0x24d9ff,trim=index?gold:0x5e82ff,signal=index?hot:mint;
 const {b,f}=lot;
 const at=(x,y,t)=>v(a.x+x,level+y,a.z-t);
 const oct=[[ -dx,-4.55],[-dx,h-bevel],[-dx+bevel,h],[dx-bevel,h],[dx,h-bevel],[dx,-4.55],[dx-2.63,-7.18],[-dx+2.63,-7.18]];
 const ring=(t,scale)=>oct.map(([x,y])=>at(x*scale,(y-3.25)*scale+3.25,t));
 b.band(ring(0,1),ring(L,1),panel,.55);
 // The two cores and overhead tower leave the shaft physically hollow.
 for(let k of [-1,1]){
   const x=k*23.75;
   lot.tower(a.x+x,a.z-L*.5,21.82,L,index?92:74,1,4,-29,index?gold:lilac);
   b.block(at(k*(dx+3.6),2,L*.5),7.12,28.6,L-.16,black,.39);
   b.block(at(k*31.43,6,L*.5),4.5,13,L+2.41,steel,.73);
   for(let t of [0,L]){
     b.block(at(k*12.94,1,t),1.63,28.4,1.3,steel,.5);
     b.block(at(k*14.62,1,t),.27,28.4,1.11,neon,-.94);
   }
 }
 // Two smaller ports carry the aerial taxi service through the foundation.
 b.block(at(0,-7.96,L*.5),35.5,1.23,L,black,.59);
 b.block(at(0,-22.36,L*.5),35.5,8.84,L,black,.53);
 b.block(at(0,-13.86,L*.5),8.24,10.73,L,panel,.71);
 for(let k of [-1,1]){
   b.block(at(k*14.278,-13.41,L*.5),4.22,10.11,L,panel,.61);
   const x=8.14*k;
   for(let t of [0,L]){
     const e=t?1:-1;
     for(let i=0;i<2;i++){
       b.block(at(x+(i?4.05:-4.05),-13.28,t),.486,9.94,.74,steel,.55);
       b.block(at(x+(i?3.86:-3.86),-13.28,t+.39*e),.122,9.263,.192,neon,-.86);
       b.block(at(x,i?-17.79:-8.61,t+.42*e),8.43,.25,.263,i?neon:gold,-.91);
     }
     lot.ad(at(0,-11.31,t+.493*e),6.63,1.672,t?PI:0,7,.39,false);
     b.block(at(0,-15.38,t),6.12,4.47,.34,black,.46);
     f.side(at(0,-15.38,t+.28*e),5.69,4.136,t?PI:0,0xffab5b,0,62.59);
     f.side(at(x,-20.765,t+.16*e),7.68,3.27,t?PI:0,0xffbb71,2,23.87);
   }
   for(let t=2;t<L;t+=3.25){
     b.block(at(x,-8.671,t),6.18,.123,.262,trim,-.808);
     b.block(at(x,-17.92,t),5.761,.145,.174,neon,-.629);
   }
 }
 b.block(at(0,h+1.05,L*.5),34.24,2.076,L+.74,panel,.71);
 lot.tower(a.x,a.z-L*.5,35,L+.4,index?124:142,1,index?0:2,level+h+1.68,signal);
 for(let j=0;j<3;j++){
   const y=h+12.26+j*15.69;
   b.block(at(0,y,L*.5),37,1.59,L+1.56,black,.36);
   b.block(at(0,y+.81,L*.5),37,.125,L+1.63,neon,-.89);
 }
 const face=(t,front)=>{
   let toward=front?-1:1;
   const ring0=ring(t+.021*toward,1);
   const rim=ring(t+.05*toward,1.25);
   for(let i=0;i<8;i++){
     const j=(i+1)%8;
     b.quad(ring0[i],ring0[j],rim[j],rim[i],i%2?steel:black,.45);
   }
   for(let k of [-1,1]){
     b.tri(at(k*dx,h,t),at(k*(dx-bevel),h,t),at(k*dx,h-bevel,t),panel,.49);
     b.block(at(k*16.037,6,t+toward*.61),1.203,25.31,1.47,steel,.486);
     for(let j=0;j<7;j++){
       const y=7.86-1.93*j;
       b.bar(at(k*12.1,y,t+toward*.894),at(k*13.912,y-.775,t+toward*.894),.14,.79,j%2?black:gold,j%2?.3:-.771);
     }
     b.block(at(k*10.92,5.39,t+.191*toward),.888,2.491,.655,black,.58);
     for(let j=0;j<3;j++){
       let p=at(k*10.92,4.63+j*.78,t+toward*.553);
       b.rod(p,place(p,0,0,-toward*.17),.304,j===0?mint:0x90362b,12,j===0?-1:.156);
       if(!j)land.cues.push([place(p,0,0,-toward*.193),mint,2.82]);
     }
   }
   for(let j=0;j<4;j++){
     let shape=ring(t+toward*(.129+j*.262),1.064-j*.042);
     for(let i=0;i<8;i++){
       let p=shape[i],q=shape[(i+1)%8],w=j===2?.189:.453;
       b.bar(p,q,.326,w,j===2?neon:j===3?black:steel,j===2?-.994:.51,axisZ);
     }
   }
   const roofBoard=at(0,h+3.02,t+toward*1.298);
   lot.ad(roofBoard,21.88,3.849,front?0:PI,index+1,.68);
   for(let k of [-1,1]){
     b.block(at(14.27*k,h+3.717,t+1.16*toward),4.37,6.72,2.45,black,.63);
     for(let j=0;j<4;j++)b.block(at(14.27*k,h+1.276+1.392*j,t+2.421*toward),2.84,.519,.275,j%2?gold:signal,-.804);
   }
   if(front){
     lot.ad(at(22.1,5,-1.21),9.2,14.72,0,index?12:10,.712);
     lot.ad(at(-22.9,10,-1.24),12.89,index?10.03:6.599,0,index?0:14,.76);
     lot.ad(at(0,34,-1.21),19.6,7.21,0,11,.812);
   }
 };
 face(0,true);face(L,false);
 const bays=index?9:8,step=L/bays;
 for(let n=0;n<bays;n++){
   const t=(n+.5)*step;
   const hue=n%2===0?neon:trim;
   // Corrugated steel ribs, alternating light arches and high catwalks.
   for(let j=0;j<3;j++){
     const path=ring(t+[-.391,0,.391][j],j===1?.931:.95);
     for(let i=0;i<8;i++){
       const p=path[i],q=path[(i+1)%8],lit=j===1;
       b.bar(p,q,lit?.379:.356,lit?.281:.577,lit?hue:steel,lit?-.97:.67,axisZ);
     }
   }
   for(let k of [-1,1]){
     // Recessed observation windows. The second tunnel has large turbines.
     b.block(at(k*11.58,3.437,t-step*.5),.47,7.31,step-1.25,black,.431);
     if(!index||n%2){
       f.side(at(k*11.283,4.062,t-step*.5),step-1.415,4.723,-k*PI*.5,index?0xff9d40:0x2df7ff,0,r(1,256));
     }else{
       let p=at(k*11.21,4.173,t-step*.5);
       b.hoop(p,axisX,1.641,.13,steel,20,5,.71);
       b.hoop(p,axisX,1.515,.041,gold,20,4,-.92);
       for(let j=0;j<9;j++){
         let a=TAU*j/9;
         b.bar(p,place(p,-k*.068,1.394*sin(a),1.394*cos(a)),.455,.2,panel,.59,axisX);
       }
       b.rod(p,place(p,-k*.32,0,0),.315,stop,8,-.91);
     }
     b.block(at(8.56*k,-.89,t),4.933,.56,step,steel,.612);
     b.block(at(6.127*k,-.762,t),.169,.223,step,hue,-.97);
     b.block(at(6.21*k,.24,t),.121,.117,step,steel,.81);
     b.block(at(6.21*k,-.232,t),.129,1.08,.133,steel,.48);
     const lamp=at(k*6.73,-.55,t);
     b.block(lamp,.621,.285,.297,gold,-.92);
     land.cues.push([place(lamp,0,.15,0),gold,1.71]);
     b.block(at(k*8.577,11.741,t),1.12,.158,step,black,.74);
     b.block(at(k*8.58,11.638,t),.6,.143,step*.912,signal,-.87);
     if(n%2===0){
       land.cues.push([at(8.48*k,11.47,t),signal,5.3]);
       if(index)land.vents.push(at(6.924*k,-.474,t-.56));
     }
   }
   b.block(at(0,h-1.283,t),7.121,.27,.924,black,.472);
   b.block(at(0,h-1.45,t),6.722,.154,.558,index?0xffb87a:0xb3faff,-.99);
 }
 for(let k of [-1,1]){
   for(let j=0;j<3;j++){
     let x=k*(4.277+.831*j);
     b.rod(at(x,12.32,0),at(x,12.32,L),.269,j===1?gold:steel,7,.74);
     b.rod(at(k*(6.72+j*.729),-2.596,0),at(k*(6.72+j*.729),-2.596,L),.272,steel,8,.66);
   }
   b.block(at(k*1.6,-6.2,L*.5),1.312,.092,L,neon,-.8);
 }
}
export function* bores(land){
 for(let i=0;i<portals.length;i++){
   const lot=new Block(land,true);
   tunnel(land,lot,i);lot.place();yield;
 }
}

import {place,sin,cos,abs,TAU,tint,rng,lerp} from '../math.js';
import {Shape} from '../shape.js';
import {bough,crown,festoon} from './roots.js';
import {site} from './temple.js';

// Strangler figs start on the roof. Braid the roots over the projecting
// ledges first, then branch again where each one reaches the water.
function fig(land,at,yaw,side,r,wide){
 const b=new Shape(),{spray}=land.garden;
 const pt=(x,y,z)=>at(side*x,y,z),bark=wide?0xae9166:0x8e794b;
 const trunk=pt(12.8,16.46,6.804),elbow=pt(14.92,28.3,6.83);
 const path=[trunk,pt(13.59,21.73,7.07),elbow,pt(11.52,37.72,9.32),pt(13.4,49.2,7.71)];
 bough(b,path,[3.76,2.68,2.807,2.41,.88],bark,17,4);
 for(let j=0;j<10;j++){
   const angle=j*TAU/10;
   const path2=path.map((q,k)=>{
     const u=angle+k*.64,rad=[3.14,2.23,2.65,2.16,.61][k];
     return place(q,sin(u)*rad,.07,cos(u)*rad);
   });
   bough(b,path2,[1.57,1.07,.65,.42,.18],bark,7);
 }
 crown(land,path[4],22,r);
 const arm=pt(-6.5,30.68,6.73);
 bough(b,[elbow,pt(4.81,25.6,10.5),arm,pt(-13.62,36.49,9.89)],[2.19,1.57,.962,.32],bark,14,6);
 for(let i=0;i<7;i++){
   const a=r(0,TAU);
   const tip=place(elbow,r(12,24)*sin(a),r(3,14),r(10,21)*cos(a));
   const mid=place(lerp(elbow,tip,.46),r(-1,1),r(-3,1),r(-2,2));
   bough(b,[elbow,mid,tip],[2.19,1.31,.186],bark,9,4);
   crown(land,tip,17,r);
   festoon(b,land,tip,path[3],r(7,13),r);
 }
 const far=pt(-14,29.78,11.07);
 crown(land,far,15,r);
 festoon(b,land,far,elbow,10.81,r);
 festoon(b,land,pt(-11,29.03,9.23),pt(15.24,27.17,9.18),11.41,r);
 // Thick ropes of pale wood trace the arch and divide into a fan of
 // hair roots on each jamb. Keep the keystone and running slot exposed.
 for(let i=0;i<14;i++){
   const foot=i===0?26:8.77+i*.742+r(-.887,.853),d=r(8.67,10.29);
   const x=13.27+3.16*sin(i*1.88),k=r(.53,1.347);
   const p=[path[1],pt(x,17.13,d-.67),pt(x-1.4,14.59,d+.528),pt(foot+1.475,10.784,d-.27),
    pt(foot,7.817,d-.52),pt(foot+.39,4.23,d-.33),pt(foot+r(-1.96,1.47),.74,d+1.08),
    pt(foot+r(-1.533,1.6),-2.962,d+r(2,7))];
   bough(b,p,[1.47,1.29,1,.81,.69,.447,.39,.12].map(j=>j*k),tint(bark,r(.85,1.11)),9);
   const start=r.int(2,4);
   let q=p.slice(start).map((a,j)=>place(a,side*(j*.59+sin(.8*j)*1.064),0,.71*sin(1.76*j)));
   bough(b,q,q.map((_,j)=>.41*k*(1-.153*j)),bark,6);
   if(i%2===1)spray('arum',place(p[2],0,-.56,1),3.165,2.31,yaw,r(.78,1.12),.32);
 }
 b.mesh(land.view.surface,land.ground);
}

export function* vines(land){
 const {garden:{spray,flush}}=land,r=rng(land.seed+938);
 const bloom=rng(land.seed+191);
 function orchids(q,a,h){
   spray('orchid',q,h*.82,h,a+bloom(-.51,.467),bloom(1.071,1.34),bloom(-.573,.396),bloom(-.306,.306));
 }
 function drape(p,yaw,h,k=1){
   const q=place(p,0,-h,0);
   spray(k<.42?'twig':r()<.5?'creeper':'liana',q,k*r(1.09,2.59),h,yaw+r(-.422,.421),r(.63,1.17),.18,r(-.076,.076));
 }
 for(const {at,yaw,k,final} of land.ruins){
   if(final&&k===1)fig(land,at,yaw,k,r,true);
   for(let j=0;j<9;j++){
     const x=bloom(6.379,38.193);
     orchids(at(x*k,x>16?11.654:15.354,x>16?3.196:8.612),yaw,bloom(1.729,3.631));
   }
   // Creepers spill over the edges in uneven packets with stray long runners.
   for(let j=0;j<93;j++){
     const x=r(3.48,62);
     const p=at(k*x,x>16.466?12.992:15.908,x>16.466?3.441:9.041);
     const h=x<7?2.2:r(2.034,10.669);
     if(j%4===0)spray('fern',place(p,0,-1.35,0),4,3,yaw,.938,1);
     drape(p,yaw,h,r(.29,1.679));
   }
   const b=new Shape();
   for(let i=0;i<8;i++){
     const x=i<3?10.887:17.48+i*4.78;
     const p=at(k*x,17.42,r(7.7,10.1)),q=at(k*(x+r(6,18)),13.782,3.061);
     festoon(b,land,p,q,r(2.76,11.117),r);
   }
   b.mesh(land.view.surface,land.ground);
   flush();yield;
 }
 // Some fallen architraves are still held up by their roots.
 for(const k of [-1,1]){
   const b=new Shape();
   for(const {k:side,at,yaw,roof} of land.pillars){
     if(k!==side)continue;
     const height=roof?11.578:9.547;
     const base=at(0,0,0);
     if(bloom()<.695)orchids(at(-k*1.567,height-.387,.91),yaw,bloom(1.92,3.04));
     if(bloom()<.572)orchids(at(-k*1.163,1.209,1.21),yaw,bloom(1.723,3.152));
     for(let j=0;j<13;j++){
       const x=r(-1.4,1.4),z=roof?r(-3.27,3.27):r(-1.344,1.344);
       if(j%3===0)spray(j%2?'fern':'arum',at(x,height-.741,z),r(2,4.4),r(1.6,4.19),yaw,r(.714,.911),.3);
       drape(at((roof?-2.094:-1.594)*k,height,z),yaw+k*1.21,r(2.7,10.34),r(.218,1.2));
     }
     for(let j=0;j<4;j++){
       const a=r(0,TAU),stem=[];
       const h=1.015+.063*sin(j*1.251);
       for(let l=0;l<11;l++){
         const u=a+l*.456;
       const corner=1/Math.max(abs(sin(u)),abs(cos(u)));
       const d=(l===0?.83:l<=2||l>8?1.847:1.188*corner)*h;
         stem.push(at(d*sin(u),height-(height+2.073)*l*.1,d*cos(u)));
       }
       bough(b,stem,stem.map((q,i)=>.234-.013*i),j%2?0x846c48:0x505725,6,2);
       spray('arum',place(base,r(-1,1),-.766,r(-1,1)),4,3.937,yaw+r(-1,1),.977,.5);
     }
   }
   b.mesh(land.view.surface,land.ground);
   flush();yield;
 }
 // The figs between courts have grown into a vaulted roof of living wood.
 for(const [s,side] of [[161,-1],[181,1],[225,-1],[245,1],[259,-1],[266,1],[408,-1]]){
   const {at,yaw}=site(land,s,0,0),b=new Shape();
   const p=(x,y,z)=>at(x*side,y,z);
   const a=p(14,20,0),end=p(-16,21.7,2);
   const arch=[p(14,-3,0),p(12.28,7,2),p(13.2,14,0),a,p(9.8,18.3,-1),p(-.4,17.34,3),p(-9.7,18.32,1),end];
   bough(b,arch,[3.22,2.74,3.25,2.394,1.833,1.256,.768,.394],0x826340,14,4);
   for(let j=0;j<7;j++){
     const branch=arch.map((q,i)=>place(q,1.36*sin(j+i),1.93*cos(j+i),sin(j-i)*1.86));
     bough(b,branch,[.87,.73,.67,.48,.39,.351,.211,.106],0x927e4c,7);
   }
   for(let j=0;j<3;j++){
     const d=r(3.336,5.15);
     festoon(b,land,place(a,0,0,j),place(end,0,r(0,5),j*2),d,r);
   }
   for(let j=0;j<8;j++){
     const x=bloom(-12.8,12.8);
     orchids(p(x,17.36+x*x*.012,3.1),yaw,bloom(1.623,3.2));
   }
   for(let j=-21;j<=21;j++){
     const u=j*.646;
     let h=abs(u)>7.84?r(3.832,14.53):r(1.692,5.51);
     const q=p(u,17.63+u*u*.012,r(1.927,4.119));
     if((s===181||s===245)&&abs(u)<10.4)h=Math.min(h,1.849);
     drape(q,yaw,h,r(.212,1.27));
     if(j%3===0)crown(land,place(q,0,4,0),8.2,r,false);
   }
   b.mesh(land.view.surface,land.ground);
   flush();yield;
 }
}

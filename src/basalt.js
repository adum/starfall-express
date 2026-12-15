import {v,axisY,TAU,PI,sin,cos,clamp,max,min,lerp,place,blend,tint,rng,hash} from './math.js';

export const coal=0x172434,basalt=0x253546,slate=0x43465a,grey=0x5a5c64,stone=0x70685f;
export const turf=0x64712b,moss=0x929438,fern=0x879636,peat=0x4b4c31,umber=0x594136;
const bands=[basalt,slate,0x31343d,0x625659,0x363943,0x4a4851,0x43494b];
const cap=[0x667923,0x848c30,0x688338,0x898a33,0x9d922e,0x797831];

// Split columns with a dark, battered foot. A few resistant beds project
// beyond the joint line. Top and fracture always share the same vertices.
export function column(b,p,X,Z,H,r,{lean=0,aft=0,lawn=false,spike=0,rough=1,tilt=0,dry=false,lod=false}={}){
 const count=r.int(lod?5:6,lod?7:9);
 const stone=r.pick(bands),top=r.pick(cap),phi=r(.04,1.35);
 const d=r(-.146,.136),u=r(-.173,.193);
 const span=Array.from({length:count},(_,j)=>{
   const a=phi+j*TAU/count+r(-.092,.094);
   const x=cos(a),z=sin(a);
   return [x,z,r(-.127,.119)*rough,clamp((tilt*x+x*d+z*u+r(-.057,.057))*rough,-.262,.33),r(-.114,.124),r(-.044,.082)];
 });
 const section=(y,radius,shape=0,offset=0,noise=0,over=0)=>span.map(([x,z,e,k,m,h])=>{
   const l=y+offset*k+m*noise+over*h;
   const w=radius+e+shape*m;
   return place(p,l*lean+x*w*X,l*H,l*aft+z*w*Z);
 });
 let layers,cols;
 if(spike){
   const h=spike;
   layers=[section(-.48,1.427),section(.143,1.074,.339,0,.933),section(.681,.978-.406*h,.618,.661,.424),
     section(.898,1.02-.782*h,.66,.54,.22),section(1.071,1-.852*h,.428,.412)];
   cols=[coal,basalt,stone,blend(stone,grey,.221),grey];
 }else{
   const mid=r(.339,.691);
   const delta=r(.674,.979);
   layers=[section(-.456,1.267),section(.031,1.102,.122,0,.721),section(mid,delta,.494,.151,1),
     section(.937,delta*.934,.52,.97),section(1.0,delta*.817,.389,1)];
   cols=[coal,dry?basalt:0x142536,stone,blend(stone,grey,.191),stone];
   if(lod){
     layers.splice(1,1);cols.splice(1,1);
   }
 }
 for(let i=0;i<count;i++){
   const j=(i+1)%count,k=r(.526,1.091);
   for(let m=1;m<layers.length;m++){
     const A=layers[m-1],B=layers[m];
     const c=tint(cols[m-1],k),next=tint(cols[m],k);
     b.quad(A[i],A[j],B[j],B[i],c,.36,null,next);
     if(!lod&&m===layers.length-2&&r()>.33){
       const edge=lerp(B[i],B[j],r(.024,.122)),low=lerp(A[i],B[i],r(.05,.63));
       const extrusion=lerp(B[i],low,.021);extrusion.x-=.017;
       b.tri(edge,extrusion,low,tint(next,r(.29,.62)),.523);
     }
   }
 }
 let brim=layers.at(-1);
 if(lawn){
   const wide=brim.map(q=>place(p,(q.x-p.x)*1.121,q.y-p.y+.045*H,(q.z-p.z)*1.121));
   const lip=wide.map(q=>place(q,0,min(.435,.041*H),0));
   const topEdge=lip.map(q=>lerp(q,v(p.x+lean,q.y+.156*H,p.z+aft),.239));
   b.band(brim,wide,umber,.17,true,null,null,peat);
   b.band(wide,lip,peat,.133,true,null,null,top);
   b.band(lip,topEdge,top,.121,true,null,null,moss);
   b.cap(topEdge,tint(top,1.142),.078,false,axisY);
 }else b.cap(brim,tint(stone,1.14),.234,false,axisY);
 return brim;
}
// Clip outwards in world space, allowing for the most oblique rail bends.
export function reserve(b,route,sign,inner,first=0){
 for(let j=first;j<b.pos.length;j+=3){
   const a=route.atZ(b.pos[j+2]);
   const edge=typeof inner==='function'?inner(a.s,b.pos[j+1]-a.y):inner;
   const excess=(b.pos[j]-a.x)*sign-edge;
   if(excess<1.31)b.pos[j]=a.x+sign*(edge+max(0,excess+1.31)**2/5.24);
 }
}

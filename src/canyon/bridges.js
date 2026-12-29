import {axisY,hash,min,place,rng,tint,v} from '../math.js';
import {Shape} from '../shape.js';
import {lakeLayer} from '../mountain/light.js';
import {spans} from './valley.js';

const iron=0x403536,web=0x624438,rust=0x914e35,oxide=0xb27250,rim=0x875339,
      concrete=0x8f806d,sand=0xb29778,dark=0x392d28;
const sides=[-1,1];
function footing(b,f,x,top,base,w,z){
 const p=f.xyz(x,top);
 const h=top-base;
 const block=(y,w,h,z,c)=>b.box(place(p,0,y,0),f.r.clone().multiplyScalar(w*.5),
   v(0,h*.5,0),f.r.clone().cross(axisY).multiplyScalar(z*.5),c);
 block(-h*.5-.34,w,h,z,concrete);
 block(-h+.29,w+.79,1.28,z+.65,0x755348);
 block(-.52,w+.34,.37,z+.3,sand);
 block(-.19,w*.8,.38,z*.8,iron);
}

function roadbed(b,f,q,metal,r,s){
 if(metal){
   // Deck girders, separate wheel guards and an inspection catwalk.
   for(const k of sides){
     const x=k*1.328;
     b.bar(f.xyz(x,-1),q.xyz(x,-1),.23,1.19,web,.24);
     for(const y of [-1.57,-.49])b.bar(f.xyz(x,y),q.xyz(x,y),.44,.128,rim,.31);
     b.bar(f.xyz(k*.647,-.13),q.xyz(k*.647,-.13),.102,.154,0x63504a,.44);
     b.bar(f.xyz(k*1.626,-.208),q.xyz(k*1.626,-.208),.148,.158,dark,.16);
     b.bar(f.xyz(k*2.153,-.383),q.xyz(k*2.153,-.383),.805,.121,tint(0x84654c,r(.74,1.09)));
     b.bar(f.xyz(k*2.509,-.32),f.xyz(k*2.509,.79),.057,.058,rim,.28);
     for(let y of [.23,.79])b.bar(f.xyz(k*2.509,y),q.xyz(k*2.509,y),.065,.051,0xac8460,.35);
     b.bar(f.xyz(x,-1.37),f.xyz(k*2.458,-.56),.095,.098,rust,.18);
   }
   b.bar(f.xyz(-2.581,-.538),f.xyz(2.581,-.538),.16,.208,iron,.32);
   b.bar(f.xyz(-1.38,-1.43),q.xyz(1.38,-1.43),.096,.08,iron);
 }else{
   // A broken edge along both shoulders avoids a railway perched on
   // two perfect strips above the ground.
   for(const k of sides){
     const low=(u,i)=>u.xyz(k*(2.58+.43*hash(i,k,179)),-.971);
     const lip=u=>u.xyz(k*1.8,-.392);
     b.quad(lip(f),lip(q),low(q,s+2),low(f,s),tint(0x796355,r(.91,1.07)),0,null,0x7c5b4b);
   }
   b.quad(f.xyz(-1.80,-.391),f.xyz(1.80,-.391),q.xyz(1.80,-.391),q.xyz(-1.80,-.391),tint(0x675952,r(.94,1.06)));
 }
}

// Twin parabolic ribs with pinned shoes. Spandrel columns land on
// the panel points of each arch.
function arch(b,piers,route,from,to){
 const a=from+12,z=to-12;
 const panel=k=>route.frame(a+(z-a)*k/16);
 const chord=k=>-3.41-14.66*((k-8)/8)**2;
 const rib=(i,sign,y=0)=>panel(i).xyz(sign*1.946,chord(i)+y);
 for(const k of sides){
   for(const i of [0,16])footing(piers,panel(i),k*1.946,chord(i)-1.81,-27.5,2.47,4.92);
   for(let i=0;i<=16;i++){
     const node=rib(i,k),low=rib(i,k,-1.94),top=panel(i).xyz(k*1.328,-1.54);
     b.bar(node,low,.21,.21,rust,.24);
     b.bar(node,top,.34,.288,web,.22);
     b.bar(place(node,0,-.184,0),place(node,0,.23,0),.59,.54,oxide,.26);
     if(i%2===0)b.bar(node,panel(i).xyz(-k*1.328,-1.46),.127,.13,rust);
     if(i===16)continue;
     for(let dy of [0,-1.94]){
       const p=rib(i,k,dy),q=rib(i+1,k,dy);
       b.bar(p,q,.369,.477,iron,.39);
       b.bar(place(p,0,.212,0),place(q,0,.212,0),.486,.099,rust,.28);
     }
     b.bar(node,rib(i+1,k,-1.94),.181,.18,rust,.21);
     b.bar(low,rib(i+1,k),.144,.148,web,.29);
     b.bar(node,rib(i+1,-k),.16,.12,web);
     if(i===7||i===8)continue;
     b.bar(i<8?node:top,i<8?panel(i+1).xyz(k*1.328,-1.57):rib(i+1,k),.19,.172,rust);
   }
 }
 for(let i=0;i<=16;i++)b.bar(rib(i,-1,-1.94),rib(i,1,-1.94),.197,.177,iron);
 for(const s of [a,z]){
   const left=route.frame(s-6),right=route.frame(s+6);
   for(let k of sides){
     b.bar(left.xyz(k*1.328,-1.55),right.xyz(k*1.328,-1.55),.46,.61,web);
     footing(piers,route.frame(s===a?from+3:to-3),k*1.328,-1.78,-7.2,2.45,5.77);
   }
 }
}

function tower(b,piers,land,mid){
 const {route,elevation}=land,f=route.frame(mid);
 const ground=Math.max(-29,Math.min(-14,elevation(f.p.x,-f.p.z)-f.p.y+.9));
 const corners=(side,end,i)=>{
   const span=1-i/5;
   return f.xyz(side*(1.65+1.28*span),-1.44+(ground+1.44)*span,end*(2.45+1.18*span));
 };
 for(const k of sides)for(const j of sides){
   const low=corners(k,j,0),upper=corners(k,j,5);
   const y=elevation(low.x,-low.z);
   footing(piers,route.frame(mid+j*3.63),k*2.93,ground,min(y-f.p.y-1,ground-3.44),2.31,2.48);
   b.bar(low,upper,.38,.41,iron,.29);
   for(let i=0;i<5;i++){
     const p=corners(k,j,i),next=corners(k,-j,i+1),q=corners(-k,j,i+1);
     b.bar(p,next,.143,.132,web,.32);b.bar(p,q,.134,.138,web,.32);
     if(k>0)b.bar(p,corners(-k,j,i),.174,.191,rim);
     if(j>0)b.bar(p,corners(k,-j,i),.174,.198,rust);
   }
 }
}

function trestle(b,piers,land,from,to){
 const {route}=land;
 const core=from+18,run=to-core-18;
 for(const s of [core,core+run])tower(b,piers,land,s);
 for(const side of sides){
   const truss=(s,y=0)=>route.frame(s).xyz(side*1.55,y-1.32);
   for(let i=0;i<10;i++){
     const s=core+i*run/10,end=s+run/10;
     const a=truss(s),c=truss(end),d=truss(s,-5.2),e=truss(end,-5.2);
     b.bar(a,c,.411,.496,rust,.21);
     b.bar(d,e,.374,.365,web,.28);
     b.bar(a,d,.279,.25,iron,.3);
     b.bar(i<5?a:d,i<5?e:c,.319,.269,rim,.28);
     b.bar(d,route.frame(end).xyz(-side*1.55,-6.52),.167,.16,iron);
     b.bar(d,route.frame(s).xyz(-side*1.55,-6.52),.264,.223,rust);
   }
   b.bar(truss(core+run),truss(core+run,-5.2),.32,.297,iron);
   for(const s of [from+2,to-2])footing(piers,route.frame(s),side*1.33,-1.48,-6.9,2.5,4.5);
 }
}

export function* crossings(land){
 const {route,ground,view}=land,random=rng(516);
 const piers=new Shape();
 for(const [a,z,metal] of [[-138,spans[0][0],false],[...spans[0],true],
   [spans[0][1],spans[1][0],false],[...spans[1],true],[spans[1][1],462,false]]){
   const b=new Shape();
   for(let s=a;s<z;s+=2){
     roadbed(b,route.frame(s),route.frame(s+2),metal,random,s);
   }
   b.mesh(metal?view.surface:view.canyonFX.masonry,ground);
   yield;
 }
 const span=new Shape(),truss=new Shape();
 arch(span,piers,route,...spans[0]);
 span.mesh(view.surface,ground).layers.enable(lakeLayer);
 yield;
 trestle(truss,piers,land,...spans[1]);
 truss.mesh(view.surface,ground).layers.enable(lakeLayer);
 piers.mesh(view.canyonFX.masonry,ground);
}

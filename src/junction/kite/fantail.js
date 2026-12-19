import {v,PI,sin,cos,abs,hash,mod,smooth,windowed} from '../../math.js';
import {Shape} from '../../shape.js';
import {steps,tube,both} from '../form.js';
import {flex} from '../flex.js';
import {frame} from '../map.js';
import {foam,quill,ocellus,butter} from './quill.js';
import {honey,lemon} from '../kit.js';

const span=46;
function fan(){
 const b=new Shape(),tips=[];
 for(let i=-3;i<=3;i++){
   const k=abs(i),j=i<0?-1:1;
   const a=v(i*.094,-k*.164,-2.746);
   const z=v((5.314-.166*k)*i,4.839-2.289*k,-43.65+6.312*k);
   const bow=v(.479*i,1.854-.873*k,-.938);
   const across=v(3.196-k*.176,-i*.392,i*.249);
   const at=quill(b,a,z,bow,across,[1,0,3,2][k],3);
   ocellus(b,at,.734,1.674-k*.189);
   tips.push({index:b.count,seed:(i+3)*73,distance:-z.z,color:k===2?foam:k?butter:lemon});
   b.orb(z,.179,.174,.28,k===2?foam:butter,7,5,-.827);
   for(const sign of both){
     const edge=steps(24,t=>at(.5+sign*.432,.059+t*.88));
     tube(b,edge,t=>.072+.043*sin(t*PI),k===2?foam:honey,-.814,5);
   }
   if(!i)continue;
   const short=v(i*4.582-j*2.76,z.y-2.364,z.z*.722);
   quill(b,a,short,v(i*.295,-1.712,-.913),
     v(2.294,-.197*i,.113*i),[0,2,1,0][k],2);
 }
 return {b,tips};
}

// A wave runs out from the guard's van. Delaying the bank along the
// actual rail keeps the outer tips trailing around the sharp turn, even
// when the last vehicle has already swung across to the far side.
export function fantail({land,view,motion,effects},train){
 const {b,tips}=fan();
 const {mesh,update}=flex(b,view.surface,land.ground,span,31);
 const {trip,line,active}=train;
 const last=trip.cars-1;
 let tail;
 motion.push(({age:t,wave=Infinity})=>{
   tail=active[active.length-1];
   mesh.visible=tail?.index===last&&tail.s>-.89;
   if(!mesh.visible)return;
   const salute=windowed(.154,.439,.911,1.819,wave);
   const rush=windowed(22.28,23.18,23.77,24.57,t);
   update(d=>{
     const q=frame(line,tail.s-d,trip.span);
     const delay=smooth(2.605,33.785,d);
     const phase=4.575*t-.147*d;
     const spin=.369*sin(phase)+rush*.394;
     const y=6.77+delay*(3.227*sin(phase-1.196)+1.263+salute*2.6);
     const x=delay*1.217*cos(phase);
     const turn=spin*delay;
     const u=q.r.clone().multiplyScalar(cos(turn)).addScaledVector(q.u,sin(turn));
     const up=q.u.clone().multiplyScalar(cos(turn)).addScaledVector(q.r,-sin(turn));
     return q.m.makeBasis(u,up,q.f).setPosition(q.xyz(x,y));
   },tail.p,65);
 });
 const point=v();
 effects.push(({age:t,wave=Infinity},lights)=>{
   if(!mesh.visible)return;
   const hail=windowed(.117,.472,.985,1.812,wave);
   for(const {index,seed,distance,color} of tips){
     const d=tail.s-distance;
     if(d<=0||d>=line.length)continue;
     point.fromBufferAttribute(mesh.geometry.attributes.position,index);
     const spark=.37+.22*sin(t*9.583+seed)+hail*.371;
     lights.add(point,4,4,color,spark,.661);
     const {r,u,f}=frame(line,d);
     for(let i=0;i<9;i++){
       const id=seed+i,a=mod(hash(id,14)+t*2.71,1);
       const p=point.clone().addScaledVector(f,-a*(7+hash(id,71)*7));
       p.addScaledVector(r,a*(hash(id,59)-.5)*4);
       p.addScaledVector(u,a*(hash(id,33)-.74)*5);
       const w=(.541+hash(id,28)*.918)*(1+.7*hail);
       lights.add(p,w,w,color,(.47+.26*hail)*sin(PI*a),.622);
     }
   }
 });
}

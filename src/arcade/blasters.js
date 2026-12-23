import {v,place,lerp,PI,TAU,sin,windowed} from '../math.js';
import {Shape} from '../shape.js';
import {white,gold,cyan,pink,cream} from './art.js';
import {sortie,gunAt} from './sortie.js';
import {fireTime} from './round.js';

function beam(color){
 const b=new Shape();
 b.block(v(0,0,.223),.467,.467,.446,color,-1);
 b.block(v(0,0,.52),.786,.786,.381,color,-1);
 b.block(v(0,0,.76),1.227,1.227,.339,color,-1);
 b.block(v(0,0,.953),.853,.853,.09,white,-1);
 return b;
}

export function launch(route,{hit,p,r=0},side){
 const start=fireTime(hit);
 const frame=sortie(route,start);
 const from=gunAt(frame,side);
 const to=p.clone().addScaledVector(from.clone().sub(p).normalize(),r);
 return {from,to,hit,start,side};
}

export function blasters(land,targets){
 const {cast,route,sprites}=land;
 const goldRay=cast.piece(beam(gold),22,false);
 const blueRay=cast.piece(beam(cyan),22,false);
 const shots=targets.flatMap((target,i)=>{
   const sides=target.pair?[-1,1]:[i%2?1:-1];
   return sides.map(k=>launch(route,target,k));
 });
 cast.callbacks.push(({age:t,wave})=>{
   if(t<14.433||t>22.591)return;
   for(const {to,from,start,hit,side} of shots){
     if(t<=start||t>=hit)continue;
     const dt=t-start,f=dt/(hit-start);
     const head=lerp(from,to,f);
     const tail=lerp(from,to,Math.max(0,f-.352));
     const big=wave>=0&&wave<1.93;
     const r=windowed(0,.05,.937,1,f)*(big?.716:.381);
     const ray=side<0?goldRay:blueRay;
     cast.span(ray,null,tail,head,r);
     sprites.put('spark',head,.247,0,1,side<0?cream:cyan);
     if(dt<.112){
       const p=gunAt(sortie(route,t),side);
       sprites.put('spark',p,.534*(1-dt/.112),0,1,white);
     }
     if(big){
       for(const a of [-1,1]){
         const point=g=>place(lerp(from,to,g),a*5.86*sin(g*PI),2.22*a*sin(g*TAU),0);
         const q=point(f);
         cast.span(side<0?blueRay:goldRay,null,point(Math.max(0,f-.162)),q,r*.86);
         sprites.put('spark',q,.241,0,1,pink);
       }
     }
   }
 });
}

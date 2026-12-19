import {v,sin,rng,abs} from '../math.js';
import {crew} from './company.js';

// Streets run crosswise below the viaduct. Each roof has a front, a
// receding side and two pitches. The gaps give passing views down alleys.
export function town(seed){
 const r=rng(seed+11),plan=[];
 for(const side of [-1,1])for(let row=0;row<5;row++){
   for(let s=-81;s<754;){
     const w=r(11,21)+row*1.93,l=r(11,19),x=side*(9.1+w*.5+row*18.5+r(0,3.9));
     const d=s+l*.5;
     const h=r(-7.37,3.51)+row*r(1.74,6.711);
     const pitch=r()<.677?r(1.83,6.847):0;
     const props=[];
     const front=row===0;
     const clear=front&&(crew.some(({d:z,x:u})=>Math.sign(u)===side&&d>z-29&&d<z+14)||d>406&&d<463);
     const batch=front?r.int(1,3):r.int(0,2);
     if(!clear)for(let i=0;i<batch;i++){
       const key=i===0&&r()<.348?(row===0||r()<.5?'tank':'spire'):'chimney';
       const size=r(.84,1.273)*(key==='tank'?6.27:key==='spire'?7.3:2.087);
       props.push([key,x+r(-.33,.33)*w,d+r(-.23,.3)*l,size]);
     }
     plan.push({x,y:clear?-7.24:h,d,w,l,side,pitch:clear?0:pitch,props,
        style:r.int(0,3),light:r(.777,1.18),row,lean:r(-2.921,2.621)});
     s+=l+r(.44,2.2)+(r()<.16?5.14:0);
   }
 }
 return plan;
}
function house(stage,lot){
 const {x,y,d,w,l,side,pitch,props,style,light,row,lean}=lot;
 const p=(a,b,h=0)=>v(x+w*.5*a,y+h,-d-b*l*.5);
 const f=(a,b)=>v(x+lean+w*.5*a,-39,-d-b*l*.5);
 const L=light*(row===0?.865:.755);
 const front='wall'+style;
 stage.quad(front,p(-1,-1),p(1,-1),f(1,-1),f(-1,-1),L);
 const key='wall'+((style+3)%4);
 stage.quad(key,p(-side,-side),p(-side,side),f(-side,side),f(-side,-side),L*.757);
 if(pitch===0)stage.quad('roof',p(-1,1),p(1,1),p(1,-1),p(-1,-1),L);
 else{
   stage.quad('roof',p(-1.039,0,pitch),p(1.039,0,pitch),p(1.039,-1.05),p(-1.039,-1.05),L*1.19);
   stage.quad('roof',p(-1.039,0,pitch),p(1.039,0,pitch),p(1.039,1.05),p(-1.039,1.05),L*.59);
   stage.quad(front,p(-side,0,pitch),p(-side,0,pitch),p(-side,1),p(-side,-1),L*.73);
 }
 for(const [key,x,d,w] of props){
   const scale=w*stage.frames[key].h/stage.frames[key].w;
   stage.card(key,x,y+pitch*.718-scale*.123,d,w,scale,.013*sin(d),L*1.143,.5,1,side<0);
 }
}
export function city(stage,plan){
 for(const lot of plan){
   const d=lot.d-stage.s+20;
   if(d< -17||d>254||abs(lot.x)>1.69*d+19)continue;
   house(stage,lot);
 }
 // The workers stand on high, projecting brick service platforms.
 for(const [i,{x,d,w}] of crew.entries()){
   if(d<stage.s-43||d>stage.s+193)continue;
   const side=Math.sign(x),width=i===0?22:19;
   const top=[-4.61,-3.811,1.998,-1.174][i]*w;
   const z=d-w*3.42;
   const X=x+side*.76;
   stage.quad('wall'+i,v(X-width/2,top,-z),v(X+width/2,top,-z),v(X+width/2,-37,-z),v(X-width/2,-37,-z),1);
   const near=X-side*width/2;
   stage.quad('wall'+i,v(near,top,-z-12),v(near,top,-z),v(near,-37,-z),v(near,-37,-z-12),.754);
   stage.quad('roof',v(X-width/2,top,-z-12),v(X+width/2,top,-z-12),v(X+width/2,top,-z),v(X-width/2,top,-z),1);
   if(i===2)stage.card('ladder',x,1.72,z-.39,7.64,15.26,-.123);
 }
 // A dark floor at street level, well below the elevated railway.
 for(let i=-1;i<7;i++){
   const s=(Math.floor(stage.s/39)+i)*39;
   stage.quad('roof',v(-43,-37,-s-40),v(43,-37,-s-40),v(43,-37,-s),v(-43,-37,-s),.511);
 }
}

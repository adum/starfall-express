import {v,axisY,TAU,cos,sin,mix,rng,place,tint} from './math.js';
import {Shape} from './shape.js';
import {onBank} from './snowfield.js';

// Snow-laden whorls bend down at the end of each bough. A dark strip
// of needles peeks out from under a second, much softer scalloped ring.
function spruce(variant,far,tile){
 const b=new Shape(),r=rng(3443*variant+882);
 const levels=far?(tile?4:5):r.int(6,8),size=r(.796,1.143),bend=r(.126,.711);
 const shade=r.pick([0x11334f,0x184664,0x145867,0x1a4a60,0x193955]);
 b.cyl(v(0,1.437,0),.271,5.592,0x28324a,7,.21,.134);
 for(let l=0;l<levels;l++){
   const u=l/levels,h=1.497+u*7.859;
   const w=(2.114-.821*u-1.124*u*u)*size*r(.86,1.09);
   const n=far?(tile?6:9):(tile?12:21);
   const t=TAU*r(),a=TAU*r();
   const lobes=[];
   for(let j=0;j<n;j++){
     let q=t+TAU*j/n;
     let extent=(j%3===0?.736:1)*r(.875,1.134);
     let y=(j%3===0?.024:-.178)+r(-.121,.12)+.167*cos(a+q);
     lobes.push({x:cos(q),z:-sin(q),y,extent,q});
   }
   const p=(x,y,z)=>v(-bend*(u+y*.1)**2+x,h+y,z+.116*sin(h));
   const branches=[
     [.128,.32,-.72,.721,0x091c35],
     [1,-.012,-.095,1.113,tint(shade,.723)],
     [.927,.21,.121,.931,shade],
     [.95,.164,.319,.792,0x75a3cb],
     [.865,.52,.724,.682,0xe2f5ff],
     [.531,.861,.848,.38,0xf5fbff],
     [.196,l===levels-1?1.291:1.313,.986,.12,0xe8f8ff]
   ];
   let prev=-1;
   for(let i=0;i<branches.length;i++){
     if(far&&(i===2||i===5&&tile))continue;
     const [radius,y,normal,jitter,color]=branches[i];
     let start=b.count;
     for(let j=0;j<n;j++){
       const {x,z,y:s,extent:e,q}=lobes[j];
       const wide=w*radius*mix(1,e,jitter);
       const pos=p(x*wide,y+s*jitter,z*wide);
       const face=v(x*(1-normal*.65),normal,z*(1-normal*.65)).normalize();
       b.vert(pos,face,tint(color,.932+.074*cos(q+1)),i<=2?.07:.114);
       if(prev!==-1){
         let k=(j+1)%n;
         b.idx.push(prev+j,prev+k,start+k,prev+j,start+k,start+j);
       }
     }
     prev=start;
   }
   const tip=b.vert(p(0,1.613,0),axisY,0xf4fcff,.138);
   for(let j=0;j<n;j++)b.idx.push(prev+j,prev+(j+1)%n,tip);
   if(!far&&!tile&&l<4)for(let j=1;j<n;j+=3){
     if(r()<.67)continue;
     const {x,z,y,extent:e}=lobes[j];
     const drop=p(x*w*e*.978,y+.171,z*w*e*.978);
     b.rod(drop,place(drop,-.018,-r(.218,.841),.018),.061,0x94c6e3,4,.59,.004,false,false);
   }
 }
 return b;
}

import {nearRefuge} from './drifts.js';
export function* forest(land){
 const r=rng(land.seed+7252);
 const plant=(s,x,k,far=false)=>{
   const n=r.int(0,far?3:5);
   if(s>136&&s<223&&x<0&&x>-28)x=-28+x*.19;
   const p=onBank(land,s,x,-.637*k);
   land.put((far?'linefir':'passfir')+n,()=>spruce(n,far,land.view.tile),p,v(k,k*r(.931,1.274),k),r(-1.727,1.658),r(.018,.121));
 };
 for(let k of [-1,1]){
   for(let [start,end] of [[-66,35],[53,133],[210,263],[323,407],[420,446]]){
     for(let j=start;j<end;j+=r(3,7)){
       const x=k*(k===1?r(20.721,47.613):r(16.144,37.827));
       for(let l=0;l<3;l++){
         let dist=x+k*r(-1.67,11.418);
         plant(j+r(-4,4),dist,r(.756,2.378),true);
       }
     }
     yield;
     for(let j=start;j<end;j+=r(4,11)){
       if(k===-1&&nearRefuge(j))continue;
       let x=k*(k===1?r(17.946,26.6):r(9.41,15.33));
       plant(j,x,r(.83,1.804));
       if(r()<.65)plant(j+r(1.2,3.582),x+k*r(-1.056,3.773),r(.458,1.014));
       if(k===-1&&r()<.786)plant(j+r(-2.7,1.5),-r(6.676,9.773),r(.453,.956));
     }
     yield;
   }
 }
 for(let [s,x,h] of [[-14,-8,1.19],[24,-9,1.37],[64,-6.9,.72],[74,-9.7,1.37],[80,-7.2,.617],
   [109,-6.78,.673],[113,-8.52,1.16],[147,-7,.66],[214,-8.8,.94],[221,-13,1.26],[251,-7.53,.6],
   [256,-9.57,1.21],[279,-7.36,.81],[287,-10.7,1.39],[329,-7.91,.79],[345,-6.51,.634],
   [351,-9.56,1.49],[387,-7.76,.884],[393,-9.15,1.19],[406,-6.67,.54],[410,-9.72,1.06]]){
   plant(s,x,h);
 }
}

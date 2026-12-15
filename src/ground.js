import {T,v,axisY,axisX,axisZ,sin,cos,TAU,PI,sqrt,abs,max,min,mix,clamp,smooth,lerp,place,blend,tint,rng,hash,noise,fbm,cross,dir,floor,ceil} from './math.js';
import {Shape} from './shape.js';
export class Soil {
 constructor(land,profile,colors){
   this.land=land;this.profile=profile;this.colors=colors;this.seed=land.seed;
 }
 height(x,z){
   let {x:cx,y:h,s}=this.land.route.atZ(z);
   const d=abs(x-cx)*.84+max(0,-s-28,s-460)*.85;
   let result=this.profile(x,z,d,s,this.seed);
   // Cut shallow banks for the viaduct. The rock face can never hide the camera.
   let ceiling=clamp(h,-1.9,1.8)-.782+max(0,d-4.7)*.36+max(0,d-17)*1.34;
   return min(ceiling,result);
 }
 spot(x,z){
   return v(x,this.height(x,z),z);
 }
 *build(spacing=3.42,width=328){
   const cols=ceil(width/spacing),rows=16,land=this.land;
   for(let j=-3;j<ceil(860/(spacing*rows));j++){
     let b=new Shape();
     for(let k=0;k<=rows;k++){
       for(let l=-cols;l<=cols;l++){
         let u=j*rows+k;
         let x=spacing*(l+.55*(hash(l,u,11)-.5)),z=spacing*(-u+.55*(hash(u,l,18)-.5));
         let y=this.height(x,z),color=this.colors(x,y,z,this.seed);
         let q=b.vert(v(x,y,z),axisY,color);
         if(k>0&&l>-cols){
           const a=q-2*cols-2,c=a+1,d=q-1;
           if(hash(k,l,7)>.5)b.idx.push(a,c,q,a,q,d);
           else b.idx.push(a,c,d,c,q,d);
         }
       }
     }
     let geo=b.geometry();geo.computeVertexNormals();
     land.ground.add(new T.Mesh(geo,land.view.terrain));
     yield;
   }
 }
}
export function scatter(land,soil,first,last,spacing,near,far,fn){
 const r=land.rand;
 for(let s=first;s<last;s+=r(spacing*.59,spacing*1.51)){
   const sign=r.sign(),offset=sign*r(near,far),pt=land.route.frame(s).xyz(offset);
   let d=land.clear(pt.x,pt.z);
   if(d<near*.76)continue;
   const p=soil.spot(pt.x,pt.z);
   fn(p,s,sign,d);
 }
}

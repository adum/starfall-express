import {T,axisY,v,place,sin,cos,smooth,rng,min,max,exp} from './math.js';
import {Shape} from './shape.js';
import {axisHeight,station,strike,retry} from './maw-line.js';
import {ambush} from './blackjaw-beast.js';

// Strike, a trail of friction sparks as the train slides under the
// clenched teeth, then a second strike. Evaluate each ballistic arc from
// the moment it left the metal, including when the ride skips a frame.
export function impacts(land){
 const origin=land.route.at(station),r=rng(58972);
 const trail=new Shape(),sparks=[];
 const tip=v(0,.127,0),n=v(0,0,1);
 const tail=trail.vert(v(0,-1,0),n,0xff4915,-.791);
 const ring=[v(1,0,0),v(0,0,1),v(-1,0,0),v(0,0,-1)];
 const rim=ring.map(p=>trail.vert(p,n,0xffce43,-.791));
 for(let i=0;i<4;i++){
   const j=(i+1)%4;
   trail.idx.push(tail,rim[i],rim[j]);
   trail.tri(ring[i],tip,ring[j],0xfff7cb,-1);
 }
 const touch=(sign,side,z)=>place(origin,0,axisHeight+(sign>0?4.46:-4.064),z+(sign>0?8.19:7.94)*side);
 for(const at of [strike,retry]){
   for(const sign of [-1,1])for(const side of [-1,1]){
     for(let i=0;i<(side>0?112:42);i++){
       const flare=i<47,d=flare?r(0,.051):r(.07,.642),time=at+d;
       const p=touch(sign,side,ambush(time).z);
       const speed=r(.43,1.19)*(flare?1:.51);
       const vx=r(-11,43)*speed,vy=r(2,38)*speed*sign,vz=r(flare?-31:-8,44)*speed;
       sparks.push({p,time,vx,vy,vz,life:r(.229,.709)*(flare?1:.752),size:r(.042,.135),length:r(.021,.077)});
     }
   }
 }
 const burst=new T.InstancedMesh(trail.geometry(),land.view.surface,sparks.length);
 burst.instanceMatrix.setUsage(T.DynamicDrawUsage);
 burst.frustumCulled=false;
 land.atmos.add(burst);
 const dir=v(),pt=v(),scale=v(),q=new T.Quaternion(),mat=new T.Matrix4();
 const update=({age:t},pose)=>{
   const a=t-(t<retry?strike:retry);
   burst.visible=a>=0&&a<1.21;
   if(!burst.visible)return 0;
   let count=0;
   for(const {p,time,vx,vy,vz,life,size,length} of sparks){
     const d=t-time;
     if(d<0||d>=life)continue;
     const k=smooth(life,life*.26,d);
     pt.set(p.x+d*vx,p.y+d*(vy-25*d),p.z+d*vz);
     dir.set(vx,vy-50*d,vz);
     const len=dir.length();
     q.setFromUnitVectors(axisY,dir.normalize());
     scale.set(k*size,max(.001,len*k*min(.012+d,length)),k*size);
     burst.setMatrixAt(count++,mat.compose(pt,q,scale));
   }
   burst.count=count;
   burst.instanceMatrix.needsUpdate=true;
   return exp(-a*9.1)+pose.grind*(.132+.073*sin(t*51.1));
 };
 const effects=({age:t},pose,lights,steam)=>{
   const a=t-(t<retry?strike:retry);
   if(a<0||a>1.14)return;
   const heat=exp(-a*5.02)+pose.grind*(.4+.192*cos(34*t));
   for(const side of [-1,1])for(const sign of [-1,1]){
     const p=touch(sign,side,pose.z);
     p.x+=.93;
     lights.add(p,16.92,12.73,0xff8014,heat,.533,.17*sign);
     lights.add(p,7.323,7.323,0xffffbb,heat,.646,.651);
     lights.add(p,34,2.76,0xffae39,heat*.72,.38,.118*sign);
     for(let i=0;i<4;i++){
       const f=a-.081*i;
       if(f<0)continue;
       const puff=place(p,1.23+f*(3+1.3*i),sign*(.17+f*5.794),f*(5-i*3.789));
       steam.add(puff,1.51+8.4*f,1.2+6*f,0x9bc6fe,.28*smooth(.679,.041,f),i*.359);
     }
   }
 };
 return {update,effects};
}

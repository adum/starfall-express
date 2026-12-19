import {v,rng,turn,place,TAU,cos,sin,tint} from '../math.js';
import {Shape} from '../shape.js';
import {site,oak,cedar,hawser,iron,brass,wick,rope,sagPoint} from './kit.js';

export function mooring(b,p,top=1){
 const at=y=>place(p,0,y,0);
 b.rod(at(-4.15),at(top),.247,oak,9,.27,.193);
 for(const y of [-.493,top-.17])b.rod(at(y-.133),at(y+.101),.247,iron,9,.64);
 for(let j=0;j<3;j++){
   const y=top-.295-j*.072;
   b.rod(at(y),at(y+.052),.214,hawser,9,.27,.229);
 }
 b.cyl(at(top),.181,.034,cedar,9,.27);
}
export function pier(land,s,x,y,w,d,angle=0,rails=true){
 const b=new Shape(),r=rng(s*481+x*362);
 const {at,yaw}=site(land,s,x,y,angle);
 const n=Math.ceil(d/.758),l=d/n;
 for(let j=0;j<n;j++){
   const z=(j+.5)*l-d/2;
   b.block(at(r(-.085,.085),r(-.161,-.136),z),w+r(-.091,.207),.28,l-.037,tint(r.pick([oak,cedar,0x855e4a]),r(.88,1.09)),.318,yaw+r(-.003,.003));
   if(j%2)for(const k of [-1,1])b.cyl(at(k*(w/2-.617),-.01,z),.059,.084,iron,6,.66);
 }
 for(const k of [-1,1]){
   const edge=k*(w/2-.334),posts=Math.ceil(d/5.11);
   b.block(at(edge,-.414,0),.378,.35,d+.58,0x593227,.186,yaw);
   let prev;
   for(let j=0;j<=posts;j++){
     const z=(d-.47)*(j/posts-.5);
     const p=at(edge,0,z),behind=rails&&k*x>0;
     mooring(b,p,behind?1.5:r(.188,.448));
     if(j){
       b.bar(place(p,0,-2.26,0),place(prev,0,-.413,0),.181,.287,oak,.192);
       if(behind)rope(b,place(p,0,1.229,0),place(prev,0,1.229,0),.571,.076);
     }
     prev=p;
   }
 }
 return b.mesh(land.view.surface,land.ground);
}

export function lantern(b,p,r=1,c=wick){
 const at=(x,y,z)=>place(p,x*r,y*r,z*r);
 b.rod(at(0,-.586,0),at(0,-.331,0),.192*r,iron,7,.512,.351*r);
 b.orb(p,.317*r,.559*r,.317*r,c,8,6,-.946);
 b.rod(at(0,.318,0),at(0,.557,0),.417*r,brass,8,.56,.175*r);
 for(let j=0;j<4;j++){
   const a=TAU*j/4;
   b.rod(at(.33*cos(a),-.355,.33*sin(a)),at(.33*cos(a),.385,.33*sin(a)),.033*r,iron,4,.473);
 }
 b.rod(at(0,.536,0),at(0,.776,0),.063*r,iron,6);
}
export function festoon(b,a,d,sag,count,color=wick,size=1){
 rope(b,a,d,sag,.049*size,0x815331,2*count+2);
 for(let i=0;i<count;i++){
   const p=sagPoint(a,d,sag,(i+.5)/count);
   lantern(b,place(p,0,-.746*size,0),size,color);
 }
}

export function footbridge(land,a,d,sag,width){
 const b=new Shape(),n=Math.ceil(a.distanceTo(d)/.913);
 const theta=Math.atan2(a.x-d.x,a.z-d.z);
 const point=(t,k,y)=>sagPoint(a,d,sag,t).add(turn(v(k*width*.437,y,0),theta));
 for(let j=0;j<=n;j++){
   const p=point(j/n,0,0);
   const q=point((j+1)/n,0,0);
   if(j<n)b.bar(p,q,width,.189,j%2?oak:cedar,.17);
   for(const k of [-1,1]){
     const a=point(j/n,k,1.511);
     if(j%3===1&&j<n-1)b.rod(point(j/n,k,-.312),a,.091,hawser,6,.21);
     if(j<n){
       b.rod(a,point((j+1)/n,k,1.511),.096,hawser,6);
       b.bar(point(j/n,k,-.19),point((j+1)/n,k,-.19),.237,.311,oak);
     }
   }
 }
 b.mesh(land.view.surface,land.ground);
}

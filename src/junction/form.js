import {T,v,axisX,axisY,PI,TAU,sin,cos,min,max,dir,cross,place,round,lerp,blend} from '../math.js';
import {Shape} from '../shape.js';

export const both=[-1,1];
export const point=(x,y,d)=>v(x,y,-d);

// Cubic with control points in model space. The same curve can carry a
// stiff structural edge, an illuminated line and the rail it supports.
export function arc(a,b,c,d){
 return t=>{
   const q=1-t;
   return a.clone().multiplyScalar(q*q*q)
     .addScaledVector(b,3*q*q*t).addScaledVector(c,3*q*t*t).addScaledVector(d,t*t*t);
 };
}
export const steps=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
export const density=n=>Shape.tile&&n>7?max(6,round(n*.66)):n;

// Sweep a list of [height, radius, colour, finish] around a vertical
// axis. Adjacent rings share their position; each strip has its own
// sloping normals and can turn sharply at the lip.
export function lathe(b,p,profile,n=24,a=0,z=TAU){
 n=density(n);
 const radial=steps(n,t=>{
   const q=a+t*(z-a);
   return v(sin(q),0,cos(q));
 });
 let prev;
 for(let i=0;i<profile.length;i++){
   const [y,r,c,f=.4]=profile[i];
   const row=radial.map(q=>place(p,q.x*r,y,q.z*r));
   if(i){
     const [h,k]=profile[i-1];
     const normal=radial.map(q=>v((y-h)*q.x,k-r,(y-h)*q.z).normalize());
     b.band(prev,row,c,f,false,normal,normal);
   }
   prev=row;
 }
}

// Smooth two-parameter surface. Neighbouring sections share both positions
// and normals, even across the join of a revolving or tubular section.
export function skin(b,cols,rows,at,color,finish=.34,loop=false){
 const stride=loop?cols:cols+1;
 const level=j=>Array.from({length:stride},(_,i)=>at(i/cols,j/rows));
 let before,here=level(0);
 const paint=typeof color==='function';
 const across=v(),along=v(),normal=v();
 for(let j=0;j<=rows;j++){
   const next=j<rows?level(j+1):here;
   for(let i=0;i<stride;i++){
     const m=i?i-1:loop?cols-1:0,n=i+1<stride?i+1:loop?0:i;
     across.subVectors(here[n],here[m]);
     along.subVectors(next[i],(before||here)[i]);
     normal.crossVectors(across,along);
     if(normal.lengthSq()<1e-17){
       const adjacent=j?before:next;
       normal.crossVectors(across.subVectors(adjacent[n],adjacent[m]),along);
     }
     normal.normalize();
     const c=paint?color(i/cols,j/rows,here[i]):color;
     const k=b.vert(here[i],normal,c,finish);
     if(j&&n!==i){
       const x=k-i+n;
       b.idx.push(k-stride,x-stride,x,k-stride,x,k);
     }
   }
   before=here;here=next;
 }
}

// A cupped leaf or fin. Both the central spine and the two rims taper
// into a common tip. The spine can be picked out in a different colour.
export function leaf(b,root,tip,bend,span,a,c,finish=.44,segments=7){
 const at=(u,t)=>{
   const k=Math.max(.0005,sin(PI*t)),q=2*u-1;
   return lerp(root,tip,t).addScaledVector(bend,k*(1-.361*q*q))
     .addScaledVector(span,Math.pow(k,.658)*q);
 };
 skin(b,4,segments,at,(u,t)=>blend(a,c,t*.779+.221*Math.abs(u*2-1)),finish);
 return t=>at(.5,t);
}

// Parallel transport avoids the jump in the cross-section of a curved
// hose when its centreline becomes vertical. Radii can taper to a tip.
export function tube(b,path,r,color,finish=.41,sides=8,cap=false){
 const n=path.length-1,m=density(sides);
 let side,up,previous;
 for(let j=0;j<=n;j++){
   const p=path[j],f=dir(path[max(0,j-1)],path[min(n,j+1)]);
   if(!j)side=cross(Math.abs(f.y)<.89?axisY:axisX,f).normalize();
   up=cross(f,side).normalize();
   side=cross(up,f);
   const radius=typeof r==='function'?r(j/n):r;
   const row=cap&&(!j||j===n)?[]:null,start=b.count;
   for(let i=0;i<m;i++){
     const a=TAU*i/m;
     const radial=v().addScaledVector(side,cos(a)).addScaledVector(up,sin(a));
     const q=p.clone().addScaledVector(radial,radius);
     b.vert(q,radial,color,finish);
     row?.push(q);
     if(j){
       const k=(i+1)%m;
       b.idx.push(previous+i,previous+k,start+k,previous+i,start+k,start+i);
     }
   }
   previous=start;
   if(cap&&j===0)b.cap(row,color,finish,true,f.clone().negate());
   if(cap&&j===n)b.cap(row,color,finish,false,f);
 }
}

export function roundRect(x,y,w,h,r,n=4){
 const path=[];
 r=min(w*.4999,h*.4999,r);
 for(let j=0;j<4;j++){
   const u=x+(j===0||j===3?1:-1)*(w*.5-r);
   const v=y+(j<2?1:-1)*(h*.5-r);
   for(let i=0;i<=n;i++){
     const a=(j+i/n)*PI*.5;
     path.push([u+r*cos(a),v+r*sin(a)]);
   }
 }
 return path;
}

// A layered plate in any orientation. Its outline is given in the two
// coordinates of the face, the last coordinate is depth towards the eye.
export function plate(b,at,outline,depth,c,finish=.39,edge=c){
 const front=outline.map(([x,y])=>at(x,y,0));
 b.cap(front,c,finish);
 if(!depth)return;
 const back=outline.map(([x,y])=>at(x,y,-depth));
 b.band(back,front,edge,finish);b.cap(back,edge,finish,true);
}
export function tile(b,p,w,h,depth,r,c,finish=.34,yaw=0,n=4){
 const x=cos(yaw),z=sin(yaw);
 plate(b,(dx,dy,d)=>place(p,x*dx+z*d,dy,x*d-z*dx),roundRect(0,0,w,h,r,n),depth,c,finish);
}

// A slab on the horizontal plane, described by the changing inset of
// its edge from bottom to top. Recessed strips can share the same seam.
export function terrace(b,p,w,l,r,profile,n=6){
 let last;
 for(const [height,inset,c,f=.43] of profile){
   const row=roundRect(0,0,w-inset*2,l-inset*2,max(.013,r-inset),n)
     .map(([x,z])=>place(p,x,height,-z));
   if(!last)b.cap(row,c,f,true);else b.band(last,row,c,f);
   last=row;
 }
 const [,,top,finish]=profile[profile.length-1];
 b.cap(last,top,finish??.43,false,axisY);
}

// Rigid subassemblies can be tilted and mirrored across a centreline.
// Apply the normal transform too, including for non-uniform scaling.
export function join(b,part,m){
 const base=b.count,temp=v();
 const normal=new T.Matrix3().getNormalMatrix(m);
 for(let i=0;i<part.pos.length;i+=3){
   temp.fromArray(part.pos,i).applyMatrix4(m);
   b.pos.push(temp.x,temp.y,temp.z);
   temp.fromArray(part.norm,i).applyMatrix3(normal).normalize();
   b.norm.push(temp.x,temp.y,temp.z);
 }
 for(const k of part.ink)b.ink.push(k);
 for(const k of part.idx)b.idx.push(k+base);
}

export function pose(p,yaw=0,pitch=0,roll=0,size=1){
 const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,yaw,roll,'YXZ'));
 if(size!==1)m.scale(typeof size==='number'?v(size,size,size):size);
 return m.setPosition(p);
}

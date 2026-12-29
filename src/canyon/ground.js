import {lakeLayer} from '../mountain/light.js';
import {T,clamp,max,min,mix,sqrt} from '../math.js';
import {decodeSurvey,reliefRow} from './valley.js';

// Subdivide only the views immediately alongside the train. Each new
// sample carries its fractional position in the original survey grid.
function refine(axis,count){
 const points=[],source=[];
 for(let i=0;i<axis.length-1;i++){
   const n=count(axis[i],i);
   for(let j=0;j<n;j++){
     points.push(mix(axis[i],axis[i+1],j/n));source.push(i+j/n);
   }
 }
 points.push(axis[axis.length-1]);source.push(axis.length-1.000001);
 return {points,source};
}

function cell(points,x){
 let a=0,b=points.length-1;
 while(b-a>1){
   const mid=(a+b)>>1;
   if(points[mid]>x)b=mid;else a=mid;
 }
 return a;
}

export function* ground(land,packet){
 const map=decodeSurvey(packet),stride=map.x.length;
 const near=land.view.tile?2:3;
 // Keep every sample on the inner walls and use a wider spacing on
 // the far rims. Thin out the land behind the approach and departure.
 const across=refine(map.x,(x,i)=>{
   if(x< -630||x>303)return i%2===0?1:0;
   if(x>=-23&&x<105)return near;
   return !land.view.tile&&x>=-61&&x<133?2:1;
 });
 const along=refine(map.t,(t,i)=>{
   if(t< -207||t>922)return i%2===0?1:0;
   return t>=-125&&t<497?near-1:1;
 });
 const X=across.points,D=along.points,w=X.length,h=D.length;
 const H=new Float32Array(w*h),A=map.heights;
 for(let j=0;j<h;j++){
   const k=along.source[j],z=k|0,v=k-z,carve=reliefRow(land.route,D[j]);
   for(let i=0;i<w;i++){
     const q=across.source[i],a=q|0,u=q-a,m=z*stride+a;
     const high=mix(A[m],A[m+1],u),low=mix(A[m+stride],A[m+stride+1],u);
     H[j*w+i]=carve(X[i],mix(high,low,v));
   }
   if(!(j%10))yield;
 }
 // Use the same diagonal as the index buffer. A stone, a plant and the
 // foot of a girder will sit precisely on the triangles, even on a scarp.
 land.elevation=(x,t)=>{
   const i=cell(X,x),j=cell(D,t),p=i+j*w;
   const u=clamp((x-X[i])/(X[i+1]-X[i])),v=clamp((t-D[j])/(D[j+1]-D[j]));
   return u+v<=1?H[p]*(1-u-v)+u*H[p+1]+v*H[p+w]:
     H[p+w+1]*(u+v-1)+(1-u)*H[p+w]+(1-v)*H[p+1];
 };
 // A coarser copy for reflections only. Exclude the trackside detail
 // from this pass so a sliver of water needn't draw the whole valley.
 if(!land.view.preview){
   const pos=[],grade=[],tri=[];
   const pick=axis=>axis.map((_,i)=>i).filter(i=>i>0&&i<axis.length-1&&i%4===0);
   const across=pick(X),along=pick(D);
   for(let j of along){
     for(let i of across){
       const k=j*w+i,m=pos.length/3;
       pos.push(X[i],H[k],-D[j]);
       grade.push((H[k+1]-H[k-1])/(X[i+1]-X[i-1]),0,(H[k-w]-H[k+w])/(D[j+1]-D[j-1]));
       if(i!==across[0]&&j!==along[0]){
         const a=m-across.length;
         tri.push(a-1,a,m-1,m-1,a,m);
       }
     }
     if(j%96===0)yield;
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   geo.setAttribute('grade',new T.Float32BufferAttribute(grade,3));
   geo.setIndex(tri);
   const mesh=new T.Mesh(geo,land.view.canyonFX.stone);
   mesh.layers.set(lakeLayer);
   land.ground.add(mesh);
 }
 let n=0;
 // Share border positions, normals and horizon occlusion between patches.
 // This also keeps individual uploads small during the inbound flight.
 for(let y=0;y<h-1;y+=64)for(let x=0;x<w-1;x+=64){
   const nx=min(65,w-x),ny=min(65,h-y),N=nx*ny;
   const positions=new Float32Array(N*3),grade=new Float32Array(N*3);
   const indices=new Uint16Array((nx-1)*(ny-1)*6);
   let id=0;
   for(let j=y;j<y+ny;j++)for(let i=x;i<x+nx;i++){
     const at=(j-y)*nx+i-x,k=j*w+i;
     const a=max(i-1,0),b=min(w-1,i+1),c=max(j-1,0),d=min(h-1,j+1);
     const dx=(H[j*w+b]-H[j*w+a])/(X[b]-X[a]);
     const dz=(H[c*w+i]-H[d*w+i])/(D[d]-D[c]);
     const slope=1/sqrt(1+dx*dx+dz*dz);
     const l=max(i-5,0),r=min(w-1,i+5),f=max(j-5,0),g=min(h-1,j+5);
     const xh=(H[j*w+l]-H[k])/(X[i]-X[l]+.4)+(H[j*w+r]-H[k])/(X[r]-X[i]+.4);
     const zh=(H[f*w+i]-H[k])/(D[j]-D[f]+.4)+(H[g*w+i]-H[k])/(D[g]-D[j]+.4);
     const shade=clamp((xh+zh)*slope,-1.5,2.9);
     positions[at*3]=X[i];positions[at*3+1]=H[k];positions[at*3+2]=-D[j];
     grade[at*3]=dx;grade[at*3+1]=shade;grade[at*3+2]=dz;
     if(i+1<x+nx&&j+1<y+ny){
       indices[id++]=at;indices[id++]=at+1;indices[id++]=at+nx;
       indices[id++]=at+nx;indices[id++]=at+1;indices[id++]=at+nx+1;
     }
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.BufferAttribute(positions,3));
   geo.setAttribute('grade',new T.BufferAttribute(grade,3));
   geo.setIndex(new T.BufferAttribute(indices,1));
   geo.computeBoundingSphere();
   land.ground.add(new T.Mesh(geo,land.view.canyonFX.stone));
   if(!(++n%3))yield;
 }
}

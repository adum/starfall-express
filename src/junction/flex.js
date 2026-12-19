import {T,v,floor,clamp} from '../math.js';

// Bind the drawing to cross-sections spaced along -Z. Its coordinates
// between two rings determine the weights. The same binding deforms the
// skin, raised trim and embedded jewels together without rebuilding them.
export function flex(shape,material,parent,span,count){
 const mesh=shape.mesh(material,parent),g=mesh.geometry;
 const {position,normal}=g.attributes;
 mesh.userData.mobile=true;
 position.setUsage(T.DynamicDrawUsage);
 normal.setUsage(T.DynamicDrawUsage);
 const rest=position.array.slice(),directions=normal.array.slice();
 const weights=new Float32Array(shape.count);
 const bones=new Uint16Array(shape.count);
 const step=span/count;
 for(let i=0;i<shape.count;i++){
   const distance=clamp(-rest[3*i+2]/step,0,count);
   const index=Math.min(count-1,floor(distance));
   bones[i]=index;
   weights[i]=distance-index;
 }
 const frames=[];
 const base=v(),forward=v();
 return {mesh,update(at,center,radius){
   g.boundingSphere.center.copy(center);
   g.boundingSphere.radius=radius;
   // Each frame gives the cross-section's origin; translate back to the
   // bind pose so that even distant points can use the same two matrices.
   for(let i=0;i<=count;i++){
     const m=at(i*step,i);
     forward.setFromMatrixColumn(m,2);
     base.setFromMatrixPosition(m).addScaledVector(forward,i*step);
     frames[i]=m.setPosition(base).elements;
   }
   // The bones are rigid. Mix the rows once for both attributes, leaving
   // normalisation to the surface shader.
   const out=position.array,norm=normal.array;
   for(let i=0,k=0;i<position.count;i++,k+=3){
     const j=bones[i],w=weights[i],r=1-w;
     const a=frames[j],b=frames[j+1];
     for(let row=0;row<3;row++){
       const x=a[row]*r+b[row]*w;
       const y=a[4+row]*r+b[4+row]*w;
       const z=a[8+row]*r+b[8+row]*w;
       out[k+row]=x*rest[k]+y*rest[k+1]+z*rest[k+2]+a[12+row]*r+b[12+row]*w;
       norm[k+row]=x*directions[k]+y*directions[k+1]+z*directions[k+2];
     }
   }
   position.needsUpdate=normal.needsUpdate=true;
 }};
}

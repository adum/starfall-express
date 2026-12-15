import {T,PI,min,max} from './math.js';
import {Shape} from './shape.js';

// Rigid moving pieces are authored in joint coordinates. Keep a single
// solid draw and a single transparent draw for each independently curving
// vehicle, even with all the tiny linkage pins and window mouldings.
class RigidBatch {
 constructor(){
   this.parts=[];this.count=0;
 }
 add(node,b){
   if(!b.count)return;
   this.parts.push({node,b,begin:this.count});
   this.count+=b.count;
 }
 finish(parent,material,order=0){
   const g=new T.BufferGeometry(),inks=new Uint8Array(4*this.count);
   let index=[];
   for(let p of this.parts){
     const {b,begin}=p;
     inks.set(b.ink,begin*4);
     p.points=new Float32Array(b.pos);
     p.normals=new Float32Array(b.norm);
     p.matrix=new Float64Array(16);
     for(let i of b.idx)index.push(begin+i);
     p.b=null;
   }
   g.setAttribute('ink',new T.Uint8BufferAttribute(inks,4,true));
   this.positions=new T.BufferAttribute(new Float32Array(this.count*3),3).setUsage(T.DynamicDrawUsage);
   this.normal=new T.BufferAttribute(new Float32Array(this.count*3),3).setUsage(T.DynamicDrawUsage);
   g.setAttribute('position',this.positions);g.setAttribute('normal',this.normal);g.setIndex(index);
   const mesh=new T.Mesh(g,material);
   mesh.frustumCulled=false;mesh.renderOrder=order;
   parent.add(mesh);this.mesh=mesh;
 }
 update(){
   const pos=this.positions.array,norm=this.normal.array;
   let lo=this.count*3,hi=0;
   for(let part of this.parts){
     const {node,matrix,points:p,normals:n}=part,m=node.matrixWorld.elements;
     let changed=false;
     for(let k=0;k<16;++k)if(m[k]!==matrix[k]){changed=true;break}
     if(!changed)continue;
     matrix.set(m);
     const A=m[0],B=m[4],C=m[8],D=m[1],E=m[5],F=m[9],G=m[2],H=m[6],I=m[10];
     const start=part.begin*3,tx=m[12],ty=m[13],tz=m[14];
     lo=min(lo,start);hi=max(hi,start+p.length);
     for(let i=0,k=start;i<p.length;i+=3,k+=3){
       const x=p[i],y=p[i+1],z=p[i+2],nx=n[i],ny=n[i+1],nz=n[i+2];
       pos[k]=A*x+B*y+C*z+tx;
       pos[k+1]=D*x+E*y+F*z+ty;
       pos[k+2]=G*x+H*y+I*z+tz;
       norm[k]=A*nx+B*ny+C*nz;
       norm[k+1]=D*nx+E*ny+F*nz;
       norm[k+2]=G*nx+H*ny+I*nz;
     }
   }
   if(hi>lo){
     for(const a of [this.positions,this.normal]){
       a.clearUpdateRanges();a.addUpdateRange(lo,hi-lo);a.needsUpdate=true;
     }
   }
 }
}
export class Assembly {
 constructor(view,car,reverse){
   this.car=car;this.root=new T.Object3D();
   this.glassRoot=new T.Group();view.misc.add(this.glassRoot);
   if(reverse)this.root.rotation.y=PI;
   this.solid=new RigidBatch();this.glass=new RigidBatch();
   this.fixed=new Shape();this.actions=[];
 }
 pivot(parent=this.root,x=0,y=0,z=0){
   const joint=new T.Object3D();joint.position.set(x,y,z);parent.add(joint);
   return joint;
 }
 part(shape,parent=this.root,x=0,y=0,z=0){
   let joint=this.pivot(parent,x,y,z);
   this.solid.add(joint,shape);return joint;
 }
 finish(view,windowMat){
   const group=new T.Group();group.rotation.copy(this.root.rotation);this.car.add(group);
   this.fixed.mesh(view.surface,group);
   this.solid.finish(this.car,view.surface);
   this.glass.finish(this.glassRoot,windowMat,26);
   this.fixed=null;
 }
 apply(cam,motion){
   this.glassRoot.position.copy(this.car.position);this.glassRoot.quaternion.copy(this.car.quaternion);
   if(this.previous===cam)return;
   this.previous=cam;
   for(const tick of this.actions)tick(motion);
   this.root.updateMatrixWorld(true);
   this.solid.update();this.glass.update();
 }
}


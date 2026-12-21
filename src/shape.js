import {T,v,axisX,axisY,axisZ,dir,lerp,cross,place,clamp,mix,cos,sin,TAU,PI,tint,min,max,abs,turn,blend,round} from './math.js';

// The assemblies share one shader and one interleaved palette. A positive finish
// gives enamel or metal a specular lobe. Negative values are luminous paint.
export class Shape {
 // Each gallery frame has its own realm. The small-tile tessellation
 // budget only affects curved primitives, never seats or moving joints.
 static tile=false;
 constructor(){
   this.pos=[];this.norm=[];this.ink=[];this.idx=[];
 }
 get count(){return this.pos.length/3}
 vert(p,n,c,finish=0){
   this.pos.push(p.x,p.y,p.z);
   this.norm.push(n.x,n.y,n.z);
   this.ink.push(c>>16&255,c>>8&255,c&255,128+round(127*finish));
   return this.count-1;
 }
 tri(a,b,c,color,finish=0,n=null){
   let m=n||cross(b.clone().sub(a),c.clone().sub(a)).normalize(),i=this.count;
   this.vert(a,m,color,finish);this.vert(b,m,color,finish);this.vert(c,m,color,finish);
   this.idx.push(i,i+1,i+2);
 }
 quad(a,b,c,d,color,finish=0,n=null,topColor=null){
   let m=n||cross(b.clone().sub(a),d.clone().sub(a)).normalize(),i=this.count;
   this.vert(a,m,color,finish);this.vert(b,m,color,finish);this.vert(c,m,topColor??color,finish);this.vert(d,m,topColor??color,finish);
   this.idx.push(i,i+1,i+2,i,i+2,i+3);
 }
 // Cross-sections have consistent winding. Each may include per-vertex normals.
 band(a,b,color,finish=0,closed=true,na=null,nb=null,topColor=null){
   let n=a.length,l=closed?n:n-1;
   if(na){
     let k=this.count;
     for(let i=0;i<n;i++){
       this.vert(a[i],na[i],color,finish);this.vert(b[i],nb[i],topColor??color,finish);
     }
     for(let i=0;i<l;i++){
       let u=k+i*2,w=k+((i+1)%n)*2;
       this.idx.push(u,w,w+1,u,w+1,u+1);
     }
   } else {
     for(let i=0;i<l;i++){
       const j=(i+1)%n;
       this.quad(a[i],a[j],b[j],b[i],color,finish,null,topColor);
     }
   }
 }
 cap(points,color,finish=0,reverse=false,n=null){
   if(reverse)points=points.slice().reverse();
   const normal=n||cross(points[1].clone().sub(points[0]),points[points.length-1].clone().sub(points[0])).normalize();
   const k=this.count;
   for(let i=0;i<points.length;++i){this.vert(points[i],normal,color,finish);if(i>1)this.idx.push(k,k+i-1,k+i)}
 }
 block(p,w,h,l,c,finish=0,angle=0){
   this.box(p,turn(v(w*.5),angle),v(0,h*.5),turn(v(0,0,l*.5),angle),c,finish);
 }
 box(p,x,y,z,c,finish=0){
   let A=p.clone().sub(x).sub(y).sub(z),B=A.clone().addScaledVector(x,2),C=B.clone().addScaledVector(z,2),D=A.clone().addScaledVector(z,2);
   let E=A.clone().addScaledVector(y,2),F=B.clone().addScaledVector(y,2),G=C.clone().addScaledVector(y,2),H=D.clone().addScaledVector(y,2);
   this.quad(A,B,C,D,c,finish);this.quad(H,G,F,E,c,finish);
   this.quad(D,C,G,H,c,finish);this.quad(B,A,E,F,c,finish);
   this.quad(C,B,F,G,c,finish);this.quad(A,D,H,E,c,finish);
 }
 bar(a,b,w,h,c,finish=0,up=axisY){
   let p=lerp(a,b,.5),z=b.clone().sub(p),x=cross(up,z);
   if(x.lengthSq()<.00000001)x=cross(axisZ,z);
   x.normalize().multiplyScalar(.5*w);
   const y=cross(z,x).normalize().multiplyScalar(.5*h);
   this.box(p,x,y,z,c,finish);
 }
 rod(a,b,r,c,n=8,finish=0,r2=r,smooth=true,caps=true){
   if(Shape.tile)n=min(n,max(4,round(.647*n)));
   const d=dir(a,b),u=cross(abs(d.y)<.98?axisY:axisZ,d).normalize(),w=cross(d,u);
   const N=[],A=[],B=[];
   let taper=(r-r2)/max(.001,a.distanceTo(b));
   for(let i=0;i<n;i++){
     let t=TAU*i/n,m=u.clone().multiplyScalar(cos(t)).addScaledVector(w,sin(t));
     A.push(a.clone().addScaledVector(m,r));B.push(b.clone().addScaledVector(m,r2));
     N.push(m.addScaledVector(d,taper).normalize());
   }
   this.band(A,B,c,finish,true,smooth?N:null,N);
   if(caps){
     if(r>.0001)this.cap(A,c,finish,true,d.clone().negate());
     if(r2>.0001)this.cap(B,c,finish,false,d);
   }
 }
 cyl(p,r,h,c,n=10,finish=0,r2=r,smooth=true){
   this.rod(place(p,0,-h*.5,0),place(p,0,h*.5,0),r,c,n,finish,r2,smooth);
 }
 orb(p,rx,ry,rz,c,n=10,m=6,finish=0,smooth=true,shade=1){
   if(Shape.tile){n=min(n,max(5,round(n*.613)));m=min(m,max(3,round(m*.643)))}
   // Smooth ellipsoids share each latitude between both adjoining strips.
   // Both poles collapse to a single vertex and a fan of n triangles.
   let prior,start,color;
   for(let j=0;j<=m;j++){
     const b=PI*(j/m-.5),r=cos(b),y=sin(b),pole=j===0||j===m;
     const row=smooth?null:[],base=this.count;
     const q=tint(c,mix(shade,1,j/m));
     for(let i=0;i<(pole?1:n);i++){
       const a=TAU*i/n,x=pole?0:r*cos(a),z=pole?0:-r*sin(a);
       const pt=place(p,rx*x,ry*y,rz*z);
       if(smooth)this.vert(pt,v(x/rx,y/ry,z/rz).normalize(),q,finish);
       else row.push(pt);
     }
     if(j>0){
       if(smooth){
         for(let i=0;i<n;i++){
           const k=(i+1)%n;
           if(j>1)this.idx.push(start+i,start+k,j===m?base:base+k);
           if(j<m)this.idx.push(j===1?start:start+i,base+k,base+i);
         }
       }else if(j===1||j===m){
         for(let i=0;i<n;i++){
           const k=(i+1)%n;
           if(j===1)this.tri(prior[0],row[k],row[i],color,finish);
           else this.tri(prior[i],prior[k],row[0],q,finish);
         }
       }else this.band(prior,row,color,finish,true,null,null,q);
     }
     start=base;prior=row;color=q;
   }
 }
 hoop(p,normal,r,wire,c,n=24,m=6,finish=.55,a0=0,a1=TAU){
   if(Shape.tile){n=min(n,max(7,round(n*.65)));m=min(m,4)}
   const d=normal.clone().normalize(),x=cross(abs(d.y)>.95?axisZ:axisY,d).normalize(),y=cross(d,x);
   let last,L;
   for(let i=0;i<=n;i++){
     const t=mix(a0,a1,i/n),u=x.clone().multiplyScalar(cos(t)).addScaledVector(y,sin(t)),center=p.clone().addScaledVector(u,r),points=[],normals=[];
     for(let j=0;j<m;j++){
       let b=-TAU*j/m,k=u.clone().multiplyScalar(cos(b)).addScaledVector(d,sin(b));
       points.push(center.clone().addScaledVector(k,wire));normals.push(k);
     }
     if(i)this.band(last,points,c,finish,true,L,normals);
     last=points;L=normals;
   }
 }
 // Transform a subassembly into this one without retaining a scene node.
 add(other,p,scale=1,angle=0){
   const k=this.count,a=cos(angle),b=sin(angle);
   for(let i=0;i<other.pos.length;i+=3){
     let x=other.pos[i],y=other.pos[i+1],z=other.pos[i+2];
     this.pos.push(p.x+scale*(a*x+b*z),p.y+scale*y,p.z+scale*(a*z-b*x));
     x=other.norm[i];y=other.norm[i+1];z=other.norm[i+2];this.norm.push(a*x+b*z,y,a*z-b*x);
   }
   for(let i=0;i<other.ink.length;++i)this.ink.push(other.ink[i]);
   for(let i=0;i<other.idx.length;++i)this.idx.push(k+other.idx[i]);
 }
 geometry(){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3));
   g.setAttribute('normal',new T.Float32BufferAttribute(this.norm,3));
   g.setAttribute('ink',new T.Uint8BufferAttribute(this.ink,4,true));
   g.setIndex(this.idx);
   g.computeBoundingSphere();
   return g;
 }
 mesh(mat,parent){
   const m=new T.Mesh(this.geometry(),mat);
   if(parent)parent.add(m);
   return m;
 }
}
// Local pools let a world share its hundreds of trees, stones and cottages.
export class Instances {
 constructor(parent,material){
   this.root=parent;this.mat=material;this.items=new Map();
 }
 put(geo,p,scale=1,angle=0,tilt=0,pitch=0){
   if(!this.items.has(geo))this.items.set(geo,[]);
   let m=new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,angle,tilt,'YXZ'));
   m.scale(typeof scale==='number'?v(scale,scale,scale):scale);
   m.setPosition(p);
   this.items.get(geo).push(m);
 }
 finish(){
   for(let [geo,list] of this.items){
     let mesh=new T.InstancedMesh(geo,this.mat,list.length);
     const spheres=list.map(m=>geo.boundingSphere.clone().applyMatrix4(m));
     const {cull,ranges,concealed}=geo.userData;
     mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
     // Cull instances separately for the eye, sunlight and reflection. Matrices
     // live only for the lifetime of their world and no new list is built per frame.
     mesh.frustumCulled=false;
     mesh.select=(frustum,eye,far,pass)=>{
       let n=0;
       const range=ranges?.[pass]??cull;
       const start=range?range[0]:0,end=range&&far<2999?Math.min(far,range[1]):far;
       if((far>=2999&&start>0)||end===0||
          (concealed&&(pass==='eye'||pass==='mirror')&&concealed(eye))){
         mesh.visible=false;mesh.count=0;return;
       }
       const near2=start*start,far2=end*end;
       for(let i=0;i<list.length;i++){
         const s=spheres[i];
         const d=s.center.distanceToSquared(eye);
         if(d>far2||(start>0&&d<=near2)||!frustum.intersectsSphere(s))continue;
         mesh.setMatrixAt(n++,list[i]);
       }
       mesh.count=n;
       mesh.visible=n>0;
       if(n){
         mesh.instanceMatrix.clearUpdateRanges();
         mesh.instanceMatrix.addUpdateRange(0,n*16);
         mesh.instanceMatrix.needsUpdate=true;
       }
     };
     this.root.add(mesh);
   }
   this.items.clear();
 }
}

// A single draw per moving part. Build local poses with the same transform
// storage, then write just the occupied slots to each instance buffer.
export class Company{
 constructor(land){
   this.land=land;this.meshes=[];
   this.callbacks=[];
   this.object=new T.Object3D();
 }
 piece(model,capacity=1,mirror=true){
   const shape=typeof model==='function'?model():model;
   const g=shape.isBufferGeometry?shape:shape.geometry();
   const mesh=new T.InstancedMesh(g,this.land.view.surface,capacity);
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   mesh.frustumCulled=false;mesh.userData.mobile=true;
   mesh.count=0;
   mesh.select=(_f,_eye,_far,pass)=>{
     mesh.visible=mesh.count>0&&pass!=='bake'&&(mirror||pass==='eye');
   };
   this.land.ground.add(mesh);
   this.meshes.push(mesh);
   return mesh;
 }
 pose(p,yaw=0,k=1,x=0,z=0,parent=null){
   const o=this.object;
   o.position.copy(p);
   o.rotation.set(x,yaw,z,'YXZ');
   if(typeof k==='number')o.scale.setScalar(k);
   else o.scale.copy(k);
   o.updateMatrix();
   return parent?o.matrix.premultiply(parent):o.matrix;
 }
 put(piece,matrix){
   if(piece.count>=piece.instanceMatrix.count)throw Error('Moving instance capacity exceeded');
   piece.setMatrixAt(piece.count++,matrix);
 }
 stamp(piece,parent,p,yaw=0,k=1,x=0,z=0){
   this.put(piece,this.pose(p,yaw,k,x,z,parent));
 }
 span(piece,parent,a,b,r=1){
   const o=this.object;
   o.position.copy(a);
   o.scale.set(r,r,a.distanceTo(b));
   o.quaternion.setFromUnitVectors(axisZ,dir(a,b));
   o.updateMatrix();
   this.put(piece,parent?o.matrix.premultiply(parent):o.matrix);
 }
 update(state){
   for(const mesh of this.meshes)mesh.count=0;
   for(const draw of this.callbacks)draw(state);
   for(const mesh of this.meshes){
     if(!mesh.count)continue;
     mesh.instanceMatrix.clearUpdateRanges();
     mesh.instanceMatrix.addUpdateRange(0,mesh.count*16);
     mesh.instanceMatrix.needsUpdate=true;
   }
 }
}

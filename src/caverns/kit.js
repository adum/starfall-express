import {T,v,axisZ,place,turn,lerp,dir,TAU,atan2,sin,cos,max,min} from '../math.js';
import {Shape} from '../shape.js';

export const oak=0x804d32,cedar=0xb77947,hawser=0xd59a51,iron=0x445064,brass=0xe7a343;
export const azure=0x50edff,mint=0x80ffb8,wick=0xffca62,amethyst=0xdb81ff;

// Set pieces face back along the incoming track. The positive local z
// direction points at the approaching train, the y axis stays vertical.
export function site(land,s,x=0,h=0,angle=0){
 const {p,r,f}=land.route.frame(s);
 p.addScaledVector(r,x);p.y+=h;
 const yaw=atan2(-f.x,-f.z)+angle;
 const at=(u=0,y=0,z=0)=>turn(v(u,y,z),yaw).add(p);
 return {at,p,yaw,s};
}

export function lathe(b,p,rows,n=18,ripple=0,oval=1,lean=0){
 // A row is [height, radius, pigment, finish, offset]. Use continuous
 // normals between courses, except at an intentional rolled edge.
 if(Shape.tile)n=max(7,Math.round(n*.68));
 let previous,normals;
 for(let j=0;j<rows.length;j++){
   const [h,r,c,g=0,x=0]=rows[j],section=[],N=[];
   const [y0,w0]=rows[max(j-1,0)],[y1,w1]=rows[min(j+1,rows.length-1)];
   const dy=y1-y0,dw=w0-w1;
   for(let i=0;i<n;i++){
     const a=i*TAU/n,u=cos(a),z=-sin(a);
     const bend=ripple*(sin(3*a+.712)+.442*sin(5*a+.771)+.171*cos(8*a));
     const width=r*(1+.379*bend);
     section.push(place(p,x+u*width,h+r*(lean*u+bend),z*width*oval));
     N.push(v(dy*u-dw*lean,dw,dy*z/oval).normalize());
   }
   if(previous)b.band(previous,section,rows[j-1][2],rows[j-1][3]??0,true,normals,N,c);
   previous=section;normals=N;
 }
 return b;
}

export function rope(b,a,d,sag,r,c=hawser,n=8,g=.13){
 let p=a;
 for(let i=1;i<=n;i++){
   const t=i/n,q=lerp(a,d,t);
   q.y-=sag*4*t*(1-t);
   b.rod(p,q,r,c,5,g,r,true,false);
   p=q;
 }
}

export function sagPoint(a,d,h,t){
 const p=lerp(a,d,t);
 p.y-=4*t*(1-t)*h;
 return p;
}

// A single draw per part for all moving figures, including articulate
// hands, hand tools and the carts. Reuse the same matrix storage per pose.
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
   if(piece.count>=piece.instanceMatrix.count)throw Error('Cavern instance capacity exceeded');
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

// Most reflected light comes from the first few piers. Don't redraw
// the settlement behind them in the ripples or bake fine details into
// the low-resolution shadow map on the other side of the rock ceiling.
export function sightlines(land){
 for(const [key,geo] of land.models){
   const small=/^(little|fringe|hamper|pears|clipped|spare)/.test(key);
   geo.userData.ranges={
     eye:[0,small?116:164],
     mirror:[0,small?51:79],
     shadow:[0,small?0:49]
   };
 }
 for(const mesh of land.ground.children){
   if(mesh.select||!mesh.geometry||mesh.userData.mobile)continue;
   mesh.updateMatrix();
   const sphere=mesh.geometry.boundingSphere.clone().applyMatrix4(mesh.matrix);
   const limit=mesh.material===land.view.surface?184:153;
   mesh.select=(_frustum,eye,far,pass)=>{
     const d=pass==='mirror'?84:pass==='shadow'?64:limit;
     mesh.visible=pass!=='bake'&&eye.distanceToSquared(sphere.center)<(min(far,d)+sphere.radius)**2;
   };
 }
}

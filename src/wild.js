import {T,v,axisX,axisY,axisZ,abs,TAU,sin,cos,dir,cross,place,min,max,clamp,windowed} from './math.js';
export const signs=[-1,1];

// A hand-wave reaches nearby creatures first. No animation tracks are queued,
// so waving again, pausing or crossing to another world leaves no timers.
export function reply(state,s){
 if(!Number.isFinite(state.wave)||state.wave>2.55)return 0;
 const d=s-state.s;
 const time=state.wave-.0019*abs(d);
 return windowed(.162,.516,1.279,1.916,time)*windowed(-54,-12,80,167,d);
}
// Place an encounter relative to the track. On a sharp bend, push the entire
// group away from the inside of the next curve before planting its foundation.
export function site(land,s,lateral,margin=0){
 const frame=land.route.frame(s);
 let p=frame.xyz(lateral);
 const side=lateral<0?-1:1;
 for(let i=0;i<4;i++){
   const d=margin-land.range(p.x,p.z);
   if(d<.01)break;
   p.x+=side*(d*1.27+.2);
 }
 return p;
}
// Continuous tapered sweep. Parallel transport stops bends from twisting.
export function trail(b,fn,n,radius,color,finish=.2,sides=7,facets=false){
 let prev,N,u;
 let last=fn(0),here=last,next;
 const R=typeof radius==='function'?radius:t=>radius,C=typeof color==='function'?color:t=>color;
 for(let i=0;i<=n;i++){
   let t=i/n;
   next=i===n?here:fn((i+1)/n);
   let d=dir(last,next);
   if(!i)u=cross(d,abs(d.y)>.88?axisZ:axisY).normalize();
   let w=cross(d,u).normalize();u=cross(w,d);
   const ring=[],norm=[],r=R(t);
   for(let k=0;k<sides;k++){
     const a=k*TAU/sides;
     let z=u.clone().multiplyScalar(cos(a)).addScaledVector(w,sin(a));
     ring.push(here.clone().addScaledVector(z,r));norm.push(z);
   }
   if(i)b.band(prev,ring,C((i-1)/n),finish,true,facets?null:N,norm,C(t));
   prev=ring;N=norm;
   last=here;here=next;
 }
}
// Animate separate joints in a little off-scene skeleton. All eyes, fins,
// shells, etc. with the same geometry share a draw call in each render pass.
export class Cast{
 constructor(land){this.land=land;this.bones=[];this.parts=new Map()}
 pivot(parent,p=v(),scale=1,yaw=0){
   const m=new T.Object3D();
   if(parent)parent.add(m);else this.bones.push(m);
   m.position.copy(p);m.rotation.y=yaw;
   if(typeof scale==='number')m.scale.setScalar(scale);else m.scale.copy(scale);
   return m;
 }
 root(p=v(),scale=1,yaw=0){return this.pivot(null,p,scale,yaw)}
 part(parent,key,build,p=v(),scale=1,yaw=0){
   const m=this.pivot(parent,p,scale,yaw);
   const g=this.land.model('animated:'+key,build);
   if(!this.parts.has(g))this.parts.set(g,[]);
   this.parts.get(g).push(m);
   return m;
 }
 finish(){
   const groups=[];
   for(const [g,list] of this.parts){
     const mesh=new T.InstancedMesh(g,this.land.view.surface,list.length);
     const spheres=list.map(()=>g.boundingSphere.clone());
     mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
     mesh.frustumCulled=false;mesh.userData.mobile=true;
     groups.push({g,list,spheres});
     mesh.select=(frustum,eye,far)=>{
       let n=0;
       for(let i=0;i<list.length;i++){
         const s=spheres[i];
         if(s.center.distanceToSquared(eye)>far*far||!frustum.intersectsSphere(s))continue;
         mesh.setMatrixAt(n++,list[i].matrixWorld);
       }
       mesh.count=n;mesh.visible=!!n;
       if(n){
         mesh.instanceMatrix.clearUpdateRanges();
         mesh.instanceMatrix.addUpdateRange(0,n*16);
         mesh.instanceMatrix.needsUpdate=true;
       }
     };
     this.land.ground.add(mesh);
   }
   this.land.updaters.push(()=>{
     for(let o of this.bones)o.updateMatrixWorld(true);
     for(let {g,list,spheres} of groups)
       for(let j=0;j<list.length;j++)spheres[j].copy(g.boundingSphere).applyMatrix4(list[j].matrixWorld);
   });
   this.parts.clear();
 }
}


import {wardrobe} from './palette.js';
import {T,min,smooth} from '../math.js';

// Cool ceramic, deep enamel fascia and bright brass between the colour
// bands of each service. Negative finish values are luminous in the dark.
export const pearl=0xfff8eb,ceramic=0xd7e4ff,silver=0x90a7d0,iris=0x545f9c,
 ocean=0x184972,dusk=0x323358,marine=0x102347,ink=0x090e26,
 cobalt=0x3049ca,jade=0x0ba49b,turquoise=0x04d7d7,aqua=0x75ffff,ice=0xc5fbff,
 copper=0xbc4b21,gold=0xffa92f,honey=0xffdd6d,lemon=0xfffba8,coral=0xff5143,
 rose=0xff4997,berry=0x971a65,lilac=0xdfa1ff,violet=0x7644d6,lime=0xaff45c;

// Side views and the last platform camera look back down the line.
// Use camera depth for the inexpensive checks before creating effects.
export function ahead(camera,p){
 const m=camera.matrixWorldInverse.elements;
 return -(m[2]*p.x+m[6]*p.y+m[10]*p.z+m[14]);
}

// A single timetable drives the landscape, including manual jumps. Keep
// transforms written by the animator separate from the per-pass lists
// used by the rolling shadow, the polished platform and the eye.
export function terminal(land){
 const {view,ground}=land;
 const motion=[],effects=[],batches=[],targets=[];
 const camera=view.camera;
 function model(key,build,reach=Infinity,shadow=reach,mirror=reach){
   const g=land.model(key,build);
   g.userData.cull=[0,reach];
   g.userData.ranges={shadow:[0,shadow],mirror:[0,mirror]};
   return (p,size=1,yaw=0,roll=0,pitch=0)=>land.props.put(g,p,size,yaw,roll,pitch);
 }
 function batch(shape,capacity,options={}){
   const {material=options.colors?view.junctionFX.traveler:view.surface,near=0,far=Infinity,shadow=far,mirror=far,order=0}=options;
   const mesh=new T.InstancedMesh(shape.geometry(),material,capacity);
   mesh.renderOrder=order;
   const wear=options.colors?wardrobe(mesh.geometry,capacity):null;
   mesh.frustumCulled=false;
   mesh.userData.mobile=true;
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   const poses=Array.from({length:capacity},()=>new T.Matrix4());
   const bounds=poses.map(()=>new T.Sphere()),sphere=mesh.geometry.boundingSphere;
   let size=0;
   const show=count=>{
     mesh.count=count;
     mesh.visible=!!count;
     if(!count)return;
     mesh.instanceMatrix.clearUpdateRanges();
     mesh.instanceMatrix.addUpdateRange(0,count*16);
     mesh.instanceMatrix.needsUpdate=true;
     wear?.show(count);
   };
   // Glass, clothes and small facial details also need their own draw
   // list, especially for the photographer's very narrow field of view.
   ground.add(mesh);
   mesh.select=(frustum,eye,limit,pass)=>{
     const max=min(limit,pass==='shadow'?shadow:pass==='mirror'?mirror:far);
     if(!size||!max){show(0);return}
     let count=0;
     for(let j=0;j<size;j++){
       const hit=bounds[j],d=hit.center.distanceToSquared(eye);
       if(d<near*near||d>max*max||!frustum.intersectsSphere(hit))continue;
       wear?.select(j,count);
       mesh.setMatrixAt(count++,poses[j]);
     }
     show(count);
   };
   batches.push({
     start(){size=0},
     finish(){mesh.count=size;mesh.visible=size>0}
   });
   return (m,colors)=>{
     wear?.assign(size,colors);
     bounds[size].copy(sphere).applyMatrix4(m);
     poses[size++].copy(m);
   };
 }
 // Pointer targets follow the exact same frames as the geometry. A
 // reusable copy also covers poses that are then changed for a child.
 const entries=[];
 function target(m,radius,y,voice,ticket){
   const i=targets.length;
   const t=entries[i]??={node:{matrixWorld:new T.Matrix4()}};
   t.node.matrixWorld.copy(m);
   t.radius=radius;t.y=y;t.voice=voice;t.ticket=ticket;targets.push(t);
 }
 const lamps=[];
 function lamp(p,c,r=2,alpha=.48,spark=.17,reach=135){
   lamps.push({p,c,r,alpha,spark,reach});
 }
 land.updaters.push(state=>{
   targets.length=0;
   for(const b of batches)b.start();
   for(const step of motion)step(state);
   for(const b of batches)b.finish();
   view.keeperTarget=targets;
 });
 land.particles=(state,lights,steam)=>{
   if(state.high>.991)return;
   const eye=camera.position;
   for(const {p,c,r,alpha,spark,reach} of lamps){
     if(ahead(camera,p)<0)continue;
     const d=p.distanceToSquared(eye);
     if(d>reach*reach)continue;
     const a=alpha*(1-smooth(.29*reach*reach,reach*reach,d));
     lights.add(p,r,r,c,a,spark);
   }
   for(const effect of effects)effect(state,lights,steam);
 };
 return {land,view,camera,model,batch,targets,target,lamp,motion,effects};
}

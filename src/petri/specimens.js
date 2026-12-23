import {T,v,TAU,sin,cos,sqrt} from '../math.js';
import {inDrop} from './line.js';

// Stains are paired across the membrane and nucleus. On the return trip
// change the illuminating filter, keeping a warm/cool contrast in each pair.
export const stains=`
 vec3 dye(float id){
   if(id<.5)return mix(vec3(.082,.944,.84),vec3(.157,.693,1.),culture.z);
   if(id<1.5)return mix(vec3(1.,.195,.467),vec3(1.,.315,.244),culture.z);
   if(id<2.5)return mix(vec3(.81,.998,.153),vec3(.205,1.,.717),culture.z);
   if(id<3.5)return mix(vec3(.169,.611,1.),vec3(.841,.425,1.),culture.z);
   if(id<4.5)return mix(vec3(1.,.563,.099),vec3(1.,.797,.17),culture.z);
   if(id<5.5)return mix(vec3(.74,.359,1.),vec3(.968,.257,.666),culture.z);
   if(id<6.5)return mix(vec3(.313,1.,.431),vec3(.74,1.,.091),culture.z);
   return vec3(.792,.986,1.);
 }
 vec3 coreDye(float id){
   return dye(id<.5?1.:id<1.5?4.:id<2.5?0.:id<3.5?2.:id<4.5?1.:id<5.5?4.:3.);
 }
`;
export const gauze={transparent:true,depthWrite:false,forceSinglePass:true};

export function beside(route,s,x,y){
 const p=route.frame(s).xyz(x,0);
 p.y=y;
 return p;
}

export function spherePoint(rand,r=1){
 const h=rand(-1,1),a=rand(0,TAU),d=sqrt(1-h*h)*r;
 return v(cos(a)*d,r*h,sin(a)*d);
}

export function startSlide(land){
 const hits=[],frustum=new T.Frustum(),projection=new T.Matrix4(),bounds=new T.Sphere();
 const camera=land.view.camera;
 land.inFrame=(p,r)=>{
   if(!camera)return true;
   bounds.set(p,r);
   return frustum.intersectsSphere(bounds);
 };
 land.updaters.push(({age})=>{
   if(camera)frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   hits.length=0;
   land.view.keeperTarget=inDrop(age)?hits:null;
 });
}

export function specimen(kind,tint,seed,scale,p){
 const node=new T.Object3D();
 node.position.copy(p);
 node.scale.setScalar(scale);
 return {node,radius:scale,kind,tint,seed,stage:0};
}

// A specimen's membrane, inclusions and hairs are separate passes. Pack
// their transforms together so the very last hair stays on the moving skin.
export function colony(land,items,layers,pose,range=238){
 const batches=layers.map(([geo,material,order=0])=>{
   const mesh=new T.InstancedMesh(geo,material,items.length);
   const info=new T.InstancedBufferAttribute(new Float32Array(items.length*4),4);
   geo.setAttribute('specimen',info);
   info.setUsage(T.DynamicDrawUsage);
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   mesh.renderOrder=order;
   mesh.frustumCulled=false;
   land.atmos.add(mesh);
   return {mesh,info};
 });
 const visible=[];
 land.updaters.push(state=>{
   const hits=land.view.keeperTarget;
   visible.length=0;
   for(const item of items){
     pose(item,state);
     const {node,radius}=item;
     const p=node.position;
     const dz=-p.z-state.s;
     const reach=item.reach??(item.kind===3?5.1:item.kind===4?2.62:2.04);
     if(dz>range||dz< -60||node.scale.x<=.0001||!land.inFrame(p,radius*reach))continue;
     node.updateMatrixWorld(true);
     if(hits&&radius>.6&&dz<103&&dz> -19){
       if(item.targets)hits.push(...item.targets);
       else hits.push(item);
     }
     visible.push(item);
   }
   // Paint from back to front down the slide.
   visible.sort((a,b)=>a.node.position.z-b.node.position.z);
   for(const {mesh,info} of batches){
     mesh.count=visible.length;
     for(let i=0;i<visible.length;i++){
       const {node,kind,tint,seed,stage}=visible[i];
       mesh.setMatrixAt(i,node.matrix);
       info.setXYZW(i,kind,tint,seed,stage);
     }
     if(mesh.count){
       mesh.instanceMatrix.needsUpdate=true;
       info.needsUpdate=true;
     }
   }
 });
}

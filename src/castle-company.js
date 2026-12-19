import {T,v} from './math.js';
import {bearing} from './castle-line.js';

// Reuse the same local transform for the figures, their equipment and
// projectiles. Frustum tests are in castle coordinates, just like the rigs.
export function company({land,air,town,centre,local}){
 const view=land.view;
 const meshes=[],size=v(),mat=new T.Matrix4(),angles=new T.Euler(0,0,0,'YXZ');
 const stage=new T.Matrix4().makeRotationY(bearing).setPosition(centre);
 const clip=new T.Matrix4(),frustum=new T.Frustum(),sphere=new T.Sphere();
 const eye=v();
 function batch(shape,capacity,shadow=false){
   const mesh=new T.InstancedMesh(shape.geometry(),view.surface,capacity);
   // Keep the combatants in the direct view and the nearby shadow map.
   // The water only needs the silhouettes of the walls and the railway.
   mesh.layers.set(1);
   mesh.userData.mobile=true;
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   mesh.frustumCulled=false;
   (shadow?town:air).add(mesh);
   meshes.push(mesh);
   return mesh;
 }
 function reset(){
   const camera=view.camera;
   eye.copy(local(camera.position));
   clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(stage);
   frustum.setFromProjectionMatrix(clip);
   for(const mesh of meshes)mesh.count=0;
 }
 function visible(x,y,z,r){
   sphere.center.set(x,y,z);sphere.radius=r;
   return frustum.intersectsSphere(sphere);
 }
 function set(m,x,y,z,yaw=0,pitch=0,roll=0,w=1,h=w,d=w){
   return m.makeRotationFromEuler(angles.set(pitch,yaw,roll)).scale(size.set(w,h,d)).setPosition(x,y,z);
 }
 function stamp(mesh,...pose){
   mesh.setMatrixAt(mesh.count++,set(mat,...pose));
 }
 function finish(){
   for(const m of meshes){
     m.visible=m.count>0;
     if(!m.visible)continue;
     m.instanceMatrix.clearUpdateRanges();
     m.instanceMatrix.addUpdateRange(0,m.count*16);
     m.instanceMatrix.needsUpdate=true;
   }
 }
 return {batch,reset,visible,eye,set,stamp,finish,meshes};
}

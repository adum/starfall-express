import {T,max,min} from '../math.js';
import {level} from './map.js';
import {junctionSun} from './light.js';

// Much of the crowd is behind us but still inside the moving shadow map.
// A caster matters only if its shadow can reach the viewer, a reflection,
// or the photographer. Intersect a ray from its centre opposite the sun
// with the camera frustum expanded by its radius and the shadow filter.
export function shadowTest(land){
 const {view,route,ground}=land;
 const sun=junctionSun(route.index);
 const clip=new T.Matrix4(),eye=new T.Frustum(),mirror=new T.Frustum();
 const visible=(planes,{center,radius})=>{
   let start=0,end=Infinity;
   for(const plane of planes){
     const k=plane.normal.dot(sun);
     const d=plane.distanceToPoint(center)+radius+.35;
     if(k>0)end=min(end,d/k);
     else if(k<0)start=max(start,d/k);
     else if(d<0)return false;
     if(start>end)return false;
   }
   return true;
 };
 let light;
 const test={
   intersectsSphere(s){
     return light.intersectsSphere(s)&&(visible(eye.planes,s)||visible(mirror.planes,s));
   }
 };
 const filter=frustum=>{light=frustum;return test};
 land.updaters.push(state=>{
   // One frame uses a second viewpoint looking across the track.
   ground.userData.casters=ground.userData.picture.due(state)?null:filter;
   const camera=view.camera;
   eye.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   mirror.copy(eye);
   for(const p of mirror.planes){
     p.constant+=2*level*p.normal.y;
     p.normal.y*=-1;
   }
 });
}

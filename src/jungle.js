import {T} from './math.js';
import {sunbeams} from './jungle/sunbeams.js';
import {gibbons} from './jungle/gibbons.js';
import {elephants} from './jungle/elephants.js';
import {flight,butterflies} from './jungle/flight.js';
import {sanctuaries} from './jungle/temple.js';
import {nursery} from './jungle/leaves.js';
import {moat} from './jungle/moat.js';
import {vines} from './jungle/overgrowth.js';
import {forest} from './jungle/forest.js';

export function* sleepingCourt(land){
 yield* nursery(land);
 yield* sanctuaries(land);
 yield* forest(land);
 yield* vines(land);
 yield* moat(land);
 land.garden.flush();
 sunbeams(land);
 flight(land);
 butterflies(land);
 const faces=land.faces.map(({p,r})=>{
   const node=new T.Object3D();node.position.copy(p);land.atmos.add(node);
   return {node,radius:r,s:land.route.atZ(p.z).s};
 });
 const wildlife=[...elephants(land),...gibbons(land)],targets=[];
 land.updaters.push(({age,s})=>{
   if(age>=24.54)return;
   // The minimum tap radius would make a distant spire as easy to hit
   // as the nearest carving. Only offer this stretch of the causeway.
   targets.length=0;
   for(const face of faces)if(face.s>s-32&&face.s<s+188)targets.push(face);
   for(const animal of wildlife)if(animal.node.visible&&animal.node.parent.visible)targets.push(animal);
   land.view.keeperTarget=targets;
 });
 // Keep small static sections out of the far end of the mirror pass.
 for(const part of land.ground.children){
   if(part.select||!part.geometry||part.userData.mobile)continue;
   part.updateMatrix();
   const sphere=part.geometry.boundingSphere.clone().applyMatrix4(part.matrix);
   part.select=(frustum,eye,far,pass)=>{
     const reach=pass==='mirror'?154:far;
     part.visible=eye.distanceToSquared(sphere.center)<(reach+sphere.radius)**2;
   };
 }
}

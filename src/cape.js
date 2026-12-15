import {T,v,place,abs,clamp,min,max,sin,cos,mix,smooth,windowed} from './math.js';
import {cuts,skerry,boreAt} from './headlands.js';
import {material} from './render.js';
import {ocean,oceanPaint} from './atlantic.js';
import {whitewater,surfPaint} from './whitewater.js';
import {lighthouse,beaconPaint} from './lampwick.js';
import {portals} from './tidescut.js';
import {seaStacks} from './stacks.js';
import {gannetPaint,seabirds} from './gannet.js';
import {verge} from './marram.js';
import {cliffs} from './cliffs.js';
import {croft} from './croft.js';
import {breakerSites} from './swell.js';

export function* stormCape(land){
 const {route,view}=land,u=view.u;
 land.buoys=[];land.sites=breakerSites(land);
 const islet=land.islet=skerry(route);
 const light=land.lantern=place(islet,0,20.91,0);
 const bores=cuts.map(([s,d])=>{
   const a=route.at(s),b=route.at(d);
   return new T.Vector4(-a.z,-b.z,a.x,b.x);
 });
 land.updaters.push(state=>{
   const {s,age:t}=state;
   const angle=.732+(t-13.09)*1.092;
   const facing=v(sin(angle),-.126,cos(angle));
   const eye=view.camera.position.clone().sub(light);eye.y=0;eye.normalize();
   const peak=smooth(.958,.9994,abs(eye.dot(facing)));
   const salute=(windowed(.08,.141,.292,.376,state.wave)+windowed(.492,.568,.718,.816,state.wave))*
       windowed(11.236,11.912,17.681,18.225,t);
   const pulse=1.08+.28*peak+.021*cos(t*18.2)+salute*.973;
   u.soundings.value.set(t,s,pulse,peak);
   u.lampRoom.value.copy(light);
   u.beaconDir.value.copy(facing);
   u.boresA.value.copy(bores[0]);u.boresB.value.copy(bores[1]);u.boresC.value.copy(bores[2]);
   land.aperture=peak;land.bearing=angle;
 });
 if(!view.seaFX){
   const stone=material(u,view.surface.vertexShader,view.surface.fragmentShader,{defines:{STONEWORK:1}});
   view.seaFX={stone,ocean:oceanPaint(view),beam:beaconPaint(view),birds:gannetPaint(view),...surfPaint(view)};
 }
 view.compileOcean();yield;
 yield* ocean(land);yield;
 yield* cliffs(land);yield;
 yield* seaStacks(land);yield;
 yield* verge(land);yield;
 yield* croft(land);yield;
 yield* portals(land);yield;
 yield* lighthouse(land);yield;
 yield* whitewater(land);yield;
 seabirds(land);yield;
 land.updateTrain=(stock,state)=>{
   const loco=stock.groups[3],back=stock.groups[0];
   const head=loco.localToWorld(v(0,2.64,-5.72)),axis=v(0,0,-1).applyQuaternion(loco.quaternion);
   const tail=back.localToWorld(v(0,1.84,4.802));
   u.snowBeam.value.set(head.x,head.y,head.z,axis.x);
   u.snowTail.value.set(tail.x,tail.y,tail.z,axis.z);
 };
 land.particles=(state,lights,steam)=>{
   if(state.high>.951)return;
   land.lanterns(state,lights);
   const camera=view.camera.position;
   for(const [p,c,w,f=.72] of land.buoys)if(p.distanceToSquared(camera)<23333)lights.add(p,w,w,c,f,.288);
 };
}

import {solarBoils} from './sun-boils.js';
import {solarWind} from './sun-jets.js';
import {T,windowed,clamp,smooth} from './math.js';
import {arches,magneticArch,activeRegions,activity,release} from './sun-cycle.js';
import {plasmaFlow,stellarSurface} from './sun-granules.js';
import {filaments} from './sun-filaments.js';

// Sample the arches in world space for taps, and follow the central
// knot of each moving eruption. The sky between the loops stays clear.
function touchPoints(land,events){
 const targets=[];
 const anchor=(p,radius)=>{
   const node=new T.Object3D();
   node.position.copy(p);land.atmos.add(node);
   return {node,radius};
 };
 for(const arch of arches){
   const at=magneticArch(land.route,...arch);
   for(let i=1;i<12;i++)targets.push(anchor(at(i/12),9.7));
 }
 const knots=events.map(({p})=>anchor(p,1));
 const n=targets.length;
 return t=>{
   targets.length=n;
   for(const [i,event] of events.entries()){
     const {p,start,duration,height,width,slant}=event;
     const a=(t-start)/duration;
     if(a<.06||a>.94)continue;
     const target=knots[i],d=height*smooth(...release,a);
     target.node.position.set(p.x+Math.sign(p.x)*d*slant*.713,p.y+4+d*.861,p.z-3);
     target.radius=width*(.22+.007*d);
     targets.push(target);
   }
   if(t<23.8)land.view.keeperTarget=targets;
 };
}

export function* photosphere(land){
 const {view,route}=land;
 view.compileSun();
 const {surface}=view.sunFX,u=surface.uniforms;
 if(!u.flowMap.value)u.flowMap.value=yield* plasmaFlow();
 const disk=new T.Mesh(yield* stellarSurface(),surface);
 disk.renderOrder=-4;disk.frustumCulled=false;land.atmos.add(disk);
 yield;
 solarBoils(land);
 const events=activeRegions(route);
 const targets=touchPoints(land,events);
 yield* filaments(land,events);
 yield* solarWind(land,events);
 // Keep one small sunspot at the foot of each ejection, clear of the rails.
 const spots=events.map(({p,width})=>new T.Vector4(p.x,p.z,width*.36,-.31));

 land.updaters.push(({age:t,wave,s})=>{
   targets(t);
   const signal=windowed(0,.23,.63,2.71,wave);
   u.solar.value.set(t,activity(t),signal,clamp(wave,0,3));
   u.spots.value=spots;
   u.flare.value.set(0,0,0);
   for(let i=0;i<events.length;i++){
     const {start,duration,p}=events[i];
     const age=(t-start)/duration;
     // At ignition, the light blooms horizontally across the canopy.
     const flash=windowed(.095,.281,.298,.552,age);
     if(flash){
       const source=u.flare.value.copy(p);
       source.y+=5+age*26;
       source.project(view.camera).multiplyScalar(.5).addScalar(.5);
       source.z=flash;
     }
     u.shock.value[i].set(p.x,p.z,216*age,windowed(0,.08,.63,1,age));
   }
   if(signal){
     const p=route.at(s-18*wave+32);
     u.ripple.value.set(p.x,p.z,wave*43,signal*1.7);
   }else u.ripple.value.set(0,0,0,0);
 });
}

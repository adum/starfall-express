import {T,v,clamp,min,max,disposeTree} from './math.js';
import {inCanyon,inPetri,inLanterns,inSkywhale,inArcade,inMountain,inMagitech,inLibrary,inOilfield,inCaverns,inLaundry,inJungle,inJunction,inMoon,inSun,inWorks,inVale,inSquall,inDunes,inReef,inPiano,inRumble,inMaw,inCastle,inEmbers} from './line.js';
import {withinEarshot} from './skywhale/line.js';
import {Route,timeline,follow} from './track.js';
import {opening as stationStart} from './junction/views/replay.js';
import {setWeather} from './weather.js';
import {tideShader} from './upsea.js';
import {jellyShader} from './nocturne.js';
import {Sky} from './sky.js';
import {Landscape} from './landscape.js';
import {RollingStock} from './locomotive.js';
import {Railway} from './rail.js';
import {Transit} from './orbit.js';
import {Saloon} from './saloon.js';
import {Capsule} from './capsule.js';
import {Atmospherics} from './particles.js';

// Only the active world and one incoming world exist. Each has local coordinates
// around its own track origin so the train never loses precision on a long ride.
class World {
 constructor(index,journey){
   this.i=index;
   this.root=new T.Group();this.air=new T.Group();
   this.build=this.generate(journey);
   this.ready=false;
 }
 *generate(journey){
   const {view,sky,transit}=journey;
   const route=this.route=new Route(this.i);yield;
   this.air.add(sky.bank(route));yield;
   this.rail=new Railway(route,view,this.root);
   yield* this.rail.build();
   this.starMesh=transit.create(route,this.air);yield;
   this.land=new Landscape(route,view,this.root,this.air);
   if(route.embers)this.land.seed=journey.emberSeed;
   yield* this.land.build();
 }
 advance(deadline){
   if(this.ready)return;
   do {
     if(this.build.next().done){this.ready=true;this.build=null;return}
   }while(deadline===Infinity||performance.now()<deadline);
 }
 attach(view){
   view.solid.add(this.root);view.misc.add(this.air);
   view.batches=this.land.ground;
   view.hasSea=this.land.i!==1&&this.land.i!==9&&!this.route.blizzard&&!this.route.atlantic&&!this.route.station&&!this.route.works&&!this.route.squall&&!this.route.vale&&!this.route.reef&&!this.route.piano&&!this.route.rumble&&!this.route.maw&&!this.route.embers&&!this.route.sun&&!this.route.moon&&!this.route.junction&&!this.route.laundry&&!this.route.oilfield&&!this.route.library&&!this.route.magitech&&!this.route.arcade&&!this.route.skywhale&&!this.route.petri&&!this.route.canyon;
   view.mirrorFresh=false;
 }
 dispose(){
   if(this.route?.squall){this.land?.view.stormCore?.release();this.land?.view.glow?.release()}
   if(this.route?.petri||this.route?.lanterns||this.route?.skywhale||this.route?.arcade||this.route?.magitech||this.route?.library||this.route?.oilfield||this.route?.caverns||this.route?.junction||this.route?.moon||this.route?.sun||this.route?.works||this.route?.dunes||this.route?.piano||this.route?.maw)this.land?.view.glow?.release();
   if(this.route?.junction)this.land?.ground.userData.picture?.release();
   if(this.route?.city)this.land?.view.releaseCity();
   if(this.route?.sewer){
     this.land?.view.glow?.release();
     this.land?.view.wickFX?.enamel.uniforms.enamelArt.value.dispose();
   }
   if(this.route?.station){
     const sheet=this.land?.view.stationFX?.paper?.uniforms;
     sheet?.paper.value.dispose();sheet?.posters.value.dispose();
   }
   this.land?.ground.userData.printed?.dispose();
   disposeTree(this.root);
   disposeTree(this.air);
 }
}
export class Journey {
 constructor(view){
   this.view=view;
   this.view.jelly=jellyShader(view);
   this.view.tides=tideShader(view);
   this.sky=new Sky(view);
   this.stock=new RollingStock(view);
   this.stock.saloon=new Saloon(view,this.stock);
   this.capsule=new Capsule(view,this.stock);
   this.fx=new Atmospherics(view);
   this.transit=new Transit(view);
   this.active=null;this.incoming=null;
   this.emberSeed=Math.floor(Math.random()*0x40000000);
 }
 async embark(index=0){
   // Start linking the programs in parallel while the islands and the railway
   // are being built. Include the variants that only occur on later planets.
   const v=this.view,r=v.renderer;
   const samples=new T.Group(),g=new T.PlaneGeometry(1,1);
   for(const mat of [v.depth,v.terrain,v.rail,v.jelly,this.transit.streamMat,this.transit.spaceMat,this.transit.wakeMat,this.transit.throatMat,...Object.values(this.transit.comet)]){
     samples.add(new T.Mesh(g,mat));
   }
   if(index===0||inWorks(index)||inDunes(index)||inSquall(index)||inVale(index)||inReef(index)||inPiano(index)||inRumble(index)||inMaw(index)||inCastle(index)||inEmbers(index)||inSun(index)||inMoon(index)||inJunction(index)||inLaundry(index)||inJungle(index)||inCaverns(index)||inOilfield(index)||inLibrary(index)||inMagitech(index)||inMountain(index)||inArcade(index)||inSkywhale(index)||inLanterns(index)||inPetri(index)||inCanyon(index))v.startLocal(index);
   for(const mat of v.departure?[v.depth,v.surface]:[v.depth,v.surface,v.tides])samples.add(new T.InstancedMesh(g,mat,1));
   v.scene.add(samples);
   const shaders=r.compileAsync(v.scene,v.camera);
   // Stops without cloud banks still need the vapor atlas uploaded
   // before the first approach to a cloudier planet.
   if(inSun(index)||inMoon(index)||inJunction(index)||inLaundry(index)||inJungle(index)||inCaverns(index)||inOilfield(index)||inLibrary(index)||inMagitech(index)||inMountain(index)||inArcade(index)||inSkywhale(index)||inLanterns(index)||inPetri(index)||inCanyon(index))r.initTexture(v.u.vapor.value);
   const initial=this.incoming=new World(index,this);
   while(!initial.ready){
     await new Promise(requestAnimationFrame);
     initial.advance(performance.now()+(v.preview?10:14));
   }
   await shaders;
   while(!v.readyToLand(initial.route))await new Promise(requestAnimationFrame);
   samples.removeFromParent();
   for(const obj of samples.children)if(obj.isInstancedMesh)obj.dispose();
   g.dispose();
 }
 prime(){
   // Exercise the real glass, jets, particles and their blending states before
   // the clock starts. A one-pixel scissor keeps driver setup out of the launch.
   const view=this.view,r=view.renderer;
   const geometry=new T.PlaneGeometry(1,1);
   geometry.setAttribute('fringe',new T.Float32BufferAttribute([0,0,0,0],1));
   const sample=new T.Mesh(geometry,view.jelly);
   sample.frustumCulled=false;view.misc.add(sample);
   const scissor=r.getScissor(new T.Vector4());
   r.setScissor(0,0,1,1);r.setScissorTest(true);
   this.render(this.active.i*36+26.78);
   r.setScissorTest(false);r.setScissor(scissor);
   view.misc.remove(sample);geometry.dispose();view.mirrorFresh=false;
 }
 arrive(i){
   if(this.active)this.active.dispose();
   if(this.incoming&&this.incoming.i!==i){this.incoming.dispose();this.incoming=null}
   this.active=this.incoming||new World(i,this);
   this.incoming=null;
   this.active.advance(Infinity);
   this.active.attach(this.view);
   if(this.active.route.embers)this.emberSeed++;
   if(!this.primed){this.primed=true;this.prime()}
 }
 // Manual and automatic arrivals share the same one-world staging slot.
 // Scrubbing through destinations cancels unfinished construction immediately.
 stage(i,budget){
   if(this.incoming&&this.incoming.i!==i){
     this.incoming.dispose();this.incoming=null;
   }
   // Re-selecting The Last Fires rebuilds the whole street in the usual
   // staging slot, leaving the old scene visible until the swap.
   if(this.active.i===i&&!this.active.route.embers)return true;
   if(!this.incoming)this.incoming=new World(i,this);
   if(!this.incoming.ready)this.incoming.advance(performance.now()+budget);
   const ready=this.incoming.ready;
   return ready&&this.view.readyToLand(this.incoming.route);
 }
 prepare(age){
   // Leave the first cutting and the busy arrival platforms free for the
   // current ride. There are still hundreds of frames to stage the next.
   const route=this.active.route;
   if(age<(route.atlantic?4.374:route.station?14.396:route.sewer?3.01:route.works?3.175:route.squall?2.387:route.dunes?2.43:1.16))return;
   this.stage(this.active.i+1,age>24?3.2:this.view.preview?.78:1.02);
 }
 restart(){
   this.view.mirrorFresh=false;
   this.stock.saloon.restart();
   if(this.active.route.embers&&this.incoming?.i===this.active.i&&this.incoming.ready){
     this.view.baked=null;
     this.arrive(this.active.i);
   }else this.active?.land.replay?.();
 }
 render(t,stationView){
   const state=timeline(t),view=this.view;
   // The platform cameras are already at the Junction while the
   // Express is still in orbit. Keep local light and the prelinked
   // station programs until the train reaches the same altitude.
   if(stationView&&inJunction(state.world)&&state.age>=stationStart-.00001&&state.age<0){
     state.space=state.high=0;
   }
   if(view.departure)view.selectClimate(state);
   if(this.active?.i!==state.world)this.arrive(state.world);
   this.state=state;
   const {route:track,rail,land,starMesh}=this.active;
   const route=state.ferry?track.aboard(state.ferry):track;
   const {guests,hail}=this.stock.saloon;
   state.wave=t-guests.friend.start;
   if(state.ferry&&!withinEarshot(state.age-state.wave))state.wave=Infinity;
   if(route.junction&&hail&&t>=hail.time){
     state.wave=t-hail.time;
     state.hail=hail;
   }
   const aspect=view.w/view.h;
   if(!stationView||!land.stationView?.(stationView,state,aspect))follow(view.camera,route,state,aspect);
   setWeather(view.u,state,view.camera);
   view.keeperTarget=null;view.keyboard=null;view.arcadePlay=null;
   rail.update(state.s,state.ferry);land.update(state);this.sky.update(state);
   this.stock.update(route,state);land.updateTrain?.(this.stock,state);this.capsule.update(route,state);
   this.stock.saloon.update(view,this.stock,state);
   this.transit.update(route,state,starMesh);
   this.fx.update(route,state,this.stock,land,this.capsule,this.transit);
   view.draw(route,state);
   view.prepareVoyage();
   if((route.atlantic||route.station||route.sewer||route.works||route.dunes||route.squall||route.vale||route.reef||route.piano||route.rumble||route.maw||route.castle||route.embers||route.sun||route.moon||route.junction||route.laundry||route.jungle||route.caverns||route.oilfield||route.library||route.magitech||route.mountain||route.arcade||route.skywhale||route.lanterns||route.petri||route.canyon)&&view.baked!==route.index&&state.high>.999&&state.age> -5.88&&state.age<0){
     if(land.upload!==false)view.primeTerrain(land);
     else if(state.age> -4.82){
       // Cast exactly the same shadow as on first sight of the land. The
       // sky still hides the tracks below. An immediate jump to the surface
       // uses the ordinary synchronous bake in draw().
       try{
         rail.update(-180);land.ground.visible=true;
         view.bake(route,this.active.root);
       }finally{
         land.ground.visible=false;rail.update(state.s);
       }
     }
   }
   return state;
 }
}

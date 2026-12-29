import {T,v,sin,cos,PI,clamp,max,min} from './math.js';
import {makeUniforms,planetFor} from './weather.js';
import {circuit,inCanyon,inPetri,inLanterns,inSkywhale,inArcade,inMountain,inMagitech,inLibrary,inOilfield,inCaverns,inLaundry,inJungle,inJunction,inMoon,inSun,inEmbers,inCastle,inMaw,inRumble,inPiano,inReef,inVale,inSquall,inDunes,inWorks,inAtlantic,inMeridian,inSewer} from './line.js';
import {SECONDS,timeline} from './track.js';
import {encounter,wormhole,fold,greatComet} from './starline.js';
import {switcher,still,dissolve} from './switcher.js';
import {Shape} from './shape.js';
import {Renderer} from './render.js';
import {Soundtrack,soundBank} from './music.js';
import {Journey} from './journey.js';
import {opening as stationStart} from './junction/views/replay.js';
import {stationMenu} from './junction/views/menu.js';

const params=new URLSearchParams(location.search);
const preview=params.get('preview')==='1';
const target=preview?null:params.get('world');
const moonlight=target==='skywhale'&&params.get('view')==='moonlight';
const sunset=target==='canyon'&&params.get('view')==='sunset';
const violet=target==='petri'&&params.get('view')==='violet';
const dawn=target==='lanterns'&&params.get('view')==='dawn';
const transition=!preview&&!target&&params.get('transition');
const warp=transition==='fold'?fold:transition==='wormhole'?wormhole:transition==='comet'?greatComet:null;
if(warp||['ironworks','lodestar','thunderbell','voxel','seafloor','piano','rumble','maw','castle','embers','sun','moon','junction','laundry','jungle','caverns','oilfield','library','magitech','mountain','arcade','skywhale','lanterns','petri','canyon'].includes(target)){
 const poster=document.getElementById('opening');
 for(const source of poster.querySelectorAll('source'))source.remove();
 // Open on the approach to preserve the reveal of the main landmarks.
 let image=warp?transition:target;
 if(['maw','castle','moon','junction','laundry','jungle','caverns','oilfield','library','magitech','mountain','arcade','skywhale','lanterns','petri','canyon'].includes(target))image+='-arrival';
 if(['junction','laundry','jungle','caverns','oilfield','library','magitech','mountain','arcade','skywhale','lanterns','petri','canyon'].includes(target)&&innerWidth/innerHeight<.7)image=target+'-portrait';
 if(warp===greatComet&&innerWidth/innerHeight<.7)image='comet-portrait';
 if(moonlight)image=innerWidth/innerHeight<.7?'skywhale-moonlight-portrait':'skywhale-moonlight';
 if(sunset)image=innerWidth/innerHeight<.7?'canyon-sunset-portrait':'canyon-sunset';
 if(violet)image=innerWidth/innerHeight<.7?'petri-violet-portrait':'petri-violet';
 if(dawn)image=innerWidth/innerHeight<.7?'lanterns-dawn-portrait':'lanterns-dawn';
 poster.querySelector('img').src='./assets/'+image+'.webp';
}
const canvas=document.getElementById('ride');
const sound=document.getElementById('sound');
const warning=document.getElementById('warning');
launch().catch(error=>{warning.hidden=false;console.error(error)});

async function launch(){
 // Give the opening view a paint while the graphics driver starts.
 await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:preview?'low-power':'high-performance'});
 if(!gl){warning.hidden=false;return}
 const opening=document.getElementById('opening');
 const u=await makeUniforms();
 const view=new Renderer(canvas,gl,u,preview);
 Shape.tile=view.tile;
 const journey=new Journey(view);
 // An optional deep link opens on a specific planet. The gallery always
 // starts at the coast, and the normal endless timetable takes over.
 let start=0;
 if(target||warp)for(let i=0;i<circuit;i++){
   if(warp?encounter(i)===warp:planetFor(i).id===target){start=i;break}
 }
 // Use the actual second circuit so the scenery, music and
 // flight out all match the return visit on the continuous route.
 if(moonlight||dawn||violet||sunset)start+=circuit;
 if(target==='arcade'&&params.get('view')==='sunset')start+=circuit;
 const linking=journey.embark(start);
 const bank=preview?null:soundBank();
 await linking;
 const audio=preview?null:new Soundtrack(sound,bank);
 if(!preview)journey.stock.saloon.greet(canvas,view,audio);
 // Allow time to see the entrance as the train comes down from orbit.
 const arrival=i=>i?i*SECONDS+(inCanyon(i)?-2.78:inPetri(i)?-2.82:inLanterns(i)?-2.46:inSkywhale(i)||inArcade(i)?-2.84:inMountain(i)?-3.24:inMagitech(i)?-1.98:inLibrary(i)?-1.87:inOilfield(i)?-2.28:inCaverns(i)?-1.63:inLaundry(i)?-1.96:inJungle(i)?-2.22:inJunction(i)?-2.47:inMoon(i)?-2.24:inSun(i)?-2.34:inEmbers(i)?-1.92:inCastle(i)?-2.42:inMaw(i)?-1.92:inRumble(i)?-2.04:inPiano(i)?-1.94:inReef(i)?-3.1:inVale(i)?-2.1:inSquall(i)?-2.13:inDunes(i)?-2.074:inWorks(i)?-2.385:inAtlantic(i)?-1.947:inMeridian(i)?-2.165:inSewer(i)?-1.983:5.051):0;
 const requested=target==='junction'&&params.get('view');
 let stationView=requested==='trains'||requested==='locals'?requested:'';
 const entry=i=>stationView?i*SECONDS+stationStart:arrival(i);
 let jump=null,veil=null;
 function travel(i,mode=''){
   veil?.remove();veil=null;
   view.express(i);
   jump={i,mode,ready:false};deadline=-1;
 }
 const locate=preview?null:switcher(start,travel);
 const views=preview?null:stationMenu(travel);
 let running=false,frame=0,last=-1,elapsed=warp?start*SECONDS+(warp===greatComet?27.82:25.76):entry(start),paused=false,resize=true,state,blocked=false,deadline=-1;
 let samples=0,late=0,rate=60;
 function draw(){
   if(resize){
     view.resize(max(1,innerWidth),max(1,innerHeight),devicePixelRatio||1);
     rate=preview&&max(innerWidth,innerHeight)<660?30:60;
     resize=false;
   }
   state=journey.render(elapsed,stationView);
   if(stationView&&!inJunction(state.world))stationView='';
   views?.(state,stationView,!!jump&&jump.i!==state.world);
   audio?.update(state);
   if(!jump)locate?.(state.world);
 }
 function loop(t){
   frame=0;
   if(!running)return;
   frame=requestAnimationFrame(loop);
   const period=1000/rate;
   if(t<deadline-1.6&&!resize)return;
   const delta=last<0?0:t-last;
   last=t;
   deadline=deadline<0||deadline<t-period*.72?t+period:deadline+period;
   const next=elapsed+clamp(delta*.001,0,.100);
   let sheet;
   if(jump?.ready){
     stationView=jump.mode;
     elapsed=entry(jump.i);
     sheet=jump.sheet;jump=null;
     audio?.restart();journey.restart();
   }else if(!jump||!state||timeline(next).world===state.world){
     // Keep cruising during construction, stopping short of an automatic
     // world exchange if a manual request arrives exactly at the boundary.
     elapsed=next;
   }
   draw();
   if(sheet){
     veil=sheet;
     dissolve(canvas,sheet,old=>{if(veil===old)veil=null});
   }
   if(view.frame===2){
     opening.remove();
     last=deadline=-1;
   }
   if(jump){
     if(journey.stage(jump.i,10)){
       jump.sheet=still(canvas);
       jump.ready=true;
     }
   }else journey.prepare(state.age);
   // Limit GPU work for small grid tiles and adapt the render size under load.
   if(delta>period*1.44)late++;
   if(++samples>=rate*3){
     if(late>samples*.24&&view.scale>.60){
       view.scale=max(.58,view.scale-.14);resize=true;
     }
     samples=late=0;
   }
 }
 function schedule(){
   const go=!document.hidden&&!paused&&!blocked;
   if(go===running)return;
   audio?.visibility(go);
   running=go;last=deadline=-1;
   if(running)frame=requestAnimationFrame(loop);
   else{cancelAnimationFrame(frame);frame=0}
 }
 addEventListener('resize',()=>{resize=true;view.scale=1;deadline=-1});
 document.addEventListener('visibilitychange',schedule);
 addEventListener('pagehide',()=>{blocked=true;schedule()});
 addEventListener('pageshow',()=>{blocked=false;resize=true;schedule()});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();blocked=true;schedule();view.releaseGPU()});
 canvas.addEventListener('webglcontextrestored',()=>{blocked=false;resize=true;view.baked=null;schedule()});
 DEBUG:if(DEVELOPMENT){
   window.__ride={
     view,sky:journey.sky,u,journey,audio,
     seek(t){elapsed=t;paused=true;schedule();view.mirrorFresh=false;draw();return this.stats()},
     resume(){paused=false;schedule()},
     stats(){let info=view.renderer.info;return{state,elapsed,running,draws:info.render.calls,tris:info.render.triangles,memory:info.memory,frame:view.frame,scale:view.scale}},
     get route(){return journey.active?.route}
   };
 }
 schedule();
}

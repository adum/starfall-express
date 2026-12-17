import {T,v,sin,cos,PI,clamp,max,min} from './math.js';
import {makeUniforms,planetFor} from './weather.js';
import {circuit,inMaw,inRumble,inPiano,inReef,inVale,inSquall,inDunes,inWorks,inAtlantic,inMeridian,inSewer} from './line.js';
import {SECONDS,timeline} from './track.js';
import {encounter,wormhole} from './starline.js';
import {switcher,still,dissolve} from './switcher.js';
import {Shape} from './shape.js';
import {Renderer} from './render.js';
import {Soundtrack,soundBank} from './music.js';
import {Journey} from './journey.js';

const params=new URLSearchParams(location.search);
const preview=params.get('preview')==='1';
const target=preview?null:params.get('world');
const warp=!preview&&!target&&params.get('transition')==='wormhole';
if(warp||['ironworks','lodestar','thunderbell','voxel','seafloor','piano','rumble','maw'].includes(target)){
 const poster=document.getElementById('opening');
 for(const source of poster.querySelectorAll('source'))source.remove();
 // Let Blackjaw's opening stretch stay empty until the head actually rises.
 const image=warp?'wormhole':target==='maw'?'maw-arrival':target;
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
   if(warp?encounter(i)===wormhole:planetFor(i).id===target){start=i;break}
 }
 const linking=journey.embark(start);
 const bank=preview?null:soundBank();
 await linking;
 const audio=preview?null:new Soundtrack(sound,bank);
 if(!preview)journey.stock.saloon.greet(canvas,view,audio);
 // Allow time to see the entrance as the train comes down from orbit.
 const arrival=i=>i?i*SECONDS+(inMaw(i)?-1.92:inRumble(i)?-2.04:inPiano(i)?-1.94:inReef(i)?-3.1:inVale(i)?-2.1:inSquall(i)?-2.13:inDunes(i)?-2.074:inWorks(i)?-2.385:inAtlantic(i)?-1.947:inMeridian(i)?-2.165:inSewer(i)?-1.983:5.051):0;
 let jump=null,veil=null;
 const locate=preview?null:switcher(start,i=>{
   veil?.remove();veil=null;
   view.express(i);
   jump={i,ready:false};deadline=-1;
 });
 let running=false,frame=0,last=-1,elapsed=warp?start*SECONDS+25.76:arrival(start),paused=false,resize=true,state,blocked=false,deadline=-1;
 let samples=0,late=0,rate=60;
 function draw(){
   if(resize){
     view.resize(max(1,innerWidth),max(1,innerHeight),devicePixelRatio||1);
     rate=preview&&max(innerWidth,innerHeight)<660?30:60;
     resize=false;
   }
   state=journey.render(elapsed);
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
     elapsed=arrival(jump.i);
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

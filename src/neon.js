import {v,place,PI,sin,cos,smooth,clamp,max,min,floor,hash} from './math.js';
import {streets} from './streets.js';
import {oracle} from './oracle.js';
import {traffic} from './aircars.js';
import {shower} from './shower.js';
import {bores} from './bores.js';
import {portals} from './district.js';

export function* neon(land){
 const {view,route}=land;
 land.signalPoints=[];land.vents=[];land.cues=[];
 const cuts=portals.flat().map(s=>-route.at(s).z);
 yield* bores(land);
 oracle(land);yield;
 const lamps=traffic(land);
 shower(land);
 view.compileCity();yield;
 yield* streets(land);
 view.renderer.initTexture(view.cityFacade.uniforms.posters.value);
 land.updaters.push(state=>view.u.bores.value.set(...cuts));
 land.particles=(state,lights,steam)=>{
   const t=state.t,eye=view.camera.position;
   if(state.high>.99)return;
   lamps(state,lights);
   for(let i=0;i<land.signalPoints.length;i++){
     const p=land.signalPoints[i];
     if(p.distanceToSquared(eye)>54000)continue;
     const flicker=smooth(.31,.66,sin(t*3.2+.76*i));
     lights.add(p,4.44,4.44,0xff3031,.18+flicker*.72,.32);
   }
   for(let [p,tint,w] of land.cues){
     if(p.distanceToSquared(eye)<7500)lights.add(p,w,w,tint,.546,.34);
   }
   for(let i=0;i<land.vents.length;i++){
     const p=land.vents[i];
     if(p.distanceToSquared(eye)>3210)continue;
     for(let j=0;j<4;j++){
       const a=(t*.516+j*.25+i*.761)%1;
       let w=1.58+a*5.85;
       steam.add(place(p,sin(i)*a*.73,4*a,1.2*a),w,w*.87,i%2?0xf795d6:0x7acafa,.266*(1.-a),.71*i+j*.382,a*.55);
     }
   }
 };
}

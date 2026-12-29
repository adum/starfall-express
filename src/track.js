import {T,v,axisY,cross,dir,clamp,smooth,mix,mod,windowed,TAU,PI,sin,cos,floor,abs,orient,rng,place,max,min} from './math.js';

import {bellamarView,bellamarTurn} from './bellavia.js';
import {worksTurn,worksSpeed,worksShift,worksView} from './works-road.js';
import {galeShift,galeSpeed,galeTurn,galeView,galeRise} from './gale-line.js';
import {duneShift,duneSpeed,duneTurn,duneView} from './dune-line.js';
import {valeShift,valeSpeed,valeTurn,valeRise,valeView} from './voxel-line.js';
import {reefShift,reefSpeed,reefTurn,reefRise,reefView} from './reef-line.js';
import {pianoShift,pianoSpeed,pianoTurn,pianoView} from './piano-line.js';
import {rumbleView,rumbleTurn,rumbleShift,rumbleSpeed} from './rumble-line.js';
import {mawView,mawTurn,mawShift,mawSpeed} from './maw-line.js';
import {castleView,castleTurn} from './castle-line.js';
import {embersTurn,embersView} from './embers-line.js';
import {sunTurn,sunRise,sunView} from './sun-line.js';
import {junctionTurn,junctionRise,junctionSpeed,junctionShift,junctionView} from './junction/line.js';
import {moonTurn,moonRise,moonView} from './moon-line.js';
import {laundryView} from './laundry/line.js';
import {crossing,flyingTrack,whaleView} from './skywhale/line.js';
import {arcadeTurn,arcadeRise,arcadePitch,arcadeView} from './arcade/line.js';
import {mountainTurn,mountainPitch,mountainView} from './mountain/line.js';
import {tunnelBend,muralView} from './magitech/line.js';
import {libraryTurn,libraryView} from './library/line.js';
import {basinTurn,basinView} from './oilfield/line.js';
import {cavernTurn,cavernView} from './caverns/line.js';
import {jungleTurn,jungleView} from './jungle/line.js';
import {inCanyon,inPetri,inLanterns,inSkywhale,inArcade,inMountain,inMagitech,inLibrary,inOilfield,inCaverns,inLaundry,inJungle,inJunction,inMoon,inSun,inEmbers,inCastle,inMaw,inRumble,inPiano,inReef,inVale,inSquall,inDunes,inWorks,inBellamar} from './line.js';
import {hallTurn,hallShift,hallSpeed,timeInHall} from './meridian-base.js';
import {capeTurn} from './headlands.js';
import {gutterTurn,lockShift,lockSpeed,wickView} from './wick-route.js';
import {inCity,inBlizzard,inAtlantic,inMeridian,inSewer} from './line.js';
import {winterBend,passShift,passSpeed} from './drifts.js';
import {subwayTurn,enclosed} from './district.js';
import {camPhase,stroke} from './motion.js';
import {airBend,encounter,wormhole,fold,entry,exit} from './starline.js';

import {canyonTurn,canyonPitch,canyonView} from './canyon/line.js';
import {dishTurn,dishRise,dishView} from './petri/line.js';
import {gardenTurn,gardenRise,gardenView} from './lanterns/line.js';

// A journey is parameterized by arc length. One leg is 432 m at cruising speed,
// followed by 768 m of ascent, coasting and braking. The lift profile is symmetric.
export const LEG=1200, HALFWAY=816, SECONDS=36, SURFACE=24, SPEED=18;
const gain=69;
function ramp(t){const x=t*.25; return SPEED*t+gain*4*x*x*x*(1-.5*x)}
export function timeline(t){
 const w=floor(t/SECONDS), sec=t-w*SECONDS;

 const junction=inJunction(w)&&sec<SURFACE;
 const maw=inMaw(w)&&sec<SURFACE;
 const rift=inRumble(w)&&sec<SURFACE;
 const palace=inPiano(w)&&sec<SURFACE;
 const reef=inReef(w)&&sec<SURFACE;
 const vale=inVale(w)&&sec<24;
 const squall=inSquall(w)&&sec<24;
 const dunes=inDunes(w)&&sec<24;
 const works=inWorks(w)&&sec<24;
 const grotto=sec>5.114&&sec<20.42&&inBlizzard(w);
 const sewer=sec>1&&sec<23&&inSewer(w);
 const concourse=sec>1.711&&sec<13.068&&inMeridian(w);
 const s=sec<24 ? sec*18+(junction?junctionShift(sec):maw?mawShift(sec):rift?rumbleShift(sec):palace?pianoShift(sec):reef?reefShift(sec):vale?valeShift(sec):squall?galeShift(sec):dunes?duneShift(sec):works?worksShift(sec):grotto?passShift(sec):concourse?hallShift(sec):sewer?lockShift(sec):0) : sec<28 ? 432+ramp(sec-24) : sec<32 ? 642+(sec-28)*87 : LEG-ramp(36-sec);
 const k=s>=HALFWAY?1:0;
 const d=s-k*LEG, age=sec-k*SECONDS;
 const boost=windowed(24,28,32,36,sec);
 const sector=boost>0?encounter(w):-1;
 const tunnel=sector===wormhole?windowed(entry-143,entry+12,exit-35,exit+71,s):0;
 const lens=sector===fold?windowed(590,703,935,1042,s):0;
 // Keep the hatches locked between flights. The jets light as the tail
 // breaks the surface and cut out again before the next dive.
 const canyon=inCanyon(w+k),whale=inSkywhale(w+k),dish=inPetri(w+k);
 const submerged=inReef(w+k),cam=dish||submerged||inSun(w+k)||inMoon(w+k)||inJunction(w+k)?stroke:camPhase(sec,w);
 return {world:w+k,flight:w,sec,age,ferry:whale?crossing(age):null,s:d,raw:s,v:junction?junctionSpeed(sec):maw?mawSpeed(sec):rift?rumbleSpeed(sec):palace?pianoSpeed(sec):reef?reefSpeed(sec):vale?valeSpeed(sec):squall?galeSpeed(sec):dunes?duneSpeed(sec):works?worksSpeed(sec):grotto?passSpeed(sec):concourse?hallSpeed(sec):sewer?lockSpeed(sec):18+boost*69,boost,cam,submerged,
    seal:smooth(.425,5.241,cam),deploy:smooth(.064,1.028,cam),tunnel,fold:lens,
    fire:canyon?windowed(24.06,25.66,31.8,32.96,sec):dish?windowed(25.26,26.94,32.16,33.45,sec):submerged?windowed(27.14,27.64,32.16,32.85,sec):windowed(23.25,24.3,32.2,35.85,sec),
    // Clear orbital lighting before the picker opens at -2.84 s.
    // This lets the local shaders stay active while the long route links.
    space:canyon||dish||whale||inLanterns(w+k)||inArcade(w+k)?windowed(513,680,950,1082,s):inMountain(w+k)?windowed(513,680,952,1046,s):submerged?windowed(561,680,950,1062,s):windowed(513,680,950,1110,s),
    high:canyon||dish||whale||inLanterns(w+k)||inArcade(w+k)?windowed(466,619,958,1108,s):inMountain(w+k)?windowed(466,619,976,1075,s):submerged?windowed(528,626,1008,1106,s):windowed(466,619,1015,1155,s),
    passage:windowed(467,570,1035,1155,s),t};
}
function heading(s,i) {
 // Different bends on each world, joined with a single high-altitude S curve.
 let q=floor((s+384)/LEG),d=s-LEG*q,n=i+q;
 let phase=n===0 ? 0 : sin(n*9.41+.44)*9.25+sin(n*5.736);
 let a=sin(d*.02035+phase-.79)*.525+.132*sin(d*.0375-1.62-phase*.3);
 if(inLaundry(n)||inSkywhale(n))a=0;
 if(inLanterns(n))a=gardenTurn(d);
 if(inCanyon(n))a=canyonTurn(d);
 if(inPetri(n))a=dishTurn(d);
 if(inArcade(n))a=arcadeTurn(d,n);
 if(inMountain(n))a=mountainTurn(d);
 if(inMagitech(n))a=tunnelBend(d);
 if(inLibrary(n))a=libraryTurn(d);
 if(inOilfield(n))a=basinTurn(d);
 if(inCaverns(n))a=cavernTurn(d);
 if(inJungle(n))a=jungleTurn(d);
 if(inJunction(n))a=junctionTurn(d);
 if(inMoon(n))a=moonTurn(d);
 if(inSun(n))a=sunTurn(d);
 if(inEmbers(n))a=embersTurn(d);
 if(inCastle(n))a=castleTurn(d);
 if(inMaw(n))a=mawTurn(d);
 if(inRumble(n))a=rumbleTurn(d);
 if(inPiano(n))a=pianoTurn(d);
 if(inReef(n))a=reefTurn(d);
 if(inVale(n))a=valeTurn(d,n);
 if(inSquall(n))a=galeTurn(d,n);
 if(inDunes(n))a=duneTurn(d,n);
 if(inWorks(n))a=worksTurn(d,n);
 if(inBellamar(n))a=bellamarTurn(d,n);
 if(inCity(n))a=subwayTurn(d,n);
 if(inBlizzard(n))a=winterBend(d,n);
 if(inMeridian(n))a=hallTurn(d,n);
 if(inAtlantic(n))a=capeTurn(d,n);
 if(inSewer(n))a=gutterTurn(d,n);
 let edge=inSkywhale(n)?smooth(-245,-127,d)*smooth(629,475,d):smooth(-240,-35,d)*smooth(670,445,d);
 let air=.295*sin((s+37)*TAU/LEG*2)+.115*sin((s-90)*TAU/LEG);
 return mix(air,a,edge)+airBend(s,i);
}
function pitch(s,index){
 let l=mod(s,LEG),k=min(l,2*HALFWAY-l);
 const flight=.87*smooth(428,567,k)*smooth(792,627,k)*(l>HALFWAY?-1:1);
 const leg=floor((s+384)/LEG);
 if(inCanyon(index+leg))return canyonPitch(s-LEG*leg,flight);
 if(inPetri(index+leg))return flight*(1-windowed(-258,-137,452,556,s-LEG*leg));
 if(inLanterns(index+leg))return flight*(1-windowed(-224,-66,127,301,s-LEG*leg));
 if(inSkywhale(index+leg))return flight*(1-windowed(-249,-134,464,546,s-LEG*leg));
 if(inArcade(index+leg))return arcadePitch(s-LEG*leg,flight);
 return inMountain(index+leg)?mountainPitch(s-LEG*leg,flight):flight;
}
export class Route {
 constructor(index){
   this.canyon=inCanyon(index);
   this.petri=inPetri(index);
   this.lanterns=inLanterns(index);
   this.skywhale=inSkywhale(index);
   this.arcade=inArcade(index);
   this.mountain=inMountain(index);this.magitech=inMagitech(index);this.library=inLibrary(index);this.oilfield=inOilfield(index);this.caverns=inCaverns(index);this.laundry=inLaundry(index);this.jungle=inJungle(index);
   this.junction=inJunction(index);this.moon=inMoon(index);this.sun=inSun(index);this.embers=inEmbers(index);this.castle=inCastle(index);this.maw=inMaw(index);this.rumble=inRumble(index);this.piano=inPiano(index);this.reef=inReef(index);
   this.index=index;this.vale=inVale(index);this.squall=inSquall(index);this.dunes=inDunes(index);this.works=inWorks(index);this.bella=inBellamar(index);this.city=inCity(index);this.blizzard=inBlizzard(index);this.atlantic=inAtlantic(index);this.station=inMeridian(index);this.sewer=inSewer(index);
   this.points=[];
   const pt=this.points;
   const at=(s,p)=>{
     const land=this.canyon||this.petri||this.lanterns||this.skywhale||this.arcade||this.mountain||this.magitech||this.library||this.oilfield||this.caverns||this.laundry||this.jungle||this.embers||this.castle||this.maw||this.rumble||this.piano||this.station||this.sewer||this.works?0:smooth(-150,-30,s)*smooth(540,392,s);
     return place(p,0,this.petri?dishRise(s):this.lanterns?gardenRise(s):this.arcade?arcadeRise(s):this.junction?junctionRise(s):this.moon?moonRise(s):this.sun?sunRise(s):this.reef?reefRise(s):this.vale?valeRise(s):this.squall?galeRise(s):land*(1.4*sin(s*.022)+.61*sin(s*.041+.6)),0);
   };
   pt[904]=at(0,v());
   for(let sign of [-1,1]){
     let p=v(),end=sign>0?1380:904;
     for(let k=1;k<=end;k++){
       let l=sign*(k-.5),yaw=heading(l,index),tilt=pitch(l,index);
       p.x+=sign*sin(yaw)*cos(tilt);
       p.y+=sign*sin(tilt);
       p.z-=sign*cos(yaw)*cos(tilt);
       pt[904+sign*k]=at(sign*k,p);
     }
   }
 }
 aboard(ferry){return flyingTrack(this,ferry)}
 at(s,out=v()){
   let j=clamp(s+904,0,this.points.length-1.001),i=floor(j);
   return out.lerpVectors(this.points[i],this.points[i+1],j-i);
 }
 frame(s,span=1){
   let p=this.at(s),f=dir(this.at(s-span),this.at(s+span)),r=cross(f,axisY).normalize(),u=cross(r,f);
   const xyz=(x=0,y=0,z=0)=>p.clone().addScaledVector(r,x).addScaledVector(u,y).addScaledVector(f,z);
   return {s,p,f,r,u,xyz};
 }
 // Inverse lookup for cutting away terrain beside the right of way.
 atZ(z){
   let p=this.points,a=0,b=p.length-1;
   while(b-a>1){let m=(a+b)>>1;if(p[m].z>z)a=m;else b=m}
   let t=clamp((z-p[a].z)/(p[b].z-p[a].z));
   return {x:mix(p[a].x,p[b].x,t),y:mix(p[a].y,p[b].y,t),s:a-904+t};
 }
}
export function follow(camera,route,state,aspect){
 const {s,boost,fire,t,tunnel}=state;
 const p=route.at(s), f=dir(route.at(s-5),route.at(s+27)), r=cross(f,axisY).normalize(),u=cross(r,f);
 // Start on the rear axle arc. Blackjaw pulls out over the gorge for the ambush.
 const narrow=smooth(1.74,.6,aspect),portrait=clamp((.985-aspect)/.52);
 // As the end doors swing down, ease a few degrees round the same
 // radius so the latches on both sides of the arch are in sight.
 const door=smooth(2.13,5.232,state.cam)*smooth(.564,0,boost);
 // A slightly tighter field of view lets the rider see into the cars.
 // Keep the full orbital vista as speed and elevation rise.
 const parlor=(1-smooth(.01,.864,boost))*(1-.66*state.seal);
 const hall=route.station?timeInHall(state.age)*(1-state.high):0;
 const clock=hall*windowed(48,96,153,198,s);
 const cape=route.atlantic?windowed(-5.42,-1.202,22.251,26.895,state.age):0;
 const bore=route.city?enclosed(s,0,22,37):0;
 const storm=route.blizzard?(1-state.high):0;
 const x=(mix(9.7,6.5,narrow)-hall*(.88-.415*narrow)-clock*1.364+storm*(.724-.52*portrait)-3.883*portrait-door*(3.88-1.18*narrow)*(1-.821*portrait))*(1-bore*.56);
 const y=mix(8.45,9.31,narrow)-hall*(1.042+.39*narrow)-clock*.753+storm*(.662+.11*narrow)-door*1.056-.39*parlor-bore*1.38,z=Math.sqrt(16.7**2-x*x-y*y);
 const target=p.clone().addScaledVector(f,14.5).addScaledVector(u,4.34-1.296*storm-.386*state.seal-.292*parlor).addScaledVector(r,-.65-.177*portrait-.746*windowed(.34,.89,1.03,1.51,aspect)+.644*door-.304*portrait*state.deploy);
 if(hall)target.addScaledVector(u,hall*(5.847-.802*portrait)-clock*1.04)
    .addScaledVector(r,-hall*(.421+.136*portrait)+clock*.856);
 const gaze=storm*windowed(138,191,199,233,s);
 if(gaze)target.addScaledVector(r,-gaze*(1.729+1.256*narrow+2.267*portrait)).addScaledVector(u,gaze*(1.466-.737*portrait));
 camera.position.copy(p).addScaledVector(f,-z).addScaledVector(r,x).addScaledVector(u,y);
 camera.up.copy(u);
 // Slip towards the centre of the track and bank gently with the vortex.
 // Keep the same rear-axle distance even through the orbital handoff.
 if(tunnel){
   const bank=sin((state.raw-entry)*.023);
   const dx=x*(1-tunnel*(.267+.161*bank)),dy=y+tunnel*(.84*bank-.76);
   camera.position.copy(p).addScaledVector(f,-Math.sqrt(16.7**2-dx**2-dy**2)).addScaledVector(r,dx).addScaledVector(u,dy);
   target.addScaledVector(u,tunnel*(.59+.81*bank)).addScaledVector(r,-1.44*tunnel);
 }
 if(cape){
   // Read a long chord behind the tail, keeping one radius, one lens and
   // one continuous flight through the cuts. The track guides the eye.
   const horizon=dir(route.at(s-28),route.at(s+13));
   const lateral=cross(horizon,axisY).normalize(),lift=cross(lateral,horizon);
   const glider=(a,b)=>{const k=clamp((s-a)/(b-a));return k*k*k*(10+k*(-15+6*k))};
   const view=glider(47,118)*glider(191,118)+glider(173,261)*glider(352,261);
   const lamp=glider(153,237)*glider(338,257);
   const dx=5.393-.498*narrow-2.126*portrait+view*(1.748-.67*portrait);
   const dy=6.965+.568*narrow+view*1.434;
   const offset=horizon.clone().multiplyScalar(-Math.sqrt(16.7**2-dx**2-dy**2))
     .addScaledVector(lateral,dx).addScaledVector(lift,dy);
   camera.position.sub(p).lerp(offset,cape).setLength(16.7).add(p);
   // Compose the surf and the light over many seconds without snapping
   // to either landmark, including when the camera is deep under rock.
   const ahead=dir(route.at(s-16),route.at(s+47)),level=cross(ahead,axisY).normalize();
   const sight=p.clone().addScaledVector(ahead,15.25)
     .addScaledVector(level,-2.22-.634*narrow-1.796*view-lamp*(1.73+1.134*narrow+1.603*portrait))
     .addScaledVector(axisY,3.535-.623*view+.795*lamp);
   target.lerp(sight,cape);
   camera.up.lerp(axisY,cape).normalize();
 }
 const coast=route.bella&&bellamarView(camera,target,route,state,aspect,narrow,portrait);
 const laundry=route.laundry&&laundryView(camera,target,route,state,aspect,narrow,portrait);
 const gorge=route.canyon&&canyonView(camera,target,route,state,aspect,narrow,portrait);
 const dish=route.petri&&dishView(camera,target,route,state,aspect,narrow,portrait);
 const garden=route.lanterns&&gardenView(camera,target,route,state,aspect,narrow,portrait);
 const whale=route.skywhale&&whaleView(camera,target,route,state,aspect,narrow,portrait);
 const game=route.arcade&&arcadeView(camera,target,route,state,aspect,narrow,portrait);
 const ascent=route.mountain&&mountainView(camera,target,route,state,aspect,narrow,portrait);
 const mural=route.magitech&&muralView(camera,target,route,state,aspect,narrow,portrait);
 const reading=route.library&&libraryView(camera,target,route,state,aspect,narrow,portrait);
 const basin=route.oilfield&&basinView(camera,target,route,state,aspect,narrow,portrait);
 const cave=route.caverns&&cavernView(camera,target,route,state,aspect,narrow,portrait);
 const jungle=route.jungle&&jungleView(camera,target,route,state,aspect,narrow,portrait);
 const junction=route.junction&&junctionView(camera,target,route,state,aspect,narrow);
 const lunar=route.moon&&moonView(camera,target,route,state,aspect,narrow,portrait);
 const solar=route.sun&&sunView(camera,target,route,state,aspect,narrow,portrait);
 const fires=route.embers&&embersView(camera,target,route,state,aspect,narrow,portrait);
 const castle=route.castle&&castleView(camera,target,route,state,aspect,narrow,portrait);
 const jaws=route.maw&&mawView(camera,target,route,state,aspect,narrow,portrait);
 const rift=route.rumble&&rumbleView(camera,target,route,state,aspect,narrow,portrait);
 const palace=route.piano&&pianoView(camera,target,route,state,aspect,narrow,portrait);
 const reef=route.reef&&reefView(camera,target,route,state,aspect,narrow,portrait);
 const vale=route.vale&&valeView(camera,target,route,state,aspect,narrow,portrait);
 const jets=route.squall&&galeView(camera,target,route,state,aspect,narrow,portrait);
 const sand=route.dunes&&duneView(camera,target,route,state,aspect,narrow,portrait);
 const factory=route.works&&worksView(camera,target,route,state,aspect,narrow,portrait);
 const drain=route.sewer&&wickView(camera,target,route,state,aspect,narrow,portrait);
 camera.lookAt(target);
 const curve=cross(dir(route.at(s-5),route.at(s+7)),dir(route.at(s+16),route.at(s+28))).y;
 const roll=-(.075-.049*cape)*curve+fire*(sin(t*13)+sin(t*33))*.00092;
 camera.rotateZ(gorge?roll*(1-gorge.mixin):game?roll*(1-game.mixin):ascent?roll*(1-ascent.mixin):junction?roll*(1-junction.mixin):roll);
 if(tunnel)camera.rotateZ(tunnel*.148*sin((state.raw-entry)*.026-.643));
 camera.fov=max(52.55+hall*(23.268+.13*narrow)-clock*2.384+2.144*gaze+storm*3.65+smooth(1,.48,aspect)*10-parlor*mix(2.66,5.746,smooth(.826,1.315,aspect)),Math.atan((.326+.115*hall)/aspect)*360/PI)+boost*4.15+state.seal*2.82-door*4.33+1.915*portrait*state.deploy;
 if(cape)camera.fov=mix(camera.fov,max(53.312+5.23*narrow+8*portrait,Math.atan(.486/aspect)*360/PI),cape);
 if(coast)camera.fov=mix(camera.fov,coast.fov,coast.mixin);
 if(laundry)camera.fov=mix(camera.fov,laundry.fov,laundry.mixin);
 if(gorge)camera.fov=mix(camera.fov,gorge.fov,gorge.mixin);
 if(dish)camera.fov=mix(camera.fov,dish.fov,dish.mixin);
 if(garden)camera.fov=mix(camera.fov,garden.fov,garden.mixin);
 if(whale)camera.fov=mix(camera.fov,whale.fov,whale.mixin);
 if(game)camera.fov=mix(camera.fov,game.fov,game.mixin);
 if(ascent)camera.fov=mix(camera.fov,ascent.fov,ascent.mixin);
 if(mural)camera.fov=mix(camera.fov,mural.fov,mural.mixin);
 if(reading)camera.fov=mix(camera.fov,reading.fov,reading.mixin);
 if(basin)camera.fov=mix(camera.fov,basin.fov,basin.mixin);
 if(cave)camera.fov=mix(camera.fov,cave.fov,cave.mixin);
 if(jungle)camera.fov=mix(camera.fov,jungle.fov,jungle.mixin);
 if(junction)camera.fov=mix(camera.fov,junction.fov,junction.mixin);
 if(lunar)camera.fov=mix(camera.fov,lunar.fov,lunar.mixin);
 if(solar)camera.fov=mix(camera.fov,solar.fov,solar.mixin);
 if(fires)camera.fov=mix(camera.fov,fires.fov,fires.mixin);
 if(castle)camera.fov=mix(camera.fov,castle.fov,castle.mixin);
 if(jaws){camera.fov=mix(camera.fov,jaws.fov,jaws.mixin);camera.rotateZ(jaws.roll)}
 if(rift)camera.fov=mix(camera.fov,rift.fov,rift.mixin);
 if(palace)camera.fov=mix(camera.fov,palace.fov,palace.mixin);
 if(reef)camera.fov=mix(camera.fov,reef.fov,reef.mixin);
 if(vale)camera.fov=mix(camera.fov,vale.fov,vale.mixin);
 if(jets)camera.fov=mix(camera.fov,jets.fov,jets.mixin);
 if(sand)camera.fov=mix(camera.fov,sand.fov,sand.mixin);
 if(factory)camera.fov=mix(camera.fov,factory.fov,factory.mixin);
 if(drain)camera.fov=mix(camera.fov,drain.fov,drain.mixin);
 camera.fov+=tunnel*(8.22+3.31*sin((state.raw-entry)*.019));
 camera.aspect=aspect;
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
}

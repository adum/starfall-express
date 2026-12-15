import {v,smooth,windowed} from './math.js';

import {trainShed,roofPaint} from './train-shed.js';
import {floors,marble} from './concourse.js';

import {stationPrint,SignPainter} from './foundry-type.js';
import {timepiece} from './timepiece.js';

import {otherTrains} from './mail-train.js';

import {mailSorting} from './mail-sorting.js';
import {fanlights} from './fanlight.js';
import {porters,porterPaint} from './porters.js';
import {amenities,occlusion,castShadows} from './platform.js';
import {cityOfCopper} from './sky-port.js';
import {roomAir,flecks,mistPaint} from './coal-dust.js';
import {upperHall} from './upperhall.js';
import {principals} from './principal.js';
export function* grandMeridian(land){
 const {view}=land,u=view.u;
 land.lampList=[];land.pads=[];
 land.ornaments=[];
 land.sconces=(p,color,w=2.99,alpha=.659,star=.187)=>land.lampList.push([p,color,w,alpha,star]);
 land.updaters.push(state=>{
   const {age,s,wave}=state;
   const ring=windowed(.0,.13,1.016,2.144,wave);
   const open=smooth(17.09,20.281,age);
   u.meridian.value.set(age,s,ring,open);
 });
 if(!view.stationFX)view.stationFX={roof:roofPaint(view),floor:marble(view),paper:stationPrint(view),visitors:porterPaint(view),soot:occlusion(view),embers:flecks(view),mist:mistPaint(view)};
 view.compileStation();yield;
 yield* trainShed(land);
 yield* principals(land);
 yield* floors(land);
 yield* upperHall(land);
 land.painter=new SignPainter();
 yield* timepiece(land);
 yield* otherTrains(land);
 yield* mailSorting(land);
 yield* fanlights(land);
 yield* porters(land);
 yield* amenities(land);
 yield* cityOfCopper(land);
 castShadows(land);roomAir(land);
 land.painter.apply(land);land.painter=null;
 // Share a culling center between the two levels of each assembly. This is
 // important for the glass vault, where a gap would expose distant scenery.
 const tile=view.preview;
 const level=(name,small,threshold,reach)=>{
   const a=land.models.get(name),b=land.models.get(small);
   b.boundingSphere.copy(a.boundingSphere);
   a.userData.cull=[0,threshold];b.userData.cull=[threshold,reach];
 };
 // The ribs' rivets are visible from the concourse, but their full
 // profile is enough for shadows and the blurred marble reflection.
 level('iron rib','distant rib',tile?129:242,tile?391:485);
 level('main rib','far main rib',tile?139:311,tile?394:489);
 level('gaselier','far gaselier',tile?72:155,tile?254:325);
 for(const [name,lod] of [['iron rib','distant rib'],['main rib','far main rib'],['gaselier','far gaselier']]){
   land.models.get(name).userData.ranges={mirror:[0,0],shadow:[0,0]};
   land.models.get(lod).userData.ranges={mirror:[0,129],shadow:[0,141]};
 }
 // At the portal the paired towers straddle the glass. The industrial
 // city and its smokestacks beyond are hidden until the exit opens.
 const inside=eye=>eye.z<10&&eye.z> -269;
 for(const [name,geo] of land.models){
   if(name.startsWith('terrace')||name==='stack'||name==='arches below')
     geo.userData.concealed=inside;
 }
 level('lamps','distant lamp',tile?43:69,tile?131:174);
 for(let name of ['trolley','trunks3','trunks4','bench','kentia','gallery','pillar','side line']){
   const geo=land.models.get(name);if(!geo)continue;
   let small=['trolley','trunks3','trunks4','bench','kentia'].includes(name);
   geo.userData.cull=[0,small?(tile?94:143):tile?222:269];
 }
 yield;
 land.updateTrain=(stock,state)=>{
   const loco=stock.groups[3],back=stock.groups[0];
   const head=loco.localToWorld(v(0,2.64,-5.72)),axis=v(0,0,-1).applyQuaternion(loco.quaternion);
   const tail=back.localToWorld(v(0,1.84,4.802));
   u.snowBeam.value.set(head.x,head.y,head.z,axis.x);
   u.snowTail.value.set(tail.x,tail.y,tail.z,axis.z);
 };
 land.particles=(state,lights,steam)=>{
   if(state.high>.952)return;
   const camera=view.camera.position;
   for(const [p,c,w,f,ray] of land.lampList){
     const d=p.distanceToSquared(camera);
     if(d>21503||p.z>camera.z+15.)continue;
     const opacity=f*(1.-smooth(9531,21503,d));
     lights.add(p,w,w,c,opacity,ray);
   }
   for(const fn of land.ornaments)fn(state,lights,steam);
 };
}


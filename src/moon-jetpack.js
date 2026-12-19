import {T,v,max,cos,sin,atan2,smooth,windowed} from './math.js';
import {flyby,onApproach} from './moon-plan.js';
import {gate} from './moon-station.js';
import {Shape} from './shape.js';
import {sides,white,graphite,frost,teal,orange,ice,cyan,casing} from './moon-kit.js';

const pod=.817;
function backpack(){
 const b=new Shape();
 casing(b,v(0,.371,-.756),1.799,.514,.341,.119,graphite);
 for(const j of sides){
   const x=j*pod;
   b.cyl(v(x,.485,-.771),.241,.926,white,10,.423);
   b.orb(v(x,.926,-.771),.241,.259,.241,frost,10,6,.521);
   b.cyl(v(x,.765,-.771),.249,.178,teal,10,.423);
   b.cyl(v(x,.263,-.771),.261,.162,orange,10,.462);
   b.cyl(v(x,-.012,-.771),.181,.256,graphite,10,.512);
   b.cyl(v(x,-.192,-.771),.243,.173,frost,10,.551,.161);
   b.cyl(v(x,-.277,-.771),.227,.064,cyan,10,-.943);
 }
 return b;
}

function flame(){
 const b=new Shape();
 b.cyl(v(0,-.486),.018,.972,0x228aff,9,-.73,.139);
 b.cyl(v(0,-.283),.061,.565,ice,9,-1,.184);
 return b;
}

// Fly up from behind the viewer, brake into a short hover alongside the
// observation car, then fall behind. Keep a corridor open below the bridge.
// Shorten the chase in portrait to keep the astronaut readable.
export function pilot(camera,t,wave){
 const middle=t-wave+1.371;
 const side=middle>5&&middle<10.38||middle>13.31&&middle<20.07?1:-1;
 // Cross ahead of the lower glasshouse as the camera swings into the pit.
 const east=windowed(4.491,5.61,9.836,10.733,t)+windowed(12.868,14.217,19.436,20.761,t);
 const sweep=east*2-1;
 const narrow=smooth(1.19,.63,camera.aspect);
 const u=windowed(0,.927,2.214,flyby,wave)*smooth(25.65,24.73,t);
 const d=-2.61+u*(14.751-2.834*narrow)+.641*sin(3.47*wave);
 const x=sweep*(3.624-1.541*narrow+(.517-.267*narrow)*sin(3.1*wave)+.834*(1-u));
 const y=-4.651+u*(2.066+2.102*(1-sweep*sweep)+.428*sin(5.557*wave-2.21));
 const p=v(x,y,-d).applyQuaternion(camera.quaternion).add(camera.position);
 // Keep clear of the survey party coming out onto the balcony.
 p.x+=max(0,gate.x-11.256-p.x)*smooth(12,8,Math.abs(p.z+gate.d));
 const target=camera.position.clone().sub(p);
 const yaw=atan2(target.x,target.z)+side*(.57*(1-u)+.171*sin(3.86*wave));
 const pitch=.079-.556*u;
 const roll=side*(.168*sin(4.32*wave)+.242*(1-u))+.28*(1-sweep*sweep)*sin(t*1.427);
 return {p,side,yaw,pitch,roll};
}

export function jetpack({land,ships,vehicles,astronauts,wear,updates,pose,particles,batch}){
 const pack=batch(backpack(),1),thrust=batch(flame(),2,false);
 const root=new T.Matrix4(),m=new T.Matrix4(),scale=v(),nozzles=[v(),v()];
 const targets=[],hard=[];
 for(const {node,size} of ships){
   for(const y of [6,17,27])hard.push({node,radius:7.11*size,y});
 }
 hard.push(...vehicles);
 const {view}=land;
 let power=0;
 updates.push(({age:t,wave})=>{
   const {camera}=view;
   targets.length=0;
   for(const point of hard)if(point.node.visible&&point.node.position.distanceToSquared(camera.position)<247*247)targets.push(point);
   targets.push(...astronauts);
   view.keeperTarget=onApproach(t)?targets:null;
   power=0;
   if(wave<=0||wave>=flyby||t>=25.65||!onApproach(t-wave))return;
   const {p,side,yaw,pitch,roll}=pilot(camera,t,wave);
   root.copy(pose(p,yaw,pitch,roll,1.126));
   wear(root,{id:34,t,cheer:windowed(.239,.746,2.126,2.725,wave),flight:1,hand:side,look:-.19*side});
   pack(root);
   power=.867+.31*cos(5.653*wave)+.06*sin(51*t);
   for(let i=0;i<2;i++){
     const j=sides[i];
     const origin=nozzles[i].set(j*pod,-.298,-.771);
     scale.set(1,(power+.143*cos(t*37+j))*1.543,1);
     thrust(m.multiplyMatrices(root,pose(origin,0,.129,j*.174,scale)));
     origin.applyMatrix4(root);
   }
 });
 particles.push(({age:t},lights)=>{
   if(!power)return;
   for(const origin of nozzles){
     lights.add(origin,2.916,2.539,0x20baff,.69*power,.192);
     lights.add(origin,.963,1.113,ice,.823,.247);
   }
 });
}

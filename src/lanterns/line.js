import {PI,axisY,dir,cross,max,mix,windowed,v} from '../math.js';
import {plaster} from './tile.js';

// Make a wide approach across the dunes, climb past the open roofs of
// the souk and descend to the water for the turn around the palace.
export function gardenTurn(s){
 return -.07+.21*windowed(-102,6,40,111,s)-.22*windowed(69,137,150,221,s)
   +.32*windowed(148,216,230,312,s)-.24*windowed(248,331,350,435,s);
}
export function gardenRise(s){
 return 11*windowed(116,239,246,365,s)+1.65*windowed(-94,-31,11,69,s);
}

// The lead carpet is close enough to answer a wave during this pass.
export const canWave=age=>age>=-2.78&&age<24.7;

// Buildings and palm trunks stand upright even on the sloping part of
// the crossing. The separate vertical coordinate also locates the quays.
export function street(route,s){
 const p=route.at(s),f=dir(route.at(s-1),route.at(s+1));
 const r=cross(f,axisY).normalize(),yaw=Math.atan2(-r.z,r.x);
 const at=(x=0,y=0,z=0)=>v(p.x+x*r.x+z*r.z,y,p.z+x*r.z-z*r.x);
 return {at,yaw,h:p.y};
}

export function gardenView(camera,target,route,{age,s},aspect,narrow,portrait){
 const mixin=windowed(-3.27,-2.26,24,26.54,age);
 if(!mixin)return;
 // Look along a long chord of the track, allowing the skyline to stay
 // steady above the train as its wheels climb the sloping aqueduct.
 const p=route.at(s),f=dir(route.at(s-14),route.at(s+30));
 f.y*=.56;
 f.normalize();
 const r=cross(f,axisY).normalize(),up=cross(r,f);
 const x=9.55-narrow*2.643-portrait*1.23,y=8.36+1.134*narrow;
 const offset=p.clone().addScaledVector(r,x).addScaledVector(up,y)
   .addScaledVector(f,-Math.sqrt(16.7**2-x*x-y*y));
 camera.position.lerp(offset,mixin).sub(p).setLength(16.7).add(p);
 const look=p.clone().addScaledVector(f,16).addScaledVector(r,-.38+portrait*.561)
   .addScaledVector(up,6.39-.27*portrait);
 target.lerp(look,mixin);
 camera.up.lerp(axisY,mixin).normalize();
 return {mixin,fov:max(55+7*narrow+6*portrait,Math.atan(.526/aspect)*360/PI)};
}

// Pointed brick spans, alternating voussoirs and a pair of long blue
// enamel inlays. Sample both edges off the track to follow the grade.
export function gardenSpan(b,route,s,strip){
 const sand=0xbf7850,blue=0x0e6381,gold=0xffba4f;
 for(let i=0;i<24;i+=3){
   const a=route.frame(s+i),c=route.frame(s+i+3);
   strip(b,a,c,0,-.75,4.26,.67,0xb88265);
   for(const side of [-1,1]){
     strip(b,a,c,2.03*side,-.48,.33,.28,blue,.35);
     strip(b,a,c,2.16*side,-.36,.087,.066,gold,.55);
     strip(b,a,c,2.13*side,-.91,.105,.104,0xf69232,-.56);
   }
 }
 for(const x of [-1,1]){
   let prev;
   for(let i=-8;i<=8;i++){
     const f=route.frame(s+12+i*1.5);
     const at=(y,z=1.86)=>f.xyz(z*x,-1.02).addScaledVector(axisY,y);
     const h=-.78-8*(1-Math.sqrt(max(0,1-(.28+.72*Math.abs(i/8))**2)))-.32*Math.abs(i/8);
     const q=[at(0),at(h),at(h,1.91),at(h+.46,1.91),at(h,-1.86)];
     if(prev){
       b.quad(prev[0],q[0],q[1],prev[1],sand,plaster);
       b.quad(prev[2],q[2],q[3],prev[3],i%2?0xf1bf7c:blue,.22);
       if(x>0)b.quad(prev[1],q[1],q[4],prev[4],0x6d3540);
     }
     prev=q;
   }
 }
 const {at,h,yaw}=street(route,s);
 const base=-10;
 b.block(at(0,mix(base,h-4,.5)),3.91,h-4-base,2.25,sand,plaster,yaw);
 b.block(at(0,h-5),4.2,.51,2.64,blue,.2,yaw);
}

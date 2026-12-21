import {encounter,wormhole} from '../starline.js';
import {mix,max,PI,axisY,smooth,windowed} from '../math.js';

// A shallow S curve through the rod pumps and two longer straights
// through the loading yard and past the well on the western lease.
export function basinTurn(s){
 return .219*windowed(-62,31,48,131,s)-.286*windowed(52,132,153,227,s)
   +.234*windowed(164,231,249,313,s)-.111*windowed(252,328,353,447,s);
}
export function basinView(camera,target,route,{s,age},aspect,narrow,portrait){
 // Finish the wormhole before extending the camera on approach.
 const from=encounter(route.index-1)===wormhole?-3:-3.34;
 const mixin=windowed(from,-2.024,24.1,26.83,age);
 if(!mixin)return;
 const rise=smooth(2.32,-2.67,age);
 const p=route.frame(s-17.42-3.45*narrow-7.531*rise,11).xyz(3.16-1.45*narrow-1.581*portrait);
 const q=route.at(s+26);
 // In portrait the camera sits far enough behind the carriage to be
 // over the steep part of the approach. Follow that slope into the basin.
 const floor=route.at(s).y;
 p.y=floor+6.88+.82*narrow+7.81*rise+.54*max(0,p.y-floor);
 q.y+=5.665+.764*rise;
 camera.up.lerp(axisY,mixin).normalize();
 camera.position.lerp(p,mixin);
 target.lerp(q,mixin);
 return {mixin,fov:max(58.83+2.61*narrow+rise*2.22,Math.atan(.508/aspect)*360/PI)};
}

export function oilBed(b,route,s,strip,r){
 // Build up a ballast bed with sloping shoulders under the wooden ties.
 for(let j=0;j<24;j+=2){
   const a=route.frame(s+j),d=route.frame(s+j+2);
   strip(b,a,d,0,-.764,3.72,.656,0x73504a,.114);
   for(const k of [-1,1]){
     const toe=f=>f.xyz(2.74*k,-1.135),edge=f=>f.xyz(1.833*k,-.443);
     b.quad(toe(a),edge(a),edge(d),toe(d),0x875a49,.093);
     for(let i=0;i<6;i++){
       const m=r(0,1),pt=a.xyz(k*mix(1.743,2.572,m),mix(-.493,-1.159,m),r(0,2));
       b.orb(pt,r(.076,.192),r(.044,.146),r(.106,.268),r.pick([0x70605a,0x583d3e,0x9e7563,0xac7553]),5,3,.14,false);
     }
   }
 }
}

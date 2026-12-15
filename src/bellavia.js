import {v,axisY,sin,cos,mix,smooth,windowed,PI,max,cross,dir} from './math.js';

// The sea and the procession use the same coordinates as the railway.
// Keep masonry plumb even on the rise out of the harbour.
export function quay(route,s){
 const {p,r}=route.frame(s);
 const point=(x=0,h=0,z=0)=>v(p.x+r.x*x+r.z*z,p.y+h,p.z+r.z*x-r.x*z);
 return {point,yaw:Math.atan2(-r.z,r.x),p,r};
}
export function bellamarTurn(s,n){
 // Preserve the long right-hand opening bend, with enough elbow room
 // on later visits for the high street, the lagoon and the headland.
 return .525*sin(.02035*s-.79)+.132*sin(.0375*s-1.62)+
     (n===0?0:.029*sin(3.19*n+s*.023)+.038*cos(n*.41-s*.019));
}
export function bellamarView(camera,target,route,state,aspect,narrow,portrait){
 const {s,age}=state;
 const amount=windowed(-4.66,-.86,22.24,26.69,age);
 if(!amount)return;
 const p=route.at(s);
 const square=smooth(1.58,.911,aspect),lane=windowed(17,85,157,208,s);
 const ride=windowed(144,220,279,349,s);
 const cliffs=windowed(288,340,379,421,s);
 const far=dir(route.at(s-9),route.at(s+23));
 const r=cross(far,axisY).normalize(),up=cross(r,far);
 const x=mix(9.63,6.34,narrow)-3.38*portrait-1.73*lane+ride*(.42-.36*narrow)-cliffs*1.085;
 const y=8.39+.59*narrow-lane*1.233+ride*.73-cliffs*.74;
 const eye=far.clone().multiplyScalar(-Math.sqrt(16.7**2-x*x-y*y)).addScaledVector(r,x).addScaledVector(up,y);
 camera.position.sub(p).lerp(eye,amount).setLength(16.7).add(p);
 const look=dir(route.at(s-6),route.at(s+31));
 const glimpse=windowed(230,254,310,341,s);
 const dx=-.74-portrait*2.25*windowed(-40,-2,0,31,s)-glimpse*(.61+1.918*square+1.251*portrait-1.34*portrait*smooth(268,303,s))-.88*square-.82*portrait-lane*.099-ride*(1.49+1.15*square)-cliffs*.924;
 const dy=4.399-.34*portrait+lane*1.1+ride*1.08+cliffs*1.206;
 const sight=p.clone().addScaledVector(look,14.58).addScaledVector(r,dx).addScaledVector(up,dy);
 target.lerp(sight,amount);
 camera.up.lerp(axisY,.66*amount).normalize();
 return {mixin:amount,fov:max(49.527+4.78*square+8.878*portrait+lane*8.528+ride*5.947+cliffs*6.73,
   Math.atan((.364+.039*lane+.067*ride+.036*glimpse+.011*cliffs)/aspect)*360/PI)};
}
export const banner=[0xff3b28,0xffbb0d,0x0fbeb2,0xfffae8,0xfa4975,0x2679d6];
export const lime=0xffe6b6,stone=0xf8c487,red=0xdf3824,roof=0xda4926,sea=0x127a88,blue=0x155481,ink=0x153751,twilight=0x321e3e,brass=0xf8991d,gold=0xffcf52,lemon=0xfff388,pearl=0xfff8d9;

import {v,mix,sin,clamp,smooth,windowed,lerp} from '../../math.js';
import {pose} from '../form.js';
import {level} from '../map.js';
import {shelf} from './vault.js';
import {hinge} from '../pivot.js';

export const hook=4.763,headset=.864;
export const boom=8.213,jib=7.979;
export const shoulder=v(-3.368,7.841,-3.36);
const resting=v(.696,shelf+.004,1.482);
export const loading=13.714,unloading=14.561;
export const pickDuration=3.02,dropDuration=2.916;
export const landing=unloading+dropDuration;

// Both machines work from the same lift plan. A load goes straight up
// before slewing over the edge of the car. The last crane does it in
// reverse, then releases the trunk so it can make its own connection.
export function freight(t,into){
 const progress=into?(t-loading)/pickDuration:1-(t-unloading)/dropDuration;
 const rise=smooth(0,.45,progress),slew=smooth(.273,.821,progress);
 const seat=smooth(.649,1,progress);
 const x=mix(10.931,resting.x,slew);
 const z=mix(.279,resting.z,slew);
 const y=mix(level+.004,8.186,rise)-(8.186-resting.y)*seat;
 const grip=windowed(-.147,-.041,1.021,1.155,progress);
 const close=windowed(-.079,-.012,1.014,1.124,progress);
 const align=windowed(-.681,-.347,1.249,1.593,progress);
 const wrist=mix(.349,.598,slew);
 const gripPoint=v(x,y+hook+headset,z);
 const home=v(2.069,14.211,-1.371);
 const claw=lerp(home,gripPoint,align);
 const miss=smooth(-.066,-.394,progress),leave=smooth(1.082,1.285,progress);
 claw.y+=align*(5.709*miss+2.925*leave);
 const elbow=hinge(shoulder,claw,v(.042,1,-.251),boom,jib);
 const carried=windowed(-.231,-.127,1.107,1.315,progress);
 const free=1-carried;
 return {progress,close,grip,claw,elbow,wrist,carried,free,
   center:v(x,y,z),air:rise*(1-seat),fixed:progress<=0};
}

export function shipment(t,{center,free,wrist},load,root){
 const u=load?0:clamp((t-landing-.648)/.71);
 const leap=4*u*(1-u),turn=smooth(0,1,u);
 const angle=wrist+.622*turn+.086*free*sin(2.817*(load?t:t+4.672));
 const p=center.clone().add(v(1.031*turn,1.423*leap,1.339*turn));
 const m=root.clone().multiply(pose(p,angle,0,.113*leap*sin(t*7.63)));
 return {m,leap};
}

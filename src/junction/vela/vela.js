import {T,v,axisY,sin,cos,smooth,min,windowed,place,dir,cross} from '../../math.js';
import {point,pose,steps} from '../form.js';
import {shutter} from '../photograph/shutter.js';

export const stable=point(12.842,6.917,287.723);
export const coo=14.276,nuzzle=16.086,sneeze=16.904;

// Follow the approaching train, reach down to greet a coach, then turn
// the long muzzle towards the rider. Keep the deck planted while the
// weight shifts from one pair of feet to the next.
export function greet(t,wave=Infinity){
 const hello=windowed(.061,.428,1.072,2.108,wave);
 const sniff=windowed(14.228,15.849,16.187,16.973,t);
 const lower=windowed(13.292,15.737,16.729,17.969,t);
 const look=windowed(15.978,16.871,17.343,18.724,t);
 const dusk=windowed(16.736,17.518,19.412,21.833,t);
 const startle=windowed(shutter,shutter+.124,shutter+.191,shutter+.644,t);
 const shake=windowed(16.493,16.867,16.987,17.498,t);
 const breath=sin(2.88*t);
 const travel=.168*cos(t*1.316)+.069*sin(t*4.33);
 const p=place(stable,travel-.256*sniff,.143*breath-.116*lower+.128*hello,.097*cos(t*2.971)+.21*sniff);
 const body=pose(p,-.159+.033*sin(t*1.72),.017*breath+.024*sniff,.021*sin(2.371*t)+.029*sniff);
 const reach=windowed(13.571,14.587,16.696,18.86,t);
 const bob=.373*sin(2.714*t)+.136*cos(4.314*t);
 const x=7.662-.426*reach-1.816*sniff+1.706*look+1.153*dusk+.241*cos(1.881*t);
 const y=14.331-5.898*lower+.306*dusk+bob+.233*startle-.284*hello;
 const d=-stable.z-5.657-1.671*lower+.371*sin(2.134*t)-.431*hello+.782*dusk;
 const yaw=-.241-.317*sin(t*2.041)-.463*sniff-.216*look-.084*hello;
 const tilt=.218+.238*sniff-.148*look-.117*startle+.061*cos(t*3.416);
 const roll=.093*sin(t*2.86)+.163*look-.082*hello;
 const head=pose(point(x,y,d),yaw,tilt,roll);
 const shoulder=v(-.428+.602*look,.024-.968*look,2.47-.587*look).applyMatrix4(body);
 const nape=v(.047,-.196,-.46).applyMatrix4(head);
 return {body,head,t,wave,hello,breath,look,sniff,lower,startle,shake,shoulder,nape};
}

// A circular arc distributes the bow across the entire neck. Its bend
// tightens as the endpoints approach, so the markings stay evenly spaced
// and the inside of the curve never folds back through itself.
export function spine({shoulder,nape},n){
 const f=dir(shoulder,nape),chord=shoulder.distanceTo(nape);
 const side=cross(axisY,f).normalize(),up=cross(f,side);
 const bend=.403+1.024*smooth(10.169,6.31,chord);
 const angle=min(bend,1.796-Math.asin(f.y));
 const r=chord/(2*sin(angle));
 const origin=shoulder.clone().addScaledVector(f,chord*.5).addScaledVector(up,-r*cos(angle));
 return steps(n,t=>{
   const a=angle*(t*2-1);
   const crest=up.clone().multiplyScalar(cos(a)).addScaledVector(f,sin(a));
   const p=origin.clone().addScaledVector(crest,r);
   const behind=cross(crest,side);
   return new T.Matrix4().makeBasis(side,crest.negate(),behind).setPosition(p);
 });
}

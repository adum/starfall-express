import {sin,cos,atan2,hash,smooth,windowed} from '../../math.js';
import {point,pose} from '../form.js';
import {roll} from '../trips.js';

export const forecourt=.476;
export const apron=[
 {x:55.205,d:104.593,size:1},
 {x:79.66,d:119.33,size:.829},
 {x:43.211,d:124.057,size:.729}
];

// The first taxi banks over the Floris approach. A second one peels
// outward from the end stand while the last waits at the kerb.
function flight(t,i){
 const {x,d}=apron[i];
 if(!i)return point(
   x-37.885*smooth(-2.795,-.574,t),
   5.112+13.396*smooth(-2.912,-1.167,t),
   d-48.712*roll(t+3.453,.978)
 );
 if(i===1)return point(
   x+27.883*roll(t-.317,2.086),
   4.981+9.242*smooth(-.161,1.86,t),
   d-23.44*roll(t+.061,1.611)
 );
 return point(x,4.638,d);
}

export function taxi(t,i,wave=Infinity,seed=0){
 const {size}=apron[i];
 const k=t-(i===1?.781*hash(seed,i,618):0);
 const p=flight(k,i);
 const ahead=flight(k+.01,i).sub(flight(k-.01,i));
 const gait=smooth(0,.73,ahead.length());
 const greet=windowed(.07,.376,.909,1.593,wave);
 const phase=3.791*t+2.417*i;
 const yaw=atan2(ahead.x,ahead.z+.00001);
 const tilt=.063*sin(phase-.87)-.168*sin(k*2.431)*gait-.123*greet;
 const bank=i===0?-.291*windowed(-2.314,-1.107,-.766,.141,t):
   .163*windowed(.314,1.167,1.971,3.161,k);
 const roll=bank+.042*cos(phase*.722);
 p.y+=.371*sin(phase)+.292*greet;
 const m=pose(p,yaw,tilt,roll,size);
 return {m,p,t,i,gait,greet,phase,size};
}

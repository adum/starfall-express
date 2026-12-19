import {v,sin,cos,smooth,windowed,max,mod,place} from '../../math.js';
import {point,pose} from '../form.js';
import {child} from '../tailor.js';

export const master=point(-9.769,5.183,211.581);
export const punch=11.477,go=11.846,ring=12.309;

export function conduct(t,wave=Infinity){
 const bow=windowed(10.367,11.186,11.48,11.89,t);
 const snap=windowed(punch-.196,punch,punch+.042,punch+.237,t);
 const hello=windowed(.071,.286,1.14,1.929,wave);
 const salute=windowed(11.357,11.948,12.812,13.54,t);
 const cheer=max(hello,salute);
 const shift=smooth(11.23,13.553,t);
 const hop=windowed(11.346,11.849,11.946,12.661,t);
 const nod=.098*sin(9.971*t+.141)*cheer;
 const y=.144*sin(4.923*t)+.565*hop-.193*snap+.18*hello;
 const p=place(master,.161*cos(3.514*t),y,.198*sin(2.571*t)+.416*salute);
 const yaw=.299+.029*cos(3.383*t)+.507*shift;
 const m=pose(p,yaw,.03*sin(t*3.41),.039*sin(t*4.117));
 const head=child(m,v(.043*sin(t*5.179),2.657+.061*sin(5.221*t)+.089*cheer,.437),
   .167*sin(3.417*t+1.427)*(1-.81*cheer)-.124*bow+.175*shift,
   .078+.354*bow+.163*shift+.052*snap+nod,.067*cos(2.73*t)+.136*cheer);
 const squeeze=windowed(punch-.08,punch-.018,punch+.042,punch+.108,t);
 const blink=max(squeeze,windowed(.017,.116,.128,.198,mod(t-.416,3.312)));
 return {t,wave,bow,snap,hello,salute,cheer,shift,hop,nod,m,head,blink};
}

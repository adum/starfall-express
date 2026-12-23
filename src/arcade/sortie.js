import {T,v,place,sin,cos,windowed,smooth,mix} from '../math.js';
import {landing} from './leap.js';

const bankWindow=(a,b,t)=>windowed(a,a+.33,b-.33,b,t);

// First ride the launch pad, then make three passes across the train.
// A shot uses this same frame at its firing time, independent of the
// current camera, frame rate or how far into the level we jumped.
export function sortie(route,t){
 const launch=smooth(14.422,15.008,t);
 const spread=smooth(14.343,14.825,t);
 const dock=landing(route,14.4);
 const second=windowed(15.244,16.221,16.775,17.731,t);
 const third=windowed(18.123,19.279,20.695,21.675,t);
 const pass=bankWindow(15.244,16.221,t)-bankWindow(16.775,17.731,t)+
   bankWindow(18.123,19.279,t)-bankWindow(20.695,21.675,t);
 const stretch=smooth(23.447,25.916,t),salute=smooth(22.645,23.753,t);
 const x=-14.89+29.05*(second+third)+1.977*sin(t*4.38)-92.4*stretch;
 const dip=windowed(15.081,16.135,20.736,21.917,t)*(1-.831*Math.abs(pass));
 const duck=windowed(20.662,20.907,21.351,21.662,t);
 const y=8.83+2.535*sin(t*4.016)+5.52*Math.abs(pass)+1.42*salute+67.9*stretch-2.642*dip;
 const delta=19.43+4.269*cos(t*3.471)+1.421*sin(t*1.915)-7.27*salute+68.7*stretch;
 const p=route.at(t*18+delta);
 const flight=place(p,x,mix(y,9.584+.311*cos(5*t),duck),0);
 const origin=place(dock,0,-3.13,-18*(t-14.4)).lerp(flight,launch);
 const turn=-pass*.393-.127*cos(t*4.38)+.589*stretch;
 const roll=launch*(1-.793*duck)*(-pass*.678-.161*sin(t*4.38)+.902*bankWindow(23.281,24.624,t));
 const pitch=launch*(1-.653*duck)*(.104+.167*cos(t*4.016)+.463*stretch);
 const matrix=new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,turn*launch,roll,'YXZ'));
 matrix.setPosition(origin);
 const seat=v(.32*Math.sign(origin.x),2.044+.228*smooth(15.73,15.042,t),.562).applyMatrix4(matrix);
 return {origin,matrix,seat,roll,launch,spread};
}

export function gunAt(frame,side){
 return v(side*(1.808+frame.spread*4.22),.182,-.87).applyMatrix4(frame.matrix);
}

export function jetAt(frame,side){
 return v(side*1.815,-.43,3.577).applyMatrix4(frame.matrix);
}

import {v,axisY,sin,cos,mod,max,place,windowed} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,arc,tube,steps} from '../form.js';
import {honey,ice,pearl} from '../kit.js';
import {coat,trim} from '../palette.js';
import {child} from '../tailor.js';
import {nightlights,radiance,crescent} from './nightlights.js';
import {shutter} from '../photograph/shutter.js';

function cap(){
 const b=new Shape();
 const bend=arc(v(0,.591,-.033),v(-.094,1.258,-.133),v(.719,1.664,-.333),v(1.006,.968,-.137));
 tube(b,steps(14,bend),t=>.716-.659*t,trim,.316,13,true);
 b.hoop(v(0,.639,-.037),axisY,.647,.127,pearl,21,7,.273);
 b.orb(bend(1),.227,.228,.217,ice,11,7,-.431);
 for(let i=0;i<6;i++){
   const a=.442+i*.149;
   const p=place(bend(a),0,0,.684-.616*a);
   const r=i%2?.054:.077;
   b.orb(p,r,r,r,honey,7,4,-.684);
 }
 return b;
}
function mitten(){
 const b=new Shape();
 const bend=arc(v(),v(.491,-.183,.191),v(.731,.077,.213),v(.697,.46,.227));
 tube(b,steps(8,bend),t=>.112+.037*t,coat,.282,8);
 b.cyl(v(.682,.348,.222),.18,.117,trim,9,.344,.193);
 b.orb(v(.701,.52,.225),.201,.216,.153,pearl,10,6,.344);
 for(let k=-1;k<=1;k++)b.orb(v(.701+.118*k,.692-.038*k*k,.226),.083,.159,.107,pearl,7,5,.378);
 b.orb(v(.507,.554,.231),.114,.097,.127,pearl,8,5,.338);
 return b;
}

export function nursery(station){
 const childStar=nightlights(station,2);
 const opt={far:101,shadow:0,mirror:0,colors:true};
 const nightcap=station.batch(cap(),2,opt),glove=station.batch(mitten(),4,opt);
 return (m,{t,hello,wave})=>{
   for(const j of both){
     const phase=t*3.372+j;
     const breath=.5+.5*sin(phase);
     // The camera wakes the younger one. For a moment both are up.
     const rise=windowed(shutter+.054,shutter+.309,shutter+.847,shutter+1.481,t);
     const awake=j<0?1:max(rise,windowed(.237,.437,.986,1.977,wave));
     const flutter=windowed(.293,.437,.513,.703,mod(t+.373*j,3.264));
     const blink=max(flutter,1-awake);
     const win=j<0?windowed(13.97,14.956,16.766,17.471,t):awake;
     const x=j*(1.64+.078*sin(phase)),y=5.31+.099*awake+.09*breath;
     const p=v(x,y,.464+.113*win);
     const pitch=.123+.156*win+.053*cos(t*5.232);
     const turn=-.353+.127*j+.167*cos(phase)-.174*hello;
     const roll=j*(.275*(1-awake)+.093*cos(phase*1.5));
     const scale=(j<0?1:.921)+.037*breath;
     const a=child(m,p,turn,pitch,roll,v(scale,scale*(.943+.057*awake),scale));
     const dye=j<0?radiance:crescent;
     childStar(a,dye,blink);
     nightcap(child(a,v(),0,0,-.078*j,v(j,1,1)),dye);
     for(const k of both){
       const reach=win*(k===j?1:.41)+.224*hello;
       const swing=.481*sin(13.576*t+k)*reach;
       const base=v(.506*k,-.034,.291);
       const tilt=-.571+.568*reach+.976*swing;
       glove(child(a,base,-.093*k,.067*(1-reach),k*tilt,v(k*.843,.833,.861)),dye);
     }
   }
 };
}

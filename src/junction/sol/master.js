import {v,sin,cos,max,smooth,windowed} from '../../math.js';
import {both} from '../form.js';
import {child} from '../tailor.js';
import {honey} from '../kit.js';
import {master,conduct} from './cues.js';
import {dais,frock} from './conductor.js';
import {cap,face,brow,sunEye,laughter,closed} from './sol.js';
import {arms} from './sleeves.js';
import {peal} from './peal.js';
import {keepsake} from './keepsake.js';
import {inspector} from './check.js';
import {clearance} from './clearance.js';
import {flutter} from './saturnia.js';
import {slipper,feather,tip} from './feelers.js';

const full={far:211,shadow:76,mirror:54};
const near={far:129,shadow:0,mirror:0};

function* features(station){
 const {batch}=station;
 const cheeks=batch(face(),1,full),hat=batch(cap(),1,full);
 yield;
 const eyes=batch(sunEye(),2,near),brows=batch(brow(),2,near);
 const antenna=batch(feather(),2,full),mouth=batch(laughter(),1,near);
 const lid=batch(closed(),2,near);
 const stars=[v(),v()];
 station.effects.push(({age:t},lights)=>{
   if(t<6.244||t>13.632)return;
   for(const p of stars)lights.add(p,1.524,1.519,honey,.759,.742);
 });
 return ({head,t,wave,blink,bow,hello,nod,cheer})=>{
   station.target(head,2.682,.311,'sol');
   cheeks(head);
   const tipHat=windowed(11.377,11.847,12.251,12.874,t);
   hat(child(head,v(.113,1.721+.158*tipHat,.149),.067,-.147+.139*tipHat,.066-.233*tipHat));
   const smile=.677+.511*cheer+.118*sin(8.728*t)-.318*bow;
   mouth(child(head,v(0,-.518,1.726),0,.176+.104*smile,0,v(1.042,smile,1)));
   for(let i=0;i<2;i++){
     const j=both[i];
     const wink=windowed(12.06,12.196,12.299,12.457,t);
     const squint=max(blink,j>0?max(wink,windowed(.312,.454,.613,.746,wave)):0);
     const look=.063*sin(3.618*t+.742);
     if(squint>.822){
       const h=smooth(.817,1,squint);
       lid(child(head,v(.963*j,.179,1.656),j*.338,-.077,-.057*j,v(j,.74+.41*h,1)));
     }else{
       const scale=v(1-.093*squint,1-1.031*squint,.95-.526*squint);
       eyes(child(head,v(.963*j,.177,1.432),j*.302+look,.031+.046*bow,-.037*j,scale));
     }
     brows(child(head,v(1.041*j,1.048+.144*hello-.063*bow,1.248),j*.231,.201,.119*j*bow,v(j,1,1)));
     const m=child(head,v(1.431*j,.983,-.31),j*.222,.054+.151*cos(t*4.79+j),
       j*(.138*cos(t*6.339+j*.697)-.219-.168*hello-nod),v(j,1,1));
     antenna(m);stars[i].copy(tip).applyMatrix4(m);
   }
 };
}

export function* stationmaster(station){
 const {batch}=station;
 const mark=dais(station,master);
 const suit=batch(frock(),1,full),feet=batch(slipper(),2,full);
 yield;
 const wings=yield* flutter(station);
 const smile=yield* features(station);
 yield;
 const arm=arms(station),signal=clearance(station,arm);
 yield;
 const check=inspector(station,arm);
 const bell=peal(station,arm),globe=keepsake(station,arm);
 station.motion.push(({age:t,wave=Infinity})=>{
   if(t<-.977||t>15.869)return;
   const q=conduct(t,wave);
   mark(q);suit(q.m);wings(q);smile(q);signal(q);check(q);
   bell(q);globe(q);
   station.target(q.m,2.1,0,'sol');
   for(const j of both){
     feet(child(q.m,v(.726*j,-1.928,.546),j*.296,-.061+.257*sin(6.23*t+j*1.6)+q.hop*.467,j*-.062));
   }
 });
 yield;
}

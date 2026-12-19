import {v,sin,cos,mod,smooth,windowed} from '../../math.js';
import {point,pose,both} from '../form.js';
import {jewel} from '../face.js';
import {child} from '../tailor.js';
import {ahead,aqua,lemon,marine,coral,lilac,berry} from '../kit.js';
import {boards,announcing} from './announcements.js';
import {claws,piper,feathers,speaker,soundWave} from './piper.js';

export function heralds(station){
 const {batch,target}=station;
 // The birds perch on the frame. Neither clutches the moving drums.
 const opt={far:99,shadow:0,mirror:0};
 const toe=batch(claws(),2,opt);
 const eye=batch(jewel(marine,12),4,opt);
 const painted=(b,n)=>batch(b,n,{...opt,colors:true});
 const head=painted(piper(),2);
 const horn=painted(speaker(),2);
 const wing=painted(feathers(),4);
 const call=painted(soundWave(),4);
 const perches=boards.map(spec=>{
   const {at,yaw,side}=spec;
   const rail=pose(point(...at),yaw);
   const m=child(rail,v(-1.964*side,3.227,-.133));
   const colors=side===1?[0x37d6bc,0x13569b,aqua]:[coral,berry,lemon];
   return {m,spec,colors,p:v().setFromMatrixPosition(m)};
 });
 station.motion.push(({age:t,wave})=>{
   for(const {m,spec,colors,p} of perches){
     if(ahead(station.camera,p)<-4||p.distanceToSquared(station.camera.position)>101*101)continue;
     const {side}=spec;
     const {age,volume,open,turn,lift,reply}=announcing(spec,t,wave);
     const breath=.048*sin(6.741*t+side);
     const swivel=side*(.229-.378*turn)+.076*cos(3.744*t);
     const tilt=.193+.15*turn+.057*cos(4.296*t)+.069*lift;
     const roll=.079*sin(t*6.712)+side*.143*reply+.074*volume;
     const body=child(m,v(.061*sin(t*4.271),1.287+.259*lift+breath+.093*volume),swivel,tilt,roll);
     toe(m);head(body,colors);
     target(body,1.379,0,'speaker');
     const size=.674+.094*lift+.169*volume;
     const y=.396+.39*open+.127*reply;
     const bill=child(body,v(0,-.21,.746),0,.041,0,v(size,y,.856+.157*volume));
     horn(bill,colors);
     const blink=windowed(.01,.089,.133,.206,mod(t+side*.369,2.87));
     for(const j of both){
       const h=.361*(1-.933*blink);
       eye(child(body,v(.518*j,.473,.806),.174*j,0,-.079*j,v(.344,h,.314)));
       const flap=.149*cos(8.166*t)+lift*.231*sin(15.816*t)+volume*.319;
       wing(child(body,v(j*1.035,-.163,-.058),-.24*j,0,j*(flap-.35+.306*lift),v(j,1,1)),colors);
     }
     // Two broken circles travel away from the lip during the call.
     for(let i=0;i<2;i++){
       const u=mod((reply?wave:age)*2.629+i*.5,1);
       const a=windowed(0,.091,.75,1,u)*lift;
       if(a<.01)continue;
       const x=.983+.672*smooth(0,1,u);
       const q=child(body,v(0,-.163,1.548+.349*u),0,0,0,v(x,.711*a,.806));
       call(q,i?colors:[0,0,side===1?lemon:lilac]);
     }
   }
 });
}

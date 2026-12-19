import {v,TAU,sin,cos,smooth,windowed} from '../../math.js';
import {pose} from '../form.js';
import {sunfish,fan,medusa,ribbon} from './lanternfish.js';
import {ambassador,curl,swimArms} from './cephalopod.js';
import {kisses} from './kisses.js';

// Passengers turn from the direction of travel to watch the Express
// pass. Their swimming rhythm and heading live in the moving car frame.
export function* shoal(station,train){
 const {batch,drive}=train;
 const local={far:123,shadow:0,mirror:0};
 const head=batch(ambassador(),3,local);
 const arm=batch(curl(false),21,local),ticket=batch(curl(true),3,local);
 function greet(m,t,angle,p,size=1){
   const world=m.clone().multiply(pose(p,angle,.116*cos(t*1.941),.131*sin(2.91*t),size));
   head(world);swimArms(world,t,arm,ticket);
 }
 yield;
 const fish=batch(sunfish(),3,local),tail=batch(fan(),3,local);
 const jelly=batch(medusa(),1,local),stream=batch(ribbon(),10,local);
 const heart=kisses(station);
 const tanks=Array.from({length:train.vehicles},(_,i)=>'tank'+i);
 function swim(m,t,p,angle,size){
   const body=m.clone().multiply(pose(p,angle+.214*sin(t*3.27),.166*cos(t*3.251),.157*sin(t*3.71),size));
   fish(body);
   tail(body.multiply(pose(v(0,0,-2.138),.629*sin(t*6.32))));
 }
 yield;
 drive(({index:i,m,p},{age:t,wave,hail})=>{
   if(!i||p.distanceToSquared(station.camera.position)>132*132)return;
   station.target(m,4.893,7.289,'fish',tanks[i]);
   const personal=hail?.ticket===tanks[i];
   const hello=personal?windowed(.015,.323,.741,1.422,wave):0;
   if(personal&&wave<1.54)heart(m,wave);
   const watch=smooth(1.95,4.12,t-.427*(i-1));
   const a=.114+.793*watch+.246*sin(3.1*t+i)+.294*hello;
   const k=t+i*1.358,dy=sin(k*2.87),dz=cos(k*1.367);
   if(i===1){
     greet(m,k,a,v(.761+.327*dz,7.978+.341*dy,.826+.338*dz),1.041);
   }
   if(i===2){
     swim(m,k,v(.299+.141*dy,7.22+.467*dy,.732+.529*dz),-.462+.611*watch+.917*hello,1.04);
   }
   if(i===3){
     const pulse=.084*cos(k*5.91);
     const home=v(.539+.248*dz,7.901+.121*dy,.416);
     const body=m.clone().multiply(pose(home,a+.271,.061*dz,.109*dy));
     jelly(body.clone().scale(v(1-pulse,1+pulse,1-pulse)));
     for(let j=0;j<10;j++){
       const phase=j*TAU/10;
       const root=v(1.411*sin(phase),-.713,1.191*cos(phase));
       const bend=-.124+.318*cos(k*5.91-.921+j*.963);
       stream(body.clone().multiply(pose(root,phase,bend,.21*sin(k*5.91+j))));
     }
   }
   if(i===4){
     greet(m,k,a,v(.111,8.189+.366*dy,-2.293),.828);
     greet(m,k+1.932,a+.414,v(.137,7.326-.563*dy,2.323+.348*dz),.694);
   }
   if(i===5){
     swim(m,k,v(-.613,8.453+.306*dy,-.476+.532*dz),.562+.572*hello,.674);
     swim(m,k+1.537,v(.829,6.606-.376*dy,1.814-.412*dz),.921+.371*hello,.59);
   }
 });
}

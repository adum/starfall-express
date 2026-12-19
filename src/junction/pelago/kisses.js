import {v,TAU,sin,cos,mix,smooth,windowed} from '../../math.js';
import {Shape} from '../../shape.js';
import {pose} from '../form.js';
import {ice,rose,berry} from '../kit.js';

function bead(){
 const b=new Shape();
 b.orb(v(),1,1,1,rose,9,6,-.531);
 b.orb(v(.353,-.417,.199),.632,.459,.611,berry,8,5,-.47);
 b.orb(v(.633,.533,-.41),.321,.293,.324,ice,7,4,-.967);
 return b;
}

// Each aquarium has its own visitors and its own window on the platform
// side of the train. A shoal of little bubbles assembles at that window.
export function kisses(station){
 const count=23,put=station.batch(bead(),count,{far:93,shadow:0,mirror:0});
 const ring=Array.from({length:count},(_,i)=>{
   const a=TAU*i/count;
   const y=13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a);
   return {y:.128*y+.214,z:2.346*sin(a)**3,delay:.011*i};
 });
 return (m,t)=>{
   for(const {y,z,delay} of ring){
     const u=t-delay,shape=windowed(0,.176,.924,1.259,u);
     if(shape<=0)continue;
     const drawn=smooth(0,.472,u),pop=smooth(.828,1.268,u);
     const x=2.094+drawn*1.518+.09*cos(9*u);
     const height=7.47+mix(-1.628,y,drawn)+.578*pop+.134*sin(u*7.1);
     const along=mix(1.306,z,drawn)+pop*.861*sin(delay*54);
     const size=shape*(.158+.039*cos(u*7.14));
     put(m.clone().multiply(pose(v(x,height,along),0,0,.12*y,size)));
   }
 };
}

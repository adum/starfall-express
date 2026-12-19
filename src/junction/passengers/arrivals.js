import {v,cos,sin,sqrt,abs,max,smooth,clamp,step,fract} from '../../math.js';
import {pose} from '../form.js';
import {notation} from './notes.js';
import {verse,voice} from '../refrain.js';

export function pilgrims(station){
 const draw=station.company.orchard();
 return ({basis,distance,speed,style:id,time,glance,hello,actor})=>{
   const bag=actor.phase%3>1?2:1;
   draw({basis,distance,speed,id,time,glance,greeting:hello,bag,target:false});
 };
}

// The little choir advances in a series of short, two-footed hops,
// marking the high notes with the tips of their wings. Find the lowest
// point of the actual toes as the birds throw their heads back to sing.
function songbird(q){
 const {time:k,t,distance,speed,style,hello,glance,tilt}=q;
 const stride=1.044,phase=fract(distance/stride);
 const u=clamp((phase-.112)/.776);
 const hopping=smooth(.016,.693,speed);
 const lift=.252*4*u*(1-u)*hopping;
 const shift=stride*(step(u)-phase);
 const call=voice(t-style*.057);
 const joy=max(hello,call);
 const yaw=.719*glance;
 const pitch=.049*hopping+.333*tilt-.153*call;
 const roll=.063*cos(5.237*k)+.057*joy*sin(9.614*k);
 const size=.836+.031*sin(k*4.977);
 const m=pose(v(),yaw,pitch,roll,size);
 const {1:x,5:y,9:z}=m.elements;
 const extent=sqrt((.385*x)**2+(.166*y)**2+(.523*z)**2);
 const rise=.476*abs(x)-.137*y-.184*z+extent;
 m.setPosition(0,rise+lift,shift);
 return {m:q.basis.clone().multiply(m),joy};
}

export function choir(station,count){
 const singers=station.company.choir();
 const music=notation(station,count);
 return q=>{
   const {m,joy}=songbird(q);
   singers(m,q.style,q.time,joy);
   const beak=v(0,1.903,1.895).applyMatrix4(m);
   music(q,beak,v().setFromMatrixColumn(m,2),verse);
 };
}

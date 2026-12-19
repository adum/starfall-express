import {PI,TAU,abs,atan2,max,min,mix,cos,sin,clamp,mod,smooth,windowed} from '../../math.js';
import {roll} from '../trips.js';
import {crossing,walk} from '../terminal/crossing.js';
import {level} from '../map.js';
import {point,pose} from '../form.js';

// Start and finish marks are separate. Passengers at the back of a
// group can change the spacing as the people in front come to a stop.
function ordinary(actor,t){
 const {x,d,yaw,trip}=actor;
 const p=point(x,actor.floor??level,d);
 if(!trip)return {p,yaw,distance:0,speed:0};
 const {begin,duration,length}=trip;
 const delta=t-begin,ramp=min(1.114,.279*duration);
 const velocity=length/(duration-ramp);
 const distance=(roll(delta,ramp)-roll(delta-duration+ramp,ramp))*velocity;
 const speed=(smooth(0,ramp,delta)-smooth(duration-ramp,duration,delta))*velocity;
 p.x+=sin(yaw)*distance;
 p.z+=cos(yaw)*distance;
 const from=actor.startYaw??yaw,to=actor.endYaw??yaw;
 const turn=mix(mix(from,yaw,smooth(-.671,.228,delta)),to,smooth(duration-.208,duration+.591,delta));
 return {p,yaw:turn,distance,speed};
}

function skywalk(actor,t){
 const {side,x,pace}=actor.bridge;
 // The return lies inside the lift shafts. The moving floor is faster
 // than the feet, and carries even the occasional standing passenger.
 const travel=t*(4.166+pace);
 const span=35.37;
 const p=point(mod(x+side*travel+span,2*span)-span,walk+.017,crossing-1.548*side);
 return {p,yaw:side*PI*.5,distance:t*pace,speed:pace};
}

export function location(actor,t){
 return actor.bridge?skywalk(actor,t):ordinary(actor,t);
}

function difference(a,b){
 return mod(a-b+PI,TAU)-PI;
}

// Greetings run out along the platform, so a family reacts before a
// distant group. Only the people with a sightline turn to follow us.
export function action(actor,spot,state,eye){
 const {age:t,wave=Infinity}=state;
 const {p,yaw,distance,speed}=spot;
 const {scale,size,phase,style,delay}=actor;
 const time=phase+t*actor.tempo;
 const dx=eye.x-p.x,dz=eye.z-p.z;
 const ahead=dz;
 const near=windowed(-4.7,5.181,29.78,58.62,ahead);
 const drift=.131*sin(time*2.831)+.096*sin(time*1.28);
 const turn=difference(atan2(dx,dz),yaw);
 const watch=near*(1-smooth(1.737,2.879,abs(turn)));
 const answer=state.hail?.ticket===actor.ticket?wave+.069:wave-delay-.0078*min(abs(ahead-7.8),63);
 const hail=windowed(.029,.299,1.008,1.608,answer);
 const spontaneous=actor.eager*windowed(4.72,9.11,19.492,29.41,ahead);
 const hello=max(hail,spontaneous);
 const glance=clamp(turn,-1.082,1.082)*watch*.819+drift;
 const tilt=-.193*near-.173*hello+.062*sin(time*3.114);
 const blink=windowed(.232,.298,.364,.461,mod(time,3.641));
 const basis=pose(p,yaw,0,0,scale);
 return {actor,p,basis,size,scale,t,time,style,colors:actor.colors,hello,glance,tilt,blink,
   distance:distance/scale,speed:speed/scale,near};
}

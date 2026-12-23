import {encounter,wormhole} from '../starline.js';
import {v,axisY,min,max,mix,cos,sin,windowed,clamp,PI} from '../math.js';

// A wave is audible from the first view of the tail until the train
// clears the bow. Leave time for the second calf to finish its roll.
export const withinEarshot=t=>t>=-3.47&&t<23.4;
export const replyTime=3.18;

// The flying switch. Integrate the whale's speed so the sleepers and wheel
// cranks cannot slip, even when scrubbing backwards. Finish on a whole turn
// of the driving wheel, ready for the usual orbital odometer.
const start=-4.5,join=-.36,castOff=18.12,leave=22.14;
const speed=57*2*PI*.966/((castOff+leave-start-join)*.5);
function ramp(t,a,b){
 const k=clamp((t-a)/(b-a));
 return (b-a)*k*k*k*(1-.5*k)+max(0,t-b);
}
export function crossing(t){
 const travel=speed*(ramp(t,start,join)-ramp(t,castOff,leave));
 const center=12.6+travel;
 const ride=windowed(-2.16,1.67,18.81,22.5,t);
 const lift=ride*(7.68*sin(.79*t-.864)+2.47*sin(t*.37));
 const pitch=ride*(.065*cos(.79*t-1.24)+.017*cos(.37*t));
 // Rigid transform around the middle of the saddle, also applied to both
 // ends of the orbital rail. The world itself stays still beneath the train.
 const dy=lift-center*sin(pitch),dz=center*(cos(pitch)-1);
 return {travel,center,lift,pitch,dy,dz};
}

export function flyingTrack(track,{pitch,dy,dz}){
 const c=cos(pitch),s=sin(pitch);
 const ride=Object.create(track);
 ride.at=(distance,out)=>{
   const p=track.at(distance,out),y=p.y;
   p.y=c*y-s*p.z+dy;p.z=s*y+c*p.z+dz;
   return p;
 };
 return ride;
}

// C1 interpolation between bearings, with an ease on local extrema so
// the dolly never accelerates out past the extremes of its intended path.
const shots=[
 // second, azimuth from astern, radius, height, target height, look ahead, lens
 [-3.5,19,46,19.6,3.8, 3.8,52],
 [-1.1,22,42,16.4,2.9, .8,51],
 [ 1.7,26,36,10.2,2.6, .1,49],
 [ 3.9,43,51,12.9,-.8, 1.3,50],
 [ 7.1,73,119,12.8,-17.4,-5.4,55],
 [ 9.5,92,131,6.4,-18.7,-10.6,54],
 [11.5,108,119,3.8,-18.1,-.4,54],
 [13.8,124,101,1.8,-17.9,9.72,52],
 [15.9,128,96,2.2,-17.9,12.8,52],
 [17.6,116,88,8.7,-14.6,9.3,51],
 [19.8,80,74,18.5,-7.3, 2.2,52],
 [22.1,38,57,21.1,-3.8,-3.2,51],
 [24.6,17,36,9.6,3.3, .8,53],
 [26.7,15,34,8.4,3.8, .6,53]
];
function shot(t){
 let i=0;
 while(i<shots.length-2&&shots[i+1][0]<t)i++;
 const a=shots[max(i-1,0)],b=shots[i],c=shots[i+1],d=shots[min(i+2,shots.length-1)];
 const length=c[0]-b[0],k=clamp((t-b[0])/length);
 const slope=(u,p,q,r)=>(p[u]-q[u])*(r[u]-q[u])>=0?0:(r[u]-p[u])/(r[0]-p[0]);
 return b.map((n,u)=>mix(n,c[u],k*k*(3-2*k))+length*k*(1-k)*(
   (1-k)*slope(u,a,b,c)-k*slope(u,b,c,d)));
}

export function whaleView(camera,target,route,{s,age,ferry},aspect,narrow,portrait){
 // Wait for the tail coach to clear the last ring of a wormhole.
 const tunnel=age<0&&encounter(route.index-1)===wormhole;
 const mixin=windowed(tunnel?-3:-4.05,tunnel?-1.61:-2.66,23.23,26.5,age);
 if(!mixin)return;
 const [,angle,riseOut,up,down,look,lens]=shot(age);
 const wide=windowed(2.2,7.8,11.08,14.4,age);
 const side=windowed(1.83,6.45,20.1,23.4,age);
 const yaw=(angle-portrait*(11.3*(1-side)+5*wide))*PI/180;
 const arc=riseOut*(1+(.15*narrow+.23*portrait)*side);
 const mid=route.at(s+19),aim=route.at(s+19+look);
 const p=v(mid.x+sin(yaw)*arc,mid.y+up+3*portrait,mid.z+cos(yaw)*arc);
 p.y-=ferry.lift*.21*side;
 aim.y+=down;
 camera.position.lerp(p,mixin);
 target.lerp(aim,mixin);
 camera.up.lerp(axisY,mixin).normalize();
 const span=mix(.434,.692,side)+wide*.243;
 return {mixin,fov:max(lens+6.7*narrow,Math.atan(span*riseOut/(aspect*arc))*360/PI)};
}

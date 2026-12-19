import {encounter,wormhole} from '../starline.js';
import {axisY,TAU,PI,sin,smooth,windowed,min,max,mix,clamp} from '../math.js';

// Ease from 18 m/s to 14 through the platforms. The two ramps are
// centred at 1.25 and 7.25 s. Balance their areas so the train reaches
// the midpoint at 12 s and joins the orbital track on schedule.
const slowdown=4;
const extra=slowdown*(12-7.25)/(7.25-1.25);
function distance(t,start,end){
 const x=clamp((t-start)/(end-start));
 return (end-start)*x*x*x*(1-.5*x)+max(0,t-end);
}
export function junctionShift(t){
 const k=min(t,24-t);
 return (t<12?1:-1)*(extra*distance(k,0,2.5)-(extra+slowdown)*distance(k,5,9.5));
}
export function junctionSpeed(t){
 const k=min(t,24-t);
 return 18+extra*smooth(0,2.5,k)-(extra+slowdown)*smooth(5,9.5,k);
}

// Matched S bends deliver the line to the exact centre of the platforms.
// The two outer approaches float high above the baggage decks.
export function junctionTurn(s){
 const t=min(s,432-s);
 if(t<0)return -.292*smooth(0,-75,t);
 return t<120?-.273*sin(t*TAU/120)**3:0;
}
export function junctionRise(s){
 return 7.82*windowed(-163,-27,24,112,s)+5.37*windowed(320,399,448,541,s);
}

export function junctionView(camera,target,route,state,aspect,narrow){
 const {s,age:t}=state;
 // On a wormhole arrival the last part of the throat still fills the
 // frame. Hold the orbital radius through the exit, then ease back.
 const late=t<0&&encounter(route.index-1)===wormhole;
 const mixin=windowed(late?-3:-3.81,late?-1.63:-2.44,24,26.85,t);
 if(!mixin)return;
 const arrival=smooth(2.13,-2.49,t);
 const hall=windowed(2.36,5.88,17.86,20.91,t);
 const platform=windowed(5.82,9.97,14.87,18.72,t);
 const out=windowed(17.72,21.39,24.01,26.44,t);
 const behind=22.81+14.88*arrival+3.71*out-3.21*hall+4.76*narrow;
 // Duck under the comet line after the last cabin has crossed the bow.
 const dip=windowed(22.56,23.96,24.82,26.22,t);
 const height=10.19+16.63*arrival-1.67*hall-1.32*platform+2.67*out+.82*narrow-5.65*dip;
 const eye=route.at(s-behind);
 eye.y=mix(eye.y,route.at(s).y,.46)+height;
 const ahead=23.53+11.45*arrival-6.41*hall+4.11*out;
 const aim=route.at(s+ahead);
 // Keep the eye and sightline on the station axis through both bends.
 // Only follow the orbital curve outside the station.
 const orbit=1-windowed(-78,0,432,510,s);
 eye.x*=orbit;
 aim.x*=orbit;
 const fan=windowed(22.483,23.313,24.629,26.341,t);
 const wings=windowed(20.559,21.623,22.017,23.53,t);
 aim.y=eye.y-6.24-23.16*arrival+2.34*hall+1.6*platform+1.97*dip+2.719*wings+3.381*fan;
 camera.position.lerp(eye,mixin);target.lerp(aim,mixin);
 camera.up.lerp(axisY,mixin).normalize();
 const fov=max(59.79+8.3*arrival+4.14*hall+1.37*platform+3.27*out+2.87*narrow+3.461*fan,
   Math.atan((.61+.16*hall+.09*out+.19*fan)/aspect)*360/PI);
 return {mixin,fov};
}

export function junctionSpan(b,route,s,strip){
 for(let j=0;j<24;j+=2){
   const a=route.frame(s+j),c=route.frame(s+j+2);
   strip(b,a,c,0,-.659,2.7,.524,0x182342,.57);
   for(const side of [-1,1]){
     strip(b,a,c,side*1.672,-.682,.685,.507,0x4d5a88,.62);
     strip(b,a,c,side*1.921,-.516,.335,.296,0xe2faff,.4);
     strip(b,a,c,side*2.036,-.736,.172,.141,0x49faff,-.95);
     if(!((s+j)%6)){
       b.bar(a.xyz(side*2.062,-.723),a.xyz(side*.94,-1.48),.526,.513,0x9caec8,.54);
       b.bar(a.xyz(side*2.11,-.771),a.xyz(side*1.24,-1.366),.274,.614,0xffaa47,.51);
     }
   }
 }
}

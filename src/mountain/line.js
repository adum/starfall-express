import {encounter,wormhole} from '../starline.js';
import {v,axisY,TAU,clamp,cos,sin,sqrt,smooth,mix,windowed} from '../math.js';

// Distance along the rack is the parameter, including on the grade.
// Allocate each metre between the climb, the inward taper and travel
// around the summit. Choose the foot radius to close exactly two turns.
export const climb=.256,taper=.0485,run=424;
const orbit=sqrt(1-climb*climb-taper*taper);
export const foot=run*taper/(1-Math.exp(-2*TAU*taper/orbit));
const toe=Math.atan2(taper,orbit);

export const radiusAt=s=>foot-s*taper;
export const azimuth=s=>Math.log(foot/radiusAt(s))*orbit/taper;
export const chainage=a=>(1-Math.exp(-a*taper/orbit))*foot/taper;
export const polar=(a,r,y)=>v(r*cos(a)-foot,y,-r*sin(a));

export function mountainTurn(s){
 // Ease into the circle on the approach viaduct and let the exit
 // tangent unwind before the normal orbital bend takes over.
 if(s<0){
   const q=clamp(-s/26);
   return (-toe+26*orbit/foot*q*(1-q*.5))*smooth(-136,-38,s);
 }
 if(s>run){
   const q=clamp((s-run)/22);
   return (-toe-22*orbit/radiusAt(run)*q*(1-q*.5))*smooth(590,464,s);
 }
 const a=azimuth(s);
 return (s>run*.5?2*TAU:0)-a-toe;
}
export function mountainPitch(s,flight){
 return mix(flight,Math.asin(climb),windowed(-56,0,run,501,s));
}

export function mountainView(camera,target,route,{s,age},aspect,narrow,portrait){
 const tunnel=encounter(route.index-1)===wormhole;
 const mixin=windowed(tunnel?-3:-4.83,tunnel?-1.02:-3.4,24.96,26.894,age);
 if(!mixin)return;
 const approach=smooth(-.113,-2.883,age),bend=smooth(-2.89,-.46,age);
 const high=smooth(7.1,18.77,age),crest=smooth(21.31,24.91,age);
 const panorama=windowed(8.04,14.36,16.12,22.19,age);
 const bridge=windowed(1.18,5.1,5.83,9.6,age);
 const behind=mix(1.2+high*3.06+bridge*2.56,-14.1,crest)-approach*34.2;
 const offset=route.frame(s+behind,5);
 const reach=26.1+bridge*5.38+high*3.56+panorama*27.5+approach*5+portrait*10.8;
 const arm=mix(reach,16+portrait*3,crest);
 const eye=offset.p.clone().addScaledVector(offset.r,arm);
 eye.y=route.at(s).y+10.2+bridge*3.82+high*3.2+approach*1.66+panorama*32.7-crest*2.32;
 const look=route.at(s+15.1+.9*high+3.9*(1-bend));
 look.y+=3.38-bridge*.78-panorama*9.52;
 const peak=polar(.4,3,eye.y);
 const vista=approach*smooth(-4.72,-3.05,age);
 peak.sub(eye).setLength(look.distanceTo(eye)).add(eye);
 look.lerp(peak,(.795-.224*narrow-.132*portrait)*vista);
 const distant=eye.y+look.distanceTo(eye)*(.053+.252*Math.min(0,offset.f.y));
 look.y=mix(look.y,distant,vista);
 camera.position.lerp(eye,mixin);
 camera.up.lerp(axisY,mixin).normalize();
 look.sub(eye).setLength(36).add(eye);
 target.lerp(look,mixin);
 const normal=50.3+5.1*narrow+approach*20.8+panorama*8.5+7.3*crest;
 return {mixin,fov:Math.max(normal,Math.atan((.68+.12*approach)/aspect)*360/Math.PI)};
}

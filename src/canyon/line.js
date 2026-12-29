import {axisY,cross,dir,mix,smooth,windowed,PI} from '../math.js';
import {encounter,wormhole} from '../starline.js';

export const atRiver=age=>age>=-2.92&&age<24.26;
export const greeting=(age,wave)=>atRiver(age-wave)?windowed(.081,.713,1.04,2.763,wave):0;

// Two long tangents carry the spans. Ease the curvature at the abutments
// so even a long car keeps both bogies over the cut.
export function canyonTurn(s){
 return -.53+.87*smooth(-20,56,s)-.33*smooth(53,93,s)
   -.33*smooth(181,223,s)+.85*smooth(218,283,s)
   -.22*smooth(332,362,s)+.36*smooth(365,395,s)-.94*smooth(395,458,s);
}

export function canyonPitch(s,flight){
 return mix(flight,-.017+.035*smooth(126,255,s),windowed(-248,-105,438,500,s));
}

export function canyonView(camera,target,route,{s,age},aspect,narrow,portrait){
 // Keep the camera on the wormhole axis until the rear coach clears it.
 const tunnel=encounter(route.index-1)===wormhole;
 const mixin=windowed(tunnel?-3:-4.61,tunnel?-1.12:-2.8,24.29,26.87,age);
 if(!mixin)return;
 const sweep=windowed(1.37,5.79,7.22,11.28,age);
 const second=windowed(11.95,16.1,17.35,21.5,age);
 const approach=smooth(1.62,-3.18,age),out=smooth(19.71,24.26,age);
 const p=route.at(s),f=dir(route.at(s-22),route.at(s+36));
 f.y=0;f.normalize();
 const r=cross(f,axisY).normalize();
 const off=12.8-4.1*narrow-2.51*portrait+(1.66*approach+45.6*sweep+16*second)*(1-.26*portrait);
 const y=10.36+1.3*narrow+14.53*approach+13.38*sweep+23*second-1.37*out;
 const z=13.5+13.8*approach+10*sweep+13.7*second+3.1*portrait;
 const eye=p.clone().addScaledVector(f,-z).addScaledVector(r,off);
 eye.y+=y;
 const look=route.at(s+18+approach*6);
 look.y+=5.96+6.53*approach+1.34*sweep+1.6*second+.74*out;
 look.addScaledVector(r,(-1.8-5.*approach-5.23*sweep-3.4*second)*(1-.77*portrait));
 camera.position.lerp(eye,mixin);
 look.sub(eye).setLength(31).add(eye);
 target.lerp(look,mixin);
 camera.up.lerp(axisY,mixin).normalize();
 const fov=55.1+3.2*narrow+3.4*portrait+9.56*approach+7.17*sweep+5.16*second;
 return {mixin,fov:Math.max(fov,Math.atan((.506+.057*second)/aspect)*360/PI)};
}

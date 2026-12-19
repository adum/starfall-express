import {v,axisY,turn,PI,sin,max,mix,smooth,windowed,dir,cross} from './math.js';

// Coordinates on the battlefield. Positive z points out through the gate,
// positive x follows the curtain wall in the direction of the train.
// Three additional viaduct spans cross the pastures before the first mill.
export const approach=72,bearing=1.02,bridge=31,station=274+approach,meadow=-9;
export function castleFrame(route){
 const centre=route.at(station).sub(turn(v(0,0,bridge),bearing));
 const world=(x,y,z)=>turn(v(x,y,z),bearing).add(centre);
 const local=p=>turn(p.clone().sub(centre),-bearing);
 return {centre,world,local};
}

export function castleTurn(distance){
 const s=distance-approach;
 const lane=mix(-.45,-.622+.17*sin((s-35)*.032),smooth(-54,6,s));
 return mix(lane,PI/2-bearing,smooth(114,235,s))-.94*smooth(349,459,s);
}

// One running shot. Pan with the railway as it curves around the moat,
// maintaining the same slightly downward line of sight across the siege.
export function castleView(camera,target,route,{s,age:t},aspect,narrow,portrait){
 const mixin=windowed(-3,-2.4,24,26.59,t);
 if(!mixin)return;
 const q=s-approach;
 const field=1-smooth(35,150,q),reach=smooth(58,172,q);
 const wall=windowed(111,240,268,354,q),exit=smooth(311,373,q);
 const offset=8-3.36*narrow-2.73*portrait+reach*(9.1+4*portrait)+wall*(20+17.3*portrait);
 const height=9.52+4.15*reach;
 const behind=22.7+3*field-16.8*wall;
 const f=dir(route.at(s-11),route.at(s+30)),r=cross(f,axisY).normalize();
 const horizon=cross(axisY,r),p=route.at(s);
 const x=mix(offset,7.69-4.7*narrow,exit)+(1+5.94*narrow)*smooth(-.53,-2,t);
 const eye=p.clone().addScaledVector(r,x).addScaledVector(horizon,-behind);
 eye.y=height+mix(p.y,route.at(s-behind).y,.8);
 camera.position.lerp(eye,mixin);camera.up.lerp(axisY,mixin).normalize();
 const lead=18+3*reach-4*wall;
 const pan=7.4*field-1.7*reach-22*wall+9.8*windowed(42,125,149,207,q);
 const slope=.041+.268*smooth(-.25,-2.42,t)+.109*exit;
 const aim=p.clone().addScaledVector(horizon,lead).addScaledVector(r,pan);
 aim.y=eye.y-Math.hypot(x-pan,behind+lead)*slope;
 target.lerp(aim,mixin);
 const fov=max(57+3.1*narrow+5.4*reach+1.87*wall,
    Math.atan((.592+.123*reach+.222*wall-portrait*(.088*wall+.036*reach))/aspect)*360/PI);
 return {mixin,fov};
}

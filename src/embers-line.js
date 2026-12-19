import {axisY,cross,dir,sin,mix,PI,max,smooth,windowed} from './math.js';

// A winding line at street level, between the shells of the factories.
export function embersTurn(s){
 return .223*sin((s-36)*.018)-.098*sin((s+52)*.029);
}

export function ashSpan(b,route,s,strip){
 for(let i=s;i<s+24;i+=2){
   const a=route.frame(i),z=route.frame(i+2);
   strip(b,a,z,0,-.923,4.03,1.02,0x454142,.02);
   for(const k of [-1,1])strip(b,a,z,k*2.24,-1.18,.48,.69,0x363536,.02);
 }
}

export function embersView(camera,target,route,{s,age:t},aspect,narrow,portrait){
 const mixin=windowed(-2.96,-1.85,23.6,26.28,t);
 if(!mixin)return;
 const descent=smooth(-.1,-2.2,t),alleys=windowed(48,133,305,425,s);
 const p=route.at(s),f=dir(route.at(s-11),route.at(s+33));
 const r=cross(f,axisY).normalize(),level=cross(axisY,r);
 const crossTown=windowed(262,349,391,462,s);
 const shore=windowed(112,158,179,215,s);
 const side=1-2*crossTown;
 const x=(6.44-2.92*narrow+1.23*alleys+.96*portrait)*side;
 const back=19.74+3.1*narrow+2.71*portrait+1.83*descent+5.14*shore;
 const eye=p.clone().addScaledVector(level,-back).addScaledVector(r,x);
 eye.y=mix(p.y,route.at(s-back).y,.94)+6.51+1.83*descent+.72*narrow-1.28*alleys+1.54*shore;
 const aim=p.clone().addScaledVector(level,17).addScaledVector(r,(3.55+1.31*portrait+1.35*alleys)*side-8.53*shore);
 aim.y=eye.y-3.68-9.47*descent-.52*shore;
 camera.position.lerp(eye,mixin);camera.up.lerp(axisY,mixin).normalize();
 target.lerp(aim,mixin);
 return {mixin,fov:max(49.8+3.9*narrow+2*descent,Math.atan((.433+.019*portrait)/aspect)*360/PI)};
}

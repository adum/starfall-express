import {v,axisY,dir,cross,windowed,sin,cos,PI,mix,max,smooth} from './math.js';

// A long bank away from the active region, then back under the arch.
export const sunTurn=s=>.279*sin(.019*s-.28)-.128*sin(.034*s+.444);
export const sunRise=s=>windowed(-104,-21,458,561,s)*
 (2.23*sin(.034*s+.34)-1.98*cos(.048*s)-.000112*(s-211)**2+2.31);

// Heat tiles and pale ceramic runners shield the underside of the cars.
// Open gaps between the crosspieces let the photosphere show through.
export function sunSpan(b,route,s,strip){
 for(let j=0;j<24;j+=2){
   const f=route.frame(s+j),end=route.frame(s+j+2);
   for(const side of [-1,1]){
     strip(b,f,end,side*1.69,-.683,.512,.54,0x301936,.72);
     strip(b,f,end,side*1.983,-.695,.119,.211,0xffb234,-.91);
     strip(b,f,end,side*1.861,-.364,.166,.099,0xffebae,-.83);
     if(j%4===0){
       const p=f.xyz(2.11*side,-.735);
       b.bar(p,f.xyz(1.16*side,-1.15),.39,.27,0x63263d,.59);
       b.box(p,f.r.clone().multiplyScalar(.31),f.u.clone().multiplyScalar(.282),
         f.f.clone().multiplyScalar(.449),0x261932,.75);
       b.bar(f.xyz(side*2.43,-.76,-.341),f.xyz(side*2.43,-.76,.341),.083,.195,0xffd755,-1);
     }
   }
 }
}

export function sunView(camera,target,route,{s,age:t},aspect,narrow,portrait){
 const mixin=windowed(-3,-1.86,23.61,26.34,t);
 if(!mixin)return;
 const approach=smooth(2.82,-2.1,t),eruption=windowed(4.21,8.76,11.31,14.75,t);
 const crossing=windowed(12.55,16.8,19.45,23.5,t);
 const parting=windowed(15.32,18.86,20.89,23.69,t);
 const lift=windowed(12.28,15.4,16.4,18.61,t);
 // Come in behind the cars for the boil on the inside of the bend.
 const inside=windowed(10.22,12.41,13.24,15.66,t);
 const last=windowed(19.9,21.96,22.6,24.21,t);
 const p=route.at(s),f=dir(route.at(s-16),route.at(s+33));
 const r=cross(f,axisY).normalize(),forward=cross(axisY,r);
 const back=18.3+3.35*narrow+2.3*portrait+7.3*eruption+7.42*approach+3.1*parting+2.83*inside;
 const flank=(11.04-6.25*narrow+2.49*eruption)*(1.-2*crossing)-inside*(8.36-2.5*narrow);
 const eye=p.clone().addScaledVector(forward,-back).addScaledVector(r,flank);
 eye.y=mix(p.y,route.at(s-back).y,.74)+9.97+6.14*approach+5.03*lift-1.33*eruption+1.52*narrow;
 const aim=p.clone().addScaledVector(forward,18.42).addScaledVector(r,(.82+6.29*eruption-8.73*parting)*(1.-.09*narrow));
 aim.addScaledVector(r,last*(2.25+3.81*narrow)-inside*(5.3+5.46*narrow));
 aim.y=eye.y-1.53*inside-1.84*last-5.09-10.86*approach-7.22*lift+1.93*parting+2.27*eruption+.67*sin(t*.68);
 camera.position.lerp(eye,mixin);camera.up.lerp(axisY,mixin).normalize();
 target.lerp(aim,mixin);
 return {mixin,fov:max(59.7+5.85*eruption+5.43*parting+2.6*narrow,Math.atan((.508+.056*(parting+eruption))/aspect)*360/PI)};
}

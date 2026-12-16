import {axisY,dir,cross,clamp,PI,sin,max,windowed,mix,smooth} from './math.js';

// The train eases down to a run between the two champions, then makes
// up the distance before launch. Integrate the speed for wheel travel.
function rush(t,speed){
 function leg(begin,duration,distance){
   const x=clamp((t-begin)/duration);
   return distance*(speed?30*x*x*(1-x)*(1-x)/duration:x*x*x*(10+x*(6*x-15)));
 }
 return leg(0,8,20)+leg(8,9,-58)+leg(17,7,38);
}
export const rumbleShift=t=>rush(t,false);
export const rumbleSpeed=t=>18+rush(t,true);
export const rumbleTurn=s=>.323*sin((s-202)*.029)+.071*sin((s-26)*.046);

export const finalClash=15.6;
export function arena(route,t,s){
 const match=windowed(8.02,10.14,15.1,17.33,t);
 const station=mix(t<12?197:249,s,match),f=route.frame(station);
 return {center:f.xyz(-18.22-6.7*smooth(15.72,17.21,t),0,18.87),
   angle:Math.atan2(-f.f.x,-f.f.z)+.681};
}

export function rumbleView(camera,target,route,{s,age:t},aspect,narrow,portrait){
 const on=(a,b,c,d)=>windowed(a,b,c,d,t),mixin=on(-3.92,-1.96,24.13,27.16);
 if(!mixin)return;
 const ridge=on(-2.42,-.31,1.82,3.71),charge=on(2,4.2,5.9,8.07);
 const sweep=on(5.64,7.87,8.21,10.65),match=on(8.26,10.16,14.91,17.07);
 const rush=on(15.61,17.2,18.29,20.17),crest=on(18.61,20.55,21.26,23.23),launch=on(21.44,23.29,24.41,25.62);
 const p=route.at(s),f=dir(route.at(s-12),route.at(s+21)),r=cross(f,axisY).normalize(),u=cross(r,f);
 const x=(8.48-3.16*narrow-2.63*portrait)*(1-.29*ridge-.52*sweep-.49*crest-.24*launch)+1.64*match;
 const y=8.36+.41*narrow+3.29*ridge-1.35*charge+4.21*sweep-.46*match-1.69*rush+4.87*crest-1.26*launch;
 const arm=f.clone().multiplyScalar(-Math.sqrt(16.7**2-x*x-y*y)).addScaledVector(r,x).addScaledVector(u,y);
 camera.position.sub(p).lerp(arm,mixin).setLength(16.7).add(p);
 camera.up.lerp(u,mixin).normalize();
 const ahead=dir(route.at(s-8),route.at(s+32)),right=cross(ahead,axisY).normalize(),up=cross(right,ahead);
 const aim=-.93-.52*narrow-1.37*ridge-2.72*charge+1.77*sweep-(5.27+1.86*narrow+3.22*portrait)*match-2.1*rush+1.78*crest-2.54*launch;
 const height=4.03+1.16*ridge+1.65*charge+.5*sweep+(2.49+.46*portrait)*match+1.88*rush+.54*crest+3.73*launch;
 target.lerp(p.clone().addScaledVector(ahead,14.38).addScaledVector(right,aim).addScaledVector(up,height),mixin);
 return {mixin,fov:max(59.34+5.41*narrow+7.89*portrait+2.61*ridge+3.84*match+3.44*rush+2.2*crest,
   Math.atan((.567+.187*match+.07*rush)/aspect)*360/PI)};
}

export function rumbleSpan(b,route,s,strip){
 const shell=0x492569,metal=0x281636,rim=0x9267bd;
 for(let d=0;d<24;d+=2){
   const a=route.frame(s+d),c=route.frame(s+d+2);
   strip(b,a,c,0,-.82,4.39,.71,shell,.48);
   strip(b,a,c,0,-1.39,3.64,.47,metal,.65);
   for(const k of [-1,1]){
     const light=k<0?0xffaf20:0x1bffe3;
     strip(b,a,c,k*2.23,-.63,.31,.37,metal,.31);
     strip(b,a,c,k*2.22,-.454,.16,.045,light,-.87);
     strip(b,a,c,k*2.187,-1.069,.14,.121,light,-.69);
     if(d%6===0){
       b.box(a.xyz(2.24*k,-.77),a.r.clone().multiplyScalar(.224),a.u.clone().multiplyScalar(.413),a.f.clone().multiplyScalar(-.21),rim,.65);
       b.orb(a.xyz(2.24*k,-.306),.156,.095,.164,light,8,4,-.91);
     }
   }
   if(!d){
     const p=a.xyz(0,-2.26);
     b.cyl(p,1.1,1.97,metal,9,.44,2.02);
     b.cyl(a.xyz(0,-3.13),1.24,.26,0xff73d2,10,-.88);
     b.cyl(a.xyz(0,-7.23),.682,8.11,rim,8,.51,1.168);
   }
 }
}

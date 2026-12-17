import {axisY,clamp,dir,cross,place,PI,sin,max,exp,windowed,smooth} from './math.js';

// The middle of the span is straight and clear underneath. The rail, jaws,
// retracting steel plates and camera all use the same distance along it.
export const axisHeight=2.16,reach=27,station=263;
export const strike=13.2,retry=14.7;
function distance(t,speed){
 function leg(begin,duration,travel){
   const x=clamp((t-begin)/duration);
   return travel*(speed?30*x*x*(1-x)*(1-x)/duration:x*x*x*(10+x*(6*x-15)));
 }
 return leg(0,8,46)+leg(8,10,-80)+leg(18,6,34);
}
export const mawShift=t=>distance(t,false);
export const mawSpeed=t=>18+distance(t,true);
export const mawTurn=s=>.36*sin((s-18)*.029)*smooth(149,70,s)+.389*sin((s-312)*.029)*smooth(360,398,s);

export function recoil(t,start){
 const a=t-start;
 return a<0?0:exp(-6.1*a)*sin(37*a);
}

// A single continuous dolly. Back out along the track before the first
// lunge so the whole train can be seen between the two rows of teeth.
export function mawView(camera,target,route,{s,age:t},aspect,narrow,portrait){
 const on=(a,b,c,d)=>windowed(a,b,c,d,t);
 const mixin=on(-2.99,-1.75,23.73,26.35);
 if(!mixin)return;
 const reveal=on(3.08,9.75,16.88,20.6);
 const lean=on(4.9,8.24,10.1,12.84);
 const close=on(10.24,13.57,14.65,16.76);
 const press=on(12.34,13.81,14.93,16.22);
 const escape=on(14.9,16.98,17.21,20.41);
 const bank=on(-1.29,1.67,3.4,5.98),rise=on(17.55,19.93,21.24,23.56);
 const rumble=recoil(t,strike)+.82*recoil(t,retry);
 const tremor=on(13.22,13.36,13.79,14.13)+on(14.72,14.86,15.26,15.59);
 const p=route.at(s),f=dir(route.at(s-7),route.at(s+17)),r=cross(f,axisY).normalize(),u=cross(r,f);
 const x=7.36-3.14*narrow-2.51*portrait-4.22*bank+reveal*(28.5+8*portrait-6.5*lean-6.45*close+4.2*press+10.1*escape);
 const y=8.77-2.4*bank+4.1*reveal-8.39*close+3.1*escape+4.1*rise+1.45*rumble;
 const z=22.04+2.06*rise+reveal*(26.12+11*portrait+2.3*lean-6.4*close-9.84*press+15.4*escape)-2.1*rumble;
 const arm=p.clone().addScaledVector(f,10-z).addScaledVector(r,x).addScaledVector(u,y);
 camera.position.lerp(arm,mixin);
 camera.up.lerp(u,mixin).normalize();
 const pan=-1.17+bank*1.2+reveal*(-16.69-7*lean+5.2*close+2.96*press-6*escape);
 const height=3.71+bank*1.38+reveal*(2.6+2.53*lean-1.51*close)+2.37*rise
   -.69*rumble+.131*sin(t*48.2)*tremor;
 const lead=14.1+reveal*(6.3+6.2*lean-9.37*escape);
 target.lerp(p.clone().addScaledVector(f,lead).addScaledVector(r,pan).addScaledVector(u,height),mixin);
 const roll=mixin*(.027*lean-.018*close-.022*escape+.021*rumble+.0019*sin(57*t)*tremor);
 return {mixin,roll,fov:max(57.28+6.1*narrow+5*portrait+reveal*(2.67+2.7*lean-.898*close-5.51*press+4.21*escape),
   Math.atan((.469+(.237-.136*press)*reveal)/aspect)*360/PI)};
}

export function mawSpan(b,route,s,strip){
 const metal=0x233148,edge=0x657793;
 for(let d=0;d<24;d+=2){
   const a=route.frame(s+d),c=route.frame(s+d+2);
   strip(b,a,c,0,-.66,4.24,.444,metal,.56);
   strip(b,a,c,0,-1.014,3.05,.29,0x121b2b,.31);
   for(const k of [-1,1]){
     strip(b,a,c,k*2.079,-.63,.23,.419,edge,.63);
     strip(b,a,c,k*2.16,-.638,.156,.105,0x5ebbea,-.647);
     if(d%6===0){
       b.box(a.xyz(k*2.038,-.58),a.r.clone().multiplyScalar(.257),a.u.clone().multiplyScalar(.37),a.f.clone().multiplyScalar(.33),metal,.43);
       b.box(a.xyz(k*2.133,-.28),a.r.clone().multiplyScalar(.149),a.u.clone().multiplyScalar(.071),a.f.clone().multiplyScalar(.18),0xffac48,-.98);
     }
   }
 }
 if(s>=192&&s<=336)return;
 const a=route.frame(s),foot=a.xyz(0,-9.52);
 b.rod(a.xyz(0,-113),foot,2.04,metal,8,.24,1.49,false);
 b.cyl(foot,2.04,1.18,edge,8,.45);
 b.cyl(place(foot,0,.71,0),1.85,.257,0x5ecbee,8,-.67);
 for(const k of [-1,1]){
   b.bar(foot,route.frame(s+9.76*k).xyz(0,-1.28),1.27,1.22,metal,.25);
   b.bar(foot,a.xyz(k*1.47,-1.21),.72,.74,edge,.41);
 }
}

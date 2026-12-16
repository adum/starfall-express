import {axisY,dir,cross,clamp,max,PI,sin,windowed,place} from './math.js';

// A rallentando at the keyboard, then a dash up the scale. Both derivatives
// vanish where the three phrases meet and the last bar rejoins the flight.
function phrase(start,end,t,speed){
 const u=clamp((t-start)/(end-start));
 return speed?30*u*u*(1-u)*(1-u)/(end-start):u*u*u*(10+u*(6*u-15));
}
function passage(t,speed){
 return 22*phrase(0,8,t,speed)-63*phrase(8,17,t,speed)+41*phrase(17,24,t,speed);
}
export const pianoShift=t=>passage(t,false);
export const pianoSpeed=t=>18+passage(t,true);
export const pianoTurn=s=>.396*sin((s-208)*.026)+.068*sin((s-32)*.047);

export function pianoView(camera,target,route,{s,age:t},aspect,narrow,portrait){
 const on=(a,b,c,d)=>windowed(a,b,c,d,t);
 const mixin=on(-3.62,-1.8,24.1,26.95);
 if(!mixin)return;
 const overture=on(-2.1,-.19,2.56,4.45),strings=on(3.42,5.14,7.21,8.7);
 const solo=on(8.16,11.46,14.09,16.55),flight=on(15.82,17.51,19.03,20.35);
 const finale=on(19.15,21.13,23.46,25.13);
 const p=route.at(s),f=dir(route.at(s-13),route.at(s+24)),r=cross(f,axisY).normalize(),u=cross(r,f);
 const x=9.36-3.83*narrow-2.82*portrait-1.4*strings-1.72*solo-1.13*finale;
 const y=8.28+.72*narrow+.46*overture-.99*strings-1.02*solo+.32*flight-1.48*finale;
 const arm=f.clone().multiplyScalar(-Math.sqrt(16.7**2-x*x-y*y)).addScaledVector(r,x).addScaledVector(u,y);
 camera.position.sub(p).lerp(arm,mixin).setLength(16.7).add(p);
 camera.up.lerp(u,mixin).normalize();
 const ahead=dir(route.at(s-7),route.at(s+34)),right=cross(ahead,axisY).normalize(),up=cross(right,ahead);
 const aim=-1.06-.71*narrow-(2.23+2.71*portrait)*overture-.99*strings-(4.63+1.42*narrow)*solo-3.61*flight-1.56*finale;
 const height=4.22+.94*overture+1.75*strings+1.64*solo+1.74*flight+3.34*finale;
 target.lerp(p.clone().addScaledVector(ahead,14.5).addScaledVector(right,aim).addScaledVector(up,height),mixin);
 return {mixin,fov:max(56.18+6.39*narrow+7.96*portrait+2.14*overture+4.45*solo+4.1*flight+3.4*finale,
   Math.atan((.536+.18*solo+.09*flight)/aspect)*360/PI)};
}

// The rails sit on their own brass bearers so the keys have room to rock.
export function pianoSpan(b,route,s,strip){
 const ebony=0x130d27,gold=0xffad39,walnut=0x6f222a;
 for(let d=0;d<24;d+=2){
   const a=route.frame(s+d),c=route.frame(s+d+2);
   strip(b,a,c,0,-3.09,21.44,1.08,ebony,.63);
   strip(b,a,c,-10.12,-1.48,1.48,2.35,ebony,.79);
   strip(b,a,c,-9.38,-.62,.25,.42,0xc4163c,.14);
   strip(b,a,c,-10.01,-.29,1.36,.08,gold,.65);
   for(const k of [-1,1]){
     strip(b,a,c,k*1.33,-.51,.45,.197,walnut,.39);
     strip(b,a,c,k*1.56,-.475,.083,.16,gold,.66);
     strip(b,a,c,k*10.71,-2.88,.23,.27,gold,.82);
     strip(b,a,c,k*10.71,-3.48,.15,.088,0xffb132,-.88);
   }
   if(d%6===0){
     const p=a.xyz(-10,-.13);
     b.cyl(p,.236,.38,walnut,10,.31);
     b.orb(place(p,0,.32,0),.245,.31,.245,0xffbb51,9,6,-.98);
     b.cyl(place(p,0,.622,0),.182,.122,gold,8,.76,.086);
   }
 }
}

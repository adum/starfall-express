import {v,sin,cos,windowed,place,max} from '../../math.js';
import {Shape} from '../../shape.js';
import {lathe,pose,both} from '../form.js';
import {child} from '../tailor.js';
import {star} from '../post/airmail.js';
import {ring} from './cues.js';
import {honey,gold,copper,coral,marine,aqua,lemon} from '../kit.js';

function chime(){
 const b=new Shape();
 b.cyl(v(0,-.061),.141,1.301,marine,10,.426);
 b.orb(v(0,.461),.211,.213,.201,gold,10,6,.671);
 lathe(b,v(),[
   [-1.742,.842],[-1.663,.869,gold],[-1.581,.844,honey],
   [-1.476,.724,gold],[-1.407,.676,marine],[-1.355,.66,aqua,-.719],
   [-1.302,.62,marine],[-.877,.531,gold],[-.714,.426,gold],
   [-.609,.222,honey],[-.536,.204,copper],[-.48,.11,gold],
   [-.611,.094,copper],[-.737,.207,copper],[-.922,.411,copper],
   [-1.486,.536,copper],[-1.747,.727,copper],[-1.742,.842,honey]
 ],24);
 for(const j of both){
   const p=v(0,-1.078,j*.567);
   b.orb(p,.137,.137,.057,copper,9,5,.464);
   b.orb(place(p,0,0,.049*j),.085,.086,.041,coral,8,4,-.772);
 }
 return b;
}

function pendulum(){
 const b=new Shape();
 b.cyl(v(0,-.61),.056,1.213,marine,8,.529);
 b.orb(v(0,-1.179),.219,.234,.214,lemon,11,7,-.659);
 return b;
}

export function peal(station,arm){
 const opt={far:144,shadow:63,mirror:41};
 const bell=station.batch(chime(),1,opt),tongue=station.batch(pendulum(),1,opt);
 const glint=station.batch(star(),6,{far:71,shadow:0,mirror:0});
 const lamp=v();
 station.effects.push(({age:t},lights)=>{
   const power=windowed(-.024,.03,.117,.337,t-ring);
   if(power>.001)lights.add(lamp,2.426,2.412,honey,.752*power,.352);
 });
 return ({m,t,wave,hello})=>{
   const swing=windowed(11.32,11.891,12.472,13.17,t);
   const tilt=sin((t-ring)*12.61-.622);
   const angle=.126*cos(5.28*t)+swing*(.298*tilt-.123)-.148*hello;
   const hand=pose(v(-3.939,-.684+.132*sin(5.26*t)+.188*swing,1.338),.136,-.318+.136*tilt,angle);
   arm(m,1,-1,hand);
   const f=m.clone().multiply(hand);
   bell(f);station.target(f,.966,-1.193,'chime');
   const clapper=child(f,v(0,-.741),0,0,.497*(.391+.609*max(hello,swing))*cos(12.61*(t-ring)));
   tongue(clapper);
   lamp.set(0,-1.799,.296).applyMatrix4(f);
   const age=Math.min(t>=ring?t-ring:5,wave);
   for(let i=0;i<6;i++){
     const u=age-.061*(i%3),power=windowed(.013,.092,.206,.65,u);
     if(power<.01)continue;
     const side=i>2?1:-1,d=(1.031+.653*u)*side;
     const p=v(d,-1.513+.286*(i%3)+.373*u,.336);
     glint(child(f,p,0,0,u*3.727,.166*power));
   }
 };
}

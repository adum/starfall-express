import {v,TAU,axisY,cos,sin} from '../../math.js';
import {Shape} from '../../shape.js';
import {both} from '../form.js';
import {trim} from '../palette.js';
import {gold,honey,lemon,ice} from '../kit.js';
import {tailor,child} from '../tailor.js';
import {cowl,gaze,crest} from './wayfinders.js';
import {robe,mantle} from './mantle.js';

function orbit(){
 const b=new Shape();
 b.hoop(v(),axisY,.649,.023,gold,24,5,.612);
 b.hoop(v(),axisY,.433,.018,trim,22,5,-.663);
 for(let i=0;i<5;i++){
   const a=i*TAU/5,r=i%2?.433:.649;
   const p=v(r*cos(a),0,r*sin(a));
   const s=i===0?.138:.074;
   b.orb(p,s,s,s,i===0?lemon:i%2?honey:trim,8,5,-.784);
   if(!i)b.hoop(p,v(.412,1,.331),.192,.026,ice,12,4,-.697);
 }
 return b;
}

function globe(){
 const b=new Shape();
 b.orb(v(),.286,.281,.286,trim,13,8,-.756);
 for(let i=-1;i<=1;i++){
   b.hoop(v(0,i*.111),axisY,.277-i*i*.029,.032,i?gold:lemon,13,4,-.699);
 }
 return b;
}

export function cloaks(station,count){
 const {outfit,embroidery,glass}=tailor(station,count);
 const face=outfit(cowl()),eyes=embroidery(gaze()),tips=outfit(crest(),2);
 const skirt=outfit(robe()),hands=outfit(mantle(),2);
 const sun=embroidery(globe()),moons=embroidery(orbit());
 const b=new Shape();
 b.orb(v(),.377,.377,.377,0x57e4ff,15,8,-.293);
 const aura=glass(b);
 return ({basis,time:k,speed,glance,tilt,blink,hello,colors})=>{
   const drift=sin(3.761*k);
   const p=v(.064*sin(2.127*k),2.616+.151*drift+.089*hello);
   const body=child(basis,p,glance*.392,.023*speed,.059*cos(k*3.213));
   const head=child(body,v(),glance*.691,tilt*.829,.116*sin(3.196*k));
   face(head,colors);
   eyes(child(head,v(0,.03,.839),0,0,0,v(1,1-.913*blink,1)),colors);
   const hem=child(body,v(),.161*sin(2.318*k),-.034*drift,0,v(1+.053*drift,1-.047*hello,1+.037*drift));
   skirt(hem,colors);
   for(const j of both){
     const sweep=.129*cos(k*4.723+j)+.216*hello;
     tips(child(head,v(.613*j,.381),0,.133*sin(k*3.42+j),-j*sweep,v(j,1,1)),colors);
     const flick=.421+.146*sin(k*9.31+j);
     const roll=.059*sin(3.918*k+j)+hello*flick;
     hands(child(body,v(.714*j,-.338,.069),-.197*j,.096,j*roll,v(j,1,1)),colors);
   }

   const point=v(0,-1.439+.096*sin(k*3.411)+.085*hello,1.284+.174*hello);
   const m=child(body,point,-.14,.732+.097*drift,-.317,.754+.174*hello);
   sun(m,colors);aura(m);
   moons(child(m,v(),2.617*k+1.327*hello),colors);
 };
}

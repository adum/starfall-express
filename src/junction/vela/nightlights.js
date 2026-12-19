import {v,PI,TAU,sin,cos,tint} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,tube,skin,steps,arc,density} from '../form.js';
import {hide,coat} from '../palette.js';
import {marine,rose,berry} from '../kit.js';
import {button,child} from '../tailor.js';
import {smile} from '../face.js';

// A star can be fast asleep with all three eyes closed. The same
// six-rayed model appears inside the carriage and floating in a dream.
export const radiance=[0xffda49,0xff6036,0xc92564];
export const crescent=[0x9bfff9,0x329ee6,0x5933ad];

function mote(){
 const b=new Shape();
 const at=(u,t)=>{
   const a=u*TAU,l=PI*(t-.5),s=cos(l);
   const ray=(.5+.5*cos(a*6))**1.943;
   const r=.812*s+.361*ray*s**5;
   return v(cos(a)*r,sin(a)*r,.617*sin(l));
 };
 skin(b,density(48),density(14),at,(u,t)=>tint(hide,.798+.202*t),-.237,true);
 for(let i=0;i<6;i++){
   const a=i*PI/3;
   const dot=v(1.091*cos(a),1.091*sin(a),.119);
   b.orb(dot,.073,.073,.079,coat,7,4,-.39);
 }
 for(const j of both)b.orb(v(j*.466,-.213,.473),.128,.075,.062,rose,8,4,.244);
 smile(b,v(0,-.257,.576),.339,.083,.015,.037,berry);
 return b;
}

function shut(){
 const b=new Shape();
 const q=arc(v(-.87,.291),v(-.523,-.423,.292),v(.431,-.434,.314),v(.889,.316));
 tube(b,steps(7,q),.157,marine,.287,6,true);
 return b;
}

export function nightlights(station,count){
 const {batch}=station;
 const opt={far:107,shadow:0,mirror:0};
 const star=batch(mote(),count,{...opt,colors:true});
 const eye=batch(button(),3*count,opt),lid=batch(shut(),3*count,opt);
 return (m,colors,closed)=>{
   star(m,colors);
   for(let j=-1;j<=1;j++){
     const p=j?v(.307*j,.024,.529):v(0,.348,.523);
     const r=j?.187:.119;
     const blink=closed>.838;
     const s=v(r,r*(blink?1:1.186-closed),r*.868);
     const at=child(m,p,j*.306,j?0:-.282,0,s);
     if(blink)lid(at);else eye(at);
   }
 };
}

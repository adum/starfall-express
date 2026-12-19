import {v,PI,sin,cos,mix,place,mod,windowed} from '../../math.js';
import {Shape} from '../../shape.js';
import {skin,arc,tube,steps,both} from '../form.js';
import {child} from '../tailor.js';
import {pearl,marine,ink,gold,honey,lemon,rose,berry} from '../kit.js';
import {coat,trim} from '../palette.js';
import {jewel} from '../face.js';
import {ray} from './rays.js';

function face(){
 const b=new Shape();
 const smile=(u,t,h=.119)=>{
   const s=u*2-1,a=mix(-.489+.516*s*s,-.119+.146*s*s,t);
   return ray(s*1.537,a,h);
 };
 skin(b,26,5,smile,0x61183f,.198);
 tube(b,steps(25,u=>smile(u,1)),.057,ink,.233,7);
 skin(b,12,3,(u,t)=>smile(.25+.5*u,t*.288*sin(u*PI),.142),rose,.341);
 for(const j of both){
   const root=ray(j*2.496,-.016,-.38);
   const tip=place(root,1.642*j,.091,2.376);
   const feeler=arc(root,place(root,j*.943,-.599,1.446),place(tip,.743*j,1.793,.231),tip);
   tube(b,steps(14,feeler),t=>.453-.351*t,coat,.471,11);
   for(let k=0;k<4;k++){
     const t=.41+.117*k;
     b.rod(feeler(t),feeler(t+.054),.347-.041*k,k%2?gold:trim,9,.677,.324-.041*k);
   }
   b.orb(tip,.196,.237,.224,lemon,9,5,-.747);
   for(let i=0;i<4;i++){
     const p=ray(j*(1.669+i*.216),-.252-.097*cos(i*2),.113);
     b.orb(p,.079,.083,.077,i%2?rose:honey,8,4,-.317);
   }
   for(let i=0;i<3;i++){
     const path=steps(9,t=>ray(j*(.742+1.753*t),-.733-.166*i-.271*t,.064));
     tube(b,path,t=>.021+.071*sin(t*PI),marine,.339,7);
   }
   const ridge=steps(13,t=>ray(j*(.693+1.395*t),.631+.123*sin(t*PI),.117));
   tube(b,ridge,t=>.152*sin(t*PI)+.031,trim,.455,7);
   for(let k=0;k<3;k++){
     const p=ray(j*(.333+.313*k),.93+.082*cos(k*2.142),.08);
     b.orb(p,.121,.108,.139,k===2?lemon:pearl,8,4,-.462);
   }
 }
 return b;
}

function lashes(){
 const b=new Shape();
 tube(b,steps(10,t=>v(1.673*(t-.5),-.32*sin(PI*t),.317)),.093,ink,.358,7,true);
 for(const x of [.27,.594])b.rod(v(x,-.21,.313),v(x+.267,-.649,.291),.077,ink,6,.367,.026);
 return b;
}

export function smiles(station,n){
 const {batch}=station;
 const opt={far:213,shadow:0,mirror:0};
 const dot=batch(jewel(berry,15),4*n,opt),closed=batch(lashes(),4*n,opt);
 const grin=batch(face(),n,{...opt,colors:true});
 return (q,dye)=>{
   const {m,greet,t,phase,i}=q;
   grin(m,dye);
   for(const j of both)for(let k=0;k<2;k++){
     const a=k?.314:.276;
     const p=ray(j*(k?2.623:1.367),a,.138);
     const b=windowed(1.611,1.743,1.807,1.97,mod(t+.992*i-.112*k,4.361));
     const shut=b>.746||greet>.868&&j>0;
     const look=j*(k?.433:.218)-.173+.093*sin(phase);
     const r=k?.337:.621;
     const width=shut?r*j:r;
     const size=v(width,r*(shut?1:1.138-.961*b),r*(shut?1:.817-.377*b));
     const frame=child(m,p,look,-.39,.113*j,size);
     if(shut)closed(frame);else dot(frame);
   }
 };
}

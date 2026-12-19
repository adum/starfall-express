import {v,PI,sin,cos,smooth,max,mod,windowed,hash} from '../../math.js';
import {Shape} from '../../shape.js';
import {both} from '../form.js';
import {wallet,puff,claw} from './valentine.js';
import {jewel} from '../face.js';
import {child} from '../tailor.js';
import {heart,star} from './airmail.js';
import {violet} from '../kit.js';
import {reception,postmark,landing,embrace} from './embrace.js';
import {welcome} from './welcome.js';

function message(station){
 const {batch}=station;
 const opt={far:122,shadow:59,mirror:49};
 const letter=batch(wallet(false),1,opt),body=batch(puff(),1,opt);
 const arm=batch(claw(),6,opt);
 const eyes=batch(jewel(violet,10),2,{far:87,shadow:0,mirror:0});
 const envelope=child(reception,v(0,0,postmark),1.398,0,0,.836);
 return (q,wave)=>{
   const {t,jump,hug,spin}=q;
   letter(envelope);
   const m=reception.clone().multiply(q.child);
   body(m);station.target(m,1.191,0,'letter');
   const blink=max(windowed(9.688,9.823,10.204,10.403,t),windowed(.1,.178,.224,.293,mod(t,2.81)));
   const hello=max(windowed(.043,.197,.861,1.446,wave),windowed(10.578,10.961,11.639,12.129,t));
   const lift=windowed(7.438,7.623,9.338,9.829,t);
   for(const j of both){
     const size=v(.239,.303*(1-.918*blink),.231);
     eyes(child(m,v(.381*j,.124,.624),j*.238,0,0,size));
     for(let i=0;i<3;i++){
       const reach=smooth(9.139,9.711,t)*(1-spin);
       const sweep=hello*(i===2?.442:.14)*sin(15.56*t+i*1.43);
       const roll=-.894+.577*i+.199*jump+.114*sin(11.12*t+i+j)+sweep;
       const yaw=-.308*j-.568*j*reach;
       const a=v(.714*j,.078+(i-1)*.161,.264-.163*i);
       const length=.452+.229*lift+.087*hello-.164*hug+.181*spin;
       arm(child(m,a,yaw,.072*j,j*roll,v(j*length,length,length)));
     }
   }
 };
}

function hearts(station){
 const {batch}=station;
 const opt={far:72,shadow:0,mirror:0};
 const love=batch(heart(),3,opt),foil=batch(star(),11,opt);
 return (q,wave)=>{
   const {t}=q;
   const signal=wave<2&&t-wave>8.21&&t-wave<11.203;
   for(const j of [0,1,2]){
     if(j&&!signal)continue;
     const u=j?wave-(j===1?.214:.511):t-landing;
     const flicker=windowed(.018,.287,.93,1.271,u);
     if(flicker<.002)continue;
     const x=j===0?-.641:j===1?.039:-.781;
     const z=1.367+(j===1?-1.47:j===2?1.436:0);
     const p=v(x+.174*sin(7.389*u+j),3.683+u*1.069,z+.081*cos(7.331*u));
     const size=(j?.312:.527)*flicker;
     love(child(reception,p,1.696,-.143,.137*sin(4.86*u+j),size));
   }
   for(let j=0;j<11;j++){
     const t0=t-landing-.277*hash(j,81);
     const alpha=windowed(.033,.214,.419,.831,t0);
     if(alpha<.01)continue;
     const a=PI*j/10,r=1.14+1.626*smooth(0,.899,t0);
     const p=v(-.136,1.969+r*sin(a),1.061+r*cos(a));
     foil(child(reception,p,1.698,0,t0*3,.148*alpha));
   }
 };
}

export function* reunion(station){
 const greeter=welcome(station);
 yield;
 const letter=message(station),glow=hearts(station);
 const shade=new Shape();
 shade.quad(v(-1,0,1),v(1,0,1),v(1,0,-1),v(-1,0,-1),0);
 const shadow=station.batch(shade,3,{material:station.view.junctionFX.foot,shadow:0,mirror:0,order:-2});
 station.motion.push(({age:t,wave=Infinity})=>{
   if(t<2.114||t>13.081)return;
   const q=embrace(t);
   greeter(q,wave);letter(q,wave);glow(q,wave);
   shadow(child(reception,v(0,.018),0,0,0,1.551));
   shadow(child(reception,v(0,.018,postmark),0,0,0,1.29));
   const {x,y,z}=q.position;
   const contact=1-smooth(.697,2.109,y);
   if(contact>.01)shadow(child(reception,v(x,.018,z),0,0,0,.963*contact));
 });
}

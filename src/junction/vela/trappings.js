import {v,PI,TAU,sin,cos,abs,mix,smooth,place,blend} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,steps,tube,skin,lathe,leaf,arc} from '../form.js';
import {marine,aqua,honey,gold,lemon,rose,coral} from '../kit.js';
import {floss,jade,peacock,cloud,pelt,periwinkle} from './velvet.js';
import {child} from '../tailor.js';
import {badge} from '../type.js';

const damson=0x5c215e,crimson=0xd51f56;
const seam=(j,u,t,lift=0)=>{
 const arch=.174*cos(TAU*4*u);
 const a=mix(1.644+.481*(2*u-1)**4+arch*.626,PI,t);
 const h=-1.027+1.534*u-.527*smooth(.283,.813,t)*u*u;
 return pelt(j*a,h,.148+.044*cos(16*PI*u)+lift);
};

function cloth(){
 const b=new Shape();
 for(const j of both){
   // The little arches on the lower hem each carry a faceted drop.
   const at=(u,t,h=0)=>seam(j,u,t,h);
   skin(b,48,12,at,(u,t)=>blend(damson,crimson,.581+.179*cos(16*PI*u)+.234*sin(PI*t)),.272);
   const clasp=at(1,.034,.049);
   b.orb(clasp,.194,.214,.198,gold,10,6,.621);
   b.orb(place(clasp,j*.109,.034,.123),.118,.136,.117,lemon,8,5,-.718);
   for(const u of [0,1])tube(b,steps(12,t=>at(u,t)),.069,gold,.611,6);
   for(const t of [0,.072,.391]){
     const w=t?.031:.084;
     tube(b,steps(42,u=>at(u,t,.012)),w,t?honey:gold,t?-.43:.653,6);
   }
   for(let k=0;k<4;k++){
     const f=(k+.5)*.25;
     const point=(u,t)=>at(f+.094*u,.226+.142*t,.061);
     const p=point(0,-1),q=point(0,1);
     for(const s of both){
       b.tri(p,point(s,0),q,peacock,.439);
       tube(b,[p,point(s,0),q],.041,gold,.616,5);
     }
     const gem=at(f,.216,.176);
     b.orb(gem,.171,.371,.213,jade,8,5,.578,false);
     b.orb(place(gem,j*.117,0,0),.102,.198,.109,aqua,8,5,-.821);
   }
 }
 // Two buckled bands wrap the breast below the base of the neck.
 for(let k=0;k<2;k++){
   const at=(u,t,h=0)=>{
     const a=(u-.5)*4.811;
     const s=.963+.384*cos(1.554*a)+.123*k-(.228+.032*k)*smooth(1.796,2.412,abs(a));
     return pelt(a,s+.078*(t-.5),.072+h);
   };
   skin(b,62,3,at,k?peacock:crimson,.46);
   for(const t of [0,1])tube(b,steps(62,u=>at(u,t)),.047,gold,.661,5);
   if(k===1){
     const p=at(.5,.19,.079);
     b.rod(place(p,0,0,-.238),p,.573,marine,20,.514,.687);
     b.hoop(p,v(0,0,1),.638,.079,gold,24,6,.74);
     badge(b,place(p,0,0,.023),.534,honey,aqua);
   }
 }
 return b;
}

function drop(){
 const b=new Shape();
 lathe(b,v(),[[-.963,.003],[-.798,.196,rose],[-.621,.158,coral],
   [-.427,.052,crimson],[-.409,.136,gold],[-.343,.143,gold],
   [-.246,.076,peacock],[-.127,.126,aqua,-.72],[-.043,.068,marine],[.031,.059,gold]],8);
 b.orb(v(),.138,.136,.138,gold,9,6,.648);
 return b;
}

function plume(){
 const b=new Shape();
 const path=arc(v(),v(.916,-.514,-2.133),v(-1.748,-2.743,-2.393),v(.672,-2.976,-3.251));
 tube(b,steps(22,path),t=>.316+.326*(1-t)**2,periwinkle,.33,11,true);
 for(let i=0;i<3;i++){
   const t=.671+i*.058;
   b.rod(path(t),path(t+.053),.429,i===1?peacock:gold,11,.633,.412);
 }
 for(let i=-2;i<=2;i++){
   const root=path(.847);
   const z=place(root,1.963+.618*cos(i*1.573),-.576+.662*i,-.774);
   const at=leaf(b,root,z,v(.422,.244,-.147),v(.072,.579,.226),peacock,i%2?jade:floss,.277,9);
   tube(b,steps(7,t=>at(t)),t=>.107-.098*t,i?cloud:honey,-.452,6);
 }
 return b;
}

export function trappings(station){
 const opt={far:134,shadow:69,mirror:48};
 const rug=station.batch(cloth(),1,opt);
 const tassel=station.batch(drop(),8,{far:82,shadow:0,mirror:0});
 const tail=station.batch(plume(),1,opt);
 return ({body,t,sniff,hello})=>{
   rug(body);
   for(const j of both)for(let k=0;k<4;k++){
     const p=seam(j,(k+.5)*.25,0,.046);
     const a=.138*sin(t*4.316+k*1.134);
     tassel(child(body,p,0,a,j*(.163+.047*k+.153*hello)));
   }
   const wag=.542*sin(3.23*t)+.214*sniff+.271*hello*cos(9.569*t);
   tail(child(body,v(.173,-.166,-5.014),.731+wag,.164+.108*sin(3.11*t),.196*wag));
 };
}

import {v,PI,sin,cos,abs,pow,max,blend,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {skin,tube,steps,density} from '../form.js';
import {honey,rose,lemon,berry} from '../kit.js';

export const fir=0x064047,malachite=0x007765,fern=0x14a65c,
 mint=0x53dd69,pistachio=0xb7fa8e,plum=0x531b53,wine=0xa11752,
 peony=0xf42068,blush=0xff86a9,peach=0xffba72,pollen=0xffea89;

// A flared, cupped petal points along local X. Both the rolled lip and
// the nectar guides follow the same surface when the bud unfolds.
export function orchid(inner){
 const b=new Shape();
 const point=(t,u)=>{
   const k=max(.0004,sin(t*PI));
   const w=(1.361+1.292*t)*pow(k,.661);
   const edge=u*u;
   const x=5.432*t-.286*k*edge+.171*sin(2*PI*t);
   const y=w*(u+.131*k-.293*t)+.637*t*t;
   const z=.737*t*t-1.118*k-.431*sin(2.29*PI*t)+k*edge*(.569+.23*t)
     +.104*sin(5.61*PI*u+1.42*t)*edge*k;
   return v(x,y,z);
 };
 const color=(t,f)=>{
   const u=abs(2*f-1),vein=.24*(1-u)*sin(PI*t);
   const a=blend(inner?peony:berry,inner?0xffaf26:peony,.119+.817*t);
   return blend(a,inner?pollen:blush,.434*pow(t,3)+vein+.132*u);
 };
 skin(b,density(17),10,(t,u)=>point(t,u*2-1),color,inner?-.472:-.357);
 const vein=(from,to,end,r,c,f)=>{
   const path=steps(12,t=>{
     const u=from+(to-from)*t;
     return place(point(u,end*t),0,0,.032);
   });
   tube(b,path,u=>.014+r*sin(PI*u),c,f,5);
 };
 vein(.018,.948,.027,.062,inner?honey:rose,-.384);
 for(const j of [-1,1]){
   vein(.117,.788,j*.676,.039,inner?blush:peony,-.329);
   tube(b,steps(16,t=>point(t,j)),t=>.042+.022*sin(PI*t),inner?lemon:blush,-.423,5);
   if(!inner)for(let k=0;k<4;k++){
     const p=point(.317+.081*k,j*(.35+.064*cos(k*2.182)));
     const r=.126-.019*k;
     b.orb(place(p,0,0,.067),r,r*.838,.069,honey,6,4,-.524);
   }
 }
 return b;
}

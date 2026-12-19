import {v,PI,TAU,sin,cos,pow,max,abs,mix,smooth,blend} from '../../math.js';
import {Shape} from '../../shape.js';
import {steps,pose,skin,tube,lathe} from '../form.js';
import {fern,mint,peony,blush,pollen,plum,wine} from './botany.js';
import {gold,honey,lemon,lilac,rose,coral} from '../kit.js';

const flowers=[
 {n:9,shade:wine,tip:blush,edge:rose,length:4.63,width:1.91},
 {n:7,shade:plum,tip:lilac,edge:0xfb8fe9,length:4.719,width:2.47},
 {n:11,shade:peony,tip:0xffcc77,edge:coral,length:4.289,width:1.526}
];

function petal(style){
 const b=new Shape(),{shade,tip,edge,length,width}=flowers[style];
 const at=(u,t)=>{
   const q=2*u-1,k=max(.002,sin(t*PI));
   const a=style===2?.53:style===0?.77:.97;
   const x=width*pow(k,a)*q+.341*sin(t*4.36);
   const y=-1.57*k+.497*k*q*q+.314*t+.163*sin(4*q+t*2.73)*k;
   const z=length*t-.529*k*q*q;
   return v(x,y,z);
 };
 skin(b,6,10,at,(u,t)=>blend(shade,tip,.743*t+.23*abs(2*u-1)),-.191);
 tube(b,steps(10,t=>at(.5,t)),t=>.097-.064*t,edge,-.451,5);
 const right=t=>at(1,t);
 tube(b,steps(10,right),t=>.076-.037*t,pollen,-.573,5);
 b.orb(at(.5,1),.127,.22,.168,lemon,7,4,-.787);
 return b;
}

function beacon(){
 const b=new Shape();
 lathe(b,v(),[
   [-.139,1.813],[.361,1.746,mint],[.581,1.271,fern],[.826,1.193,gold],
   [1.021,.926,plum],[1.327,.785,honey,-.613]
 ],14);
 b.orb(v(0,1.611,0),.841,.947,.856,gold,12,8,-.529);
 b.orb(v(0,1.846,0),.789,.85,.794,honey,13,8,-.72);
 b.orb(v(0,2.219,0),.607,.562,.596,lemon,11,7,-.857);
 for(let i=0;i<8;i++){
   const a=TAU*i/8;
   const p=v(1.29*sin(a),.454,1.29*cos(a));
   const q=v(1.559*sin(a),1.683+.441*sin(i*2.471),1.559*cos(a));
   b.rod(p,q,.081,rose,6,.571,.052);
   b.orb(q,.201,.226,.196,pollen,7,5,-.761);
 }
 return b;
}

export function buds(train){
 const {vehicles,batch}=train;
 const signal=batch(beacon(),vehicles-1,{far:197,shadow:58,mirror:64});
 const petals=flowers.map(({n},i)=>batch(petal(i),2*n,{far:271,shadow:91,mirror:77}));
 return (q,t,open,wave)=>{
   const style=(q.index-1)%flowers.length;
   const {n}=flowers[style];
   const lit=.782*smooth(0,.852,open);
   const tilt=.033*sin(3.12*t+q.index);
   signal(q.m.clone().multiply(pose(v(0,7.316+lit,0),-.33*t,tilt,0,.893+.281*lit)));
   const flash=1-smooth(.184,1.159,abs(wave-.087*q.index-.446));
   for(let i=0;i<n;i++){
     const a=i*TAU/n+q.index*.71;
     const root=v(2.259*sin(a),7.284,2.259*cos(a));
     const k=smooth(.029+.11*sin(a),.938+.048*cos(a*.83),open);
     const spread=-.685-.244*cos(a)**2+.053*cos(2.699*t+i)+.145*flash;
     const pitch=mix(-2.041+.037*sin(i*4.321),spread,k);
     petals[style](q.m.clone().multiply(pose(root,a,pitch,-.159+tilt)));
   }
 };
}

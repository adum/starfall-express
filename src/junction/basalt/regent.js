import {v,PI,TAU,sin,cos,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {pose,both,tube,steps} from '../form.js';
import {opal,indigo,iris,grape,orchid,prism,verdigris,teal,brass,amber} from './stone.js';
import {ice,lemon,honey,ink,aqua,rose,coral} from '../kit.js';

const colors=[
 [verdigris,teal,prism],[indigo,grape,orchid],[brass,coral,lemon]
];
function tablet(b,rows,n){
 let prev;
 for(const [h,w,c,f=.5] of rows){
   const ring=Array.from({length:n},(_,i)=>{
     const a=(i-.5)*TAU/n;
     return v(w*sin(a),h,w*.811*cos(a));
   });
   if(prev)b.band(prev,ring,c,f);
   prev=ring;
 }
}

export function facet(style=0){
 const b=new Shape();
 const [dark,stone,shine]=colors[style];
 tablet(b,[
   [-2.626,.001],[-1.678,.926,stone,1],[-1.371,1.322,dark,1],
   [-1.298,1.477,amber,.687],[-.891,1.923,stone,1],
   [-.681,2.021,dark,.64],[-.699,2.133,amber,.683],
   [-.549,2.161,shine,-.685],[.648,2.193,ink,.476],
   [.836,2.221,amber,.65],[.946,2.234,shine,-.573],
   [1.671,1.679,stone,1],[1.877,1.323,dark,1],[2.03,.754,shine,1],[2.213,.003,stone,1]
 ],8);
 for(const j of both){
   const p=v(1.766*j,.203,.827);
   opal(b,p,v(2.869*j,.877,1.174),.609,stone,shine);
   opal(b,place(p,.103*j,-.407,0),v(2.697*j,-.404,.836),.433,dark,stone);
   b.orb(v(1.12*j,-.318,1.535),.216,.089,.123,rose,7,4,-.774);
 }
 const line=steps(9,t=>v(.648*(t-.5),-.304+.177*(t*2-1)**2,1.696));
 tube(b,line,.062,ice,-.854,5,true);
 opal(b,v(0,.976,1.563),v(0,1.994,1.423),.436,iris,honey,5);
 return b;
}

function coronet(){
 const b=new Shape();
 for(let i=-2;i<=2;i++){
   const p=v(.447*i,2.092-.158*Math.abs(i),.041);
   const q=v(.781*i,3.434-.233*Math.abs(i),.187);
   opal(b,p,q,.413,i?brass:grape,i?lemon:orchid,6);
 }
 return b;
}

export function glove(){
 const b=new Shape();
 opal(b,v(0,-.816),v(0,.622),.534,verdigris,prism,6);
 for(let i=-1;i<=1;i++){
   const p=v(i*.299,.451,0);
   opal(b,p,v(i*.727,1.591-.271*Math.abs(i),.136),.208,teal,ice,5);
 }
 b.orb(v(.012,.127,.443),.253,.26,.131,lemon,9,5,-.842);
 return b;
}

function nimbus(){
 const b=new Shape();
 const n=v(0,0,1);
 b.hoop(v(),n,3.563,.118,amber,42,7,.677);
 b.hoop(v(),n,3.227,.067,teal,42,6,-.786);
 for(let i=0;i<14;i++){
   const a=PI*2*i/14;
   const p=v(3.389*sin(a),3.389*cos(a));
   const far=i%2?4.379:3.921;
   opal(b,p,v(far*sin(a),far*cos(a)),i%2?.296:.204,i%2?grape:brass,i%2?orchid:lemon,5);
   b.orb(p,.179,.193,.117,i%2?ice:lemon,7,4,-.886);
 }
 return b;
}

// The regent of the stone people is a magnetic cluster. Its crown,
// hands and rings keep their own orbits as the head turns to watch.
export function court(station){
 const {batch}=station;
 const opt={far:193,mirror:66,shadow:62};
 const stone=batch(facet(),1,opt);
 const ring=batch(nimbus(),1,opt);
 const crown=batch(coronet(),1,opt);
 const palm=batch(glove(),2,opt);
 const b=new Shape();
 for(const j of both){
   b.orb(v(j*.764,0),.252,.449,.193,aqua,9,6,-.753);
   b.orb(v(j*.764,.067,.109),.191,.341,.119,lemon,9,6,-.901);
 }
 const light=batch(b,1,{far:104,shadow:0,mirror:0});
 return (m,t,open,hello,blink)=>{
   stone(m);
   const k=.121*sin(3.17*t)+.104*hello;
   crown(m.clone().multiply(pose(v(0,k))));
   light(m.clone().multiply(pose(v(0,.107,1.671),0,0,0,v(1,1-.882*blink,1))));
   const angle=t*.326+open*1.411+hello*.591;
   const n=m.clone().multiply(pose(v(0,0,-.191-1.371*open),.23*sin(t*1.12),-.241*open,angle,.53+.556*open));
   ring(n);
   for(let i=0;i<2;i++){
     const j=both[i];
     const wave=j>0?hello:0;
     const hover=.286*sin(2.81*t+i*2.527);
     const p=v(j*(2.118+1.373*open),-.934+hover+1.913*wave,1.024+.467*open);
     const tilt=j*(-.43-.431*open)+wave*(.86+.55*sin(11.77*t));
     palm(m.clone().multiply(pose(p,-.172*j,.231+.33*wave,tilt,.54+.422*open)));
   }
 };
}

import {v,axisZ,PI,TAU,cos,sin,exp,place,blend} from '../../math.js';
import {Shape} from '../../shape.js';
import {point,lathe,tube,steps,skin,tile,leaf} from '../form.js';
import {services} from '../map.js';
import {letters} from '../type.js';
import {pearl,ceramic,silver,marine,ink,ocean,gold,coral,aqua,ice,turquoise} from '../kit.js';

// Pelago's waiting room. The vanes spread further apart with each turn
// of the shell and follow its curvature across the face of the station.
function shell(){
 const b=new Shape();
 const {body,color}=services.tide;
 const p=v(0,10.43);
 b.orb(p,6.667,6.361,4.186,body,28,16,.791);
 b.orb(place(p,-.511,.47,.47),6.323,5.914,4.696,0x09589d,24,14,.59);
 const r=t=>.471*exp(2.694*t);
 const at=(t,m=1,z=0)=>{
   const a=TAU*(.443-1.589*t);
   const k=r(t);
   return place(p,k*m*cos(a),k*m*sin(a),5.284-.043*m*k*k+z);
 };
 skin(b,8,80,(s,t)=>at(t,.19+s*.928,.2*sin(PI*s)),
   (s,t)=>blend(ocean,body,.592*s+.365*t),.689);
 for(let j=0;j<26;j++){
   const start=.2+j*.8/26;
   const end=.2+(j+.93)*.8/26;
   skin(b,3,5,(s,v)=>at(start+s*(end-start),.23+v*.697,.287+.467*sin(PI*v)*sin(s*PI)),
     (s,t)=>blend(j%4?turquoise:0x137dd5,j%4?pearl:ice,t*t),.497);
 }
 tube(b,steps(84,t=>at(t,1.046,-.036)),t=>.103+.125*r(t),ceramic,.56,8,true);
 tube(b,steps(84,t=>at(t,1.028,.103+.113*r(t))),t=>.091+.037*r(t),color,-.921,7,true);
 b.hoop(place(p,0,0,5.857),axisZ,.731,.167,gold,18,5,.63);
 b.orb(place(p,0,0,5.964),.449,.451,.358,pearl,10,6,-.963);
 for(let i=0;i<7;i++){
   const a=PI*.372+PI*.387*i/6;
   const along=d=>place(p,cos(a)*d,sin(a)*d,0);
   const q=along(8.49+2.27*sin(i*1.79));
   leaf(b,along(5.28),q,v(.023,.48,1.081),v(-.891*sin(a),.891*cos(a)),body,0x2df0ff);
   b.orb(q,.217,.341,.219,ice,7,4,-.692);
 }
 return b;
}

function lounge(){
 const b=new Shape();
 lathe(b,v(),[
   [-.19,6.552],[.681,6.287,marine],[.761,6.258,pearl],[1.031,6.107,turquoise,-.78],
   [1.131,6.048,marine],[5.421,5.59,ocean,.79],[5.712,6.811,ink],
   [6.171,6.948,aqua,-.819],[6.704,6.814,ceramic],[7.97,4.136,silver]
 ],28);
 for(let i=0;i<18;i++){
   const a=i*TAU/18;
   const p=(r,h)=>v(sin(a)*r,h,cos(a)*r);
   b.rod(p(6.328,.681),p(5.825,5.591),.14,silver,6,.69);
   const q=a+.17;
   tile(b,v(6*sin(q),3.246,6*cos(q)),1.694,3.706,.721,.64,i%4?0x4fbbd7:0x4268a7,.676,q,2);
 }
 b.rod(v(0,3.67,5.741),v(0,3.67,6.348),2.314,marine,24,.41);
 b.hoop(v(0,3.67,6.393),axisZ,2.051,.132,turquoise,24,6,-.877);
 letters(b,(x,y)=>v(x,3.671+y,6.441),'01',1.97,ice,2.813);
 return b;
}

function kelp(){
 const b=new Shape();
 lathe(b,v(),[[0,1.624],[.221,1.691,gold],[1.334,1.997,ocean],[1.761,2.014,aqua,-.623],[1.868,.001,marine]],12);
 for(let i=0;i<12;i++){
   const a=2.4*i;
   const root=v(.719*sin(a),1.72,.719*cos(a));
   const tip=v(1.771*sin(a),3.728+1.587*sin(i*1.716),1.771*cos(a));
   leaf(b,root,tip,v(cos(a)*.29,1.007,-sin(a)*.156),v(.574*cos(a),0,-.574*sin(a)),0x175aa5,i%4?0x32ffcd:0xffac5b,.48,5);
   if(i%3===0)b.orb(tip,.162,.263,.218,coral,7,5,-.803);
 }
 return b;
}
export function* nautilus({model,lamp}){
 const cone=model('conch',shell,267,114,61);
 const door=model('tidal rotunda',lounge,298,88,74);
 const plant=model('sea grass',kelp,187,58,43);
 const base=point(-45.729,4.19,86.216);
 cone(base,1,.513);
 door(base,1,.513);
 lamp(place(base,2.976,10.422,5.729),aqua,8.737,.57,.373,194);
 plant(point(-39.581,4.19,77.183),.73);
 plant(point(-51.78,4.19,73.122),1.11,1.832);
 for(let i=0;i<4;i++)plant(point(-49.291,4.19,96.29+7*i),1.4+.34*sin(i*1.371),i);
 yield;
}

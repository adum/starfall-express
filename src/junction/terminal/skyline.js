import {v,axisY,PI,TAU,sin,cos,place,hash,mix} from '../../math.js';
import {Shape} from '../../shape.js';
import {point,both,lathe,skin,tube,steps} from '../form.js';
import {pearl,ceramic,silver,iris,marine,ink,ocean,gold,lemon,aqua,ice,turquoise,coral} from '../kit.js';

function ribbon(b,y,r,count,h=1.03,paint=aqua){
 const at=(k,j=0)=>v(r*sin(k*TAU/count),y+j,r*cos(k*TAU/count));
 for(let i=0;i<count;i++){
   const c=hash(i,y*100)<.23?ocean:i%3?paint:lemon;
   b.quad(at(i),at(i+.804),at(i+.804,h),at(i,h),c,c===ocean?.45:-.861);
 }
}

// The terminal's two outlying hotels have spiral balconies. Walking
// round the outside of one brings you to the next floor up.
function hotel(){
 const b=new Shape();
 lathe(b,v(),[
   [-8,14.76],[-3,19.353,ceramic],[-1.57,19.633,marine],[-.91,19.669,gold],
   [2.38,16.762,silver],[2.89,15.161,turquoise,-.892],[8.927,14.49,ocean],
   [13.19,10.34,ceramic],[18.82,8.62,silver],[23.27,9.278,iris],
   [25.72,12.591,marine],[27.31,13.998,pearl],[28.15,14.31,turquoise,-.646],
   [29.13,14.372,iris],[29.68,12.147,ink],[48.66,12.147,marine,.74],
   [49.81,14.33,gold],[51.12,14.77,ceramic],[54.916,12.78,pearl],
   [55.27,11.96,marine],[55.77,11.377,turquoise,-.855],
   [56.67,9.577,iris],[57.11,8.77,ceramic],[57.24,.1,ocean]
 ],48);
 const rows=8;
 for(let k=0;k<rows;k++)ribbon(b,30.21+k*2.297,12.372,41,1.336,k%3?ice:turquoise);
 for(let i=0;i<10;i++){
   const a=i*TAU/10;
   const p=(r,y)=>v(r*sin(a),y,r*cos(a));
   b.rod(p(16.32,4.23),p(9.263,19.23),1.264,silver,6,.611,.658);
   b.rod(p(9.263,19.23),p(10.34,27.93),.698,ceramic,6,.598,2.11);
 }
 const xyz=(t,x,y)=>{
   const a=TAU*(3.121*t-.9);
   return v(x*sin(a),27.66+24.37*t+y,x*cos(a));
 };
 const at=t=>xyz(t,16.471+.868*cos(t*PI*1.66),0);
 tube(b,steps(148,at),.791,ceramic,.617,8,true);
 skin(b,148,1,(t,u)=>xyz(t,mix(11.71,16.471+.868*cos(t*PI*1.66),u),.21),silver,.488);
 tube(b,steps(148,t=>place(at(t),0,-.826,0)),.192,turquoise,-.872,5);
 // Mast and open cupola.
 b.orb(v(0,57.47),7.592,5.297,7.592,0x196495,24,12,.89);
 b.hoop(v(0,58.78),axisY,7.58,.38,gold,24,6);
 b.cyl(v(0,65.12),1.715,10.117,silver,11,.65,.38);
 b.orb(v(0,70.717),.869,.943,.869,lemon,9,6,-.948);
 return b;
}

function liners(){
 const b=new Shape();
 lathe(b,v(),[
   [-7.31,9.5],[-4.53,12.841,ocean],[-3.879,12.883,aqua,-.647],
   [-.22,10.771,marine],[.411,9.231,ceramic],[8.442,9.231,ink],
   [9.311,11.487,ceramic],[10.14,11.624,pearl],[11.812,8.295,iris],
   [12.139,7.879,gold],[17.594,7.879,ocean],[18.42,9.922,pearl],
   [19.017,9.971,ceramic],[20.74,6.17,silver],[21.513,.013,iris]
 ],26);
 for(let i=0;i<3;i++)ribbon(b,1.54+2.34*i,9.423,29,1.316);
 for(let i=0;i<2;i++)ribbon(b,12.91+2.446*i,8.02,24,1.299,ice);
 for(const j of both){
   const p=v(2.48*j,21.037);
   b.rod(p,place(p,0,j>0?7.89:15.619,0),.821,ceramic,8,.54,.311);
   b.orb(place(p,0,j>0?7.89:15.619,0),.736,.817,.736,coral,7,5,-.922);
 }
 return b;
}

function flyover(){
 const b=new Shape();
 const at=(x,y,d)=>point(x,y,d);
 for(const d of [171.24,203.96,237.87]){
   b.bar(at(57.495,20.61,d),at(76.898,22.19,d),8.62,4.81,marine,.442);
   b.bar(at(57.495,22.996,d),at(76.898,24.57,d),8.527,.628,ceramic,.485);
   b.bar(at(57.916,23.283,d),at(76.592,24.757,d),5.64,1.481,silver,.519);
   b.bar(at(57.916,23.393,d),at(76.592,24.879,d),3.717,1.475,gold,.499);
   for(const side of both){
     b.bar(at(56.594,20.644,d+side*3.939),at(77.973,22.381,d+side*3.939),.979,.64,aqua,-.792);
   }
 }
 // Three high ribs clear the wings of the hanging train.
 for(const d of [169.77,202.63,236.487]){
   const path=t=>point(86.217+16.98*cos(t*PI),17.17+23.53*sin(t*PI),d);
   tube(b,steps(32,path),1.462,ceramic,.517,9,true);
   tube(b,steps(32,t=>place(path(t),0,0,1.246)),.386,gold,.572,6);
   b.cyl(point(103.18,5.71,d),2.069,26.412,silver,10,.47,1.492);
 }
 return b;
}

export function* skyline({land,view,model,lamp}){
 const rooms=model('spiral hotel',hotel,486,0,0);
 const terraces=model('orbital annex',liners,455,0,0);
 for(const side of both){
   const p=point(110.49*side,0,side>0?214.56:218.93),k=side>0?.92:1.13;
   rooms(p,k,side*.413);
   lamp(place(p,0,70.717*k,0),lemon,15.812,.847,.44,432);
   for(const [x,d,scale] of [[94,179,1],[91,268,1.46],[72,289,.88],[111,252,.733],[98,237,.62]]){
     if(side>0&&x<104)continue;
     terraces(point(x*side,0,d),v(scale,scale*.49+.792,scale),x);
   }
   yield;
 }
 flyover().mesh(view.surface,land.ground);
}

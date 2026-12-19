import {v,axisX,PI,sin,cos} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,lathe} from '../form.js';
import {pearl,aqua,lemon,honey,gold,marine,coral,berry} from '../kit.js';
import {trim,coat} from '../palette.js';

export function bubble(){
 const b=new Shape();
 b.orb(v(),.928,.922,.931,0x90c9ff,22,14,.092);
 return b;
}

export function saucer(){
 const b=new Shape();
 lathe(b,v(),[
   [-1.036,.156],[-1.014,.563,marine],[-.901,.723,gold],
   [-.842,.733,aqua,-.672],[-.743,.776,trim],[-.62,.816,coat],
   [-.584,.833,gold],[-.513,.798,honey],[-.549,.502,marine],[-.557,.002,trim]
 ],20);
 for(let i=0;i<10;i++){
   const a=i*PI/5;
   b.orb(v(.779*sin(a),-.688,.779*cos(a)),.05,.077,.05,i%2?lemon:pearl,6,4,-.832);
 }
 b.block(v(0,-.898,.006),.991,.213,1.426,marine,.431);
 return b;
}

export const stack=v(0,.619,1.551);
export function engine(){
 const b=new Shape();
 const at=z=>v(0,-.421,z);
 b.block(v(0,-.866,1.27),1.006,.181,1.691,berry,.572);
 b.block(v(0,-.811,1.501),1.097,.106,1.307,gold,.661);
 b.rod(at(.391),at(1.967),.445,coral,16,.456,.397);
 for(const z of [.883,1.173,1.767,1.931]){
   b.rod(at(z-.054),at(z+.054),.457,gold,14,.677);
 }
 b.rod(at(1.99),at(2.039),.386,marine,15,.492);
 b.orb(at(2.046),.262,.261,.139,lemon,12,7,-.886);
 lathe(b,v(0,0,stack.z),[
   [-.197,.189],[.036,.192,marine],[.133,.169,gold],
   [.337,.187,berry],[.461,.289,coral],[.541,.289,gold],
   [.59,.284,marine],[stack.y,.238,honey,-.73],[.608,.001,berry]
 ],12);
 b.orb(v(0,.046,1.072),.157,.206,.151,honey,9,6,.668);
 for(const j of both){
   b.orb(v(j*.319,-.88,2.116),.119,.121,.13,gold,9,5,.642);
   b.block(v(j*.512,-.748,1.41),.101,.145,.718,pearl,.543);
 }
 return b;
}

export function wheels(){
 const b=new Shape();
 for(const j of both){
   const at=x=>v(j*x);
   b.rod(at(0),at(.51),.086,marine,7,.41);
   b.rod(at(.386),at(.597),.311,gold,13,.638);
   b.rod(at(.553),at(.628),.276,marine,13,.456);
   b.hoop(at(.621),axisX,.24,.031,honey,15,5,-.792);
   for(let i=0;i<3;i++){
     const a=i*PI/3;
     const p=v(.634*j,.249*sin(a),.249*cos(a));
     b.bar(p,v(p.x,-p.y,-p.z),.049,.036,pearl,.479);
   }
   b.orb(at(.657),.071,.097,.096,coral,8,5,-.57);
 }
 return b;
}

export function chain(){
 const b=new Shape();
 b.rod(v(0,0,-.5),v(0,0,.5),.055,honey,7,-.617);
 for(let i=-2;i<=2;i++){
   const p=v(0,0,.166*i);
   b.orb(p,.109,.119,.047,i?aqua:lemon,7,4,-.781);
 }
 return b;
}

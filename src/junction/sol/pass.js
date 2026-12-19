import {v,TAU,sin,cos,abs,max} from '../../math.js';
import {Shape} from '../../shape.js';
import {both} from '../form.js';
import {badge,letters} from '../type.js';
import {star} from '../post/airmail.js';
import {lemon,honey,marine,copper} from '../kit.js';

export const mark=1.059;
const r=.391;
const outer=i=>{
 const a=i*TAU/16;
 const k=r/max(abs(cos(a)),abs(sin(a)));
 return v(mark+k*cos(a),k*sin(a),0);
};
const cut=i=>{
 const a=i*TAU/16;
 const k=i%4===0?.339:i%2?.132:.088;
 return v(mark+k*cos(a),k*sin(a),0);
};

// The punch actually removes a star from the tear-off stub. The same
// vertices form the foil chad that springs out when the jaws close.
export function confetti(){
 const b=new Shape();
 for(let i=0;i<16;i++)b.tri(v(mark),cut(i),cut(i+1),honey,-.568);
 return b;
}

export function pass(){
 const b=new Shape();
 function rect(x,y,w,h,c,z=0,f=-.639){
   b.quad(v(x,y,z),v(x+w,y,z),v(x+w,y+h,z),v(x,y+h,z),c,f);
 }
 const w0=mark-r,w1=mark+r;
 // Round bite marks at either end of the ticket stock.
 rect(-w1,-.739,w1+w0,1.478,honey);
 rect(w0,r,r*2,.739-r,honey);rect(w0,-.739,r*2,.739-r,honey);
 for(let i=0;i<16;i++){
   b.quad(cut(i),outer(i),outer(i+1),cut(i+1),honey,-.604);
   const inset=p=>v(mark+(p.x-mark)*1.145,p.y*1.145,.019);
   b.quad(cut(i),cut(i+1),inset(cut(i+1)),inset(cut(i)),copper,-.453);
 }
 for(const j of both){
   const at=(u,i)=>{
     const y=.739*(i/8-1);
     const x=w1+u*(.179-.121*Math.sqrt(max(0,1-(y/.234)**2)));
     return v(j*x,y);
   };
   for(let i=0;i<16;i++)b.quad(at(0,i),at(1,i),at(1,i+1),at(0,i+1),honey,-.639);
   rect(-1.603,j*.643-.034,3.206,.068,copper,.019,-.189);
   rect(-1.612,j*.548-.012,3.224,.024,lemon,.022);
 }
 for(let i=0;i<7;i++)rect(.531,-.577+.174*i,.049,.105,copper,.024,-.292);
 for(let i=0;i<8;i++)rect(-1.215+i*.073,-.421,.031+.009*(i%3),.15,marine,.026,-.09);
 rect(-1.293,-.161,1.643,.044,copper,.023);
 letters(b,(x,y)=>v(x-.416,y+.144,.036),'STARFALL',.271,marine,1.931,.766,-.081);
 badge(b,v(-.123,-.347,.036),.211,copper,marine);
 for(let i=0;i<3;i++)b.add(star(),v(.136+.119*i,-.346,.053),.076);
 return b;
}

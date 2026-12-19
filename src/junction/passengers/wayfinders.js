import {v,PI,TAU,cos,sin,place,tint} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,tube,steps,skin,leaf} from '../form.js';
import {coat,hide,trim} from '../palette.js';
import {ink,pearl,gold,honey,lemon} from '../kit.js';
import {smile} from '../face.js';

function compass(b,p,w,h,c){
 const a=place(p,0,h,0),m=place(p,0,-h,0);
 const l=place(p,-w,0,0),r=place(p,w,0,0);
 const t=place(p,0,0,.073);
 b.tri(l,m,t,c,-.611);
 b.tri(r,a,t,c,-.472);
 b.tri(a,l,t,c,-.827);
 b.tri(m,r,t,c,-.678);
}

export function cowl(){
 const b=new Shape();
 b.orb(v(0,.007,-.189),1.031,.878,.817,hide,16,9,.439,true,.634);
 for(const j of both){
   const p=v(.819*j,.123,.061);
   b.orb(p,.264,.473,.321,coat,10,5,.492);
   b.orb(place(p,.107*j,.022,.087),.144,.251,.289,gold,9,5,.607);
 }
 b.orb(v(0,-.031,.358),.914,.686,.537,ink,16,9,.149);
 const rim=steps(34,u=>{
   const a=u*TAU;
   return v(.902*sin(a),.685*cos(a)-.088*sin(a)**2,.364+.114*cos(a));
 });
 tube(b,rim,.06,gold,.642,6);
 compass(b,v(0,.561,.654),.179,.296,gold);
 compass(b,v(0,.552,.747),.093,.188,trim);
 for(const j of both){
   for(let i=0;i<3;i++){
     const p=v(j*(.572-.101*i),-.171-.099*i,.774);
     compass(b,p,.037,.056,i?honey:trim);
   }
 }
 smile(b,v(0,-.263,.873),.309,.051,.013,.026,lemon);
 return b;
}

export function gaze(){
 const b=new Shape();
 for(const j of both){
   const x=j*.391;
   b.orb(v(x,0,-.021),.159,.258,.121,trim,11,6,-.898);
   b.orb(v(x,.016,.066),.064,.129,.043,ink,7,5,.193);
   b.orb(v(x-.029,.092,.092),.042,.049,.034,pearl,6,4,-.944);
   const tip=v(.764*j,.163,-.098);
   leaf(b,v(.393*j,.181,.043),tip,v(.033,.064,.049),v(.026,.046,0),trim,trim,-.617,5);
 }
 return b;
}

export function crest(){
 const b=new Shape();
 const at=(u,t)=>{
   const a=2*u-1,r=sin(t*PI)**.674;
   return v(.611*t+.209*sin(5.312*t)+.364*a*r,
     1.476*t-.131*a*r,-.282*t+.213*(1-a*a)*r);
 };
 skin(b,6,11,at,(u,t)=>u===0||u===1?trim:u===.5?hide:tint(coat,.68+t*.3),.438);
 const edge=steps(10,t=>at(1,t));
 tube(b,edge,t=>.057-.041*t,gold,.57,5);
 const inside=steps(10,t=>at(.5,t));
 tube(b,inside,t=>.044-.037*t,trim,-.672,6);
 const star=inside.at(-1);
 compass(b,star,.092,.143,trim);
 return b;
}

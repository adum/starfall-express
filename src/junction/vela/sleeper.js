import {v,PI,TAU,sin,cos,place,blend} from '../../math.js';
import {Shape} from '../../shape.js';
import {skin,lathe,join,tube,steps,both,pose} from '../form.js';
import {marine,aqua,honey,lemon,gold,berry,rose,coral} from '../kit.js';
import {jade,peacock} from './velvet.js';

// The night nursery rolls gently with Vela's stride. Use an oval plan so
// the window posts, the rolled blinds and the eaves have the same pitch.
const fig=0x561b60,peach=0xffb39e,red=0xcb2354;
const depth=.633;
export const cab=v(0,0,-3.117);
const deck=3.911;
const at=(a,y,r)=>v(r*sin(a),y,depth*r*cos(a));
const ellipse=(b,profile)=>{
 const band=new Shape();
 lathe(band,v(),profile,42);
 join(b,band,pose(v(),0,0,0,v(1,1,depth)));
};

export function sleeper(){
 const b=new Shape(),glass=new Shape();
 ellipse(b,[
   [1.753,.531],[2.39,2.667,fig],[2.729,3.37,red],
   [2.837,3.391,gold],[2.923,3.287,marine],[3.369,3.808,peacock],
   [3.417,3.971,marine],[3.513,3.994,gold],[3.611,3.943,marine],
   [3.663,3.997,aqua,-.737],[3.812,4.063,marine],[4.172,4.146,red],
   [4.237,4.127,rose],[4.321,4.193,gold],[4.413,4.114,honey],
   [4.403,3.889,marine],[4.122,3.772,fig],[deck,3.596,fig],[deck,.001,berry]
 ]);
 ellipse(glass,[[4.373,4.026],[5.733,4.214,aqua,.061],[7.477,4.03,aqua,.09]]);
 ellipse(b,[[7.421,.001],[7.417,4.043,fig],[7.492,4.246,peacock],[7.574,4.29,gold]]);
 for(let i=0;i<6;i++){
   const angle=i*PI/3;
   const post=t=>at(angle,4.241+3.263*t,4.064+.211*sin(t*PI));
   const path=steps(9,post);
   tube(b,path,t=>.094+.081*cos(PI*t)**4,peacock,.449,9);
   tube(b,steps(9,t=>at(angle,post(t).y,4.164+.211*sin(t*PI))),.049,gold,.771,7);
   for(const t of [.087,.915]){
     const p=post(t);
     b.cyl(p,.197,.109,gold,9,.662,.21);
     b.orb(place(p,0,.143*(t<.4?1:-1),0),.159,.152,.159,honey,9,5,-.667);
   }
   // The scallops are cut into the blinds, leaving the view clear.
   const scallop=(u,t)=>at(angle+u*PI/3,7.442-t*(.632-.406*sin(PI*u)),4.139+.142*t);
   skin(b,13,4,scallop,(u,t)=>blend(fig,red,.92-.557*t),.36);
   tube(b,steps(13,u=>scallop(u,1)),.058,gold,.602,6);
   for(let k=0;k<3;k++){
     const a=angle+(.247+.253*k)*PI/3;
     b.orb(at(a,3.988,4.119),.091,.097,.091,k===1?lemon:peach,7,4,-.819);
   }
 }
 // Pair of cushions against the far wall and a quilted back.
 for(const j of both){
   b.orb(v(j*1.527,4.141,.106),1.797,.424,1.271,coral,17,8,.232);
   b.orb(v(j*1.437,4.894,-1.04),1.693,1.094,.576,berry,16,9,.214);
   for(let k=0;k<3;k++)b.orb(v(j*(.684+.763*k),5.134,-.571),.126,.126,.068,honey,7,4,.483);
 }
 b.orb(v(0,7.374),1.239,.211,.811,lemon,16,7,-.713);
 return {b,glass};
}

export function canopy(){
 const b=new Shape();
 const curve=(a,t)=>{
   const seam=.5+.5*cos(6*a);
   const r=4.634+.119*seam-3.783*t**1.32;
   const y=7.634+.573*seam*(1-t)**5+2.512*(1-(1-t)**1.951);
   return at(a,y,r);
 };
 const eave=(a,t)=>{
   const p=curve(a,0),q=at(a,7.522,4.184);
   return q.lerp(p,t);
 };
 skin(b,48,4,(u,t)=>eave(u*TAU,t),fig,.42,true);
 skin(b,60,14,(u,t)=>curve(u*TAU,t),(u,t)=>{
   const c=blend(peacock,jade,.296+.263*sin(PI*t)+.186*cos(u*TAU*6));
   return blend(marine,c,.503+.459*sin(PI*t));
 },.558,true);
 tube(b,steps(60,u=>curve(TAU*u,0)),.124,gold,.693,8);
 for(let i=0;i<6;i++){
   const a=i*PI/3;
   const p=curve(a,0);
   tube(b,steps(14,t=>curve(a,t)),t=>.117-.068*t,honey,.653,7);
   b.orb(p,.23,.18,.227,gold,11,6,.672);
   const spike=place(p,.157*sin(a),.441,.168*cos(a));
   b.rod(p,spike,.199,peacock,9,.57,.056);
   b.orb(spike,.144,.186,.144,honey,8,5,-.897);
   tube(b,steps(10,t=>curve(a+PI/6,t*.642)),.043,aqua,-.611,6);
   for(let j=0;j<6;j++){
     const u=a+(j+.5)*PI/18;
     const light=place(curve(u,.092),0,.041,0);
     b.orb(light,.067,.079,.07,j%2?gold:aqua,6,4,-.697);
   }
 }
 ellipse(b,[[9.838,1.871],[10.08,1.813,marine],[10.158,1.714,gold],
   [10.195,1.263,peacock],[10.384,1.141,marine],[10.456,.936,honey,-.693],
   [10.542,.744,red],[10.647,.631,gold],[10.648,.002,peacock]]);
 return b;
}

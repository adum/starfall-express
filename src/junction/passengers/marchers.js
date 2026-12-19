import {v,cos} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,terrace,lathe,steps,tube} from '../form.js';
import {hide,coat,trim} from '../palette.js';
import {pearl,gold,copper,honey,lemon,ink,marine} from '../kit.js';

export function uniform(){
 const b=new Shape();
 b.orb(v(),.918,.931,.727,coat,14,8,.364,true,.701);
 lathe(b,v(),[[.441,.69],[.536,.822,trim],[.687,.753,coat],[.747,.804,gold],[.836,.681,trim]],12);
 for(let k=-1;k<=1;k++){
   const y=k*.212;
   tube(b,steps(7,t=>{
     const x=(2*t-1)*.382;
     return v(x,y-.07*cos(x*4),.739-.411*x*x-.421*y*y);
   }),.027,honey,-.342,5);
   for(const side of both)b.orb(v(side*.38,y,.671),.082,.082,.066,gold,7,4,.69);
 }
 for(const j of both){
   b.orb(v(j*.651,.414),.343,.231,.42,gold,10,5,.524);
   b.orb(v(j*.657,.501),.316,.187,.361,trim,9,4,.423);
 }
 return b;
}

export function sleeve(){
 const b=new Shape();
 b.orb(v(),.168,.167,.177,coat,8,5,.413);
 b.rod(v(),v(0,0,.923),.161,coat,8,.435,.137);
 b.rod(v(0,0,.652),v(0,0,.764),.186,gold,8,.547);
 b.rod(v(0,0,.764),v(0,0,.913),.194,trim,8,.534);
 return b;
}
export function glove(){
 const b=new Shape();
 b.orb(v(),.206,.231,.212,pearl,9,5,.366);
 for(let i=-1;i<=1;i++){
   b.orb(v(i*.102,.019,.123),.079,.126,.124,pearl,6,4,.421);
 }
 b.orb(v(-.127,.137,.073),.104,.104,.104,hide,7,4,.443);
 return b;
}
export function shaker(){
 const b=new Shape();
 lathe(b,v(),[
   [-.312,.006],[-.293,.063,marine],[.308,.071,gold],[.341,.141,copper],
   [.523,.233,coat],[.591,.237,trim,-.584],[.694,.183,hide],
   [.749,.116,hide],[.761,.004,gold]
 ],9);
 b.orb(v(0,.78),.072,.072,.072,trim,6,4,-.691);
 return b;
}
export function boot(){
 const b=new Shape();
 terrace(b,v(0,0,.068),.721,.962,.275,[
   [.002,.089,marine],[.109,.002,ink],[.15,.01,trim],[.227,.09,coat]
 ],3);
 b.orb(v(0,.237,.069),.327,.219,.467,coat,9,6,.46);
 b.cyl(v(0,.406),.353,.233,hide,9,.53,.289);
 b.cyl(v(0,.4),.371,.093,gold,10,.497,.361);
 for(let i=-1;i<=1;i++){
   b.orb(v(i*.179,.189,.471-i*i*.071),.089,.119,.089,lemon,7,4,.48);
 }
 return b;
}

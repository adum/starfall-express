import {v,PI,TAU,sin,cos,tint} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,skin} from '../form.js';
import {hide,coat,trim} from '../palette.js';
import {pearl,ink,ice,honey,lemon} from '../kit.js';
import {smile} from '../face.js';

// At the windows of the loop train the passengers have one fixed eye.
// Up close, move it separately so it can blink and look around.
export function drop(c,aboard=true){
 const b=new Shape();
 b.orb(v(0,-.236),2.416,1.83,2.193,c,14,9,-.534,true,.52);
 b.orb(v(0,.631,.383),1.824,1.512,1.734,c,12,7,-.633);
 if(aboard){
   b.orb(v(0,.578,1.653),1.476,1.217,.787,pearl,12,7,-.695);
   b.orb(v(0,.512,2.171),1.051,1.017,.679,ink,12,7,.234);
   b.orb(v(-.294,.823,2.768),.33,.317,.17,ice,7,4,-.964);
 }else{
   smile(b,v(0,-.928,2.016),.773,.217,.043,.075);
   b.orb(v(-.673,1.829,.729),.347,.197,.311,ice,9,4,-.824);
   b.orb(v(-1.084,1.599,.633),.106,.115,.165,lemon,6,4,-.856);
 }
 for(const j of both){
   if(aboard)b.orb(v(j*1.82,1.223),.436,.54,.526,c,8,5,-.557);
   b.orb(v(j*1.617,-.381,1.632),.389,.201,.277,honey,7,4,-.451);
 }
 return b;
}

export function puddle(){
 const b=new Shape();
 skin(b,35,7,(u,t)=>{
   const a=u*TAU,ripple=.5+.5*cos(7*a);
   const depth=sin(PI*t);
   const r=.947-.244*t+(.374+.222*ripple)*depth;
   return v(r*sin(a),.016+t*(.491+.27*(1-ripple)),r*cos(a));
 },(u,t)=>t<.22?coat:t<.36?trim:tint(hide,.638+.327*t),-.426,true);
 b.orb(v(0,.564),1.038,.542,1.038,hide,14,7,-.363,true,.628);
 for(let i=0;i<7;i++){
   const a=i*TAU/7;
   b.orb(v(1.164*sin(a),.246,1.164*cos(a)),.297,.231,.318,hide,9,5,-.436,true,.671);
   b.orb(v(1.307*sin(a),.427,1.307*cos(a)),.064,.047,.069,ice,6,4,-.867);
 }
 return b;
}

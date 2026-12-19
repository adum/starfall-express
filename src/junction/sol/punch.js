import {v,PI,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,leaf} from '../form.js';
import {eye} from '../face.js';
import {marine,honey,gold,coral,rose,berry,copper,lemon,pearl} from '../kit.js';

export const pivot=.78,handle=v(1.191,-.553,-.041);

// Goldfish ticket punch. The stamp faces meet at the origin, with the
// slot open to the left. A knurled wheel carries the movable top jaw.
export function anvil(){
 const b=new Shape();
 const p=v(1.086,.041);
 b.orb(p,.485,.467,.477,0xff4e56,14,9,.471);
 b.orb(place(p,.057,.046,0),.37,.466,.503,coral,13,8,.446);
 b.orb(v(0,-.189),.373,.14,.361,rose,12,6,.436);
 b.cyl(v(0,-.089),.34,.135,gold,14,.616);
 b.rod(v(0,-.232),v(1.029,-.251),.113,berry,9,.476,.171);
 b.cyl(handle,.119,.737,copper,9,.57);
 for(const j of both){
   b.rod(v(pivot,.007,.222*j),v(pivot,.007,.516*j),.189,gold,12,.562);
   b.orb(v(pivot,.011,.513*j),.112,.116,.06,lemon,9,5,-.864);
   const a=v(1.466,.037,.078*j);
   const z=v(2.031,.393*j,.248*j);
   leaf(b,a,z,v(.281,.069*j,.144*j),v(.061,.207*j,.091),coral,honey,.43);
 }
 return b;
}

export function jaw(){
 const b=new Shape();
 b.orb(v(-.467,.403),.709,.344,.487,0xff6844,17,9,.413);
 b.orb(v(-.506,.223),.696,.171,.496,0xffcc64,15,8,.466);
 b.cyl(v(-pivot,.098),.322,.131,lemon,14,.616);
 const top=v(-.289,.472);
 for(let i=0;i<3;i++){
   const q=v(.181+i*.119,.931-i*.197);
   leaf(b,top,q,v(-.113,.051,.073),v(.154,-.031,.094),berry,rose,.426);
 }
 for(const j of both){
   const a=v(-.612,.405,.389*j);
   b.orb(a,.229,.234,.132,pearl,11,7,.46);
   eye(b,place(a,-.064,.012,.097*j),.159,.172,.104,marine,j===1?-.039:PI+.039,0,9);
   b.orb(v(-1.12,.224,.122*j),.098,.074,.116,coral,8,4,.456);
   leaf(b,v(-.226,.337,.399*j),v(.027,.608,.72*j),v(.084,-.021,.146*j),v(-.097,.113,.09*j),coral,lemon,.39,6);
 }
 return b;
}

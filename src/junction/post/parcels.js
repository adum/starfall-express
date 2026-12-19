import {Shape} from '../../shape.js';
import {v,PI,place,hash} from '../../math.js';
import {both,pose,join,terrace,tile,arc,steps,tube} from '../form.js';
import {lemon,ice,ocean,pearl,gold,honey,coral,copper,violet,rose,jade} from '../kit.js';
import {vanilla,burgundy,scarlet} from './dispatch.js';
import {envelope} from './postroom.js';
import {emblem} from '../symbols.js';

// A parcel with string around both axes and a legible stamp on top.
// The same pieces of luggage can be carried by passengers.
function present(w,h,l,c,trim,id){
 const b=new Shape();
 const r=.084;
 terrace(b,v(),w,l,.163,[[0,.061,c],[r,0,c],[h-r,.005,c],[h,.062,c]],2);
 b.block(v(0,h*.5),w+.03,h+.033,l*.099,trim,.434);
 b.block(v(0,h*.5),w*.132,h+.036,l+.038,trim,.52);
 const mark=new Shape(),s=.161*Math.min(w,l);
 tile(mark,v(),s*1.846,s*2.186,.039,.059,pearl,.351,0,2);
 tile(mark,v(0,0,.009),s*1.633,s*1.916,.021,.029,ocean,.472,0,1);
 emblem(mark,id,v(0,0,.026),s*.698);
 join(b,mark,pose(v(-.282*w,h+.025,.249*l),.134,-PI*.5));
 return b;
}

function knot(b,p,r,c){
 for(const j of both){
   const root=place(p,0,.044,0);
   const shape=arc(root,place(p,.655*r*j,.742*r,.053),place(p,1.219*r*j,.117*r,.06),
     place(p,.614*r*j,.061*r,-.139*r));
   tube(b,steps(10,shape).concat(root),.098*r,c,.561,7,true);
   const end=place(p,.63*r*j,.029*r,.682*r);
   const a=place(p,.376*r*j,.203*r,.261*r);
   b.bar(root,a,.218*r,.048*r,c,.496);
   b.bar(a,end,.216*r,.043*r,c,.524);
 }
 b.orb(p,.263*r,.171*r,.258*r,honey,9,6,.57);
}

function gifts(tall){
 const b=new Shape();
 b.add(present(2.713,1.037,2.554,tall?violet:jade,honey,tall?'halo':'tide'),v(),1,.048);
 const h=tall?1.664:1.221;
 b.add(present(2.138,h,1.942,tall?rose:0x297ce8,tall?lemon:coral,'kite'),v(-.037,1.088,-.061),1,-.184);
 knot(b,v(-.074,1.117+h),1.176,tall?gold:coral);
 return b;
}
function dispatchBox(){
 const b=new Shape();
 for(let i=0;i<9;i++){
   const c=[vanilla,pearl,lemon,ice][i%4];
   b.block(v(-.41,.161+i*.321,-.047),2.013,.286,2.592,c,.453,hash(713,i)*.21-.096);
 }
 b.block(v(-.411,1.498,-.041),.186,2.988,2.781,scarlet,.327);
 b.block(v(-.427,1.51,-.041),2.247,2.986,.189,scarlet,.424);
 const seal=new Shape();
 seal.rod(v(),v(0,0,.132),.534,burgundy,13,.59);
 envelope(seal,v(0,0,.161),.291);
 join(b,seal,pose(v(-.42,2.974),.091,-PI*.5));
 for(let i=-1;i<=1;i++){
   const p=v(1.037,0,.867*i);
   const top=3.057-.372*i;
   b.cyl(place(p,0,top/2,0),.411,top,vanilla,10,.531);
   b.cyl(place(p,0,top,0),.173,.024,copper,9,.43);
   for(const j of both)b.cyl(place(p,0,1.568+j*.653,0),.428,.216,scarlet,10,.376);
 }
 return b;
}

export function shipments(batch){
 const opt={far:215,shadow:84,mirror:56};
 const parcels=[batch(gifts(true),4,opt),batch(gifts(false),4,opt),batch(dispatchBox(),4,opt)];
 return (p,i)=>parcels[i](p);
}

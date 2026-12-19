import {v,PI,cos,sin,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {pose,both,tile,terrace,tube,steps} from '../form.js';
import {hide,coat,trim} from '../palette.js';
import {silver,ice,gold,pearl,lemon,honey,marine,copper} from '../kit.js';
import {emblem} from '../symbols.js';

export function strutArm(){
 const b=new Shape();
 b.orb(v(),.173,.174,.192,hide,8,6,.581);
 b.rod(v(),v(0,0,1),.104,marine,8,.613);
 b.rod(v(0,0,.176),v(0,0,.648),.143,silver,8,.746,.127);
 b.rod(v(0,0,.677),v(0,0,.771),.151,trim,7,-.777);
 return b;
}

export function claw(){
 const b=new Shape();
 b.orb(v(),.239,.237,.193,hide,10,6,.578);
 for(const j of both){
   const a=v(j*.11,.064),q=v(j*.316,.287,.033),e=v(j*.207,.561,.039);
   b.rod(a,q,.098,marine,7,.527);
   b.rod(q,e,.106,gold,7,.537,.071);
   b.orb(e,.104,.117,.09,trim,8,4,-.632);
 }
 b.rod(v(0,0,.134),v(0,0,.219),.126,coat,8,.542);
 b.rod(v(0,0,.201),v(0,0,.228),.079,ice,8,-.726);
 return b;
}

function tray(){
 const b=new Shape();
 b.orb(v(),.229,.236,.223,hide,8,6,.541);
 terrace(b,v(),1.357,1.268,.271,[
   [.013,.137,marine],[.079,0,coat],[.143,.013,trim,-.619],[.19,.074,marine]
 ],3);
 return b;
}
export function suitcase(index){
 const b=new Shape();
 const [w,h,d,c,ribbon,id]=[
   [1.182,.638,1.096,copper,gold,'march'],
   [1.04,.673,.938,coat,trim,'tide'],
   [.901,.577,.861,0x934fcd,honey,'bloom']
 ][index];
 const p=v(0,h*.5);
 terrace(b,v(),w,d,.179,[
   [0,.076,c],[.055,0,c],[h*.717,0,c],[h*.8,.011,ribbon],
   [h-.059,.003,c],[h,.051,c]
 ],2);
 for(const j of both)b.block(place(p,j*w*.317,0,0),.069,h+.017,d+.028,ribbon,.471);
 const sticker=new Shape(),style=index===1?lemon:pearl;
 tile(sticker,v(),.397,.362,.034,.077,marine,.473,0,2);
 emblem(sticker,id,v(0,0,.018),.146,style);
 for(const side of both){
   b.add(sticker,v(0,h*.457,side*(d/2+.023)),1,side>0?0:PI);
   b.add(sticker,v(side*(w/2+.023),h*.452,0),.893,side*PI*.5);
 }
 if(index===2){
   tube(b,steps(7,t=>v(.186*cos(PI*t),h+.174*sin(PI*t))),.049,gold,.536,7);
 }
 return b;
}

export function luggage(outfit){
 const base=outfit(tray()),cases=[0,1,2].map(i=>outfit(suitcase(i)));
 return (hand,j,angle,colors)=>{
   base(hand,colors);
   const m=hand.clone().multiply(pose(v(0,.193)));
   cases[0](m,colors);
   m.multiply(pose(v(.512*j,.654),0,0,-.314*angle*j)).multiply(pose(v(-.512*j),.101*j));
   cases[1](m,colors);
   m.multiply(pose(v(.43*j,.687),0,0,-.857*angle*j)).multiply(pose(v(-.43*j),-.168*j));
   cases[2](m,colors);
 };
}

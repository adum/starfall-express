import {v,PI,axisZ,place,sin,cos} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,pose,join,terrace,lathe,steps,tube,arc} from '../form.js';
import {hide,coat,trim} from '../palette.js';
import {marine,ocean,pearl,silver,gold,honey,ice,ink,aqua,coral} from '../kit.js';

// A pressure suit for three. The helmet has a blue rear hemisphere so
// the little pilots stay visible against the bright platform lights.
const radius=1.146;
export function bubble(){
 const b=new Shape();
 b.orb(v(),radius,radius,radius,0x63eaff,22,12,.132);
 return b;
}
export function tank(){
 const b=new Shape(),back=new Shape();
 lathe(back,v(),[
   [.177,1.117],[.439,1.049,0x0d6499],[.727,.884,0x114f83],
   [.944,.623,0x164478],[1.096,.33,0x13436d],[1.14,.006,ocean]
 ],16);
 join(b,back,pose(v(),0,-PI*.5));
 b.hoop(v(0,0,-.211),axisZ,1.122,.058,gold,23,5,.638);
 b.hoop(v(0,0,-.283),axisZ,1.079,.041,aqua,22,4,-.748);
 for(const j of both){
   const p=(x)=>v(j*x,-.051,-.116);
   b.rod(p(1.036),p(1.264),.343,coat,11,.542);
   b.rod(p(1.219),p(1.312),.293,gold,10,.671);
   b.rod(p(1.277),p(1.341),.196,trim,10,-.617);
 }
 return b;
}

export function suit(){
 const b=new Shape();
 b.orb(v(),.821,.813,.721,coat,13,8,.526);
 b.orb(v(0,.144,.094),.822,.669,.724,pearl,13,7,.349);
 lathe(b,v(),[[.434,.666],[.499,.897,marine],[.612,.899,hide],
   [.706,.927,gold],[.771,.791,coat]],14);
 for(const j of both){
   const p=v(j*.487,.119,-.623);
   b.cyl(p,.254,1.137,hide,10,.591);
   b.cyl(place(p,0,.287,0),.287,.131,marine,9,.543);
   b.cyl(place(p,0,-.341,0),.287,.121,marine,9,.541);
   b.orb(place(p,0,-.582,0),.242,.193,.233,gold,9,4,.571);
   const hose=arc(place(p,0,.538,0),v(j*.488,1.067,-1.218),v(j*.439,1.919,-1.136),v(j*.261,1.656,-.583));
   tube(b,steps(7,hose),.088,silver,.543,6);
 }
 const gauge=v(0,.038,.839);
 b.rod(place(gauge,0,0,-.161),gauge,.376,gold,16,.663);
 b.rod(gauge,place(gauge,0,0,.034),.318,marine,16,.604);
 for(let i=-3;i<=3;i++){
   const a=i*.712;
   b.rod(place(gauge,.217*sin(a),.217*cos(a),.048),place(gauge,.28*sin(a),.28*cos(a),.048),
     .021,i>1?coral:ice,5,-.761);
 }
 return b;
}
export function needle(){
 const b=new Shape();
 b.rod(v(0,-.091),v(0,.236),.046,coral,7,-.774,.019);
 b.orb(v(),.064,.067,.061,honey,7,4,.676);
 return b;
}

export function thigh(){
 const b=new Shape();
 b.rod(v(),v(0,0,.842),.214,marine,9,.476,.237);
 b.rod(v(0,0,.404),v(0,0,.928),.272,coat,9,.531);
 b.rod(v(0,0,.502),v(0,0,.698),.287,hide,9,.543);
 return b;
}
export function flipper(){
 const b=new Shape();
 terrace(b,v(0,0,.173),.738,1.172,.292,[
   [0,.073,marine],[.129,0,ink],[.212,.018,gold],[.329,.173,hide]
 ],3);
 b.orb(v(0,.257,.09),.334,.247,.424,pearl,10,6,.489);
 b.cyl(v(0,.449),.261,.187,coat,9,.579,.307);
 b.cyl(v(0,.517),.326,.092,trim,9,.591);
 return b;
}

export function sleeve(){
 const b=new Shape();
 b.orb(v(),.288,.307,.28,coat,9,5,.438);
 b.cyl(v(0,-.363),.182,.589,marine,8,.418);
 b.cyl(v(0,-.478),.229,.236,silver,8,.451);
 b.cyl(v(0,-.653),.251,.191,trim,8,.469);
 b.orb(v(0,-.823),.261,.253,.219,hide,9,5,.446);
 for(let i=-1;i<=1;i++){
   const p=v(i*.118,-.903,.053),q=v(i*.229,-1.266+.077*i*i,.124);
   b.rod(p,q,.114,hide,7,.432,.079);
   b.orb(q,.093,.111,.104,pearl,7,4,.425);
 }
 return b;
}

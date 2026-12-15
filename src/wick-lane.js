import {T,v,place,turn,axisX,axisY,axisZ,TAU,PI,sin,cos,tint,mix,blend,min,max,mod,rng,windowed,dir} from './math.js';
import {Shape} from './shape.js';
import {brass,gold,glass,cream,green,teal,patina,oak,iron,black,coal,copper,stone,red,wine,water,W,sides,disc,group,moving,lantern,gaslight,tube,polar,valve} from './wick-iron.js';
import {board} from './foundry-seals.js';
import {rat,citizen} from './navigators.js';
const row=[[0x651d26,0xed4536],[0x8d251b,0xe03d29],[0x12473f,0x359060],[0x134361,0x2d7a99],[0x923721,0xec5c26],[0x482037,0xa23763],[0x175360,0x56a0a5]];
const dark=0x2c1b1a,creamWood=0xdca762,linen=0xf4ddac;
function upperWindow(b,p,r,c){
 const point=(x,y,z)=>place(p,x,y,z);
 let planks=0x301913;
 b.block(point(0,-.92,-.018),2*r+.267,2.114,.391,planks,.397);
 b.block(point(0,-.966,.211),2*r,1.971,.116,c,-.947);
 const arc=t=>point(r*cos(t),r*sin(t),.235);
 for(let j=0;j<13;j++)b.tri(point(0,0,.235),arc(j*PI/13),arc((j+1)*PI/13),c,-.833);
 for(let x of [-r,0,r])b.block(point(x,-.924,.359),.116,2.021,.151,planks,.433);
 for(let j=0;j<7;j++)b.rod(point(0,0,.323),place(arc(j*PI/6),0,0,.099),.056,dark,6,.546);
 b.hoop(point(0,0,.353),axisZ,r+.032,.153,creamWood,18,5,.524,0,PI);
 for(let y of [-1.,0.])b.block(point(0,y,.398),r*2,.099,.12,dark,.47);
 b.block(point(0,-2.041,.332),2*r+.622,.296,.763,creamWood,.539);
}
function shop(style){
 const b=new Shape(),[paint,fabric]=row[style];
 b.block(v(0,6.113,-1.419),11.827,12.672,3.054,paint,.366);
 b.block(v(0,9.487,.018),10.941,6.211,.513,tint(paint,1.15),.232);
 b.block(v(0,12.258,-.21),11.972,.433,2.186,green,.652);
 b.block(v(0,11.972,.742),11.863,.214,.448,brass,.597);
 for(let y of [6.65,7.34])b.block(v(0,y,.306),11.178,.231,.717,oak,.367);
 for(let x of [-5.71,5.71,-1.84,1.84]){
   b.block(v(x,6.16,.159),.227,12.198,.359,dark,.342);
   b.block(v(x,6.65,.34),.098,10.713,.185,copper,.57);
 }
 for(let i=-1;i<=1;i++)upperWindow(b,v(i*3.652,10.213,.244),1.106,i===(style%3-1)?0xc67132:glass);
 for(let s of sides){
   let x=s*3.616;
   b.block(v(x,2.293,.21),3.647,3.947,.326,creamWood,.312);
   b.block(v(x,2.319,.409),3.276,3.466,.239,0xf59845,-.74);
   for(let j=-2;j<=2;j++)b.block(v(x+j*.832,2.32,.578),.122,3.617,.15,dark,.517);
   for(let j=0;j<2;j++)b.block(v(x,1.969+j*1.282,.644),3.347,.159,.125,oak,.26);
   for(let j=0;j<3;j++){
     b.bar(v(x-1.62+j*1.048,2.04,.621),v(x-.429+j*1.048,3.146,.621),.059,.069,green,.36);
     b.bar(v(x-1.62+j*1.048,3.146,.621),v(x-.429+j*1.048,2.04,.621),.059,.069,green,.36);
   }
   b.block(v(x,.841,.748),3.737,.707,.411,paint,.367);
   b.block(v(x,1.269,.699),3.857,.147,.744,brass,.584);
   b.cyl(v(s*5.432,2.432,.435),.19,4.715,green,9,.425);
   for(let y of [.738,3.737,4.66])b.cyl(v(s*5.432,y,.435),.243,.164,brass,10,.665);
 }
 b.block(v(0,2.511,.408),2.952,4.492,.512,dark,.430);
 b.block(v(0,2.318,.692),2.28,4.026,.149,tint(paint,1.5),.424);
 disc(b,.801,.913,.119,brass,.674,18,v(0,3.027));
 disc(b,.63,.996,.153,glass,-.866,18,v(0,3.027));
 for(let j of [-1,1])b.bar(v(-.454,3.027+j*.431,1.101),v(.463,3.027-j*.438,1.101),.106,.105,green,.59);
 b.orb(v(.891,1.91,.971),.189,.175,.183,brass,8,6,.734);
 for(let j=0;j<16;j++){
   let cloth=j%2===0?linen:fabric;
   const x=(j-7.5)*.678;
   b.quad(v(x-.34,5.485,.66),v(x+.34,5.485,.66),v(x+.34,4.391,2.287),v(x-.34,4.391,2.287),cloth,.132);
   b.block(v(x,4.259,2.289),.678,.353,.086,cloth,.139);
   b.orb(v(x,4.115,2.289),.346,.203,.054,cloth,8,4,.181);
 }
 b.block(v(0,6.073,.669),11.16,1.56,.736,paint,.479);
 return b;
}
function wharf(){
 let b=new Shape();
 b.block(v(0,-.389,1.422),12,1.083,5.328,iron,.31);
 b.block(v(0,-.248,4.111),12,.451,.422,oak,.446);
 for(let j=0;j<16;j++){
   const x=(j-7.5)*.75;
   b.block(v(x,.176,1.801),.718,.142,4.86,j%2?0xb07a49:0x945736,.236);
 }
 for(let x of [-5.551,0,5.551]){
   b.cyl(v(x,-.662,4.131),.254,2.872,oak,9,.297,.226);
   b.cyl(v(x,.734,4.131),.242,.183,brass,9,.599);
   for(let y of [-.741,-.638,-.533,-.442])b.hoop(v(x,y,4.131),axisY,.259,.061,creamWood,11,4,.164);
 }
 return b;
}
function barrel(){
 const b=new Shape();
 b.cyl(v(0,.422),.502,.84,oak,13,.272,.614,false);
 b.cyl(v(0,1.157),.61,.637,copper,13,.27,.502,false);
 for(let [y,r] of [[.118,.536],[.765,.632],[1.302,.571]])b.cyl(v(0,y),r,.119,iron,13,.58);
 return b;
}
function packageBox(k=0){
 const b=new Shape(),box=k===0?0xe39d53:0x9e4c34;
 b.block(v(0,.581),1.753,1.146,1.017,box,.187);
 for(let s of sides){
   b.block(v(s*.454,.577),.071,1.17,1.043,cream,.246);
   b.block(v(0,.577,s*.522),1.774,.071,.022,cream,.225);
 }
 b.block(v(.117,.815,.534),.447,.247,.024,linen,.317);
 return b;
}
function flags(land,d,count,kind){
 const b=new Shape(),rand=rng(757+d);
 const point=t=>W((t-.5)*27.95,14.699-2.974*sin(PI*t),d+.621*sin(t*PI));
 let last;
 for(let i=0;i<=count;i++){
   const t=i/count,u=(i+.5)/count,p=point(t);
   if(i>0)b.rod(last,p,.036,iron,6,.267);
   last=p;
   if(i===count)continue;
   let q=point(u),a=point(t+.093/count),c=point(t+.887/count);
   const k=(kind+i)%4,cloth=[red,cream,teal,brass][k];
   if(kind!==1){
     b.tri(a,c,place(q,.086,rand(-1.243,-.918),.246),cloth,.21);
   }else if(i%3!==2){
     // Tiny laundry on a sagging line between the houses.
     let f=rand(.861,1.489);
     const p=place(q,0,-.472,.149);
     if(i%4===1){
       for(let s of sides){
         b.block(place(p,s*.357,-.176,0),.522,f,.128,cloth,.215);
         b.block(place(p,.357*s+.141,-.177-f*.5,0),.792,.352,.191,cloth,.222);
         for(let k of [0,1,2])b.block(place(p,s*.357,.182-.322*k,0),.53,.133,.157,cream,.116);
       }
     }else{
       b.block(place(q,0,-f*.509,.196),1.132,f,.086,cloth,.143);
       for(let s of sides)b.bar(place(q,s*.381,-.174,.155),place(q,.873*s,-.518,.278),.431,.112,cloth,.159,axisZ);
       for(let y of [-.453,-.754])b.orb(place(q,0,y,.239),.064,.071,.051,gold,6,4,.376);
     }
   }
   b.rod(place(p,0,-.278,0),p,.039,copper,6,.416);
   b.orb(place(p,0,-.335,0),.102,.181,.12,k<2?glass:0xff9b26,8,5,-1);
   land.halo(place(p,0,-.341,.031),0xffbd53,1.73,.577,.092);
 }
 b.mesh(land.view.surface,land.ground);
}
export function* ratcliffe(land){
 const rand=rng(land.seed+88),town=[];
 for(let s of sides){
   const yaw=-s*PI/2;
   for(let j=0;j<6;j++){
     const d=294+j*12,style=(j+(s>0?5:0))%7;
     const p=W(s*14.527,0,d);
     const at=(x,y,z)=>turn(v(x,y,z),yaw).add(p);
     land.put('shop'+style,()=>shop(style),p,1,yaw);
     land.put('rat pier',wharf,p,1,yaw);
     board(land,s<0?6+j:[12,16,17,18,19,20][j],at(0,6.139,1.319),9.716,1.298,yaw);
     for(let i of sides)land.halo(at(i*3.47,2.225,1.309),0xff9127,4.381,.349,.039);
     lantern(land,at(5.176,4.834,2.533),.698);
     const x=j%2?2.636:-3.149;
     for(let i=0;i<2;i++){
       land.put('packing case'+i,()=>packageBox(i),at(-x+.052,.263+i*.972,2.426),.848,yaw+.126*i);
       land.put('brandy cask',barrel,at(x-1.157-i*.423,.271,1.48+i*1.142),rand(.773,1.211),yaw);
     }
     if(j===1||j===4||s===-1&&j===3){
       const player=rat(land,land.ground,1+(j+(s===1?1:0))%4,at(x,.293,3.414),1.084,yaw*.719,j*.731+s*.216,s>0?-1:1);
       town.push(player);
     }else{
       const kind=1+j%4;
       land.put('rat citizen'+kind,()=>citizen(kind,kind%2?1:-1),at(x,.263,3.114),rand(.771,1.167),yaw*.761);
     }
     yield;
   }
 }
 for(let [d,n,k] of [[298,26,0],[311,14,1],[332,25,2],[346,15,1],[358,29,3]]){flags(land,d,n,k);yield}
 land.updaters.push(({age:t,wave:w})=>{
   const seen=t>12.7&&t<22.857;
   for(let player of town){
     player.root.visible=seen;
     if(seen)player.act(t,windowed(.01,.244,1.073,1.474,w));
   }
 });
 for(let [key,g] of land.models)if(key.startsWith('rat citizen'))g.userData.cull=[0,76];
 yield;
}

import {v,axisZ,axisX,mix,sin,cos,PI,TAU,place,abs,pow,sqrt,max,min,smooth,clamp,tint,lerp,blend} from './math.js';
import {brass,trim,iron,bronze,ivory,rose,navy,sky,white,curve} from './astronomy.js';
import {Shape} from './shape.js';
import {Trails} from './wakes.js';

const wood=0x8a3534,terra=0xb83e3a,mahogany=0x471d34,red=0xee293d,linen=0xffedb7,lantern=0xffce52;
function deck(u,height=0,side=1){
 const x=u*2-1;
 let width=6.7*pow(max(.00001,1-x*x),.54)*(1.-.181*x);
 return v(27*x+height*x*5.7,2+x*x*3.43+1.27*max(0,-x)**4+height*12,side*width*(.966+.29*min(height,0)));
}
function vessel(b,lamps,accent){
 const add=(p,r,c=lantern,glow=.782)=>lamps.push([p,r,c,glow]);
 for(let side of [-1,1]){
   const edge=(u,h)=>deck(u,h,side);
   for(let [h,h2,col,shade] of [[-.96,-.69,iron,.34],[-.69,-.622,brass,.683],[-.622,-.52,navy,.29],[-.52,-.318,accent,.64],[-.318,-.262,brass,.83],[-.262,-.061,wood,.419],[-.061,0,trim,.648]]){
     for(let j=0;j<26;j++)b.quad(edge(j/26,h),edge((j+1)/26,h),edge((j+1)/26,h2),edge(j/26,h2),col,shade);
   }
   for(let j=0;j<24;j++){
     const u=j/24,t=(j+1)/24;
     b.quad(edge(u,-.96),edge(t,-.96),v((t*2-1)*20,-12,0),v((u*2-1)*20,-12,0),mahogany,.46);
     b.quad(edge(u,0),edge(t,0),deck(t,0,0),deck(u,0,0),0xb16835,.41);
     b.rod(edge(u,.152),edge(t,.152),.136,brass,5,.82);
     b.rod(edge(u,0),edge(u,.15),.113,brass,5,.72);
     if(j%2&&j>1&&j<23){
       const p=edge(u,-.411);
       b.rod(place(p,0,0,-side*.18),place(p,0,0,side*.49),1.031,brass,10,.74);
       b.rod(place(p,0,0,side*.48),place(p,0,0,side*.527),.671,0xffe890,10,-.951);
       if(side>0)add(place(p,0,0,.54),2.34);
     }
   }
   for(let u of [.089,.197,.794,.909]){
     const p=edge(u,.16);
     b.cyl(p,.346,.78,brass,6,.72);
     b.orb(place(p,0,.829,0),.585,.748,.585,0xffea95,8,5,-1);
     b.cyl(place(p,0,1.58,0),.616,.719,brass,7,.79,.01);
     add(place(p,0,.86,0),3.73);
   }
   // Twin engine nacelles, a caged glow and an engraved stern.
   const z=side*4.78;
   b.rod(v(-25,-4,z),v(-11,-4,z),2.045,0x275977,12,.61,1.614);
   b.orb(v(-11,-4,z),2,1.609,1.609,brass,11,7,.838);
   for(let [x,r] of [[-13,1.861],[-19,2.14],[-23.3,2.231],[-25,2.474]])b.rod(v(x-.462,-4,z),v(x+.462,-4,z),r,brass,14,.786);
   b.rod(v(-25.76,-4,z),v(-25.22,-4,z),1.789,white,14,-1);
   add(v(-26,-4,z),7.46,sky,.92);
 }
 b.bar(v(-23,-10,0),v(19,-10,0),2,2.55,brass,.7);
 b.block(v(-18.5,6.67,0),10.521,6.305,8.124,accent,.334);
 for(let j=0;j<4;j++){
   b.block(v(-22.25+2.47*j,7.535,.02),1.67,2.91,8.393,0xffda62,-.83);
 }
 b.block(v(-18.92,9.86,0),11.812,.62,9.45,brass,.812);
 b.block(v(-18.92,10.74,0),10.72,1.194,8.53,navy,.52);
 b.rod(v(18,2,0),v(36,12.54,0),.625,brass,8,.69,.168);
 b.rod(v(18,-6,0),v(36,12.54,0),.132,trim,5,.662);
 b.rod(v(24,7,0),v(36,12.54,0),.157,trim,5,.662);
 b.orb(v(36,12.54,0),.779,.779,.779,0xffee7e,7,5,-.94);
 add(v(36,12.54,0),4.673);
 // Compass rose below the keel.
 b.hoop(v(0,-11,0),axisZ,3.96,.392,brass,28,6,.72);
 for(let i=0;i<8;i++){
   const a=i*PI/4,d=i%2?3:5;
   const r=(l,theta)=>v(l*cos(theta),-11+l*sin(theta),0);
   b.tri(r(1.68,a-.42),r(d,a),r(1.68,a+.42),trim,-.284);
 }
 b.orb(v(0,-11,.1),2.13,2.13,1.61,sky,9,6,-.919);add(v(0,-11,1.68),8,sky);
}

function squareSail(b,rig,x,y,width,height,accent,emblem){
 const cloth=(u,t,offset=0)=>{
   let q=(u-.5)*2,a=sin(PI*t);
   return v(x+width*(q*(.5-t*.089)+.086*a)+1.5*(t-.5),y+t*height-.14*height*q*q*(1-t),
     .57+q*width*.213+a*(3.31-.78*q*q)+.148*sin(6*TAU*u)*a+offset);
 };
 for(let j=0;j<12;j++)for(let k=0;k<9;k++){
   const l=j/12,r=(j+1)/12,t=k/9,h=(k+1)/9;
   const band=(k===0||j===0||j===11)?accent:(k===1?trim:(j%2?0xfff2cc:linen));
   b.quad(cloth(l,t),cloth(r,t),cloth(r,h),cloth(l,h),band,-.169);
 }
 if(emblem){
   // Inlaid solar disk and rays, following the bulge in the cloth.
   const glyph=(l,a)=>cloth(.5+l*cos(a)*.77,.529+l*sin(a),.31);
   for(let j=0;j<28;j++){
     let a=TAU*j/28,a1=TAU*(j+1)/28;
     b.tri(glyph(0,a),glyph(.164,a),glyph(.164,a1),accent,-.235);
     b.quad(glyph(.194,a),glyph(.221,a),glyph(.221,a1),glyph(.194,a1),brass,-.32);
     if(!(j%2))b.tri(glyph(.231,a),glyph(j%4===0?.334:.292,a+.225),glyph(.231,a1+.161),accent,-.235);
   }
 }
 const lo=cloth(-.045,1),hi=cloth(1.045,1);
 rig.rod(lo,hi,.323,wood,7,.38);
 for(let u of [0,1]){
   rig.rod(cloth(u,1),v(x,y+height+3.368,0),.067,trim,4,.515);
   rig.rod(cloth(u,0),v(x,y-2.12,0),.075,trim,4,.515);
 }
}
function mast(b,fabric,x,height,sails,accent){
 b.rod(v(x,2,0),v(x,height,0),.562,wood,8,.63,.197);
 b.cyl(v(x,height-2,0),1.53,1.098,brass,10,.669,2.094);
 b.orb(v(x,height+1,0),.788,.788,.788,brass,9,6,.832);
 for(let [y,w,h,logo] of sails)squareSail(fabric,b,x,y,w,h,accent,logo);
 for(let j=0;j<9;j++){
   const flag=(u,l)=>v(x-u*12,height+1.129-l*(3.82-u*2.979)-.942*sin(2*PI*u),1.17*sin(2*PI*u));
   fabric.quad(flag(j/9,0),flag((j+1)/9,0),flag((j+1)/9,1),flag(j/9,1),red,-.21);
 }
 for(let side of [-1,1])for(let dx of [-6,6])b.rod(v(x,height-3.16,0),v(x+dx,3.63,side*5.288),.084,trim,4,.675);
}
function* hull(pass,accent){
 const ship=new Shape(),lamps=[],cloth=new Shape(),lines=new Trails();
 vessel(ship,lamps,accent);
 yield;
 mast(ship,cloth,-17.72,28.45,[[14.12,11.93,10.623]],accent);
 mast(ship,cloth,-1.43,44.846,[[8.29,21,16.205,true],[26.137,16.37,12.326]],accent);
 yield;
 mast(ship,cloth,14.921,34.114,[[9.122,12.662,10.824],[21.14,11.747,8.072]],accent);
 ship.rod(v(14.9,34,0),v(36,12.54,0),.086,trim,5,.68);
 ship.rod(v(-17.7,28,0),v(-1.38,44,0),.092,trim,5,.68);
 ship.rod(v(-1.43,44,0),v(14.94,34,0),.092,trim,5,.68);
 cloth.tri(v(22.1,24.8,0),v(33.63,12.86,0),v(20.2,9.6,0),linen,-.192);
 for(let side of [-1,1]){
   let jet=u=>v(-25.71-u*(accent===red?52:33),-4-u*5+sin(u*8)*.49,4.78*side);
   lines.add(jet,18,u=>2.83+u*2.571,0x78deff,u=>.895*(1-u)**1.924,2.356,side*.38);
   lines.add(jet,18,u=>1.541-u,0xa3fcff,u=>1.62*(1-u)**2.87,1.297);
 }
 yield;
 return {body:pass.geometry(ship),cloth:pass.geometry(cloth,3,3.87,pass.rand(0,TAU)),lamps,lines};
}
function ship(pass,design,p,size,vel,heading,roll=0){
 const node=pass.group(),phase=pass.rand(0,TAU);
 node.scale.setScalar(size);
 pass.mesh(design.body,node);pass.mesh(design.cloth,node);
 design.lines.mesh(pass,node);
 for(let [point,r,c,a] of design.lamps)if(size>.39||r>=3.5)pass.lamp(node,point,size*r,c,a,.195);
 pass.animate(t=>{
   node.position.copy(p).addScaledVector(vel,t);
   if(size>1.29)node.position.x+=17*pass.narrow;
   node.position.y+=1.753*sin(.677*t+phase);
   node.rotation.set(-.128+.072*cos(t+phase),heading+.058*sin(.672*t+phase),roll+.08*sin(.89*t+phase),'YXZ');
 });
}
export function* sunFleet(pass){
 const rand=pass.rand;
 const flagship=yield* hull(pass,pass.alt?0x237e99:red);
 const escort=yield* hull(pass,pass.alt?red:0x1b7391);
 ship(pass,flagship,v(-43,6.41,-151),1.313,v(21,2.17,6),-.207,.071);
 ship(pass,escort,v(39,14,-68),.627,v(17,-1,8),-.362,-.118);
 ship(pass,escort,v(-115,78,-94),.589,v(13.87,1,9),-.77,.132);
 ship(pass,flagship,v(-93,-19,-91),.618,v(18,3.1,8),-.093,.073);
 ship(pass,escort,v(91,-71,-184),1.076,v(29,.76,6),-.183,.132);
 ship(pass,flagship,v(66,65,67),.495,v(15,9,7),-.31,-.07);
 yield;
 for(let j=0;j<5;j++){
   const s=rand(.279,.561),a=j*TAU/5+rand(.18,.461);
   ship(pass,j%2?flagship:escort,v(-123+131*cos(a),32+73*sin(a),-235+rand(-17,19)),s,v(rand(11,31),rand(-3,4),6),rand(-.734,.349),rand(-.261,.163));
 }
}

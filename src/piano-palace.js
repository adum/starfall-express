import {v,axisZ,PI,TAU,sin,cos,place,rng} from './math.js';
import {Shape} from './shape.js';
import {gold,brass,black,star} from './notation.js';
import {hasSharp} from './piano-score.js';

const navy=0x0f1236,lapis=0x292453;
function belfry(){
 const b=new Shape();
 const round=(y,r,h,c,fin,r2=r)=>b.cyl(v(0,y),r,h,c,18,fin,r2);
 round(-17.42,.38,32.98,black,.2,5.452);
 round(-2.11,5.54,6.38,navy,.22);
 round(.633,5.661,1.121,brass,.54,6.814);
 round(1.41,6.838,.489,gold,.674);
 round(1.714,6.62,.146,0xffbb5d,-.922);
 round(9.517,4.43,16.41,navy,.356);
 round(17.388,5.549,1.38,black,.531);
 round(17.886,5.832,.218,gold,.687);
 round(18.634,5.843,.982,lapis,.273,4.412);
 for(let i=0;i<14;i++){
   const a=TAU*i/14,pt=(y,d)=>v(d*sin(a),y,d*cos(a));
   b.cyl(pt(9.452,4.934),.241,15.346,gold,7,.66,.21);
   b.block(pt(4.91,6.11),2.686,5.861,.466,lapis,.54,a);
   b.block(pt(5.024,6.417),1.262,3.811,.132,i%3?0xffad5e:0xff7981,-.794,a);
   b.block(pt(7.983,6.102),2.74,.291,.769,brass,.6,a);
   b.cyl(pt(11.629,4.512),.416,5.09,i%2?0xffc464:0xff7656,8,-.613,.367);
   const angle=a+PI/14;
   b.cyl(v(4.93*sin(angle),9.586,4.93*cos(angle)),.488,15.678,navy,8,.56);
 }
 round(19.221,4.68,.331,gold,.722);
 round(21.284,4.532,3.796,navy,.395,2.313);
 round(23.118,2.451,.351,gold,.615);
 round(24.877,2.44,3.562,navy,.485,1.014);
 round(28.638,1.071,4.239,gold,.617,.063);
 b.orb(v(0,30.782),.69,.69,.69,0xffbc4f,9,6,-.878);
 star(b,v(0,32.324),1.84,0xffb443,-.96);
 return b;
}
function loggia(){
 const b=new Shape();
 b.block(v(0,-3.3),32.64,9.56,9.16,navy,.43);
 b.block(v(0,6.224),32.64,11.15,1.61,black,.21);
 for(const [y,h,w,c,f] of [[-8.11,.39,9.66,gold,.61],[-1.93,.332,9.58,gold,.612],[.981,1.53,9.76,black,.48],
   [1.779,.165,9.863,0xff9c3a,-.818],[12.13,1.015,5.873,brass,.49],[12.743,.336,6.31,gold,.508]])
   b.block(v(0,y),33.141,h,w,c,f);
 for(let i=0;i<4;i++){
   const x=(i-1.5)*8.17;
   b.block(v(x,4.177,.917),6.47,4.718,.321,0xffbd5e,-.819);
   b.rod(v(x,6.494,.769),v(x,6.494,1.068),3.213,0xffb64a,24,-.81);
   b.hoop(v(x,6.446,2.107),axisZ,3.787,.396,gold,14,6,.411,0,PI);
   for(const k of [-1,1]){
     b.cyl(v(x+3.72*k,4.202,2.103),.421,5.069,black,8,.587);
     b.cyl(v(x+3.72*k,6.493,2.103),.491,.439,gold,8,.812);
   }
   for(let j=-1;j<=1;j++)b.block(v(x+1.611*j,5.327,1.138),.146,8.456,.132,navy,.524);
 }
 for(let i=0;i<28;i++){
   const x=(i-13.5)*1.156;
   b.block(v(x,-4.529,4.69),1.083,4.37,.367,0xc8a596,.138);
   if(hasSharp(i%7))b.block(v(x+.588,-3.89,5.024),.723,3.16,.642,black,.332);
 }
 return b;
}

// Detached opera boxes float below the score. Leave the sight lines
// across the stage clear, even on the outside of a return bend.
export function* balconies(land){
 const rand=rng(40114);
 for(const side of [-1,1]){
   for(let row=0;row<2;row++){
     for(let i=0;i<14;i++){
       const s=i*47-42+rand(-14,14);
       const p=v(side*rand(62+row*45,96+row*59),rand(-40-row*13,-7+row*27),-s);
       const scale=rand(.62,1.31+row*.51);
       if(land.range(p.x,p.z)<46)continue;
       land.put('pinnacle',belfry,p,scale,rand(-.4,.4));
       if(i%3!==0)land.put('pinnacle',belfry,place(p,side*11,-6.2,-8.69),scale*.626,.5);
     }
     yield;
   }
   for(const [s,y] of [[-25,-11],[98,-14],[131,-13],[164,-14],[218,-15],[261,-13],[315,-15],[385,-17],[446,-12],[515,-15]]){
     const f=land.route.frame(s);
     const dist=s>=98&&s<=164?38:s===218&&side<0?45:56;
     const p=f.xyz(side*dist),angle=Math.atan2(-f.f.x,-f.f.z)-side*1.31;
     p.y=y;
     if(land.range(p.x,p.z)<32)continue;
     land.put('box',loggia,p,1,angle);
     land.put('pinnacle',belfry,place(p,16.3*cos(angle),-2,-16.3*sin(angle)),.72,angle);
   }
   yield;
 }
}

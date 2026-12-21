import {v,place,axisZ,PI,TAU,abs,sin,cos,smooth} from '../math.js';
import {Shape} from '../shape.js';
import {aisle,story,overhead,star,bulb,halo,trim,oak,cedar,brass,gold,lightGold,mahogany,peacock,ruby,jade,flame,midnight,vellum,paper,glass} from './kit.js';
import {chapters} from './halls.js';
import {candle} from './light.js';

export function seal(){
 const b=new Shape();
 b.rod(v(0,0,-.16),v(),1.02,midnight,32,.31);
 for(const r of [.91,1.02])b.hoop(v(),axisZ,r,r>1?.062:.021,gold,38,5,.472);
 // An illuminated book with a four-point star rising from the gutter.
 for(const k of [-1,1]){
   const pt=(x,y,z=.058)=>v(k*x,y,z);
   let end=pt(.038,-.285);
   for(let i=1;i<=9;i++){
     const x=i*.078,p=pt(x,-.287+.166*sin(x*4.13)+.144*x);
     b.quad(end,p,place(p,0,-.29,0),place(end,0,-.29,0),paper,-.24);
     b.bar(place(end,0,-.37,0),place(p,0,-.37,0),.047,.045,gold,.484);
     end=p;
   }
   star(b,pt(.437,.283),.092,lightGold);
   star(b,pt(.228,.555),.045,vellum);
 }
 star(b,v(0,.274,.118),.252,lightGold,4,-.892,1.55);
 return b;
}

function gateBanner(c,sigil){
 const b=new Shape();

 for(let j=0;j<8;j++){
   const a=j*.386-1.544,d=a+.386;
   const pt=(u,y)=>v(u,y,.09*cos(u*5.77));
   b.quad(pt(a,0),pt(d,0),pt(d,-8.22+abs(d)),pt(a,-8.22+abs(a)),c,.089);
 }
 for(const k of [-1,1]){
   b.block(v(k*1.392,-3.394,.091),.074,6.791,.068,gold,.446);
   b.bar(v(k*1.44,-6.686,.078),v(0,-8.102,.078),.137,.135,gold,.479);
 }
 if(sigil===1){
   for(let k=0;k<2;k++)b.hoop(v(0,-3.438,.122),v(.251,k?.794:-.711,.454),1.189,.057,gold,22,4,.52);
   b.orb(v(0,-3.451,.175),.459,.459,.459,glass,12,7,-.765);
 }else if(sigil===2){
   for(let k=0;k<6;k++){
     const a=k*PI/3;
     b.orb(v(.549*cos(a),-3.408+.549*sin(a),.13),.354,.354,.135,0xffceb9,9,5,-.285);
   }
   b.orb(v(0,-3.408,.247),.41,.41,.141,gold,9,5,-.45);
 }else b.add(seal(),v(0,-3.419,.217),1.014);
 for(const y of [-1.43,-5.69])star(b,v(0,y,.167),.281,lightGold);
 b.rod(v(-1.981,0,0),v(1.981,0,0),.118,gold,8,.581);
 b.rod(v(0,-8.03),v(0,-8.69),.072,brass,6,.475);
 b.cyl(v(0,-8.933),.287,.639,gold,8,.521,.117);
 return b;
}

function arch(r,h,c,cap){
 const b=new Shape(),center=v(0,h);
 for(const side of [-1,1]){
   const x=(r+14)*.5*side;
   b.block(v(x,h*.5,-.58),14-r,h+.069,2.424,mahogany,.208);
   b.block(v(side*(r+.477),h*.5,.74),1.56,h,2.739,oak,.289);
   for(const [dx,w,col] of [[.096,.266,brass],[.503,.377,cedar],[.975,.125,gold]]){
     b.cyl(v(side*(r+dx),h*.5,2.075),w,h,col,10,.485);
   }
   for(const y of [.361,1.211,h-.36,h+.133])
     trim(b,v(side*(r+.331),y,1.506),2.054,.406,2.324,y<1||y>h?cedar:brass);
   const p=v(side*(r+.466),h*.627,3.013);
   b.rod(place(p,0,-1.58,-1.102),place(p,0,-.76,0),.133,brass,8,.52);
   bulb(b,p,.764,flame);
   b.cyl(place(p,0,1.079,0),.863,.548,gold,10,.52,.194);
 }
 // Fill the spandrels between the arch and the continuous balcony.
 for(let j=0;j<32;j++){
   const pt=i=>v(r*cos(i*PI/32),h+r*sin(i*PI/32),.243);
   const a=pt(j),d=pt(j+1);
   const top=p=>v(p.x,cap,p.z);
   b.quad(a,d,top(d),top(a),j%2?oak:mahogany,.204);
   b.quad(a,d,place(d,0,0,-2.46),place(a,0,0,-2.46),oak,.143);
 }
 for(const k of [-1,1])b.block(v(k*(14+r)/2,(cap+h)/2,-.57),14-r,cap-h,1.997,oak,.188);
 for(const [d,w,col,z] of [[-.036,.295,gold,.928],[.387,.529,cedar,.753],[.822,.127,gold,.99],
      [1.57,.731,c,.476],[2.197,.23,brass,.322],[2.484,.194,gold,.38],[.029,.234,gold,-1.888]]){
   b.hoop(place(center,0,0,z),axisZ,r+d,w,col,44,6,.419,0,PI);
 }
 for(let j=1;j<24;j++){
   const a=PI*j/24;
   star(b,v((r+1.49)*cos(a),h+(r+1.49)*sin(a),1.238),j%2?.214:.344,lightGold,4,-.589,1.14);
 }
 trim(b,v(0,cap-.51,-.33),28.44,.794,3.619,mahogany);
 b.block(v(0,cap-.784,1.483),28.66,.174,.174,gold,.5);
 for(let i=-13;i<=13;i++)b.block(v(i,cap+.511,1.38),.084,1.291,.083,brass,.413);
 b.block(v(0,cap+1.076,1.38),28.72,.166,.16,gold,.506);
 return b;
}

function timepiece(land,gate,h){
 const b=new Shape(),r=3.511;
 b.rod(v(0,0,-.32),v(),r,midnight,48,.317);
 for(const [w,k] of [[.053,.579],[.091,.781],[.088,.989],[.207,1.055]]){
   b.hoop(v(),axisZ,r*k,w,k>1?brass:gold,54,6,.513);
 }
 for(let i=0;i<60;i++){
   const point=d=>v(d*sin(TAU*i/60),d*cos(TAU*i/60),.111);
   const full=i%5===0;
   b.rod(point(full?2.282:2.938),point(3.257),full?.09:.04,lightGold,6,-.484);
   if(full)star(b,point(1.862),.169,glass);
 }
 for(const sign of [-1,1]){
   for(let i=0;i<3;i++){
     const pt=j=>v(sign*(3.66+i*1.21+j*.84),-.21+j*2.189,.096);
     b.bar(pt(0),pt(1),.19,.17,brass,.56);
   }
 }
 const cast=land.cast;
 const hand=()=>{
   const b=new Shape();
   b.rod(v(0,-.453),v(0,2.359),.083,gold,8,.51);
   star(b,v(0,2.302,.01),.201,lightGold,4,-.381,2.928);
   b.rod(v(0,0,-.09),v(0,0,.16),.242,glass,12,-.635);
   return b;
 };
 const needles=cast.piece(hand,2,false);
 const face=gate.at(0,h,2.701);
 land.put('clock',()=>b,face,1,gate.yaw);
 halo(land,gate.s,gate.at(0,h,3.15),11.7,glass,.47);
 cast.callbacks.push(({s,age,wave})=>{
   if(s<gate.s-129||s>gate.s+23)return;
   const ticks=age*1.187+TAU*smooth(0,1.273,wave);
   cast.stamp(needles,null,gate.at(0,h,2.877),gate.yaw,1,0,-ticks);
   cast.stamp(needles,null,gate.at(0,h,3.141),gate.yaw,.693,0,-ticks/12-.711);
 });
}

export function doorAngle(s){
 return 1.473*smooth(-75,-29,s)*smooth(67,35,s);
}

function doors(land){
 const gate=aisle(land,0),cast=land.cast;
 const parts=[];
 for(const k of [-1,1]){
   const b=new Shape();
   const p=(x,y,z=0)=>v(-k*x,y,z);
   b.block(p(4,9.5),7.994,19,.783,0x143948,.272);
   b.block(p(4,9.5,.413),7.339,18.283,.112,peacock,.28);
   for(const inset of [.267,.579,.865]){
     const r=inset<.3?.121:.054;
     for(const x of [inset,8-inset])
       b.rod(p(x,inset,.498),p(x,19-inset,.498),r,gold,7,.632);
     for(const y of [inset,19-inset])
       b.rod(p(inset,y,.498),p(8-inset,y,.498),r,gold,7,.632);
   }
   for(const y of [1.849,17.151]){
     for(const x of [1.68,6.32])star(b,p(x,y,.537),.566,gold,4,-.362);
     b.block(p(4,y,.46),3.633,.097,.11,gold,.421);
   }
   b.add(seal(),p(4,10.22,.533),2.482);
   for(const y of [4.426,15.283])star(b,p(4,y,.533),.906,lightGold,8,-.367);
   b.cyl(p(0,9.5),.439,19.46,oak,12,.265);
   for(const y of [1,2,6.2,13.8,17,18])b.cyl(p(0,y),.504,.223,gold,12,.619);
   parts.push([k,cast.piece(b,1,false)]);
 }
 cast.callbacks.push(({s})=>{
   if(s>46||s< -208)return;
   for(const [k,part] of parts)
     cast.stamp(part,null,gate.at(k*8),gate.yaw-k*doorAngle(s));
 });
}

export function* gateways(land){
 const colors=[peacock,ruby,midnight,jade,0x602762,peacock];
 for(let i=0;i<chapters.length;i++){
   const g=aisle(land,chapters[i]),outer=i===0||i===5;
   const r=[10.086,7.783,8.349,9.14,7.266,10.05][i];
   const h=[11.471,7.247,8.458,9.876,7.183,11.601][i];
   const cap=outer?2.47*story:story*2;
   const b=arch(r,h,colors[i],cap);
   if(i===2)timepiece(land,g,h+r+1.668);
   else if(i===0||i===4||i===5)b.add(seal(),v(0,h+r+1.501,2.873),i===4?2.016:3.43);
   else land.rose(g,0,h+r+1.69,2.861,i===3?2.75:2.51,i===3?0xff779b:flame,.4);
   for(const k of [-1,1]){
     const x=k*(r+1.847);
     b.add(gateBanner(colors[i],i===2?1:i===3?2:0),v(x,h+9.177,2.672),1.097);
     const p=g.at(k*(r+.466),h*.627,3.013);
     candle(land,g.s,p,flame,12,.899);
     halo(land,g.s,p,9.47,flame,.524);
     const w=13.67-r-1.578;
     if(w>2.16)land.shelve(g.at(k*(13.747-w*.5),0,.792),g.yaw,w,h+.342);
   }
   const body=overhead(b.geometry());
   land.props.put(body,g.p,1,g.yaw);
   for(let k=-1;k<=1;k++){
     for(let l=0;l<2;l++){
       if(!k&&outer&&l===0){
         land.rose(g,0,cap+story*.585,.608,4.376,glass);
       }else land.shelve(g.at(k*9.25,cap+story*l,.302),g.yaw,9.317);
     }
   }
   yield;
 }
 doors(land);
}

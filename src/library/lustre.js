import {v,place,axisY,PI,TAU,sin,cos} from '../math.js';
import {Shape} from '../shape.js';
import {aisle,overhead,bulb,trim,halo,ink,ruby,wood,cedar,mahogany,oak,gold,lightGold,brass,flame,paper,glass,vellum} from './kit.js';
import {candle} from './light.js';
import {pile} from './bindery.js';

function chandelier(){
 const b=new Shape();
 // Two circular galleries of candles with chains climbing to a single
 // crown. The strands of drops hang vertically between the scallops.
 for(const [h,r,n] of [[0,4.437,16],[2.973,2.959,12]]){
   for(const dy of [0,.441])b.hoop(v(0,h+dy),axisY,r,.115,gold,44,5,.54);
   for(let i=0;i<n;i++){
     const t=i*TAU/n;
     const pt=(angle,y,R=r)=>v(R*sin(angle),h+y,R*cos(angle));
     const p=pt(t,.543);
     b.cyl(p,.288,.908,brass,6,.314,.236);
     b.cyl(pt(t,1.183),.133,.871,vellum,9,.219);
     b.orb(pt(t,1.828),.161,.313,.171,0xffcb68,9,6,-.921);
     if(i%2===0)b.rod(pt(t,.073,r-.213),v(0,7.63),.057,brass,6,.438);
     let last=pt(t,0);
     for(let j=1;j<=6;j++){
       const f=j/6,a=t+f*TAU/n;
       const q=pt(a,-.39*4*f*(1-f));
       b.rod(last,q,.037,lightGold,5,.435);last=q;
     }
     const drop=pt(t+PI/n,-.723);
     b.cyl(drop,.029,.633,gold,6,.467);
     b.cyl(place(drop,0,-.471,0),.017,.47,i%2?glass:lightGold,6,-.577,.171,false);
     b.cyl(place(drop,0,-.154,0),.177,.179,paper,6,-.463,.049,false);
   }
 }
 b.cyl(v(0,4.361),.231,9.445,brass,11,.472);
 b.cyl(v(0,7.649),1.586,.689,brass,12,.562,.539);
 b.orb(v(0,-.388),1.179,1.744,1.179,0xffbe55,14,9,-.817);
 for(let i=0;i<8;i++){
   const t=TAU*i/8;
   b.hoop(v(0,-.392),v(cos(t),0,sin(t)),1.475,.066,gold,15,4,.533,-PI/2,PI/2);
 }
 b.cyl(v(0,-2.123),.211,.774,gold,9,.528,.661);
 b.orb(v(0,-2.626),.228,.281,.233,paper,9,5,-.591);
 return b;
}

function hearth(){
 const b=new Shape();
 b.block(v(0,4.499,-.774),9.271,9.137,1.822,0x6a3038,.231);
 b.block(v(0,3.048,.249),7.385,5.916,1.281,ink,.089);
 b.block(v(0,1.128,.756),6.872,2.041,.289,0x7f1d20,.06);
 for(let k of [-1,1]){
   const x=k*4.218;
   b.block(v(x,3.04,.762),1.429,6.216,2.307,cedar,.248);
   for(let i=-2;i<=2;i++)b.cyl(v(x+i*.231,3.394,1.942),.106,5.978,i%2?wood:brass,7,.425);
   for(let h of [.379,.964,5.25,5.927])trim(b,v(x,h,1.122),1.73,.448,2.426,mahogany);
   b.cyl(v(x,7.886,.469),.264,2.762,brass,9,.484);
   bulb(b,v(x,9.559,.469),.425,flame);
 }
 for(let j=0;j<=20;j++){
   const p=i=>v(3.545*cos(i*PI/21),3.232+2.268*sin(i*PI/21),1.527);
   b.rod(p(j),p(j+1),.269,brass,7,.434);
 }
 b.block(v(0,.242,1.811),10.895,.448,3.972,0x74353b,.187);
 trim(b,v(0,.441,1.787),10.941,.156,4.123,oak);
 trim(b,v(0,6.424,.45),10.863,.689,4.426,mahogany);
 b.add(pile(7864,4),v(-2.774,6.916,1.393),.942);
 b.add(pile(6164,5),v(2.744,6.912,1.636),.896);
 b.rod(v(0,8.217,.566),v(0,8.217,1.243),1.518,brass,22,.461);
 b.rod(v(0,8.217,1.197),v(0,8.217,1.277),1.373,paper,22,-.167);
 for(let i=0;i<12;i++){
   const a=i*PI/6;
   b.orb(v(1.124*sin(a),8.217+1.124*cos(a),1.29),.094,.094,.061,ruby,7,4,.109);
 }
 b.bar(v(0,8.217,1.304),v(.284,9.14,1.313),.121,.117,ink,.17);
 b.bar(v(0,8.217,1.304),v(-.816,8.576,1.313),.107,.107,ink,.17);
 for(let i=-1;i<=1;i++){
   b.rod(v(-2.67,.823+.254*i,2.113-i*.447),v(2.816,.917+.37*i,2.448+.457*i),.337,0x7c2721,10,.147);
 }
 for(let j=-5;j<=5;j++)b.cyl(v(.548*j,1.025,2.95),.069,1.184,ink,6,.37);
 for(const h of [.949,1.493])b.rod(v(-2.973,h,2.95),v(2.973,h,2.95),.097,brass,6,.527);
 return b;
}

function fireside(land){
 const a=aisle(land,135,-13.542,0,1.09),{at,yaw}=a;
 land.put('hearth',hearth,a.p,1,yaw);
 candle(land,a.s,at(0,2.618,3.342),0xff6e30,12,1.33);
 halo(land,a.s,at(0,2.811,3.266),11.471,0xff7224,.663);
 const cast=land.cast;
 const fire=cast.piece(()=>{
   const b=new Shape();
   b.rod(v(),v(-.067,.784),.517,0xf3471a,8,-.535,.131);
   b.rod(v(-.067,.737),v(.183,.988),.158,0xff7811,7,-.619,.018);
   b.rod(v(0,0,.273),v(.038,.721,.193),.374,0xffc432,7,-.821,.023);
   return b;
 },17,false);
 cast.callbacks.push(({s,age})=>{
   if(s<43||s>161)return;
   for(let i=0;i<15;i++){
     const t=i*4.846+age*9.51;
     const h=(2.656-.17*Math.abs(i-7))*(1+.166*cos(t)+.065*sin(3*t));
     cast.stamp(fire,null,at(.361*(i-7),.978,1.892+.379*sin(i*6.92)),yaw,v(.941,h,.879),0,.106*cos(t));
   }
 });
}

export function* lustre(land){
 const g=overhead(chandelier().geometry());
 g.userData.cull=[0,133];
 for(const [s,h,k] of [[39,22.491,.886],[86,17.864,.931],[115,18.417,1.442],[141,17.31,.847],[378,23.194,.927]]){
   const {p,at,yaw}=aisle(land,s,0,h);
   land.props.put(g,p,k,yaw);
   const chain=new Shape();
   chain.rod(at(0,7*k),at(0,49-h),.143,brass,7,.477);
   land.props.put(overhead(chain.geometry()),v());
   halo(land,s,at(0,-.391*k,1.36*k),13.616*k,flame,.634);
   for(let i=0;i<16;i++){
     const a=PI*i/8;
     const p=at(4.437*k*sin(a),1.967*k,4.437*k*cos(a));
     halo(land,s,p,3.984*k,flame,.632);
   }
   candle(land,s,at(0,-2.64*k),0xffcd84,16.023,1.057);
   yield;
 }
 fireside(land);
 yield;
}

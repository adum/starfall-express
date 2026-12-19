import {v,TAU,axisY,cos,sin,place,hash} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,pose,lathe} from '../form.js';
import {coat,trim} from '../palette.js';
import {marine,ocean,ink,pearl,gold,lemon,ice,aqua,coral} from '../kit.js';
import {tailor,child} from '../tailor.js';

const at=(r,a,y)=>v(r*sin(a),y,r*cos(a));
const rail=.997;
function globe(){
 const b=new Shape();
 lathe(b,v(),[[.048,1.283],[.572,1.307,aqua,.127],[1.065,1.187,aqua,.149],
   [1.536,.966,aqua,.159],[1.87,.68,aqua,.146],[2.04,.341,aqua,.138],
   [2.11,.03,aqua,.127]],22);
 return b;
}
function island(){
 const b=new Shape();
 lathe(b,v(),[
   [-.407,.736],[-.181,1.363,coat],[-.112,1.462,trim,-.497],
   [-.032,1.418,marine],[.046,1.419,gold],[.119,1.272,coat],[.141,.014,ocean]
 ],19);
 b.hoop(v(0,.332),axisY,rail,.043,gold,26,4,.541);
 for(let i=0;i<9;i++){
   const p=at(rail,i*TAU/9,.236);
   b.cyl(p,.042,.211,pearl,5,.48);
 }
 return b;
}
function skyline(glowing){
 const b=new Shape();
 const n=glowing?7:6;
 for(let i=0;i<n;i++){
   const p=at(i?.587:0,(i-1)*TAU/(n-1)+.149,.141);
   const h=i?.394+hash(i,83)*.799:1.466;
   if(glowing){
     const k=pose(p,TAU*i/7,0,i?-.211:0);
     const a=v().applyMatrix4(k),z=v(0,h*.663).applyMatrix4(k);
     b.rod(a,z,.123,coat,5,.51,.236,false);
     b.rod(z,v(0,h).applyMatrix4(k),.237,trim,5,1,0,false);
     b.cyl(place(z,0,.023,0),.247,.054,ice,6,-.863);
   }else{
     const radius=i?.168:.221;
     b.cyl(place(p,0,h*.5,0),radius,h,i%2?pearl:coat,8,.481);
     for(let j=0;j<3;j++){
       const y=h*(.303+.257*j);
       b.cyl(place(p,0,y,0),radius+.019,h*.092,i%2?ocean:trim,8,i%2?.437:-.819);
     }
     b.cyl(place(p,0,h,0),radius*1.224,.061,gold,8,.652);
     b.orb(place(p,0,h+.031,0),radius,radius*.773,radius,trim,8,4,-.639);
   }
 }
 b.rod(v(0,1.603),v(0,1.931),.033,gold,6,.51);
 b.orb(v(0,1.906),.093,.096,.092,lemon,7,4,-.911);
 return b;
}

function shuttle(){
 const b=new Shape();
 for(let i=0;i<4;i++){
   const a=-i*.518;
   const p=at(rail,a,.512);
   b.block(p,.461,.254,.233,i?pearl:coral,.521,a);
   b.block(place(p,0,.113,0),.454,.082,.229,i?coral:trim,.381,a);
   b.block(place(p,0,.016,0),.352,.114,.251,ink,.325,a);
   for(const j of both)b.block(at(rail+.133,a+j*.096,.534),.12,.067,.027,lemon,-.868,a);
   if(i)continue;
   const tip=place(p,.193,.009,.004);
   b.orb(tip,.14,.139,.138,coral,8,4,-.782);
   b.orb(place(tip,.116,0,0),.048,.064,.072,lemon,6,3,-.957);
 }
 return b;
}

// Under every shell is a different miniature skyline. The viaduct and
// its four-car shuttle share a common radius and tilt with their host.
export function microcosms(station,count){
 const {outfit,glass,embroidery}=tailor(station,count);
 const jar=glass(globe()),deck=outfit(island());
 const city=[false,true].map(i=>embroidery(skyline(i)));
 const metro=embroidery(shuttle());
 return (m,k,style,hello,colors)=>{
   deck(m,colors);jar(m);
   city[style%2](m,colors);
   const angle=1.321*k+hello*.236;
   metro(child(m,v(),angle),colors);
 };
}

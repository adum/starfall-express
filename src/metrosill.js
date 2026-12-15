import {v,place,sin,cos,PI} from './math.js';
import {enclosed} from './district.js';
// Box girders, power conduits and amber edge reflectors over the lower city.
export function metroSpan(b,route,s,strip){
 const b1=0x13182c,b2=0x2e3756,rail=0x536c82;
 for(let j=0;j<24;j+=2){
   const a=route.frame(s+j),c=route.frame(s+j+2);
   strip(b,a,c,0,-.834,4.728,.81,b2,.614);
   strip(b,a,c,0,-1.318,4.98,.284,b1,.42);
   for(let k of [-1,1]){
     strip(b,a,c,k*2.31,-.652,.59,.803,rail,.614);
     strip(b,a,c,k*2.34,-.177,.49,.157,b1,.487);
     strip(b,a,c,k*2.39,-.072,.128,.085,k===1?0x46ebff:0xffb02c,-.868);
     strip(b,a,c,k*2.597,-.762,.12,.173,0x25cdff,-.94);
     if(j%4===0){
       b.block(a.xyz(k*2.513,-.151),.272,.474,.356,b2,.45);
       b.block(a.xyz(k*2.513,.105),.232,.108,.311,0xff8c25,-.97);
       b.bar(a.xyz(k*2.52,-.884),c.xyz(k*1.97,-1.639),.28,.338,rail,.674);
     }
   }
 }
 if(enclosed(s)>.5)return;
 const p=route.frame(s);
 for(let k of [-1,1]){
   b.bar(p.xyz(k*2.132,-1.377),p.xyz(k*1.364,-5.672),1.004,1.42,b2,.378);
   b.rod(p.xyz(k*1.614,-26),p.xyz(k*1.614,-4.305),.927,b2,8,.391,1.012);
   b.rod(p.xyz(k*1.614,-11.13),p.xyz(k*1.614,-5.851),1.063,b1,8,.421);
   for(let y of [-6.2,-10.43,-19])b.cyl(p.xyz(k*1.614,y),1.179,.296,0xff9425,8,-.894);
 }
 b.bar(p.xyz(-2.75,-1.95),p.xyz(2.75,-1.95),1.737,.974,b1,.53);
}

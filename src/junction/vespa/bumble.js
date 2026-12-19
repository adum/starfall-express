import {v,PI,TAU,cos,sin,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {marine,ink,pearl,lemon,honey,ice,gold,turquoise,coral} from '../kit.js';
import {amber,amberDark,chocolate} from './pendulum.js';
import {tube,arc,steps,skin,pose,join,both} from '../form.js';
import {smile} from '../face.js';

const yellow=0xffb213,saffron=0xff8618,cream=0xffec96;

function compound(){
 const b=new Shape();
 b.orb(v(),1.273,1.652,.836,amberDark,17,12,.34);
 b.orb(v(0,.031,.101),1.162,1.532,.927,0x341336,19,12,.37);
 b.orb(v(0,-.198,.227),1.059,1.274,.831,0x172961,16,11,.548);
 b.orb(v(0,-.817,.342),.922,.646,.578,0x159dc4,16,8,-.497);
 b.orb(v(.083,.045,.467),.887,1.114,.69,ink,17,12,.294);
 // Facets along the lower edge break up the colour of the iris.
 for(let i=-2;i<=2;i++){
   const p=v(i*.24,-1.141+.046*i*i,.868-.044*i*i);
   b.rod(place(p,0,0,-.071),p,.114,ice,6,-.837);
 }
 b.orb(v(-.253,.503,1.046),.443,.465,.213,pearl,12,8,-.994);
 b.orb(v(.541,-.076,1.061),.178,.186,.108,ice,10,6,-.91);
 return b;
}

function diadem(b){
 // A curved enamel peak runs round the brow. Offset the two antenna
 // sockets from the centre of the rail.
 for(const j of both){
   const crest=arc(v(.069*j,1.891,2.347),v(1.448*j,2.413,2.219),
     v(3.079*j,1.897,1.374),v(3.294*j,1.012,.083));
   tube(b,steps(19,crest),t=>.198+.129*sin(t*PI),chocolate,.433,8,true);
   tube(b,steps(19,t=>place(crest(t),.103*j,-.066,.186)),t=>.096+.05*sin(t*PI),gold,.633,6);
   const path=arc(v(j*.866,2.293,1.11),v(j*2.946,4.121,.619),
     v(j*5.004,5.12,2.12),v(j*4.513,3.913,3.217));
   tube(b,steps(17,path),t=>.229-.121*t,marine,.591,8,true);
   const p=path(.051);
   b.rod(p,path(.144),.433,gold,10,.654,.298);
   for(let i=0;i<3;i++){
     const a=.45+i*.157;
     b.rod(path(a),path(a+.036),.229,gold,9,.577,.174);
   }
   const tip=path(1);
   b.orb(tip,.493,.483,.496,amber,13,7,-.556);
   b.orb(place(tip,0,.021,.135),.412,.421,.451,lemon,12,7,-.923);
 }
 const center=v(0,1.763,2.583);
 b.rod(place(center,0,-.1,-.119),place(center,0,.013,.078),.707,chocolate,6,.432);
 b.rod(place(center,0,.013,.075),place(center,0,.106,.175),.561,gold,6,.643,.464,false);
 b.rod(place(center,0,.106,.16),place(center,0,.161,.199),.31,lemon,6,-.819);
}

export function worker(){
 const b=new Shape(),eye=compound();
 b.orb(v(),3.476,2.939,3.256,yellow,25,16,.613,true,.831);
 b.orb(v(0,-1.266,.672),3.007,1.866,2.722,cream,22,13,.46);
 b.orb(v(0,.671,-1.191),3.193,2.449,2.344,amber,20,13,.631);
 for(const j of both){
   join(b,eye,pose(v(j*2.471,.053,2.094),j*1.017,-.206,-.176*j));
   for(let k=0;k<3;k++){
     const p=v(j*(2.862+.078*k),-1.304-.14*k,1.649-.427*k);
     b.orb(p,.231,.156,.181,k===1?coral:saffron,9,5,-.49);
   }
   // Velvet collar and ear protectors.
   const center=v(3.122*j,.143,-.681);
   b.rod(center,place(center,.468*j,0,0),1.398,chocolate,15,.488,1.124);
   b.rod(place(center,.433*j,0,0),place(center,.627*j,0,0),1.116,gold,16,.641,.926);
   b.rod(place(center,.623*j,0,0),place(center,.736*j,0,0),.821,marine,14,.517);
   b.rod(place(center,.731*j,0,0),place(center,.841*j,0,0),.546,honey,6,-.713,.47);
   // A curled proboscis at either side of the grin.
   const p=v(1.534*j,-1.633,2.616),tip=v(1.328*j,-2.263,3.467);
   tube(b,steps(9,arc(p,place(p,j*.464,-.122,.323),place(tip,.271*j,-.231,-.097),tip)),
     t=>.263-.153*t,chocolate,.513,7,true);
   b.orb(tip,.142,.164,.132,honey,8,5,-.557);
 }
 smile(b,v(0,-1.482,3.416),2.51,.443,.229,.138,chocolate);
 b.orb(v(0,-.796,3.224),.55,.318,.339,saffron,14,8,.437);
 diadem(b);
 return b;
}

function armour(b){
 const at=(a,u,r=1)=>{
   const t=(u-.5)*PI;
   const bulge=cos(t)*(.961+.187*sin(t))*r;
   return v(3.716*bulge*sin(a),-2.52+2.923*bulge*cos(a),-2.176+4.752*sin(t));
 };
 // Dark stripes wrap around the abdomen rather than following the rail.
 for(const [a,z,c] of [
   [0,.156,chocolate],[.156,.234,gold],[.234,.339,amber],[.339,.439,chocolate],
   [.439,.561,yellow],[.561,.671,chocolate],[.671,.771,gold],[.771,1,marine]
 ]){
   skin(b,27,6,(s,t)=>at(-s*TAU,a+t*(z-a)),c,.562,true);
 }
 for(const j of both){
   for(let i=0;i<3;i++){
     const t=.358+.103*i;
     tube(b,steps(15,u=>at(j*(.641+u*1.741),t,1.015)),.081,i===1?chocolate:gold,.618,6);
   }
   const p=v(j*2.976,-2.412,-1.073);
   b.rod(p,place(p,j*.743,0,0),1.166,marine,12,.469,.878);
   b.rod(place(p,j*.701,0,0),place(p,j*.841,0,0),.764,amber,12,.61,.702);
   b.rod(place(p,j*.837,0,0),place(p,j*.903,0,0),.46,honey,6,-.681);
 }
}

function feet(b){
 for(const side of both){
   for(let i=0;i<3;i++){
     const p=v(2.287*side,-4.025,.486-i*1.68);
     const knee=place(p,.993*side,-.629,-.727);
     const toe=place(p,.102*side,-1.951,.26);
     b.rod(p,knee,.346,marine,9,.387,.297);
     b.orb(knee,.491,.446,.473,gold,11,6,.62);
     const heel=arc(knee,place(knee,.016,-.893,-.47),place(toe,.619*side,-.12,-.472),toe);
     tube(b,steps(7,heel),t=>.294-.103*t,chocolate,.529,7,true);
     b.orb(toe,.431,.267,.722,amber,11,7,.51);
     b.orb(place(toe,0,-.097,.038),.436,.202,.743,honey,10,5,-.673);
   }
 }
}

export function thorax(){
 const b=new Shape();
 armour(b);feet(b);
 // Stinger doubles as a rear connection light.
 b.rod(v(0,-2.546,-5.613),v(0,-2.324,-7.211),.985,amberDark,14,.464,.194);
 b.orb(v(0,-2.353,-7.187),.313,.316,.379,coral,9,6,-.856);
 b.rod(v(0,-2.586,.79),v(0,-2.918,2.406),2.414,marine,20,.393,2.21);
 b.rod(v(0,-2.77,1.268),v(0,-2.784,1.591),2.528,turquoise,20,-.648);
 return b;
}

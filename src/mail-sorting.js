import {T,v,axisX,axisY,axisZ,dir,cross,lerp,place,turn,sin,cos,sqrt,TAU,PI,min,max,abs,floor,ceil,clamp,mix,smooth,windowed,rng,hash,tint,blend,mod} from './math.js';
import {Shape} from './shape.js';
import {bay,edge,end,aisle,span,clockZ,overpass,world,loc,archAt,black,deep,iron,green,leaf,sea,gold,gilt,bronze,brass,copper,rust,red,wine,terra,brick,clay,sand,honey,cream,chalk,soot,stone,slate,navy,blue,sky,cyan,light,shine,lemon,fire} from './meridian-base.js';
import {bridgeTop as top} from './mail-train.js';
import {endTruss,ironPillar,girder,wheelArch} from './steel.js';
import {gear} from './timepiece.js';

function stanchion(){
 const b=new Shape();b.add(ironPillar(),v(),.787);
 for(let s of [-1,1]){
   b.rod(v(s*1.1,1.2,0),v(s*1.1,9.599,0),.167,copper,8,.497);
   b.rod(v(s*1.1,1.2,1.17),v(s*1.1,9.599,1.17),.116,gold,8,.467);
   b.rod(v(s*1.1,1.3,1.17),v(0,1.3,1.17),.115,gold,8,.455);
   for(let j=0;j<=4;j++)b.cyl(v(1.099*s,2.067+j*1.773,0),.237,.198,brass,10,.513);
   girder(b,v(s*.637,6.438,0),v(s*4.737,10.64,0),.58,.751,green,deep,axisZ,brass);
   girder(b,v(0,6.448,s*.26),v(0,10.522,s*3.099),.531,.687,green,deep,axisX,brass);
   for(let n=1;n<4;n++)b.bar(v(n*s,7.02+n),v(n*s,10.742),.129,.156,leaf,.354);
   b.block(v(0,10.143,s*2.416),2.435,.316,1.571,brass,.513);
 }
 b.block(v(0,9.897),1.912,.653,6.088,green,.41);
 b.block(v(0,10.329),2.477,.164,6.896,deep,.444);
 b.hoop(v(0,7.31,1.24),axisZ,1.07,.129,brass,20,6,.475);
 b.rod(v(0,7.31,.559),v(0,7.31,1.32),.931,deep,16,.574);
 b.rod(v(0,7.31,1.247),v(0,7.31,1.463),.731,gold,16,.551);
 b.rod(v(0,7.31,1.449),v(0,7.31,1.558),.521,lemon,14,-.864);
 return b;
}
function bridge(){
 const b=new Shape();
 b.block(v(0,top-.689),117,.491,6.681,iron,.364);
 for(let k of [-1,1]){
   b.block(v(0,top-.163,k*1.089),117,.327,.177,stone,.517);
   b.block(v(0,top-.054,k*1.089),117,.114,.275,soot,.471);
   b.block(v(0,top-.438,k*3.263),117,.412,.351,bronze,.473);
   endTruss(b,-29.32,11.912,-3.055*k,58.64,2.51,14,true);
   b.block(v(0,10.499,k*3.082),117,.114,.841,gold,.526);
   for(let j=0;j<=28;j++){
     let x=mix(-29.32,29.32,j/28);
     b.block(v(x,11.921,3.254*k),.279,2.974,.179,j%2?leaf:green,.44);
     for(let y of [10.745,13.137])b.block(v(x,y,3.335*k),.541,.655,.296,leaf,.33);
     b.block(v(x,top+.022,3.187*k),.094,1.082,.108,iron,.4);
   }
   b.block(v(0,top+.531,3.187*k),59,.114,.128,brass,.47);
   b.block(v(0,top+.027,3.187*k),59,.064,.071,green,.39);
 }
 for(let j=0;j<96;j++)b.block(v(-58.915+1.24*j,top-.406,0),.327,.159,4.228,rust);
 for(let j=0;j<=28;j++){
   let x=mix(-29.32,29.32,j/28);
   for(let y of [10.735,13.154])for(let s of [-1,1])b.rod(v(x,y+s*.135,3.463),v(x,y+s*.135,3.567),.089,gold,6,.493);
   b.bar(v(x,10.738,-3.042),v(x,10.738,3.057),.252,.355,green,.374);
   if(j%2===0){
     let p=v(x,9.954,.745);
     b.cyl(place(p,0,.433,0),.473,.232,brass,10,.563,.297);
     b.orb(p,.376,.437,.376,shine,10,4,-1);
     b.cyl(place(p,0,-.378,0),.129,.154,green,8,.41,.284);
     b.block(v(x,12.012,3.316),.517,2.535,.344,iron,.417);
     b.bar(v(x,10.688,-3.117),v(x+2.092,13.113,3.124),.235,.21,brass,.431);
     b.bar(v(x,10.688,3.117),v(x+2.092,13.113,-3.124),.235,.21,brass,.431);
   }
 }
 for(let z of [-.114,-.728,-1.351]){
   b.rod(v(-31.09,10.368,z),v(31.09,10.368,z),.158,z===-.728?brass:copper,8,.47);
 }
 b.block(v(0,11.935,3.613),17.876,2.625,.553,green,.436);
 b.block(v(0,11.935,3.915),17.741,2.524,.142,brass,.452);
 for(const k of [-1,1]){
   for(let i=1;i<5;i++)b.bar(v(8.55*k,10.65+.536*i,3.793),v(k*(9.917+.64*i),10.954+.673*i,3.738),.117,.163,gold,.42,axisZ);
   for(let p=0;p<13;p++)b.block(v(k*p*.681,13.268,4.011),.121,.143,.139,lemon,-.897);
 }
 return b;
}
function signalBox(){
 // A pair of brick pneumatic mail sorting houses with stepped parapets, an
 // enclosed departure track, a sorting balcony and two cupolas.
 const b=new Shape();
 b.block(v(0,16.918,-4.684),34.2,8.236,1.032,brick);
 b.block(v(0,16.918,4.684),34.2,8.236,1.032,terra);
 b.block(v(0,21.165),34.332,.942,10.497,leaf,.31);
 for(let y of [14.41,18.585,20.956])b.block(v(0,y,5.206),34.524,.314,.628,sand,.284);
 for(let j=0;j<12;j++){
   const x=-15.508+2.803*j;
   b.block(v(x,16.697,5.267),1.833,3.175,.145,deep,.241);
   b.block(v(x,16.654,5.367),1.435,2.794,.148,light,-.705);
   b.block(v(x,16.646,5.489),.142,2.87,.141,green,.413);
   b.block(v(x,17.193,5.493),1.473,.132,.156,green,.466);
   b.block(v(x,15.085,5.534),2.174,.313,.486,cream,.457);
   b.block(v(x,19.657,5.383),1.797,1.176,.451,rust,.34);
   if(j%2===0)b.block(v(x-1.35,16.991,5.183),.681,8.151,.717,brick,.31);
 }
 b.block(v(-16.456,17.56,4.322),1.375,9.897,3.397,clay);
 b.block(v(-16.456,17.56,-4.322),1.375,9.897,3.397,clay);
 for(let z of [4.217,-4.217]){
   for(let j=0;j<6;j++)b.block(v(-16.513,13.147+1.533*j,z),1.602,.324,3.643,sand);
 }
 for(let [x,h] of [[-14.34,3.9],[-8.136,2.024]]){
   // Glass cab of a switch tower.
   b.cyl(v(x,21.648,3.382),2.682,1.007,green,8,.316);
   b.cyl(v(x,22.683,3.382),2.069,1.891,light,8,-.66);
   for(let i=0;i<8;i++)b.cyl(v(x+2.046*cos(TAU*i/8),22.931,3.382+2.046*sin(TAU*i/8)),.133,2.438,iron,6,.381);
   b.cyl(v(x,23.711,3.382),2.469,.347,gold,8,.463);
   b.cyl(v(x,23.837+h*.5,3.382),2.887,h,leaf,8,.38,.31,false);
   b.orb(v(x,23.97+h,3.382),.477,.511,.477,brass,8,5,.536);
 }
 return b;
}
export function* mailSorting(land){
 let d=overpass;
 land.put('air mail',bridge,world(0,0,d));
 land.painter.type('shop4',world(0,11.933,d-4.024),17.478,2.391);
 yield;
 for(let k of [-1,1]){
   land.put('stanchion',stanchion,world(k*14.264,0,d));
   land.sconces(world(k*14.264,7.32,d-1.67),light,5.6,.86);
   let p=world(k*41.382,0,d);
   land.put('mail station',signalBox,p,v(k,1,1));
   const a=land.actor('turn wheel',()=>gear(1.77,24,brass,bronze,6,.228),world(k*14.374,11.941,d-3.724));
   const b=land.actor('cog',()=>gear(.885,12,gold,bronze,6,.207),world(k*17.029,11.941,d-3.724));
   land.updaters.push(({age})=>{a.rotation.z=k*age*1.073;b.rotation.z=-2*a.rotation.z+PI/12});
 }
 for(let i=0;i<15;i++)land.sconces(world(mix(-29.32,29.32,i/14),9.933,d-.781),light,3.972,.672);
 yield;
}


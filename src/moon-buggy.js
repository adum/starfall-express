import {v,axisX,sin,cos,PI,TAU} from './math.js';
import {Shape} from './shape.js';
import {white,frost,slate,steel,graphite,ink,glass,orange,yellow,cyan,teal,ice,casing,badge,port,
 sides} from './moon-kit.js';
import {driver} from './moon-suit.js';

export const radius=.839,wheelbase=2.363,width=1.82;
export function tyre(){
 const b=new Shape();
 b.rod(v(-.41),v(.41),.787,0x202436,14,.247);
 for(let j=0;j<13;j++){
   const a=j*TAU/13;
   b.box(v(0,.799*cos(a),.799*sin(a)),v(.437),v(0,.041*cos(a),.041*sin(a)),
     v(0,-.119*sin(a),.119*cos(a)),j%3?0x373e52:slate,.319);
 }
 for(let j of sides){
   b.rod(v(.397*j),v(.463*j),.556,frost,12,.591,.536);
   b.rod(v(.451*j),v(.531*j),.429,graphite,10,.57);
   b.rod(v(.51*j),v(.574*j),.243,orange,8,.588);
   for(let k=0;k<4;k++){
     const a=k*PI/2;
     b.bar(v(.546*j,.21*cos(a),.21*sin(a)),v(.546*j,.47*cos(a),.47*sin(a)),
       .116,.092,white,.56,axisX);
   }
 }
 return b;
}
function chassis(color){
 const b=new Shape();
 casing(b,v(0,1.083),2.879,.887,6.113,.437,graphite);
 casing(b,v(0,1.621),3.272,.482,6.491,.498,color);
 for(let s of sides){
   const x=s*1.143;
   b.block(v(x,1.341,3.044),.622,.647,.641,steel,.526);
   b.block(v(x,1.413,3.379),.427,.336,.137,ice,-.989);
   b.block(v(x,1.416,-3.166),.498,.275,.249,0xff3431,-.976);
   b.block(v(s*1.677,1.818),1.097,.172,6.423,white,.577);
   b.block(v(s*2.193,1.798),.11,.187,5.986,orange,.459);
 }
 for(let j=-2;j<=2;j++)b.block(v(.297*j,1.181,3.153),.164,.376,.123,frost,.577);
 return b;
}
export function openCar(){
 const b=chassis(yellow);
 casing(b,v(0,2.016,2.737),2.74,.484,.864,.186,white);
 casing(b,v(0,2.25,-2.041),2.84,.873,1.791,.21,slate);
 b.block(v(0,2.544,-2.051),2.993,.324,2.014,orange,.477);
 for(let k=0;k<6;k++)b.block(v(0,2.769,-2.729+k*.287),2.71,.185,.21,glass,.791);
 for(let i of sides){
   const x=i*1.485;
   b.bar(v(x,2.471,-1.872),v(x,2.458,2.481),.14,.153,frost,.571);
   b.rod(v(x,1.843,-.83),v(x,2.464,-.83),.081,steel,7,.53);
   b.rod(v(x,1.77,2.137),v(x,2.444,2.137),.081,steel,7,.53);
   b.block(v(i*.351,2.281,.211),.898,.851,.547,graphite,.419);
 }
 b.add(driver(),v(0,2.391,.651),1.12);
 b.bar(v(-.649,2.912,1.521),v(.649,2.912,1.521),.166,.127,ink,.646);
 b.bar(v(0,2.173,2.234),v(0,2.906,1.519),.21,.24,graphite,.49);
 b.rod(v(-1.021,2.181,-1.326),v(-1.021,5.283,-1.326),.068,frost,6,.621);
 b.orb(v(-1.021,5.369,-1.326),.193,.254,.193,0xff471c,8,4,-.817);
 // A stiffened, double-sided pennant, even in a vacuum.
 b.block(v(-1.684,4.624,-1.326),1.368,.826,.089,orange,.498);
 badge(b,v(-1.721,4.643,-1.266),.328);
 badge(b,v(-1.721,4.643,-1.387),.328,PI);
 b.cyl(v(1.136,3.153,-1.411),.111,2.76,steel,7,.589);
 b.rod(v(1.136,4.32,-1.391),v(1.136,4.607,-.779),.24,white,10,.613,.672);
 b.rod(v(1.136,4.568,-.804),v(1.136,4.637,-.73),.538,steel,10,.576);
 return b;
}

export function laboratory(){
 const b=chassis(teal);
 casing(b,v(0,3.041),3.921,2.677,6.199,.686,white);
 casing(b,v(0,3.519,1.558),3.968,1.262,3.199,.662,glass,.924);
 casing(b,v(0,3.92,1.554),4.01,.168,3.268,.667,0x59cbea,-.53);
 casing(b,v(0,2.579),3.993,.354,6.262,.672,orange);
 b.block(v(0,3.484,3.152),.191,1.274,.172,steel,.587);
 for(let i of sides){
   b.block(v(1.936*i,3.421,1.378),.173,1.629,.199,frost,.413);
   port(b,v(1.971*i,3.519,-1.315),v(i),.737,glass,steel,12);
   b.block(v(i*2.016,2.521),.114,.289,4.782,orange,.479);
   b.block(v(i*1.213,4.287,2.984),.618,.373,.289,ice,-.867);
 }
 casing(b,v(0,4.434,-.982),2.876,.34,3.331,.298,steel);
 for(let j=-2;j<=2;j++)b.block(v(j*.504,4.643,-1.145),.414,.152,2.501,0x163ea4,.864);
 b.cyl(v(0,4.676,1.239),.791,.553,graphite,12,.539);
 b.orb(v(0,4.99,1.24),.666,.548,.666,white,10,5,.573);
 b.block(v(0,4.997,1.811),.744,.197,.277,cyan,-.932);
 b.cyl(v(-1.28,4.937,-2.548),.067,1.866,frost,6,.518);
 b.orb(v(-1.28,5.971,-2.548),.148,.259,.148,orange,8,4,-.821);
 return b;
}

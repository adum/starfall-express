import {v,axisY,place,lerp,cross,dir,sin,cos,fract} from './math.js';
import {Shape} from './shape.js';
import {regolith} from './moon-ground.js';
import {axle,local,slew} from './moon-wheel.js';
import {rubble} from './moon-ice.js';
import {beacon} from './moon-hab.js';
import {sides,white,frost,slate,steel,graphite,ink,glass,orange,yellow,amber,cyan,ice,
 casing,stencil} from './moon-kit.js';

function liftBase(){
 const b=new Shape();
 // Four piles find the actual terraces under the machine.
 for(const x of [33.53,50.549])for(const z of [-11.371,.891]){
   const p=local(x,0,z),h=regolith(p.x,-p.z).y-axle.y;
   b.cyl(v(x,h,z),3.156,2.659,graphite,10,.48,2.749);
   b.rod(v(x,h+.228,z),v(x,7.721,z),1.816,white,10,.51,1.292);
   b.cyl(v(x,h+2.228,z),2.357,1.398,orange,10,.476);
   b.cyl(v(x,5.133,z),1.684,.751,steel,10,.598);
   b.bar(v(x,h+2.991,z),v(42.181,5.971,-4.428),1.29,1.372,slate,.468);
   b.bar(v(x,1.467,z),v(84.079-x,5.431,z),1.039,1.073,yellow,.478);
 }
 casing(b,v(42.022,7.069,-5.22),23.644,2.637,18.772,1.648,steel);
 b.cyl(v(42.026,8.547,-5.314),8.724,1.073,orange,28,.443);
 b.cyl(v(42.026,9.296,-5.314),8.217,.527,graphite,28,.443);
 b.cyl(v(42.026,9.639,-5.314),7.933,.252,cyan,28,-.634);
 casing(b,v(44.62,10.672,-5.186),31.265,1.901,13.767,.96,yellow);
 for(let j=0;j<4;j++){
   casing(b,v(53.789+j*1.891,12.834,-5.14),1.823,5.844,11.684,.271,slate);
   b.block(v(53.789+j*1.891,13.121,.703),1.71,.691,.333,white,.544);
 }
 // A-frame and counterweight bridle.
 for(const s of sides){
   const z=-5.22+s*5.133;
   b.bar(v(29.197,11.344,z),v(44.873,33.952,z),1.408,1.327,yellow,.414);
   b.bar(v(54.384,11.242,z),v(44.873,33.952,z),1.509,1.328,yellow,.453);
   for(let j=0;j<5;j++){
     const t=j/5;
     const a=lerp(v(29.197,11.344,z),v(44.873,33.952,z),t);
     const d=lerp(v(54.384,11.242,z),v(44.873,33.952,z),t);
     b.bar(a,d,.559,.544,orange,.547);
     b.bar(a,lerp(d,v(44.873,33.952,z),1/(5-j)),.423,.451,steel,.573);
   }
   b.rod(v(43.944,32.884,z),v(17.97,6.794,-5.358+s*2.137),.209,steel,6,.637);
   b.rod(v(44.638,32.718,z),v(59.106,13.266,z),.196,frost,6,.651);
   b.rod(v(44.484,33.117,z),v(5.135,1.432,-5.686+s*1.151),.143,graphite,6,.513);
 }
 casing(b,v(44.875,33.871,-5.217),4.541,1.336,13.544,.517,steel);
 beacon(b,v(45.176,34.526,-.273),3.235);
 b.rod(v(44.873,31.36,-11.63),v(44.873,31.36,1.641),1.667,orange,12,.546);
 b.rod(v(44.873,31.36,1.351),v(44.873,31.36,1.962),1.073,steel,12,.652);
 return b;
}

function cab(){
 const b=new Shape();
 casing(b,v(),12.42,7.347,7.624,.899,yellow);
 casing(b,v(0,1.193),12.677,3.681,7.872,.836,glass,.878);
 casing(b,v(0,3.703),13.263,.593,8.424,.884,white);
 for(let j=-2;j<=2;j++){
   b.block(v(j*2.197,2.047,3.964),1.955,.336,.126,0x51dce8,-.513);
   b.block(v(j*2.161,1.129,3.997),.178,3.644,.192,graphite,.589);
 }
 b.block(v(0,-1.834,3.875),6.031,2.276,.215,ink,.591);
 stencil(b,'03',(x,y)=>v(x,-1.767+y,4.057),1.417,ice);
 casing(b,v(0,-3.824),14.366,1.136,10.286,.942,graphite);
 for(const i of sides){
   b.block(v(i*5.471,-2.429,3.746),1.031,.882,.568,ice,-.871);
   b.block(v(i*5.338,-3.743,5.081),2.767,.437,.257,orange,.473);
 }
 beacon(b,v(4.517,3.838),3.684);
 return b;
}

// The open trusses carry the return rollers below the upper belt.
// Points describe the top of the belt, also used by the moving freight.
export function conveyor(b,a,d,w=4.796){
 const direction=dir(a,d),side=cross(direction,axisY).normalize();
 const at=(q,x,h)=>lerp(a,d,q).addScaledVector(side,x).addScaledVector(axisY,h);
 const n=Math.max(1,Math.round(a.distanceTo(d)/4.639));
 b.bar(at(0,0,-.364),at(1,0,-.364),w,.681,ink,.543);
 b.bar(at(0,0,-2.561),at(1,0,-2.561),w,.544,graphite,.611);
 for(const j of sides){
   const x=j*w*.511;
   for(const y of [.174,-2.766])b.bar(at(0,x,y),at(1,x,y),.427,.562,yellow,.633);
   b.bar(at(0,x,1.231),at(1,x,1.231),.151,.151,orange,.532);
   for(let k=0;k<n;k++){
     const q=k/n,next=(k+1)/n;
     b.bar(at(q,x,-2.779),at(q,x,1.18),.386,.399,steel,.613);
     b.bar(at(q,x,-2.757),at(next,x,.082),.304,.346,white,.596);
   }
 }
 for(let k=0;k<=n;k++){
   const q=k/n;
   b.rod(at(q,-w*.6,-.941),at(q,w*.6,-.941),.614,slate,8,.562);
   b.rod(at(q,-w*.619,-.941),at(q,w*.619,-.941),.297,amber,8,-.532);
 }
}
function catchTray(b){
 b.rod(v(0,0,-8.136),v(0,0,-2.237),3.531,steel,16,.493);
 b.rod(v(0,0,-8.337),v(0,0,-7.731),4.068,orange,16,.524);
 b.rod(v(0,2.427,-5.322),v(0,5.423,-5.322),2.786,yellow,8,.519,5.371,false);
 b.cyl(v(0,5.339,-5.322),4.876,.345,graphite,8,.526);
 for(const s of sides){
   b.bar(v(1,0,-4.928+2.12*s),v(36,5.339,-4.928+2.12*s),1.437,1.167,steel,.495);
   for(let j=0;j<8;j++){
     b.bar(v(3+j*4,-.267+.601*j,-4.928+2.12*s),v(4+j*4,4.22+1.043*j,-4.928+2.12*s),.677,.651,yellow,.46);
   }
 }
}
export function* loader({land,batch,pose,updates,particles}){
 const platform=liftBase();
 catchTray(platform);
 const low=v(1.631,2.387,-5.374),high=v(46.119,16.481,-5.374);
 conveyor(platform,low,high);
 land.put('digger',()=>platform,axle,1,slew);
 const pilot=local(38.36,13.162,2.381);
 land.put('loader cab',cab,pilot,1,slew-.327);
 yield;
 const ore=[0,1,2].map(i=>batch(rubble(i),7));
 updates.push(({s,age:t})=>{
   if(s<92||s>426)return;
   for(let i=0;i<19;i++){
     const u=fract(i/19+.263*t);
     const p=lerp(low,high,u);
     p.z+=1.036*sin(7.068*i);
     const q=local(p.x,p.y,p.z);
     q.y-=2.231*Math.max(0,(u-.941)/.059)**2;
     ore[i%3](pose(q,i*.72,0,.301,.846+.281*cos(i*3.554)));
   }
 });
 particles.push(({s,age:t},lights)=>{
   if(s<138||s>424)return;
   lights.add(local(45.176,37.783,-.273),9.52,9.52,0xff3314,.532+.326*cos(6.71*t),.197);
   for(const j of sides)lights.add(place(pilot,j*4.99,-2.428,4.731),6.23,5.731,0xffeba8,.597,.299);
 });
 yield;
}

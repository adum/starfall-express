import {v,place,axisZ,rng} from './math.js';
import {Shape} from './shape.js';
import {white,chalk,frost,slate,steel,graphite,ink,glass,teal,orange,vermillion,yellow,amber,
 cyan,ice,casing,sides} from './moon-kit.js';
import {crystal} from './moon-ice.js';

function bogies(b,axle,style){
 const wheel=style===0?.567:.67;
 for(const k of sides){
   const x=axle*k;
   casing(b,v(x,.884),2.841,.632,3.193,.223,ink);
   for(const i of sides){
     const q=x+.753*i;
     b.rod(v(q,wheel,-1.546),v(q,wheel,1.546),.257,steel,8,.447);
     for(const j of sides){
       const at=z=>v(q,wheel,j*z);
       b.rod(at(1.157),at(1.717),wheel,graphite,10,.497);
       b.rod(at(1.682),at(1.805),wheel*.672,frost,9,.646);
       b.rod(at(1.797),at(1.892),wheel*.347,style?yellow:teal,7,.509);
     }
   }
 }
}
function crossSection(x,width,low,high){
 const bevel=Math.min(.611,(high-low)*.386,width*.621);
 return [[low,-width+bevel],[low+bevel,-width],[high-bevel,-width],[high,-width+bevel],
  [high,width-bevel],[high-bevel,width],[low+bevel,width],[low,width-bevel]].map(([y,z])=>v(x,y,z));
}

function expressEnd(b){
 // A raked windshield wrapping all the way round the bow.
 let section=crossSection(2.956,2.063,.852,4.91);
 const nosing=[
   [3.477,2.047,.879,4.789,white,.471],[3.691,2.038,.901,4.641,graphite,.654],
   [4.663,1.881,1.047,3.815,glass,.928],[4.835,1.775,1.135,3.676,cyan,-.616],
   [5.649,1.541,1.309,2.989,glass,.874],[5.887,1.364,1.416,2.72,ink,.677],
   [6.317,.947,1.55,2.316,white,.481],[6.519,.652,1.672,2.063,vermillion,.618]
 ];
 for(const [x,w,y,h,c,f] of nosing){
   const p=crossSection(x,w,y,h);
   b.band(section,p,c,f);section=p;
 }
 b.cap(section,vermillion,.57);
 for(const s of sides){
   const p=v(5.519,1.911,s*1.466),q=v(3.274,1.739,s*2.034);
   b.bar(p,q,.259,.792,vermillion,.57);
   b.bar(place(p,0,.331,0),place(q,0,.354,0),.274,.181,amber,-.691);
   b.bar(v(6.061,1.97,s*1.051),v(5.347,2.421,s*1.646),.366,.387,ice,-.916);
   b.bar(v(3.394,4.516,s*1.624),v(5.434,2.657,s*1.417),.198,.179,chalk,.592);
 }
}
export function shuttle(cab){
 const b=new Shape(),color=0xf4452e,end=cab?2.964:4.98;
 const a=crossSection(-4.98,2.063,.852,4.91),d=crossSection(end,2.063,.852,4.91);
 b.band(a,d,white,.531);b.cap(a,graphite,.493,true);
 if(cab)expressEnd(b);else b.cap(d,graphite,.492);
 const center=(end-4.98)*.5,length=end+4.98;
 b.block(v(center,1.834),length+.081,.844,4.183,color,.559);
 b.block(v(center,2.238),length+.086,.179,4.224,amber,-.771);
 b.block(v(center,3.398),length+.083,1.724,4.152,ink,.504);
 casing(b,v(center,4.919),length-.819,.249,2.928,.512,color);
 casing(b,v(center-.415,5.156),length-2.776,.348,2.332,.266,steel);
 const n=cab?4:5;
 for(let j=0;j<n;j++){
   const x=-4.857+(j+.5)*(length-.182)/n;
   const color=j%3===0?0xffad56:0x57d2f6;
   b.block(v(x,3.436),1.683,1.272,4.217,glass,.821);
   b.block(v(x,3.556),1.496,.883,4.244,color,-.541);
   b.block(v(x,3.918),1.495,.18,4.276,ice,-.718);
   b.block(v(x,5.364),1.095,.16,1.34,frost,.619);
   // Backlit helmets in the commuter cars. Keep the silhouettes shallow
   // so they read through the glazing from either side of the station.
   if(j===1||j===n-1)continue;
   for(const s of sides){
     const at=(u,h,z)=>v(x+u,h,z*s);
     const shift=j%2?.217:-.15;
     b.orb(at(shift,3.157,2.135),.392,.192,.062,graphite,8,4,.416);
     b.rod(at(shift,3.474,2.115),at(shift,3.474,2.184),.318,white,10,.56);
     b.rod(at(shift,3.474,2.176),at(shift,3.474,2.207),.265,ink,10,.57);
     b.orb(at(shift+.024,3.471,2.213),.216,.165,.057,0xff9704,8,5,-.429);
     b.block(at(shift-.04,3.527,2.277),.24,.043,.023,ice,-.77);
   }
 }
 for(const s of sides){
   b.block(v(center,1.036,1.677*s),length-.489,.361,.531,teal,.681);
   b.block(v(center,.766,s*1.827),length-.886,.161,.406,cyan,-.687);
   b.block(v(-4.72,2.884,s*2.021),.286,3.239,.216,white,.456);
 }
 b.block(v(-5.36,2.651),.919,3.183,3.214,graphite,.47);
 bogies(b,3.28,0);
 return b;
}

const signal=0xff5820;
function hazard(b,p){
 b.block(p,3.647,.861,.18,ink,.42);
 for(let j=-1;j<=1;j++)b.bar(place(p,j*1.13-.3,-.384,0),place(p,j*1.13+.293,.384,0),
   .481,.236,yellow,.368,axisZ);
}
function frame(b,length,axle){
 casing(b,v(0,1.257),length,.957,4.181,.491,graphite,.638);
 casing(b,v(0,1.662),length+.084,.336,4.274,.337,yellow,.482);
 b.block(v(0,1.218),length+1.149,.418,.842,steel,.52);
 for(const s of sides){
   b.block(v(0,1.076,s*2.061),length-.917,.227,.218,frost,.59);
   for(let j of sides)b.block(v(j*length*.376,1.636,s*2.153),1.237,.226,.138,ice,-.812);
 }
 bogies(b,axle,1);
}
export function oreEngine(){
 const b=new Shape();
 frame(b,10.291,3.207);
 casing(b,v(2.213,2.664),5.467,2.429,4.229,.617,signal,.49);
 casing(b,v(2.041,4.156),4.723,1.783,4.112,.701,glass,.87);
 b.block(v(4.411,4.271),.17,.816,2.967,0x197fb9,-.613);
 b.block(v(4.531,4.271),.13,1.781,.279,steel,.576);
 casing(b,v(2.134,5.088),5.351,.48,4.283,.482,yellow,.419);
 for(let s of sides){
   b.block(v(2.038,4.346,2.103*s),2.896,.716,.22,0x14c5dc,-.53);
   b.block(v(2.796,4.117,2.232*s),.238,1.886,.216,graphite,.517);
   b.block(v(1.928,2.517,2.089*s),4.686,.294,.177,yellow,-.409);
   b.block(v(4.977,2.867,1.324*s),.289,.71,.929,white,.586);
   b.block(v(5.136,2.881,1.326*s),.117,.496,.687,ice,-.873);
   b.cyl(v(3.758,5.51,1.501*s),.296,.453,orange,8,-.81);
   b.bar(v(4.572,1.319,1.63*s),v(5.464,.52,2.237*s),.27,.462,orange,.479);
 }
 for(let j=-2;j<=2;j++)b.block(v(5.027,2.602,.35*j),.224,1.042,.209,steel,.638);
 casing(b,v(-2.877,2.647),4.636,1.889,4.04,.429,slate);
 casing(b,v(-2.847,3.817),4.521,.591,4.089,.341,yellow);
 for(let j=-1;j<=1;j++){
   b.block(v(-2.887+j*1.139,4.218),.729,.28,3.155,graphite,.728);
 }
 for(let j of sides)hazard(b,v(-2.763,2.723,2.024*j));
 return b;
}

export function hopper(id){
 const b=new Shape();
 frame(b,8.233,2.633);
 const base=[[-2.837,-1.384],[2.837,-1.384],[2.837,1.384],[-2.837,1.384]].map(([x,z])=>v(x,1.803,z));
 const rim=base.map(p=>v(p.x*1.323,3.663,p.z*1.458));
 const color=id===1?orange:yellow;
 b.band(base,rim,color,.459);
 for(const j of sides){
   b.block(v(0,3.615,j*1.997),7.967,.416,.263,steel,.477);
   b.block(v(3.821*j,3.615),.324,.416,3.946,steel,.477);
 }
 b.block(v(0,3.039),6.923,.462,3.472,graphite,.394);
 for(const s of sides){
   for(let i=-2;i<=2;i++)b.bar(v(i*1.28,1.726,s*1.37),v(i*1.744,3.619,s*2.004),.164,.204,graphite,.587);
   b.block(v(0,3.796,2.059*s),6.91,.166,.174,color,.468);
 }
 return b;
}

export function cargo(id){
 const b=new Shape(),random=rng(38271+id);
 if(id===0)b.orb(v(0,.454),.81,.689,.828,steel,6,4,.439,false);
 else crystal(b,v(),random(1.616,2.345),random(.762,.953),random);
 return b;
}

import {v,axisZ,PI,TAU,lerp,turn,place,atan2,sin,cos,round} from './math.js';
import {Shape} from './shape.js';
import {apron} from './moon-plan.js';
import {chalk,white,frost,slate,steel,graphite,ink,glass,teal,orange,yellow,amber,cyan,
 ice,sides,radial,belt,casing,port} from './moon-kit.js';

export const site=(x,d,h=0)=>v(x,apron+h,-d);
const habColors=[teal,orange,slate];

function moduleSection(z,w,h){
 const a=w-.844,d=h-.7;
 return [[a,-h],[w,-d],[w,d],[a,h],[-a,h],[-w,d],[-w,-d],[-a,-h]].map(([x,y])=>v(x,3.412+y,z));
}

// Identical locking collars on the assembled base and the new module
// travelling under the hook. Local +Z is the airlock end.
export function pressureCabin(type=0){
 const b=new Shape(),c=habColors[type],bay=moduleSection;
 const front=bay(6.922,4.164,3.176),back=bay(-6.922,4.164,3.176);
 b.band(back,front,white,.46);
 b.cap(front,frost,.39);b.cap(back,frost,.42,true);
 for(const j of [-2,-1,0,1,2]){
   const z=j*3.325,collar=Math.abs(j)===2;
   const r=collar?.456:.111;
   const a=bay(z-r,4.285,3.282),d=bay(z+r,4.285,3.282);
   b.band(a,d,collar?c:slate,.62);
   b.band(a,bay(z-r,4.09,3.076),frost,.51);
   b.band(d,bay(z+r,4.09,3.076),frost,.51);
 }
 for(const s of sides){
   for(const z of [-4.79,-1.637,1.637,4.79]){
     b.block(v(4.175*s,3.775,z),.224,2.289,2.745,graphite,.69);
     b.block(v(4.262*s,3.775,z),.108,1.716,2.346,type===2?glass:0x7f5028,.8);
     b.block(v(4.333*s,4.246,z),.031,.734,2.284,type===2?cyan:0xffcf79,-.684);
     b.block(v(4.347*s,3.989,z-.284),.049,1.806,.163,ink,.49);
     b.block(v(4.281*s,1.636,z),.196,.438,2.958,c,.41);
   }
   b.block(v(s*2.398,6.728,0),.513,.414,13.692,slate,.56);
   b.block(v(s*2.398,6.967,0),.28,.137,12.92,frost,.59);
 }
 b.rod(v(0,3.48,6.875),v(0,3.48,7.49),2.62,graphite,14,.64);
 b.rod(v(0,3.48,7.413),v(0,3.48,7.676),2.268,c,14,.52,2.149);
 b.rod(v(0,3.48,7.657),v(0,3.48,7.825),1.94,chalk,14,.46);
 port(b,v(0,4.224,7.837),axisZ,.737,glass,steel,12);
 b.block(v(0,4.386,7.982),.777,.163,.056,cyan,-.732);
 b.hoop(v(0,2.742,7.986),axisZ,.525,.109,orange,10,4,.468);
 for(let j=0;j<3;j++){
   const a=TAU*j/3;
   b.bar(v(0,2.742,7.986),v(.555*cos(a),2.742+.555*sin(a),7.986),.163,.139,steel,.563,axisZ);
 }
 b.block(v(1.419,3.256,7.841),.429,.857,.157,slate,.58);
 b.block(v(1.441,3.458,7.944),.284,.217,.086,0x42ffb5,-.81);
 for(let j=0;j<4;j++){
   const a=.474+j*PI*.5;
   b.block(v(2.328*sin(a),3.48+2.328*cos(a),7.615),.351,.549,.257,amber,.372);
 }
 for(const s of sides)b.block(v(s*3.176,3.517,7.288),.23,2.285,.154,ice,-.67);
 return b;
}

function fittings(){
 const b=new Shape();
 // Eight low steps from the dust to the outer hatch.
 for(let j=0;j<8;j++){
   b.block(v(0,.158+j*.273,10.51-j*.38),3.134,.219,.534,slate,.574);
   b.block(v(0,.198+j*.273,10.744-j*.38),3.166,.068,.113,j%3===0?yellow:frost,.53);
 }
 for(const j of sides){
   const x=j*1.483;
   b.bar(v(x,.079,10.633),v(x,1.228,10.633),.128,.128,orange,.58);
   b.bar(v(x,2.112,7.742),v(x,3.288,7.742),.134,.134,orange,.58);
   b.bar(v(x,1.209,10.663),v(x,3.291,7.731),.171,.162,yellow,.57);
   b.bar(v(x,.102,10.653),v(x,2.169,7.727),.318,.35,steel,.531);
 }
 // Filter housings, radiator fins and a satellite locator.
 casing(b,v(0,7.757,-1.69),3.707,.817,7.149,.372,steel,.56);
 for(let j=-4;j<=4;j++)b.block(v(0,8.167,-1.66+j*.686),3.194,.156,.307,frost,.613);
 b.cyl(v(0,7.819,4.064),1.549,.816,graphite,12,.528,1.179);
 b.orb(v(0,8.194,4.064),1.139,1.011,1.139,chalk,10,4,.423);
 b.block(v(0,8.168,4.748),1.356,.253,.689,teal,-.51);
 return b;
}
function crib(){
 const b=new Shape();
 casing(b,v(0,.49),8.21,1.107,12.94,.649,graphite);
 for(const z of [-5.22,5.22])for(const s of sides){
   b.cyl(v(s*3.416,.16,z),1.212,1.783,slate,8,.47,.868);
   b.block(v(s*3.356,.666,z),2.624,.337,1.422,orange,.47);
 }
 return b;
}

export function habitat(land,x,d,type=0,yaw=0,size=1){
 const p=site(x,d);
 land.put('crib',crib,p,size,yaw);
 const extra=land.model('fittings',fittings);
 extra.userData.cull=[0,147];
 land.props.put(extra,p,size,yaw);
 land.put('hab'+type,()=>pressureCabin(type),place(p,0,size*.849,0),size,yaw);
}

function tunnelSection(){
 const b=new Shape(),q=z=>v(0,0,z);
 b.rod(q(-2.671),q(2.671),2.41,white,12,.396,2.41,false);
 b.rod(q(-2.692),q(-2.131),2.56,steel,12,.53,2.56,false);
 b.rod(q(-2.217),q(-2.078),2.639,orange,12,.46,2.639,false);
 for(const s of sides){
   b.block(v(2.298*s,.263,.26),.447,1.531,3.696,ink,.713);
   b.block(v(2.507*s,.515,.26),.063,.547,3.146,amber,-.732);
   b.block(v(1.932*s,-2.406),.547,3.634,.654,slate,.48);
 }
 b.block(v(0,2.378),1.15,.289,5.34,frost,.52);
 return b;
}
export function passage(land,x1,d1,x2,d2){
 const a=site(x1,d1,3.72),b=site(x2,d2,3.72);
 const length=a.distanceTo(b),n=Math.max(1,round(length/5.267));
 const yaw=atan2(x2-x1,d1-d2);
 for(let j=0;j<n;j++){
   land.put('tunnel',tunnelSection,lerp(a,b,(j+.5)/n),v(1,1,length/n/5.282),yaw);
 }
}

// Pressurised logistics pallet. The corner sockets are shared by the
// launch yard, construction robots and the flatbeds at the mine.
export function pod(index){
 const b=new Shape(),color=[yellow,white,orange,teal][index];
 casing(b,v(0,1.148),3.04,2.268,2.7,.356,color);
 for(const s of sides){
   b.block(v(1.417*s,1.121),.271,2.374,2.182,steel,.62);
   b.block(v(0,1.198,1.32*s),2.177,1.512,.141,graphite,.42);
   b.block(v(0,1.167,1.36*s),1.994,1.176,.104,slate,.592);
   for(const k of sides)b.bar(v(-.832,1.17+k*.511,1.421*s),v(.832,1.17-k*.511,1.421*s),.118,.105,frost,.42);
   for(const h of [.171,2.196])b.block(v(0,h,s*1.311),2.954,.228,.256,ink,.49);
   b.block(v(0,.172,1.45*s),.66,.122,.035,amber,-.681);
 }
 return b;
}
export function pallets(land,x,d,spec,yaw=0,size=1){
 const center=site(x,d);
 for(let j=0;j<spec.length;j++){
   for(let k=0;k<spec[j];k++){
     const id=(j+3*k)%4;
     const p=turn(v(3.34*(j-(spec.length-1)*.5),.099+2.371*k,0).multiplyScalar(size),yaw).add(center);
     land.put('box'+id,()=>pod(id),p,size,yaw);
   }
 }
}

export function beacon(b,p,h=6){
 const a=place(p,0,h,0);
 b.rod(p,a,.163,white,7,.54,.089);
 b.cyl(a,.239,.716,0xff331d,8,-.954);
 b.cyl(place(p,0,h*.63,0),.213,.369,orange,8,.48);
}

function foyer(){
 const b=new Shape();
 // Flared white feet and a core of insulated pipework.
 b.cyl(v(0,.13),12.44,1.89,slate,16,.511,11.46,false);
 b.cyl(v(0,1.138),10.88,1.05,orange,16,.49,9.75,false);
 b.cyl(v(0,9.73),7.85,17.336,white,24,.36,6.146);
 belt(b,7.648,6.383,2.276,graphite,.68,7.412,24);
 for(let k=0;k<12;k++){
   const a=k*TAU/12;
   b.bar(radial(10.25,.934,a),radial(6.18,12.877,a),1.229,1.81,white,.586);
   b.bar(radial(10.47,2.593,a),radial(7.667,11.697,a),.556,.717,slate,.612);
   b.block(radial(7.645,7.68,a+.261),2.225,.489,.327,amber,-.71,a+.261);
   b.bar(radial(6.56,13.3,a),radial(12.315,19.85,a),1.747,1.3,steel,.584);
   b.bar(radial(6.66,13.141,a),radial(12.606,19.85,a),.62,1.761,teal,.544);
 }
 b.cyl(v(0,11.702),9.74,.692,glass,32,.84,9.94);
 b.cyl(v(0,12.65),10.45,1.235,white,32,.54,10.106);
 belt(b,10.291,12.791,.281,cyan,-.863);
 b.cyl(v(0,16.415),6.5,5.02,graphite,24,.66);
 for(let j=0;j<9;j++)b.block(radial(6.495,16.69,j*TAU/9),.653,4.542,.691,yellow,.584,j*TAU/9);
 return b;
}

function observatory(){
 const b=new Shape();
 b.cyl(v(0,19.41),9.53,2.048,graphite,36,.51,13.74);
 b.cyl(v(0,20.856),13.827,.917,white,36,.41,14.16);
 belt(b,14.182,21.25,.34,teal,.58);
 belt(b,14.129,21.59,.32,cyan,-.746);
 belt(b,13.89,21.86,3.61,ink,.747,12.771,48);
 for(let j=0;j<24;j++){
   const a=j*TAU/24,w=.111;
   belt(b,13.91,22.066,3.141,j%5?glass:0x84512f,.861,12.931,4,a-w,a+w);
   belt(b,13.863,22.552,.156,0x30b7e7,-.532,13.813,4,a-w,a+w);
   belt(b,13.272,24.406,.581,j%5?0x70dcff:amber,-.791,13.083,4,a-w,a+w);
   b.bar(radial(14.018,21.878,a+.13),radial(12.961,25.607,a+.13),.234,.31,white,.541);
 }
 b.cyl(v(0,25.692),13.581,.897,white,36,.52,13.18);
 b.cyl(v(0,26.345),13.14,.599,steel,36,.62,11.35);
 b.cyl(v(0,26.785),11.27,.427,chalk,36,.47,9.315);
 b.cyl(v(0,27.67),6.369,1.44,graphite,24,.57,5.22);
 b.orb(v(0,28),4.681,3.12,4.681,white,18,8,.471);
 belt(b,4.711,28.022,.51,orange,.452,4.622,24);
 for(const s of sides){
   beacon(b,v(s*7.367,26.57,-1.779),s>0?6.32:10.529);
   b.rod(v(s*6.611,26.92,.941),v(s*8.285,30.753,.647),.148,frost,6,.54);
 }
 return b;
}

export function* settlement({land,particles}){
 const anchor=site(-19,169);
 land.put('center',foyer,anchor);
 yield;
 land.put('control',observatory,anchor);
 particles.push(({s,age:t},lights)=>{
   if(s>213||s< -82)return;
   for(const f of sides){
     const p=place(anchor,7.367*f,f>0?32.944:37.139,-1.779);
     lights.add(p,6.47,6.47,0xff3421,.621+.318*cos(6*t),.157);
   }
 });
 // Radiating access halls lead to apartments, workshops and the main lift.
 for(const path of [[-19,169,-85,169],[-19,169,-19,193],[-19,169,-19,143],
   [-45,169,-45,192],[-71,145,-71,183],[-85,169,-85,199],[-84,196,-31,196],
   [-12,196,-12,228],[-27,208,-11,208],[-67,194,-67,207],
   [34,177,34,209],[34,206,34,235],[34,209,54,209],[34,201,18,201],
   [35,148,25,148],[25,148,25,173],[24,171,34,171],[34,171,34,178]]){
   passage(land,...path);
 }
 yield;
 for(const [x,d,type,yaw=0,size=1] of [
   [-38,158,0,.158],[-52,158,1],[-64,168,0,PI/2],[-80,149,2,PI/2],
   [-88,182,2,0,1.18],[-73,180,0],[-44,183,2,0,1.21],
   [-61,187,1,0,.82],[-33,209,0,PI/2],[-19,145,2,PI/2,1.13],
   [-20,188,0,PI/2,.78],[24,152,2],[27,172,1,PI/2],
   [34,178,2,PI/2,1.18],[23,202,1,PI/2,.77],[55,210,2],
   [45,220,1,PI/2],[25,216,0,0,.83]
 ]){
   habitat(land,x,d,type,yaw,size);
 }
 yield;
 for(const p of [[-29,142,[2,1,1],-.092],[-50,146,[2,1,2,3]],[-9,157,[2,1],.18],
   [-89,132,[2,2,1,2]],[-26,221,[1,2]], [22,184,[1,2]], [43,186,[1,1,2],.42],
   [56,194,[2,3,1]], [23,225,[1,2,1],.24,.741]])pallets(land,...p);
 yield;
}

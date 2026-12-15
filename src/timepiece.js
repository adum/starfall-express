import {T,v,axisX,axisY,axisZ,dir,cross,lerp,place,turn,sin,cos,sqrt,TAU,PI,min,max,abs,floor,ceil,clamp,mix,smooth,windowed,rng,hash,tint,blend,mod} from './math.js';
import {Shape} from './shape.js';
import {bay,edge,end,aisle,span,clockZ,overpass,world,loc,archAt,black,deep,iron,green,leaf,sea,gold,gilt,bronze,brass,copper,rust,red,wine,terra,brick,clay,sand,honey,cream,chalk,soot,stone,slate,navy,blue,sky,cyan,light,shine,lemon,fire} from './meridian-base.js';
import {girder,ironPillar,wheelArch,endTruss} from './steel.js';
export const hub=21.739,face=7.428;

export function gear(r,n=32,color=gold,shadow=bronze,spokes=8,w=.281){
 const b=new Shape();
 const point=(a,k,z)=>v(k*cos(a),k*sin(a),z);
 const outside=[],inside=[],rim=[],rim2=[],teeth=[],teeth2=[];
 // Involute-like teeth have angled shoulders, a raised tip and a root land.
 const tooth=TAU*r/n;
 for(let i=0;i<n;i++){
   const a=i*TAU/n;
   for(let [t,h] of [[-.33,-.308],[-.175,.308],[.175,.308],[.33,-.308]]){
     const phi=a+t*TAU/n;
     teeth.push(point(phi,r+h*tooth,-w));teeth2.push(point(phi,r+h*tooth,w));
     outside.push(point(phi,r-.315*tooth,w));inside.push(point(phi,r-.315*tooth,-w));
     rim.push(point(phi,r*.829,w));rim2.push(point(phi,r*.829,-w));
   }
 }
 b.band(teeth,teeth2,shadow,.488);b.band(teeth2,outside,color,.49);
 b.band(teeth,inside,shadow,.274);b.band(outside,rim,color,.548);
 b.band(inside,rim2,shadow,.312);b.band(rim,rim2,shadow,.34);
 b.hoop(v(0,0,w),axisZ,r*.837,.026*r,shadow,n*2,5,.558);
 b.rod(v(0,0,-w*1.44),v(0,0,w*1.43),r*.257,shadow,20,.568);
 b.rod(v(0,0,w*1.432),v(0,0,w*1.849),r*.181,color,16,.546);
 b.rod(v(0,0,w*1.835),v(0,0,w*2.038),r*.115,iron,8,.392);
 for(let i=0;i<spokes;i++){
   const a=TAU*i/spokes;
   b.bar(point(a,.184*r,0),point(a,.876*r,0),.116*r,w*1.64,color,.491,axisZ);
   b.rod(point(a,r*.888,w*.996),point(a,r*.888,w*1.231),.037*r,shadow,6,.467);
   b.rod(point(a,.216*r,w*1.296),point(a,.216*r,w*1.641),.029*r,color,6,.385);
 }
 return b;
}
function minuteHand(len,w,c,seconds=false){
 const b=new Shape(),p=(x,y,z=0)=>v(x*w,y*len,z);
 const blade=seconds?[[0,1],[-.63,.926],[-.45,.893],[-.342,-.228],[.342,-.228],[.45,.893],[.63,.926]]:[
  [0,1],[-.583,.77],[-.471,.68],[-.252,.583],[-.18,.164],[-.524,.002],[-.183,-.114],[-.38,-.234],[0,-.32],[.38,-.234],[.183,-.114],[.524,.002],[.18,.164],[.252,.583],[.471,.68],[.583,.77]
 ];
 const A=blade.map(([x,y])=>p(x,y)),B=blade.map(([x,y])=>p(x,y,.154));
 b.band(A,B,black,.43);
 for(let i=1;i<=blade.length/2;i++){
   const j=blade.length-i;
   b.quad(B[i-1],B[i],B[j],B[(j+1)%B.length],c,.131,axisZ);
 }
 if(!seconds){
   b.tri(p(-.152,.747,.16),p(.152,.747,.16),p(0,.904,.16),gold,.4);
   b.hoop(p(0,.7,.166),axisZ,w*.241,.053,gilt,16,5,.367);
   b.bar(p(0,.11,.163),p(0,.545,.163),.055,.03,bronze,.47,axisZ);
 }else{
   b.rod(p(0,-.243),p(0,-.243,.18),.281,c,10,.295);
   b.hoop(p(0,.804,.154),axisZ,.271,.057,c,16,5,.191);
 }
 return b;
}
function casing(){
 let b=new Shape();
 function disc(r,z0,z1,c,f){b.rod(v(0,0,z0),v(0,0,z1),r,c,80,f)}
 disc(8.688,-1.183,.103,deep,.448);
 disc(8.077,.086,.478,bronze,.514);
 disc(7.695,.399,.614,cream,-.272);
 for(const [r,z,w,c] of [[8.783,-.78,.303,brass],[8.63,.353,.274,gold],[8.067,.43,.118,brass],[7.628,.568,.24,brass],[7.422,.612,.142,gilt],[7.364,.718,.062,black],[9.514,-.431,.111,gold],[9.948,-.444,.167,green],[10.171,-.257,.091,gilt]])b.hoop(v(0,0,z),axisZ,r,w,c,84,7,.537);
 for(let i=0;i<60;i++){
   const t=TAU*i/60,major=i%5===0;
   const a=(r,z)=>v(r*sin(t),r*cos(t),z);
   b.rod(a(8.308,.089),a(8.308,.413),major?.211:.116,major?gilt:brass,8,.471);
   b.rod(a(8.308,.389),a(8.308,.485),major?.129:.063,major?shine:light,6,-.881);
   b.bar(a(8.677,-.418),a(10.017,-.418),major?.373:.108,major?.469:.14,major?gold:brass,.511,axisZ);
   if(major){
     b.orb(a(9.946,-.093),.455,.453,.469,brass,10,5,.466);
     b.orb(a(9.946,.222),.287,.287,.322,shine,8,5,-.877);
     b.bar(a(10.234,-.24),a(10.74,-.24),.16,.211,gold,.415);
   }
 }
 b.rod(v(0,0,.612),v(0,0,1.733),.529,brass,20,.521);
 b.rod(v(0,0,1.734),v(0,0,1.852),.396,deep,18,.321);
 b.orb(v(0,0,1.894),.263,.26,.199,gilt,12,6,.48);
 return b;
}
function wing(side){
 const b=new Shape();
 for(let j=0;j<6;j++){
   const y=j*1.22-1.814,w=7.385+j*1.003;
   const P=(x,h,z=0)=>v(x*side,h,z);
   const points=[P(.11,-1.08),P(w*.323,y-.46),P(w*.851,1.284+y),P(w,2.595+y),P(w*.799,2.037+y),P(w*.216,y+.521),P(.064,.66)];
   const Q=points.map(p=>place(p,0,0,.184));
   for(let i=0;i<3;i++)b.quad(Q[i],Q[i+1],Q[5-i],Q[6-i],j%2?green:leaf,.468,axisZ);
   b.band(points,Q,bronze,.455);
   for(let i=2;i<=4;i++)b.bar(place(Q[i],0,0,.012),place(Q[i+1],0,0,.012),i===4?.089:.155,.113,gold,.493,axisZ);
   b.rod(P(w*.859,1.815+y,.191),P(w*.859,1.815+y,.288),.142,shine,8,-1);
 }
 return b;
}


// The clock used to be tied directly to a low roof. A pair of spreaders
// now carries the load up to the two ribs behind and ahead of the dial.
function clockChains(){
 const b=new Shape();
 for(let k of [-1,1]){
   const p=(x,y,z=-1.417)=>v(k*x,y,z);
   b.rod(p(4.926,36.775,0),p(4.926,51.121,0),.289,green,10,.483);
   b.rod(p(5.146,36.773,.11),p(5.146,51.072,.11),.046,brass,6,.441);
   for(let i=0;i<2;i++){
     b.rod(p(8.519+.5*i,35.407),p(8.519+.5*i,50.563),.142,gold,8,.547);
   }
   for(let y of [35.512,38.647,49.332]){
     b.cyl(p(4.926,y,0),.621,.874,bronze,8,.428);
     b.cyl(p(4.926,y+.416,0),.638,.137,gold,8,.491);
     b.cyl(p(8.769,y),.618,.483,green,8,.343);
     b.cyl(p(8.769,y-.242),.647,.147,brass,8,.49);
   }
   b.block(p(6.423,50.823,-.361),7.29,1.141,3.871,green,.397);
   b.block(p(6.423,50.244,-.361),7.511,.379,4.242,gold,.477);
   b.block(p(6.423,51.396,-.361),7.511,.379,4.242,brass,.456);
   for(let u of [4.943,8.827]){
     let a=p(u,52.187,-.342);
     b.hoop(a,axisZ,1.342,.338,iron,12,5);
     b.rod(place(a,0,0,-.483),place(a,0,0,.468),.922,brass,12,.527);
     b.rod(place(a,0,0,.462),place(a,0,0,.624),.415,gilt,8,.59);
     b.rod(place(a,0,0,.689),p(14.443+u,142.51,27),.209,deep,6,.511);
     b.rod(place(a,0,0,-.62),p(14.443+u,139.043,-9),.209,deep,6,.511);
   }
   // Pair of narrow braced towers for the outward ends of the lowering arms.
   girder(b,p(27.291,10.962),p(27.291,28.411),1.425,1.803,green,deep,axisZ,brass);
   girder(b,p(31.255,10.283),p(31.255,27.839),1.101,1.439,green,deep,axisZ,gold);
   for(let j=0;j<4;j++){
     const y=11.354+j*4.022;
     b.bar(p(27.262,y),p(31.298,y+4.022),.312,.427,leaf,.378,axisZ);
     b.bar(p(27.262,y+4.022),p(31.298,y),.323,.231,leaf,.358,axisZ);
     b.block(p(29.314,y),5.128,.312,1.64,brass,.483);
   }
   girder(b,p(20.721,27.41),p(32.463,27.41),1.19,1.991,green,deep,axisZ,gold);
   girder(b,p(24.928,25.017),p(27.119,26.735),.64,.913,leaf,green,axisZ,brass);
   b.rod(p(26.16,28.162),p(44.624,135.93,27),.214,deep,8,.462);
   b.rod(p(30.592,28.249),p(49.621,130.84,-9),.212,deep,8,.44);
   for(const x of [26.16,30.592]){
     b.block(p(x,28.377),1.884,1.366,2.258,green,.444);
     b.rod(p(x,28.61,-2.76),p(x,28.61,.143),.798,gold,10,.47);
     b.rod(p(x,28.61,.131),p(x,28.61,.365),.568,light,10,-.872);
   }
 }
 return b;
}

function clockFrame(){
 const b=new Shape();
 endTruss(b,-31.5,10.412,-1.172,63,1.683,18,true,leaf);
 for(let k of [-1,1]){
   girder(b,v(-31.5,9.371,1.462*k),v(31.5,9.371,1.462*k),.603,.616,green,deep,axisZ,gold);
   girder(b,v(-31.5,11.391,1.462*k),v(31.5,11.391,1.462*k),.47,.597,leaf,iron,axisZ,gold);
 }
 for(let i=0;i<=36;i++){
   const x=-31.5+i*1.75;
   b.block(v(x,9.353,0),.121,.131,3.47,green,.317);
   b.block(v(x,10.451,1.566),.114,1.982,.192,green,.322);
   b.rod(v(x,9.348,1.748),v(x,9.348,1.92),.109,gilt,6,.472);
   b.block(v(x,11.292,1.783),.136,.137,.123,shine,-1);
 }
 for(let k of [-1,1]){
   const pt=(x,y,z=-1.417)=>v(k*x,y,z);
   girder(b,pt(4.616,11.04),pt(24.336,27.59),.842,.941,green,iron,axisZ,gold);
   girder(b,pt(7.87,11.04),pt(25.369,25.302),.591,.791,leaf,iron,axisZ,brass);
   for(let j=2;j<11;j++){
     let a=lerp(pt(4.616,11.04),pt(24.336,27.59),j/11),c=lerp(pt(7.87,11.04),pt(25.369,25.302),(j-.5)/11);
     b.bar(a,c,.242,.228,iron,.58);
     b.bar(a,place(c,k*1.56,1.315,0),.246,.224,green,.524);
   }
   b.rod(pt(4.926,28.489,0),pt(4.926,37.264,0),.287,green,10,.492);
   b.rod(pt(5.146,27.107,.11),pt(5.146,37.135,.11),.044,brass,6,.385);
   b.bar(pt(26.68,12.26),pt(21.116,27.22),.593,.534,deep,.343);
   b.bar(pt(26.68,12.26),pt(31.26,17.825),.592,.539,iron,.469);
   for(let j=0;j<2;j++)b.rod(pt(8.519+j*.5,13.04),pt(8.519+j*.5,35.56),.138,gold,8,.532);
   // Machinery is fed from both sides of the gallery via a copper steam main.
   for(let j=0;j<3;j++){
     b.rod(pt(14.472,10.127+j*.424,1.965),pt(30.66,10.127+j*.424,1.965),.137,j===1?brass:copper,8,.477);
     for(let x=15.2;x<30;x+=2.8)b.rod(pt(x,10.127+j*.424,1.965),pt(x+.156,10.127+j*.424,1.965),.221,gold,8,.52);
   }
 }
 b.block(v(0,10.357,1.996),14.395,2.844,.374,deep,.55);
 b.block(v(0,10.359,2.222),14.251,2.753,.162,brass,.493);
 for(let k of [-1,1]){
   b.rod(v(7.124*k,8.916,2.153),v(7.124*k,12.196,2.153),.163,gold,8,.517);
   b.orb(v(7.124*k,8.977,2.153),.219,.342,.218,gilt,10,5,.456);
   b.block(v(0,10.359+k*1.413,2.161),14.647,.106,.353,gold,.499);
 }
 return b;
}
function pressurePost(){
 const b=new Shape();
 b.block(v(0,1.305,0),2.467,1.523,3.512,iron,.36);
 b.block(v(0,1.056,0),2.916,.722,3.937,deep,.36);
 b.block(v(0,1.751,0),2.697,.125,3.693,brass,.509);
 b.block(v(0,5.36,-.446),1.979,7.49,2.014,green,.373);
 b.block(v(0,8.753,-.373),2.841,.711,3.894,deep,.373);
 b.block(v(0,8.574,-.373),2.98,.156,4.091,gold,.514);
 for(let j of [-1,1]){
   b.cyl(v(.901*j,5.024,.63),.216,6.838,brass,10,.486);
   b.cyl(v(1.068*j,5.024,-.718),.267,6.838,copper,12,.461);
   for(let y=2.065;y<8.65;y+=1.253)b.cyl(v(1.068*j,y,-.718),.332,.181,brass,10,.546);
   b.cyl(v(j*.89,4.353,2.307),.157,5.12,bronze,8,.487);
   b.cyl(v(j*.89,6.966,2.307),.22,.236,gold,10,.519);
 }
 b.block(v(0,1.593,2.193),2.427,2.16,2.747,green,.35);
 b.block(v(0,1.293,2.343),2.657,1.272,2.845,iron,.397);
 b.cyl(v(0,4.468,2.965),1.137,4.008,copper,16,.477);
 for(let y of [2.48,2.763,3.336,5.628,6.161,6.484]){
   b.cyl(v(0,y,2.965),1.228,.197,y===6.484||y===2.48?green:brass,16,.524);
 }
 b.cyl(v(0,6.683,2.965),.782,.311,iron,16,.36);
 b.cyl(v(0,6.92,2.965),.555,.24,gold,16,.48);
 return b;
}
function orbit(){
 const b=new Shape();
 const planets=[[.47,1.224,0x31cae1],[2.153,.927,0xea5324],[3.638,.674,gilt],[4.961,1.041,0x60a8e3]];
 for(const [a,r,c] of planets){
   const p=v(9.699*cos(a),9.699*sin(a),.97);
   b.orb(p,r,r,r,c,18,10,.493,true,.575);
   b.hoop(p,v(.493,.939,.227),r*.988,r*.062,gilt,26,5,.657);
   if(r>=1)b.hoop(p,v(.384,-.97,.247),r*1.376,r*.105,gold,26,5,.528);
 }
 b.hoop(v(0,0,.852),axisZ,9.709,.087,brass,80,6,.527);
 return b;
}
export function* timepiece(land){
 const {view}=land;
 const center=world(0,hub,clockZ),cp=(x,y,z)=>place(center,x,y,z);
 land.put('span of hours',clockFrame,world(0,0,clockZ));
 land.put('clock suspension',clockChains,world(0,0,clockZ));yield;
 land.put('enamel',casing,center);
 land.painter.type('dial',cp(0,0,.688),face*2,face*2);
 land.painter.type('great',world(0,10.359,clockZ-2.329),13.992,2.588);
 yield;
 const hour=land.actor('hour',()=>minuteHand(4.485,1.347,0x101b25),cp(0,0,.8));
 const minute=land.actor('minute',()=>minuteHand(6.552,1.042,0x0a131d),cp(0,0,1.032));
 const second=land.actor('second',()=>minuteHand(6.973,.233,0xb11214,true),cp(0,0,1.288));
 const orrery=land.actor('planets',orbit,center);
 const targets=[{node:hour,radius:8.86}];
 const pulse=(age,wave)=>max(windowed(7.72,8.28,9.032,10.061,age),windowed(0,.39,1.348,2.053,wave));
 land.updaters.push(({age,wave})=>{
   const tick=floor(age),jump=smooth(.028,.125,age-tick),bounce=sin(PI*smooth(.104,.243,age-tick));
   const seconds=26+tick+jump+.061*bounce;
   second.rotation.z=-seconds*TAU/60;
   minute.rotation.z=-(8+seconds/60)*TAU/60;
   hour.rotation.z=-(10+(8+seconds/60)/60)*TAU/12;
   orrery.rotation.z=-.212*age-1.038*windowed(.053,1.121,1.652,4.613,wave)-.379*smooth(7.746,9.623,age);
   if(age>-.756&&age<10.415)view.keeperTarget=targets;
   view.u.meridian.value.z=pulse(age,wave);
 });
 land.ornaments.push((state,lights)=>{
   const {age,wave}=state;
   if(age>11.19)return;
   const call=pulse(age,wave);
   for(let i=0;i<12;i++){
     let a=TAU*i/12,p=cp(9.95*cos(a),9.95*sin(a),.586);
     lights.add(p,4.048,4.048,light,.563,.25);
     let power=call*(.54+.393*cos(a*2.+age*13.33));
     lights.add(p,7.342,7.342,0x7afff5,power,.181);
   }
   lights.add(cp(0,0,2.13),5.36,5.36,lemon,.264+.42*call,.316);
 });
 yield;
 for(const k of [-1,1]){
   let x=14.188*k,y=17.214;
   land.put('hydraulic',pressurePost,world(x,0,clockZ));
   const gear1=land.actor('great wheel',()=>gear(4.032,36,gold,bronze,9,.407),world(x,y,clockZ-1.576));
   const gear2=land.actor('inverter',()=>gear(2.464,22,copper,bronze,6,.453),world(x+6.496*k,y,clockZ-1.576));
   const gear3=land.actor('governor',()=>gear(1.792,16,brass,rust,5,.338),world(x+6.496*k,y+4.256,clockZ-1.576));
   const gear4=land.actor('pinion',()=>gear(1.568,14,leaf,deep,5,.32),world(x+6.496*k,y-4.032,clockZ-1.576));
   const plume=land.actor('wing'+k,()=>wing(k),cp(7.661*k,.812,-.025));
   const pump=land.actor('spindle',()=>{
     const b=new Shape();b.cyl(v(0,-2.775),.302,5.55,stone,12,.627);
     b.cyl(v(0,-.678),.462,1.28,gold,12,.564);
     b.block(v(),1.195,.834,.786,green,.48);
     b.rod(v(0,0,.34),v(0,0,.731),.34,brass,10,.5);
     return b;
   },world(x,11,clockZ-2.965));
   const crank=land.actor('crank',()=>{
     const b=new Shape();
     b.block(v(0,3.038,0),.667,6.076,.383,bronze,.522);
     b.block(v(0,3.038,.204),.34,6.076,.169,gold,.426);
     for(let y of [0,6.076]){
       b.rod(v(0,y,-.283),v(0,y,.33),.603,brass,12,.483);
       b.rod(v(0,y,y===0?-.631:-2.017),v(0,y,.496),.385,deep,12,.426);
       b.rod(v(0,y,.48),v(0,y,.626),.247,gilt,8,.424);
     }return b;
   },world(x,11,clockZ-3.636));
   land.updaters.push(({age,wave})=>{
     const f=pulse(age,wave);
     const phase=age*1.626+.718+.604*smooth(7.6,9.816,age)+1.624*windowed(.012,1.618,1.829,4.718,wave);
     const a=-k*phase;
     gear1.rotation.z=a;gear2.rotation.z=-a*36/22+PI/22;
     gear3.rotation.z=a*36/16+PI/32;gear4.rotation.z=a*36/14-PI/28;
     plume.rotation.z=k*(.025*sin(age*1.68)-.234+.464*f);
     const off=2.586*cos(a),low=y+2.586*sin(a)-sqrt(6.076**2-off**2);
     crank.rotation.z=-Math.asin(off/6.076);
     crank.position.y=low;pump.position.y=low;
   });
   land.ornaments.push(({age,wave},lights,steam)=>{
     if(age<3.339||age>11.231)return;
     const blow=pulse(age,wave);
     const f=mod(age*1.62+.718,TAU);
     for(let j=0;j<7;j++){
       const t=mod((f+k*1.57-.099*j)/TAU,1);
       const q=windowed(0,.072,.112,.42,t)*(.58+.358*blow);
       const p=world(x+k*(1.3+9*t),6.117+8.666*t*t+.166*cos(j*27),clockZ-2.741-j*.091);
       steam.add(p,.367+t*15,.592+t*9.19,chalk,q,j*.338,t*3.);
     }
     if(blow>.01)for(let j=0;j<5;j++){
       const t=mod(age*1.166+j*.2,1.);
       const p=world(x+k*(.7+7*t),15.86+5.86*t*t,clockZ-1.22);
       steam.add(p,1.35+4*t,2.476+3.6*t,chalk,.629*blow*(1.-t),j*.293,t*2.);
     }
   });
   yield;
 }
}


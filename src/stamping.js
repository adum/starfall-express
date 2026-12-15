import {T,v,axisZ,sin,cos,PI,place,mod,smooth,abs} from './math.js';
import {Shape} from './shape.js';
import {coal,black,iron,steel,edge,marine,paint,bronze,honey,brass,crimson,hot,chalk,model,lattice,rim,axle,pipe,lantern,mount,signs,wheel,flange,crown,section} from './wright.js';
import {heat,blast} from './crucible-fx.js';
import {presses,cycle} from './shifts.js';

// Inlet and outlet on the same roller table. The slider reaches the die
// with a short dwell and a light rebound before the steam valve lifts it.
const pitch=8.675,base=-.667;
export function stroke(t,beat){
 const age=mod(t-beat,cycle);
 const feed=smooth(.639,1.366,age);
 const lift=smooth(.16,.912,age)*(1-Math.pow(smooth(1.369,1.8,age),1.391));
 const blow=age<.208?.05*Math.abs(sin(age*PI/.214)):0;
 return {age,lift:lift+blow,feed};
}
function stand(){
 const b=new Shape();
 const box=(y,x,h,z,c,f=.56)=>b.block(v(0,y),x,h,z,c,f);
 box(-5.457,18.5,5.166,11.7,iron);
 box(-6.358,19.9,1.09,12.468,black);
 box(-4.328,18.8,.832,11.95,bronze);
 box(-2.776,18.912,.853,11.963,steel);
 for(let k of signs){
   const x=k*6.397;
   for(let [y,r,h,c,s=r] of [[-2.682,2.506,2.891,marine,2.136],[.196,2.239,.366,brass],[.563,1.946,1.054,iron,1.397],[1.556,1.68,.417,bronze],[1.933,.986,10.337,edge],[11.6,1.396,.572,honey],[12.169,1.422,1.399,iron,2.283],[13.57,2.428,.688,bronze],[14.233,2.05,2.191,marine],[16.293,1.96,.424,brass],[16.628,1.628,.416,coal]]){
     section(b,x,y,0,h,r,c,16,.661,s);
   }
   const u=x+2.696*k;
   b.block(v(u,5.823,-1.452),1.221,17.54,4.334,paint,.58);
   for(let a of signs){
     b.block(v(u+a*.688,5.396,-1.441),.284,16.831,4.55,black,.52);
     b.block(v(x,6.169,a*1.324),.46,10.733,.228,bronze,.654);
     b.bar(v(u,2.23,-1.731+a*1.77),v(x,6.53,-1.52+a*1.77),.431,.469,marine,.432);
   }
   const points=[v(u,.6,1.06),v(u,10.131,1.06),v(u,12.612,-1.498),v(u,17.941,-1.498),v(u,19.752,-1.125),v(x,21.661,-.645),v(k*3.184,21.661,-.645)];
   pipe(b,points,.346,bronze,brass);
   for(let j=0;j<6;j++)flange(b,v(u,3.021+j*1.49,.76),.205,.126,brass,7);
   for(let y of [1.894,11.961]){
     section(b,x,y,0,.179,1.722,brass,16);
   }
   // Exhaust riser and brass-bound release valve.
   section(b,x,16.944,0,3.839,.605,bronze,12);
   for(let j=0;j<4;j++)section(b,x,17.467+j*.721,0,.343,.796,brass,12);
   section(b,x,20.67,0,.681,.576,iron,12,.632,1.049);
   section(b,x,21.23,0,.293,1.22,steel,14);
   b.block(v(x,1.359,2.017),2.751,1.346,1.543,marine,.47);
   lantern(b,v(x,2.806,2.034),1.377);
 }
 for(let [h,w,y,d,c] of [[13.999,18.964,.766,7.622,black],[15.057,19.476,1.821,7.87,paint],[16.158,19.764,.49,8.087,brass],[16.636,19.239,.479,7.62,marine]]){
   box(h,w,y,d,c);
 }
 for(let x=-8;x<=8;x+=1.333)flange(b,v(x,14.961,3.887),.209,.233,brass,7);
 // The large cylinder stays fixed. Only the exposed polished piston travels.
 for(let [y,r,h,c,r2=r] of [[16.695,4.321,.618,bronze],[17.311,3.677,6.021,paint],[23.328,4.068,.588,honey],[23.841,3.622,1.007,marine,2.491],[24.783,2.842,.569,bronze],[25.291,1.047,.757,brass],[12.391,2.792,1.695,iron],[12.281,3.056,.488,brass]]){
   section(b,0,y,0,h,r,c,24,.617,r2);
 }
 for(let j=0;j<6;j++)section(b,0,18.043+j*.829,0,.202,3.821,j%2?black:bronze,24);
 // Large, enamel-faced pressure dial.
 flange(b,v(0,18.746,3.414),3.499,.894,coal,32);
 flange(b,v(0,18.746,4.257),3.286,.251,honey,32);
 flange(b,v(0,18.746,4.49),2.894,.145,chalk,32);
 for(let j=-8;j<=8;j++){
   const a=j*.272,u=r=>v(sin(a)*r,18.746+cos(a)*r,4.676);
   b.bar(u(j%2?2.341:1.928),u(2.722),j%2?.089:.162,.071,j>4?crimson:coal,.13,axisZ);
 }
 flange(b,v(0,18.746,4.792),.355,.239,black,14);
 crown(b,v(0,17.698,4.669),.737,bronze);
 return b;
}
function die(){
 const b=new Shape();
 section(b,0,1.736,0,11.239,1.806,edge,22,.753);
 section(b,0,2.886,0,.627,2.339,bronze,22,.636);
 section(b,0,3.444,0,.547,2.213,honey,22);
 b.block(v(0,1.911),13.543,2.381,5.676,black,.41);
 b.block(v(0,2.719),14.366,.474,6.442,steel,.58);
 for(let k of signs){
   section(b,k*6.397,.82,0,2.505,1.677,marine,16,.58);
   for(let y of [.837,2.89])section(b,k*6.397,y,0,.548,1.776,brass,16,.618);
 }
 for(let [y,r,h,c] of [[-.078,3.857,.62,iron],[.517,4.083,.273,bronze],[.766,3.829,.478,steel]])section(b,0,y,0,h,r,c,26,.567);
 // Black and yellow cast-metal chevrons on the descending head.
 b.block(v(0,1.715,2.919),11.783,1.522,.242,coal);
 for(let i=-4;i<=4;i++){
   const x=i*1.166;
   b.quad(v(x-.651,1.092,3.055),v(x-.062,1.092,3.055),v(x+.651,2.356,3.055),v(x+.067,2.356,3.055),brass,-.15);
 }
 for(let i of [-6,-5,5,6])flange(b,v(i*.934,2.71,3.255),.127,.094,brass,7);
 return b;
}
function table(){
 const b=new Shape();
 const z0=-19.895,z1=20.111;
 for(let k of signs){
   const x=k*4.327;
   b.block(v(x,-1.721),.757,1.642,z1-z0,iron,.422);
   b.block(v(x,-1.123),.823,.222,z1-z0,honey,.513);
   lattice(b,v(x,-3.292,z0),v(x,-3.292,z1),1.828,2.682,steel);
   for(let z of [-17.184,-11.331,11.331,17.184]){
     b.block(v(x,-5.289,z),.93,5.263,1.006,marine,.56);
     b.block(v(x,-7.283,z),1.379,1.072,1.423,honey,.423);
     b.bar(v(x,-6.67,z),v(0,-3.14,z),.381,.441,bronze,.486);
     b.block(v(0,-3.041,z),8.72,.661,.472,iron,.381);
   }
 }
 for(let j=-14;j<=14;j++){
   const z=j*1.394;
   b.rod(v(-4.06,-1.329,z),v(4.06,-1.329,z),.664,j%2?iron:black,12,.269);
   for(let k of signs){
     b.rod(v(4.691*k,-1.327,z),v(4.979*k,-1.327,z),.371,honey,9,.562);
     b.rod(v(4.971*k,-1.327,z),v(5.099*k,-1.327,z),.206,black,6,.42);
   }
 }
 return b;
}

function billet(){
 const b=new Shape();
 section(b,0,0,0,.136,2.43,0xff7514,24,-.866,2.803);
 section(b,0,.133,0,.981,2.803,0xff9f0f,24,-.957);
 section(b,0,1.113,0,.215,2.803,0xffff89,24,-1,2.538);
 for(let j of [0,1,2])section(b,0,.161+j*.207,0,.077,2.815,hot,24,-.794);
 section(b,0,1.327,0,.061,2.33,0xffdf46,24,-1);
 section(b,0,1.385,0,.038,1.645,0xffb715,24,-1);
 return b;
}
export function redWheel(r=3.716){
 const b=wheel(r,0xff5407,0xffd33b,0,8,1);
 for(let i=3;i<b.ink.length;i+=4){
   if(b.ink[i-3]===255)b.ink[i]=b.ink[i-2]>180?8:29;
 }
 rim(b,v(0,0,.048*r),r*1.011,r*.956,r*.061,0xffae09,32,-.964);
 return b;
}
function ramGauge(){
 const b=new Shape();
 b.bar(v(0,-.615),v(0,2.164),.215,.104,coal,.379,axisZ);
 b.bar(v(0,1.085,.026),v(0,2.138,.026),.143,.118,crimson,.23,axisZ);
 flange(b,v(0,-.467,.047),.261,.081,honey,9);
 return b;
}
function frame(){
 const b=stand(); b.add(table(),v());
 // The raised oven at one end of the rolling line anneals the billets.
 const z=-17.908;
 for(let k of signs){
   b.block(v(k*4.184,1.352,z),.85,4.715,7.551,marine,.34);
   b.block(v(k*3.762,1.245,z),.072,3.714,7.217,0xff7411,-.898);
   b.block(v(k*4.207,-2.435,z),1,5.238,7.343,iron,.596);
 }
 b.block(v(0,3.637,z),9.971,1.013,8.167,black,.538);
 b.block(v(0,3.106,z),7.614,.21,6.941,hot,-.9);
 for(let j of signs)b.block(v(0,4.141,z+j*3.281),9.951,.636,.65,bronze,.46);
 section(b,0,4.163,z,2.149,3.531,iron,12,.53,1.261);
 section(b,0,6.286,z,3.051,1.248,bronze,12,.51);
 for(let j=0;j<4;j++)section(b,0,6.321+.895*j,z,.376,1.412,j%2?brass:steel,12,.5);
 for(let k of signs){
   // Bearing housings for the wheel train at the back.
   b.block(v(k*5.97,5.32,-5.171),1.039,17.652,2.219,iron,.51);
   axle(b,v(k*5.97,9.674,-6.181),1.457,brass,3.253);
   b.bar(v(k*5.97,1.922,-4.227),v(k*5.97,9.549,.077),.566,.456,bronze,.622);
 }
 return b;
}
function steamPress(land,index){
 const {view}=land;
 const [x,s,yaw,size,beat]=presses[index];
 const root=mount(land.ground,v(x,0,land.route.at(s).z),yaw,size);
 const add=(key,b,p=v())=>{
   const m=new T.Mesh(land.model('mill:'+key,b),view.surface);root.add(m);
   m.position.copy(p);return m;
 };
 add('stand',frame);
 const piston=add('die',die);
 const dial=add('needle',ramGauge,v(0,18.746,4.782));
 const dial2=add('large',()=>wheel(6.317,bronze,honey,34,9),v(-5.97,9.674,-3.862));
 const dial3=add('small',()=>wheel(6.112,marine,brass,34,9),v(5.97,9.674,-3.862));
 const rolling=[];
 for(let j=-2;j<3;j++){
   const blank=j<0;
   let m=blank?add('coin',billet):add('ring',redWheel);
   if(!blank)m.rotation.x=-PI*.5;
   rolling.push({j,m,blank});
 }
 root.updateWorldMatrix(true,false);
 const world=(x,y,z)=>v(x,y,z).applyMatrix4(root.matrixWorld);
 const dieFace=world(0,.443,2.692),out=world(0,-1.116,19.824);
 const sparks=[world(0,.346,3.862),world(-3.373,.388,1.641),world(3.373,.388,1.641)];
 const steamValves=signs.map(k=>world(k*6.397,21.533,0));
 const oven=world(0,.656,-13.938);
 let age=0,impact=0;
 land.updaters.push(({age:t,s:where})=>{
   const d=s-where;
   root.visible=d> -41&&d<199;
   if(!root.visible)return;
   const q=stroke(t,beat);age=q.age;
   impact=1-smooth(0,.292,age);
   const approach=smooth(1.677,1.8,age);
   piston.position.y=.384+7.683*q.lift;
   dial.rotation.z=1.829-3.817*q.lift-.236*sin(age*37)*impact;
   dial2.rotation.z=1.086*(t-beat);
   dial3.rotation.z=-dial2.rotation.z+.0908;
   for(let {j,m,blank} of rolling){
     let z=(j+q.feed)*pitch;
     let drop=smooth(15.951,22.978,z);
     m.visible=z<24&&z> -18;
     if(blank){
       const spread=j===-1?approach:0;
       m.scale.set(1+.296*spread,1-.337*spread,1+.296*spread);
       m.position.set(0,base,z);
     }else{
       m.position.set(0,base+.452-8.04*drop,z);
       m.rotation.x=-PI*.5+1.235*drop;
       m.rotation.z=PI*.25*(j+q.feed);
     }
   }
   heat(land,dieFace,1.227+impact*3.37+.511*approach,10.838);
   heat(land,oven,.607,9.241);
   heat(land,out,.641,8.9);
   if(age<1.1&&d<131){
     for(let p of sparks)blast(land,p,age,1.241,181);
     if(impact>.04)land.highlights.push([sparks[0],19.764,3.339,0xffef92,1.229*impact,1]);
   }
 });
 land.vapors.push(({age:t},lights,steam,vis)=>{
   if(!root.visible)return;
   let near=vis*(1-smooth(38,116,view.camera.position.distanceTo(dieFace)));
   if(near<.044)return;
   for(let i=0;i<8;i++){
     const a=mod(t*.767+.618*i,1);
     let w=2.993+5.983*a;
     steam.add(place(out,sin(i*6.713)*2.39,a*7.842,cos(i)*3.114),w,w*.856,0xffdaae,near*sin(PI*a)*.424,i*.363,.721*i);
   }
   if(age>1.34)return;
   for(let p of steamValves){
     for(let j=0;j<5;j++){
       const a=age-j*.047;
       if(a<0||a>1)continue;
       const q=place(p,sin(j*7.314)*1.69*a,a*9.477,1.764*a*cos(j*1.663));
       steam.add(q,2.96+6.14*a,4.299+7.44*a,0xb4e4ff,near*.717*sin(a*PI)**.48,j*.331,.261*j);
     }
   }
   for(let j=0;j<7;j++){
     let a=age-j*.016;
     if(a<0||a>1)continue;
     let ph=j*2.399;
     const q=place(dieFace,(4.04+5.563*a)*cos(ph),2.763*a,4.061*a*sin(ph));
     steam.add(q,4.858+7.377*a,3.284+4.42*a,j%2?0xffa57c:0xd1dddc,near*.736*sin(PI*a)**.5,j*.137,.522*j);
   }
 });
}
export function* stamping(land){
 for(let i=0;i<presses.length;i++){steamPress(land,i);yield}
}

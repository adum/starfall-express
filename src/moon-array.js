import {v,axisZ,place,sin,cos,TAU,turn,smooth,hash} from './math.js';
import {Shape} from './shape.js';
import {regolith} from './moon-ground.js';
import {radial,sides,white,chalk,frost,slate,steel,graphite,ink,teal,orange,
 cyan,ice} from './moon-kit.js';

export function foot(x,d){
 return v(x,regolith(x,d).y,-d);
}
function base(){
 const b=new Shape();
 b.cyl(v(),5.479,2.221,slate,12,.388,4.672,false);
 b.cyl(v(0,1.289),4.742,.632,orange,12,.51,4.618,false);
 b.cyl(v(0,4.871),3.534,6.716,white,12,.509,1.927);
 b.cyl(v(0,7.911),2.76,1.226,graphite,12,.578);
 b.cyl(v(0,8.544),2.424,.182,cyan,12,-.589);
 b.cyl(v(0,9.516),1.821,1.894,steel,12,.691,1.689);
 for(let j=0;j<6;j++){
   const a=TAU*j/6;
   b.bar(radial(4.127,1.044,a),radial(1.832,7.562,a),.516,.716,steel,.46);
   b.bar(radial(4.127,1.044,a),radial(3.447,2.826,a),.797,.931,white,.53);
 }
 return b;
}

function reflector(){
 const b=new Shape();
 // A 16-metre paraboloid. The four spars meet at the feed horn.
 const dish=(r,a)=>v(sin(a)*r,cos(a)*r,2.09+r*r*.05164);
 for(let i=0;i<32;i++){
   const a=TAU*i/32,d=TAU*(i+1)/32;
   for(let j=0;j<5;j++){
     const r=.621+j*1.474;
     b.quad(dish(r,a),dish(r,d),dish(r+1.475,d),dish(r+1.475,a),
       j===0?steel:(i%4?white:frost),.58);
   }
   if(i%2===0)b.rod(dish(1.242,a),dish(7.858,a),.089,slate,4,.556);
   if(i%8===0){
     b.rod(dish(7.927,a),v(0,0,8.268),.142,steel,6,.511);
     b.rod(dish(7.903,a),dish(7.011,a),.236,orange,6,.472);
   }
 }
 b.hoop(v(0,0,5.406),axisZ,8.056,.236,steel,32,5,.593);
 b.hoop(v(0,0,5.398),axisZ,7.71,.168,chalk,32,4,.54);
 b.rod(v(0,0,-1.96),v(0,0,2.336),1.61,graphite,16,.62,2.476);
 b.rod(v(0,0,.39),v(0,0,2.633),2.173,frost,16,.582,2.966);
 b.rod(v(0,0,2.645),v(0,0,3.027),1.351,teal,16,.676,1.168);
 b.rod(v(0,0,2.997),v(0,0,3.367),.787,ice,12,-.811);
 b.rod(v(0,0,7.223),v(0,0,9.363),.663,orange,10,.577,1.001);
 b.rod(v(0,0,9.372),v(0,0,9.687),.836,ink,10,.381);
 b.orb(v(0,0,9.802),.358,.358,.522,0xff3c12,8,4,-.912);
 b.rod(v(-2.717,0,0),v(2.717,0,0),1.436,slate,12,.52);
 return b;
}

function receivers({land,batch,pose,updates,particles}){
 const dishes=[
   [10.821,62,1.154,-.85],[-79,74,1.018,.76],[-101,62,.734,.81],
   [113,158,1.16,-.77],
   [-86,227,1.21,.463],[-67,308,1.19,.73],
   [139,322,1.583,-.941],
   [-117,424,1.156,.62],[58,456,1.17,-1.216]
 ];
 const reflectorPose=batch(reflector(),dishes.length),horn=v(0,0,9.826);
 const stations=dishes.map(([x,d,size,yaw],i)=>{
   const center=foot(x,d);
   land.put('receiver',base,center,size);
   return {p:place(center,0,10.917*size,0),d,size,yaw,phase:i*2.14,light:v()};
 });
 updates.push(({s,age:t,wave})=>{
   const hello=windowSignal(wave);
   for(const o of stations){
     if(o.d<s-66||o.d>s+386)continue;
     const yaw=o.yaw+.463*sin(t*.82+o.phase)+hello*.434;
     const angle=-.498-.224*cos(.634*t+o.phase*1.281)-hello*.159;
     const m=pose(o.p,yaw,angle,0,o.size);
     o.light.copy(horn).applyMatrix4(m);
     reflectorPose(m);
   }
 });
 particles.push(({s,age:t,wave},lights)=>{
   for(const {light,d,size,phase} of stations){
     if(d<s-61||d>s+235)continue;
     const k=.373+.34*sin(t*7.82+phase);
     lights.add(light,4.819*size,4.819*size,0xff4124,k,.224);
     if(wave<2.6)lights.add(light,11.3*size,8.4*size,cyan,windowSignal(wave),.45);
   }
 });
}
function windowSignal(wave){
 return wave<2.6?smooth(0,.716,wave)*smooth(2.581,1.557,wave):0;
}

function panel(){
 const b=new Shape();
 // Foil backing and two independent banks of deep indigo cells.
 for(const j of sides){
   const x=j*3.642;
   b.block(v(x),7.033,6.228,.213,frost,.628);
   for(let i=0;i<5;i++)for(let k=0;k<4;k++){
     const c=hash(i,k,j)>.56?0x1e3d92:0x151d65;
     const p=v(x+(i-2)*1.346,(k-1.5)*1.483,.138);
     const cell=(a,d,h)=>b.quad(place(p,a,-.718,h),place(p,d,-.718,h),
       place(p,d,.718,h),place(p,a,.718,h),c,.886,axisZ);
     cell(-.649,.649,0);
     b.quad(place(p,-.218,-.704,.02),place(p,-.165,-.704,.02),
       place(p,-.165,.704,.02),place(p,-.218,.704,.02),0x669be8,.55,axisZ);
   }
   b.block(v(x,0,-.181),6.872,6.061,.169,ink,.498);
   for(const k of sides)b.block(v(x,3.11*k,.084),7.24,.187,.318,steel,.616);
 }
 b.block(v(0,0,-.369),13.989,.364,.532,graphite,.625);
 b.block(v(0,0,.134),.241,6.33,.614,orange,.59);
 return b;
}
function motor(){
 const b=new Shape();
 b.cyl(v(),1.83,1.581,steel,8,.523,1.316);
 b.cyl(v(0,2.574),.612,3.697,white,8,.584,.455);
 b.cyl(v(0,3.276),.611,.477,orange,8,.424);
 b.rod(v(-.891,4.132),v(.891,4.132),.652,graphite,8,.482);
 return b;
}
export function* telemetry(plant){
 const {land}=plant;
 receivers(plant);
 yield;
 const cells=land.model('cells',panel),posts=land.model('panel mounts',motor);
 cells.userData.cull=[0,274];posts.userData.cull=[0,277];

 const fields=[
   // origin, columns, rows, azimuth, size
   [-91,31,3,2,.226,.921],[32,46,3,2,.229,.773],[31,66,2,1,.169,.847],
   [-56,71,2,2,-.311,.715],[80,93,3,2,.148,1.061],
   [-113,149,2,3,.321,1.016],[103,198,2,1,-.057,1.081],
   [-118,236,3,3,.213,1.118],[-104,277,4,2,.223,1.13],
   [117,249,2,2,.062,.913],[-52,300,3,1,-.058,.77],
   [-112,358,3,2,-.137,1.131],[-111,396,3,1,.158,1.02],
   [72,439,3,2,.157,1.041],[13,488,2,2,.246,1.01],[-62,491,3,2,.293,.986]
 ];
 for(const [x,d,n,m,yaw,size] of fields){
   for(let j=0;j<n;j++)for(let k=0;k<m;k++){
     const delta=turn(v(j*15.327,0,-k*9.123).multiplyScalar(size),yaw);
     const p=foot(x+delta.x,d-delta.z);
     land.props.put(posts,p,size,yaw);
     const q=place(p,0,4.798*size,0);
     const angle=-.621-.19*cos(x*.31);
     land.props.put(cells,q,size,yaw,0,angle);
   }
   yield;
 }
}

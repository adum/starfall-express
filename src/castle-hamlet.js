import {T,v,place,turn,cos,sin,TAU,PI,tint,rng} from './math.js';
import {Shape} from './shape.js';
import {ground} from './castle-country.js';
import {stone,shade,cream,opening,spire,slate} from './castle-stone.js';
import {blue,iron,gold,red,wine,oak} from './castle-fabric.js';

const timber=0x542b22,plaster=0xffedc2,brick=0xa44027;
function cottage(style){
 const b=new Shape(),tall=style%2,h=tall?6.773:4.116;
 const roof=[0xe1a746,0xa63b23,0xc66a2c,0x3b557c,0xb37130,0xbd4e2a][style];
 const w=4.373;
 b.block(v(0,-1.626),8.683,4.695,10.475,shade);
 b.block(v(0,h*.5),8,h,10,plaster);
 for(let j=0;j<=tall;j++){
   const y=3.088*j;
   b.block(v(0,y+.608),8.231,.319,10.27,timber);
   b.block(v(0,y+3.36),8.233,.333,10.272,timber);
   for(let k of [-1,1]){
     for(let i=-2;i<=2;i++){
       const x=i*1.939,z=5.078*k;
       b.block(v(x,y+1.977,z),.266,3.273,.246,timber);
       if((j||k<0||i>0)&&Math.abs(i)===1){
         const panel=(dy,w,h,c)=>b.block(v(x*.5,y+dy,k*(c===timber?5.196:5.084)),w,h,.158,c);
         panel(1.968,1.234,1.492,style===1?0xffba4f:0x334258);
         panel(2.081,1.289,.158,timber);
         panel(1.964,.123,1.571,timber);
         panel(1.153,1.431,.211,timber);
         continue;
       }
       if(!i||(!j&&i<0))continue;
       b.bar(v(x,y+.713,z),v(x-Math.sign(x)*1.921,y+3.238,z),.205,.221,timber);
     }
     for(let i=-2;i<=2;i++){
       b.block(v(4.097*k,y+1.977,i*2.014),.24,3.26,.242,timber);
       if(i===2||i===-2)continue;
       const box=(x,dy,z,w,h,d,c)=>b.block(v(x*k,y+dy,2.06*i+z),w,h,d,c);
       box(4.162,1.972,0,.127,1.556,1.206,0x293443);
       box(4.291,1.972,0,.134,1.519,.094,stone);
       box(4.293,2.129,0,.146,.103,1.225,stone);
     }
   }
 }
 b.block(v(-1.961,1.493,5.219),1.836,3.012,.307,oak);
 b.block(v(-1.941,2.933,5.217),2.37,.35,.948,timber);
 b.orb(v(-1.434,1.303,5.401),.121,.137,.119,gold,6,4);
 for(let k of [-1,1]){
   const z=k*5.012;
   b.tri(v(-4,h,z),v(4,h,z),v(0,h+4.503,z),plaster);
   b.block(v(0,h+1.96,z),.282,4.489,.321,timber);
   b.block(v(0,h-.28,z),8.79,.372,.534,timber);
   b.bar(v(0,h+4.528,z),v(4.867,h-.518,z),.436,.352,timber);
   b.bar(v(0,h+4.528,z),v(-4.867,h-.518,z),.436,.352,timber);
   for(let i=0;i<6;i++){
     const edge=(u,d)=>v(4.919*k*u,h+4.793-u*5.059,d*5.736);
     const a=edge(i/6,-1),c=edge((i+1)/6,1);
     b.quad(a,edge((i+1)/6,-1),c,edge(i/6,1),tint(roof,i%2?.964:1.056),.092);
   }
   b.bar(v(4.81*k,h-.221,-5.71),v(4.81*k,h-.221,5.71),.528,.457,tint(roof,.88));
 }
 b.block(v(0,h+4.775,0),.458,.366,11.837,tint(roof,1.129));
 b.block(v(2.23,h+3.286,-2.64),1.174,5.138,1.155,brick);
 b.block(v(2.23,h+5.722,-2.64),1.41,.314,1.42,shade);
 return b;
}

function millBase(){
 const b=new Shape();
 b.cyl(v(0,7.581),5.388,22.533,plaster,16,.054,3.272,false);
 b.cyl(v(0,1.241),5.267,5.967,shade,16,.07,4.653,false);
 b.cyl(v(0,17.979),3.947,.973,timber,16,.208);
 b.cyl(v(0,10.37),4.45,.513,timber,16,.208);
 for(let i=0;i<12;i++){
   const a=i*TAU/12;
   b.block(v(4.393*sin(a),7.08,4.393*cos(a)),1.145,2.569,.43,iron,.174,a);
   b.block(v(3.789*sin(a),13.573,3.789*cos(a)),.304,6.971,.356,timber,.08,a);
 }
 spire(b,v(0,18.157),4.309,5.671,0x873c29);
 b.rod(v(0,16.169,1),v(0,16.169,5.58),.637,timber,9);
 return b;
}

function sails(){
 const b=new Shape();
 for(let i=0;i<4;i++){
   const a=i*PI/2;
   const at=(x,y,z=0)=>v(x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z);
   b.bar(at(0,0),at(0,13.283),.398,.459,timber);
   b.quad(at(0,3),at(0,12.978),at(3.026,12.978),at(2.344,3),0xfff1cf,-.138);
   b.bar(at(2.344,3),at(3.021,12.978),.127,.132,timber);
   for(let j=0;j<9;j++){
     const h=3+1.244*j;
     b.bar(at(-.239,h,.053),at(2.437+j*.082,h,.053),.133,.167,oak);
   }
   b.quad(at(-.04,11.252,.063),at(-.04,11.827,.063),at(2.927,11.827,.063),at(2.794,11.252,.063),wine);
 }
 b.rod(v(0,0,-.5),v(0,0,.672),1.128,iron,11,.483);
 b.orb(v(0,0,.766),.711,.711,.398,gold,9,6,.506);
 return b;
}

function church(){
 const b=new Shape();
 b.block(v(0,5),14,16,28,stone);
 for(let k of [-1,1]){
   b.quad(v(8.35*k,12,15),v(0,19,15),v(0,19,-15),v(8.35*k,12,-15),slate,.126);
   for(let j=0;j<5;j++){
     opening(b,v(7.042*k,3,-11+5*j),2.079,6.41,k*PI/2,true);
     b.block(v(k*7.197,4.997,-8.5+5*j),1.488,15,1.438,cream);
   }
 }
 b.block(v(0,12,14),10.534,29.456,10.525,stone);
 b.block(v(0,26,14),11.313,1.442,11.314,cream);
 for(let a=0;a<4;a++){
   const p=turn(v(0,17,5.326),a*PI/2);
   opening(b,place(p,0,0,14),3.47,7.181,a*PI/2,true);
 }
 spire(b,v(0,26.435,14),6.656,21.933,slate,8);
 b.block(v(0,49.646,14),.337,5.064,.331,gold,.348);
 b.block(v(0,50.47,14),3.467,.35,.341,gold,.36);
 return b;
}

function pavilion(team){
 const b=new Shape(),c=team?red:blue;
 const point=(i,h,d)=>v(d*sin(i*TAU/16),h,d*cos(i*TAU/16));
 for(let j=0;j<16;j++){
   const dye=j%2?plaster:c;
   b.quad(point(j,3,4.093),point(j+1,3,4.093),point(j+1,7.514,.464),point(j,7.514,.464),dye);
   if(j>0&&j<15)b.quad(point(j,3,3.971),point(j+1,3,3.971),point(j+1,-.81,3.816),point(j,-.81,3.816),dye);
   b.tri(point(j,3.076,4.101),point(j+1,3.076,4.101),point(j+.5,2.361,4.15),gold);
   if(j%2)b.rod(point(j,3,4.091),point(j,-.187,5.189),.051,oak,4);
 }
 b.cyl(v(0,7.569),.579,.878,gold,7,.441,.054);
 b.cyl(v(0,8),.064,2,oak,5);
 b.tri(v(0,8.95),v(2.258,8.559,.195),v(0,8.092),c,-.212);
 return b;
}

export function* hamlet(site){
 const {town,land,put,build,flags}=site,r=rng(792781),mills=[],chimneys=[];
 const sites=site.plots=[];
 function addMill(x,z,a,size){
   const y=ground(x,z);
   put('windmill',millBase,v(x,y,z),size,a);
   const wheel=new T.Mesh(land.model('sails',sails),land.view.surface);
   wheel.userData.mobile=true;
   wheel.position.copy(turn(v(0,16.169,5.364).multiplyScalar(size),a)).add(v(x,y,z));
   wheel.scale.setScalar(size);
   wheel.rotation.set(0,a,.18,'YXZ');
   town.add(wheel);mills.push(wheel);sites.push([x,z,10]);
 }
 addMill(-208,115,.237,1.326);
 addMill(222,-34,-.931,1.129);
 addMill(291,-94,-.84,.932);
 put('church',church,v(163,ground(163,-84),-84),1,-.31);
 sites.push([163,-84,21]);
 for(const [x,z,a,rows] of [[-241,165,.727,3],[146,-52,.292,3],[229,-98,-.717,4],[229,3,-1.704,2],[-218,46,1.141,2],[115,-157,.59,2]]){
   for(let j=0;j<rows;j++)for(let k=-3;k<=3;k++){
     const p=turn(v(k*14+r(-1.5,1.5),0,18*(j-1)+r(-2.5,2.5)),a);
     p.x+=x;p.z+=z;p.y=ground(p.x,p.z)-.28;
     if(p.y< -10.631||!site.clear(p.x,p.z,18)||sites.some(([x,z,w])=>Math.hypot(x-p.x,z-p.z)<w+5))continue;
     const n=r.int(0,5),height=r(.719,1.161),angle=a+r(-.335,.368)+(j%2?PI:0)+(r()<.36?PI/2:0);
     put('village'+n,()=>cottage(n),p,height,angle);
     sites.push([p.x,p.z,6.912]);
     if(r()<.455)chimneys.push(turn(v(2.23,(n%2?12.49:10.061),-2.64).multiplyScalar(height),angle).add(p));
   }
   yield;
 }
 for(const [x,z,cols,team] of [[-100,173,4,0],[-53,184,4,0],[0,177,5,0],[68,172,5,0],
   [-142,98,2,0],[-159,20,3,1],[118,116,3,0],[115,53,2,0],[-186,58,2,1]]){
   for(let i=0;i<cols;i++)for(let j=0;j<2;j++){
     const u=x+12.662*i+r(-1.3,1.36),d=z+13.91*j+r(-1.2,1.63),h=ground(u,d);
     if(h< -10.1||!site.clear(u,d,14))continue;
     put('pavilion'+team,()=>pavilion(team),v(u,h,d),r(.817,1.149),2.515+r(-.71,.32));
     sites.push([u,d,4.3]);
   }
   flags.plant(x-3,ground(x-3,z-5),z-5,10,6.368,team);
   yield;
 }
 return t=>{
   for(const [i,m] of mills.entries())m.rotation.z=t*(.688+i*.108)+i*.343;
   for(const [i,p] of chimneys.entries()){
     if(site.cast.eye.distanceToSquared(p)>128*128||!site.cast.visible(p.x,p.y,p.z,14))continue;
     for(let j=0;j<4;j++){
       const u=((t+12)*.263+i*.497+j*.25)%1;
       site.fx.smoke(place(p,u*u*6,u*8.16,sin(u*6.23)),1.427+u*4.939,0xfff1cb,.476*(1-u),i*.337+j*.196);
     }
   }
 };
}

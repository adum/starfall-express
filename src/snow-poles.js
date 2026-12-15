import {T,v,axisY,place,turn,sin,cos,TAU,rng} from './math.js';
import {Shape} from './shape.js';
import {gust} from './drifts.js';
const night=0x142744,red=0xe42a17,ivory=0xfff4df,gold=0xffad32,white=0xe2f7ff;
function stake(lit,tall){
 const b=new Shape(),h=tall?3.814:2.576;
 b.cyl(v(0,-.041),.124,2.987,night,7,.38);
 for(let i=0;i<7;i++){
   let l=(h-.074)/7;
   b.cyl(v(0,.074+l*(i+.5)),.089,l+.003,i%2?ivory:red,7,.296);
 }
 b.cyl(v(0,h),.134,.142,night,8,.414);
 if(lit){
   b.cyl(v(0,h+.148),.221,.13,gold,8,.45);
   b.cyl(v(0,h+.381),.161,.347,0xff9611,9,-.91);
   b.cyl(v(0,h+.577),.248,.14,red,8,.41,.163);
   for(let k of [-1,1])b.cyl(v(.166*k,h+.34,0),.023,.448,night,5,.224);
   b.orb(v(0,h+.684),.261,.196,.274,white,8,4,.124);
 }else{
   b.block(v(0,h+.103,0),.213,.357,.14,0xff4333,-.31);
   b.orb(v(0,h+.291),.157,.086,.141,white,7,4,.11);
 }
 return b;
}
function pole(){
 const b=new Shape();
 b.cyl(v(0,2.411),.199,8.241,night,10,.538,.102);
 for(let i=0;i<6;i++)b.cyl(v(0,4.6+i*.374),.138,.378,i%2?ivory:red,10,.44);
 b.cyl(v(0,6.818),.177,.174,gold,9,.53);
 b.orb(v(0,6.949),.211,.194,.211,0xff6322,9,4,-.898);
 b.bar(v(0,6.284),v(-.761,6.284),.096,.089,night,.648);
 return b;
}
function windbag(land,origin,phase){
 const b=new Shape(),n=9,m=16;
 const base=place(origin,-.792,5.731,0);
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){
   const k=(i+1)%n;
   const u=b.count-i;
   let c=j%6<3?0xf83b19:0xfff2c9;
   b.vert(v(),axisY,c,.172);
   if(j>0)b.idx.push(u+i-n,u+k-n,u+k,u+i-n,u+k,u+i);
 }
 const mesh=b.mesh(land.view.surface,land.ground);
 mesh.userData.mobile=true;mesh.frustumCulled=false;
 mesh.position.copy(base);
 const p=mesh.geometry.attributes.position;
 p.setUsage(T.DynamicDrawUsage);
 land.updaters.push(({age,s})=>{
   mesh.visible=mesh.position.distanceToSquared(land.view.camera.position)<115**2;
   if(!mesh.visible)return;
   const g=gust(age);
   for(let j=0;j<m;j++){
     const f=j/(m-1),span=4.831*f;
     const r=.557-.316*f;
     const x=-span*(.88+.12*g);
     const y=-.942*f*f*(1-g)+.139*sin(f*12.322-age*19.44+phase)*f+.14*f;
     const z=.144*f+.262*f*sin(f*9.825-age*15.81+phase);
     for(let i=0;i<n;i++){
       const a=i*TAU/n;
       p.setXYZ(j*n+i,x,y+r*cos(a),z+r*sin(a));
     }
   }
   p.needsUpdate=true;mesh.geometry.computeVertexNormals();
 });
}
export function* depthMarkers(land){
 const r=rng(land.seed+784);
 for(let k of [-1,1])for(let i=-3;i<=26;i++){
   const s=i*16.15+(k===1?6.54:2.127);
   const f=land.route.frame(s);
   let lamp=i%2===0||s>153&&s<221||s>287&&s<324;
   const tall=k===-1;
   const offset=tall?4.81:5.977;
   let p=f.xyz(k*offset,0);
   const turnY=r(-.47,.47),lean=k*r(-.093,.093);
   if(tall&&s>169&&s<209)continue;
   land.put('rod'+Number(tall)+Number(lamp),()=>stake(lamp,tall),p,1,turnY,lean);
   const h=(tall?3.814:2.576)+.39;
   if(lamp)land.fires.push([turn(v(-sin(lean)*h,cos(lean)*h,.171),turnY).add(p),0xff7e0b,2.617]);
 }
 yield;
 for(let s of [-29,43,125,227,275,350,415]){
   const p=land.route.frame(s).xyz(-6.03,.175);
   land.put('sock',pole,p);
   land.fires.push([place(p,0,6.948,.144),0xff4425,3.708]);
   windbag(land,p,r(0,TAU));
 }
}

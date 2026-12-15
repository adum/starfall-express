import {T,v,axisX,axisY,axisZ,PI,TAU,sin,cos,max,min,tint,blend,place,mix,dir,cross,lerp,turn,rng} from './math.js';
import {Shape} from './shape.js';

export const brass=0xe9a557,gold=0xffcf7c,cream=0xffe1a4,glass=0xffdc79,iron=0x27363f,
 black=0x13222b,coal=0x1c2228,teal=0x21766f,patina=0x3dafa0,green=0x0d4f4b,
 wine=0x7e3730,red=0xd84227,oak=0x763e27,copper=0xb25e37,rust=0x6d392a,
 stone=0xa28a75,brown=0x614745,fawn=0xe8c69b,brick=0x9a5140,moss=0x52804b,foam=0xcaffeb,
 water=-1.535;
export const W=(x,y,d)=>v(x,y,-d);
export const zones=[[-24,108,16.8,6.8],[108,192,27.4,10.4],[192,288,19.6,8.8],[288,408,16.8,6.8]];
export const zoneAt=d=>zones[d<108?0:d<192?1:d<288?2:3];
export const sides=[-1,1];
export function ironWay(b,route,s,strip){
 // The central iron lattice leaves the water visible through the sleepers.
 for(let k=0;k<24;k+=2){
   const a=route.frame(s+k),q=route.frame(s+k+2);
   for(let i of sides){
     strip(b,a,q,1.26*i,-.823,.397,.769,iron,.428);
     strip(b,a,q,1.84*i,-.707,.23,.611,green,.43);
     strip(b,a,q,1.87*i,-.414,.296,.116,copper,.644);
     strip(b,a,q,1.934*i,-.312,.065,.128,brass,.722);
     strip(b,a,q,1.916*i,-.947,.168,.112,black,.447);
     b.bar(a.xyz(1.987*i,-.951),q.xyz(1.987*i,-.463),.076,.086,teal,.423);
   }
   if(k%6===0){
     const f=route.frame(s+k+1);
     b.bar(f.xyz(-2.1,-.654),f.xyz(2.1,-.654),.341,.315,iron,.37);
     for(let i of sides){
       b.rod(f.xyz(i*1.8,-.64),f.xyz(i*1.8,-2.56),.198,green,8,.49,.294);
       b.cyl(f.xyz(2.041*i,-.344),.11,.362,iron,8,.48);
       b.cyl(f.xyz(2.041*i,-.105),.087,.138,k===0?glass:gold,8,k===0?-.766:.61);
     }
   }
 }
}
export const polar=(r,a,z=0)=>v(r*cos(a),r*sin(a),z);
export function disc(b,r,z,depth,col,metal=.45,n=32,p=v()){
 b.rod(place(p,0,0,z-depth*.5),place(p,0,0,z+depth*.5),r,col,n,metal);
}
export function bevel(b,p,normal,r,hue=brass,ring=iron,detail=12){
 const n=normal.clone().normalize(),a=cross(Math.abs(n.y)<.95?axisY:axisX,n).normalize(),up=cross(n,a);
 b.rod(p.clone().addScaledVector(n,-r*.138),p.clone().addScaledVector(n,.141*r),r*1.245,ring,max(10,detail*2),.642);
 b.hoop(p.clone().addScaledVector(n,.141*r),n,1.213*r,.033*r,hue,max(12,detail*2),4,.61);
 for(let j=0;j<detail;j++){
   const t=TAU*(j+.5)/detail;
   const q=p.clone().addScaledVector(a,cos(t)*r*1.094).addScaledVector(up,sin(t)*r*1.094).addScaledVector(n,.134*r);
   b.rod(q,q.clone().addScaledVector(n,r*.103),.06*r,hue,6,.704);
 }
}
export function tube(b,pts,r,col,n=10,finish=.624){
 // Carry the tangent through the bend, keeping a fixed cross-section.
 let prev=null,normals,ax;
 for(let i=0;i<pts.length;i++){
   const a=pts[i],f=dir(pts[max(0,i-1)],pts[min(i+1,pts.length-1)]);
   if(i===0)ax=cross(f,Math.abs(f.y)>.89?axisX:axisY).normalize();
   else ax.addScaledVector(f,-ax.dot(f)).normalize();
   let y=cross(f,ax),at=typeof r==='function'?r(i,pts.length):r;
   const N=Array.from({length:n},(_,j)=>ax.clone().multiplyScalar(cos(j*TAU/n)).addScaledVector(y,sin(j*TAU/n)));
   const ring=N.map(normal=>a.clone().addScaledVector(normal,at));
   if(prev)b.band(prev,ring,col,finish,true,normals,N);
   prev=ring;normals=N;
 }
}
export function valve(size=1,hue=red){
 const b=new Shape();
 b.hoop(v(),axisZ,size,size*.091,hue,24,7,.551);
 for(let i=0;i<6;i++){
   const a=i*PI/3;
   b.rod(v(0,0,-size*.203),polar(size,a),size*.079,hue,7,.504,size*.058);
 }
 disc(b,size*.23,-size*.102,size*.44,iron,.61,10);
 disc(b,size*.147,size*.151,size*.121,gold,.75,6);
 b.rod(polar(size,0),polar(size,0,size*.425),size*.083,brass,7,.64);
 return b;
}
export function gaslight(){
 const b=new Shape();
 // Fluted brackets, crown and faceted warm glass.
 b.cyl(v(0,-.67),.235,.34,black,8,.688,.436);
 b.cyl(v(0,-.447),.536,.13,brass,8,.638);
 b.cyl(v(0,.134),.403,1.068,glass,8,-1,.541,false);
 for(let i=0;i<8;i++){
   const a=i*TAU/8;
   b.rod(v(.413*cos(a),-.385,.413*sin(a)),v(.561*cos(a),.673,.561*sin(a)),.039,iron,5,.46);
 }
 b.cyl(v(0,.704),.651,.12,brass,8,.674);
 b.cyl(v(0,.928),.674,.378,green,8,.578,.193,false);
 b.orb(v(0,1.177),.127,.156,.127,brass,7,4,.65);
 b.cyl(v(0,1.364),.061,.242,gold,6,.667,.011);
 b.cyl(v(0,-.94),.153,.274,brass,7,.578,.213);
 return b;
}
export function lantern(land,p,k=1){
 land.put('gas lantern',gaslight,p,k);
 land.halo(place(p,0,.115*k,0),0xff9b35,4.737*k,.59,.27);
 land.halo(place(p,0,.135*k,0),0xffe795,1.918*k,.56,.05);
}
export function gear(r,t,spokes,col=brass){
 const b=new Shape();
 for(let i=0;i<t;i++){
   const a=i*TAU/t;
   b.box(polar(r,a),polar(.095*r,a),polar(1.367*r/t,a+PI*.5),v(0,0,.068*r),col,.66);
 }
 b.hoop(v(),axisZ,r*.876,r*.084,col,t,8,.634);
 b.hoop(v(0,0,r*.045),axisZ,r*.823,r*.022,gold,t,5,.626);
 for(let j=0;j<spokes;j++){
   const a=TAU*j/spokes;
   b.bar(v(),polar(r*.861,a),r*.119,r*.086,col,.69,axisZ);
 }
 disc(b,r*.248,0,r*.283,col,.676,16);
 disc(b,r*.155,r*.169,r*.169,iron,.54,10);
 return b;
}
export function moving(land,key,build,parent=land.ground){
 const mesh=new T.Mesh(land.model(key,build),land.view.surface);
 mesh.userData.mobile=true;parent.add(mesh);
 return mesh;
}
export function group(parent,p=v(),size=1,yaw=0){
 const g=new T.Group();g.position.copy(p);g.scale.setScalar(size);g.rotation.y=yaw;g.userData.mobile=true;
 parent.add(g);return g;
}

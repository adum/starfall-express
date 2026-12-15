import {T,v,axisX,axisY,axisZ,dir,cross,lerp,place,turn,sin,cos,sqrt,TAU,PI,min,max,abs,floor,ceil,clamp,mix,smooth,windowed,rng,hash,tint,blend,mod} from './math.js';
import {Shape} from './shape.js';
import {order,plinth,vaultAt,bay,edge,end,aisle,span,clockZ,overpass,world,loc,archAt,black,deep,iron,green,leaf,sea,gold,gilt,bronze,brass,copper,rust,red,wine,terra,brick,clay,sand,honey,cream,chalk,soot,stone,slate,navy,blue,sky,cyan,light,shine,lemon,fire} from './meridian-base.js';
import {arch,girder} from './steel.js';

// The principal ribs carry the lighter intermediate glazing bars. The large
// plate girders have twin flange returns, stiffeners and round pierced webs.
function haunch(coarse=false){
 let b=new Shape();
 const top=t=>arch(t,-3.227),under=t=>v(24.286*cos(t),10.078+21.226*sin(t));
 const n=22;
 for(let j=0;j<n;j++){
   const a=PI*j/n,d=PI*(j+1)/n,m=(a+d)*.5;
   const A=top(a),B=top(d),D=under(a),E=under(d);
   if(coarse){
     b.bar(D,E,1.607,1.621,green,.389,axisZ);
     b.bar(place(D,0,0,.84),place(E,0,0,.84),.143,.159,gold,.41,axisZ);
     b.bar(A,D,.319,.496,green,.398,axisZ);
     b.bar(A,E,.277,.28,green,.431,axisZ);
     b.bar(B,D,.317,.298,leaf,.374,axisZ);
     if(j<5||j>=n-5){
       const p=lerp(top(m),under(m),.514);
       b.hoop(place(p,0,0,.18),axisZ,1.07,.202,brass,12,4);
     }
     continue;
   }
   girder(b,D,E,1.473,1.627,green,deep,axisZ,gold);
   b.bar(place(D,0,0,.214),place(E,0,0,.214),.145,.177,brass,.572,axisZ);
   const large=j<5||j>=n-5;
   if(large){
     const center=lerp(top(m),under(m),.514);
     let p,q;
     // Cast rosettes provide open pockets through the broad shoulders.
     const R=1.024+.138*cos(m)**2;
     const arcs=[A,B,E,D];
     for(let k=0;k<4;k++){
       const a0=arcs[k],a1=arcs[(k+1)%4];
       for(let i=0;i<4;i++){
         const p=lerp(a0,a1,i/4),q=lerp(a0,a1,(i+1)/4);
         const radial=x=>center.clone().addScaledVector(dir(center,x),R);
         b.quad(p,q,radial(q),radial(p),k%2?iron:green,.43,axisZ);
       }
     }
     b.hoop(place(center,0,0,.12),axisZ,R,.115,brass,20,6,.501);
     b.hoop(place(center,0,0,.17),axisZ,R-.193,.089,leaf,16,5,.453);
     for(let z of [-.059,.059])b.bar(place(A,0,0,z),place(D,0,0,z),.183,.378,leaf,.356,axisZ);
   }else{
     b.bar(A,D,.274,.358,leaf,.389,axisZ);
     b.bar(B,D,.304,.376,green,.439,axisZ);
     b.bar(A,E,.296,.141,green,.391,axisZ);
     const p=lerp(top(m),under(m),.5);
     b.rod(place(p,0,0,.021),place(p,0,0,.306),.351,green,8,.439);
     b.rod(place(p,0,0,.306),place(p,0,0,.43),.168,gilt,6,.521);
   }
   const axis=dir(D,E),normal=cross(axisZ,axis);
   const pt=(r,h,z)=>place(D,0,0,z).addScaledVector(axis,r).addScaledVector(normal,h);
   b.bar(pt(-.67,0,.281),pt(.67,0,.281),1.79,.652,green,.399,axisZ);
   b.bar(pt(-.57,0,.623),pt(.57,0,.623),.99,.167,iron,.521,axisZ);
   for(let k of [-1,1])for(let f of [-1,1])
     b.rod(pt(k*.412,f*.312,.675),pt(k*.412,f*.312,.821),.091,brass,6,.471);
   b.rod(pt(0,0,.689),pt(0,0,.824),.219,gold,8,.571);
   for(let k=0;k<3;k++){
     const p=place(lerp(D,E,(k+.5)/3),0,0,.866).addScaledVector(normal,.691);
     b.block(p,.142,.151,.119,lemon,-.781);
   }
 }
 for(let k of [-1,1]){
   const p=(x,y,z=0)=>v(k*x,y,z);
   girder(b,p(22.917,10.133),p(31.688,10.133),1.686,2.082,leaf,deep,axisZ,gold);
   girder(b,p(24.439,10.185),p(31.199,3.721),1.363,.919,green,deep,axisZ,gold);
   girder(b,p(30.16,10.114),p(31.199,4.722),.868,.933,green,deep);
   for(let j=0;j<4;j++){
     const x=26+j*1.27;
     b.bar(p(x,34.84-x),p(x,10.153),.208,.374,green,.479);
     b.rod(p(x,10.167,.202),p(x,10.167,.556),.403,bronze,10,.56);
     b.rod(p(x,10.167,.546),p(x,10.167,.662),.279,brass,10,.53);
   }
   for(let z of [-.54,.54])b.bar(p(26.634,10.79,z),p(31.5,13.684,z),.564,.515,green,.426,axisZ);
 }
 return b;
}
function standard(){
 const b=new Shape();
 const pos=(i,u,d=.0)=>{
   let x=i/8;
   return v((x-.5)*4.434,-(6.243+1.661*abs(2*x-1))*u,.233*sin(3.35*TAU*x+.47*u)+.182*u+d);
 };
 for(let j=0;j<8;j++){
   const left=pos(j,0),right=pos(j+1,0),a=pos(j,1),c=pos(j+1,1);
   b.quad(left,right,c,a,j%2?wine:0x891c23,.187);
   b.bar(a,c,.12,.095,gold,.473,axisZ);
   if(j===0||j===7)b.bar(j?right:left,j?c:a,.12,.129,brass,.448,axisZ);
   b.bar(pos(j,.94,.085),pos(j+1,.94,.085),.087,.106,gold,.44,axisZ);
 }
 b.rod(v(-2.791),v(2.791),.113,gold,8,.559);
 for(let s of [-1,1]){
   b.orb(v(s*2.796),.218,.223,.219,brass,8,4,.561);
   b.rod(v(s*1.896,0),v(s*1.896,11.169),.089,brass,6,.525);
 }
 const pt=(a,r,z=.515)=>v(r*sin(a),r*cos(a)-3.029,z);
 for(let i=0;i<8;i++){
   let a=i*PI/4;
   b.tri(pt(a-.668,.791),pt(a+.668,.791),pt(a,i%2?1.17:1.867),i%2?brass:gilt,.482);
 }
 b.hoop(pt(0,0),axisZ,1.446,.051,gold,24,5,.462);
 b.orb(pt(0,0,.597),.496,.49,.21,light,10,5,-.632);
 return b;
}
export function* principals(land){
 for(let i of [2,6,12,18,22]){
   const d=edge+i*bay;
   land.put('main rib',haunch,world(0,plinth,d),v(order,order,2.783));
   if(i===2)yield;
   land.put('far main rib',()=>haunch(true),world(0,plinth,d),v(order,order,2.783));
   if(i===2)yield;
 }
 const b=new Shape();
 for(let i of [2,6,14,20]){
   const d=edge+i*bay;
   for(const s of [-1,1]){
     const x=36.74*s,h=41.85,yaw=-s*.133,k=2.26;
     land.put('standard',standard,world(x,h,d),k,yaw);
     for(const j of [-1,1]){
       const u=j*k*1.896,r=x+u*cos(yaw),z=d+u*sin(yaw);
       b.rod(world(r,h+11.123*k,z),world(r,vaultAt(r,.138),z),.126,green,6,.451);
       b.cyl(world(r,h+11.1*k,z),.334,1.12,gold,6,.57);
     }
   }
 }
 for(let s of [-1,1]){
   const runs=[[edge,clockZ-5],[clockZ+5,overpass-6],[overpass+6,end]];
   for(let [a,d] of runs){
     // Trunk lines for the pneumatic post run the entire length of the shed.
     for(let j=0;j<3;j++){
       let x=s*(30.482-.481*j),y=12.63-.482*j;
       b.rod(world(x,y,a),world(x,y,d),.139,j===1?gold:copper,8,.433);
       for(let h=a+4.561;h<d;h+=7.23)b.rod(world(x,y,h),world(x,y,h+.318),.221,j===1?bronze:brass,8,.497);
     }
   }
 }
 b.mesh(land.view.surface,land.ground);
 yield;
}


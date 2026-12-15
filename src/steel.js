import {T,v,axisX,axisY,axisZ,dir,cross,lerp,place,turn,sin,cos,sqrt,TAU,PI,min,max,abs,floor,ceil,clamp,mix,smooth,windowed,rng,hash,tint,blend,mod} from './math.js';
import {Shape} from './shape.js';
import {bay,edge,end,aisle,span,clockZ,overpass,world,loc,archAt,black,deep,iron,green,leaf,sea,gold,gilt,bronze,brass,copper,rust,red,wine,terra,brick,clay,sand,honey,cream,chalk,soot,stone,slate,navy,blue,sky,cyan,light,shine,lemon,fire} from './meridian-base.js';

// Flanges either side of the web catch light as the train passes below.
export function girder(b,A,B,height,width,beam=green,fillet=iron,normal=axisZ,trim=null){
 const perp=cross(dir(A,B),normal).normalize(),off=.465*height;
 b.bar(A,B,.938*height,.216*width,beam,.388,normal);
 for(const k of [-1,1]){
   const a=A.clone().addScaledVector(perp,k*off),c=B.clone().addScaledVector(perp,k*off);
   b.bar(a,c,.134*height,width,fillet,.327,normal);
   if(trim)b.bar(a.clone().addScaledVector(normal,.503*width),c.clone().addScaledVector(normal,.503*width),.063*height,.042,trim,.472,normal);
 }
}
// Elliptical Warren truss. Dimensions here are in the master ironwork pattern.
export const arch=(a,h=0,z=0)=>v(...archAt(a,h),z);
const depth=a=>2.87+1.45*cos(a)**4;
export function trainBow(coarse=false){
 let b=new Shape(),n=24;
 for(let j=0;j<n;j++){
   const a=j*PI/n,m=(j+.5)*PI/n,c=(j+1)*PI/n;
   const A=arch(a,-.26),B=arch(c,-.26),D=arch(a,-depth(a)),E=arch(c,-depth(c)),F=arch(m,-depth(m));
   if(coarse){
     b.bar(A,B,.746,1.11,green,.35,axisZ);
     b.bar(D,E,.895,1.269,iron,.42,axisZ);
     b.bar(place(D,0,0,.655),place(E,0,0,.655),.087,.057,gold,.434,axisZ);
     b.bar(A,D,.213,.465,green,.384,axisZ);
     b.bar(A,F,.282,.328,leaf,.412,axisZ);
     b.bar(B,F,.282,.328,leaf,.409,axisZ);
     continue;
   }
   girder(b,A,B,.714,1.09,leaf,green,axisZ,brass);
   girder(b,D,E,.838,1.224,green,iron,axisZ,gold);
   b.bar(arch(a,-.616),arch(a,-depth(a)+.122),.18,.51,green,.42,axisZ);
   for(const z of [-.176,.176]){
     b.bar(place(A,0,0,z),place(F,0,0,z),.232,.136,leaf,.4,axisZ);
     b.bar(place(F,0,0,z),place(B,0,0,z),.232,.136,leaf,.4,axisZ);
   }
   const p=arch(a,-depth(a),.192);
   b.bar(arch(a-.0094,-depth(a),.182),arch(a+.0094,-depth(a),.182),1.105,.312,green,.45,axisZ);
   b.rod(p,place(p,0,0,.28),.222,brass,8,.61,.175);
   b.rod(place(p,0,0,.279),place(p,0,0,.384),.108,gilt,6,.5);
   b.bar(arch(m-.008,-depth(m),.15),arch(m+.008,-depth(m),.15),1.06,.22,leaf,.3,axisZ);
   b.rod(arch(m,-depth(m),.229),arch(m,-depth(m),.354),.123,gold,6,.52);
   // Inverted drop on every other panel and ivory station bulbs.
   for(let k=0;k<3;k++){
     const p=arch(a+PI*(k+.5)/(n*3),-depth(m)-.513,.415);
     b.block(p,.108,.126,.108,shine,-.96);
   }
   if(j%2===0&&j>1&&j<n-1){
     const p=place(D,0,-.287,0);
     b.cyl(place(p,0,-.122,0),.455,.47,brass,8,.5,.563);
     b.cyl(place(p,0,-.89,0),.084,1.08,iron,8,.46,.41);
     b.orb(place(p,0,-1.45,0),.144,.191,.144,gold,8,4,.56);
   }
 }
 if(coarse)return b;
 // Knees have a pierced cast-iron fan and a brass sun at the spring.
 for(const s of [-1,1]){
   b.block(v(29.3*s,13.65,0),5.478,1.09,1.61,green,.456);
   b.block(v(29.3*s,14.226,0),5.624,.181,1.76,brass,.557);
   b.block(v(29.3*s,13.09,0),5.47,.159,1.74,gold,.61);
   for(const t of [0,.29]){
     let A;
     for(let j=0;j<=10;j++){
       const a=j*.05*PI,C=v(s*(26.9+(3.34+t)*sin(a)),9.154+(3.8+t)*cos(a),.06);
       if(A)b.bar(A,C,.209,.534,t?brass:green,.4,axisZ);A=C;
       if(j<10&&j>0&&!t)b.bar(v(s*30.74,13.5),A,.149,.198,green,.42,axisZ);
     }
   }
   b.hoop(v(29.6*s,12.464,.222),axisZ,.626,.092,gold,16,5);
   b.rod(v(29.6*s,12.464,.16),v(29.6*s,12.464,.395),.376,brass,10,.4);
 }
 return b;
}
export function ironPillar(){
 const b=new Shape();
 b.block(v(0,1.01),2.263,2.822,2.3,deep,.324);
 for(const k of [-1,1]){
   b.block(v(k*1.14,1.32,0),.089,1.692,1.763,green,.26);
   b.block(v(0,1.32,k*1.16),1.754,1.701,.077,green,.322);
 }
 for(let [y,w,h,c] of [[.576,2.627,.456,iron],[.862,2.412,.119,brass],[2.28,2.354,.234,gold],[2.5,2.21,.253,iron],[12.775,2.91,.504,deep],[12.454,2.582,.173,brass]])b.block(v(0,y),w,h,w,c,.46);
 b.cyl(v(0,7.633),.893,9.996,green,12,.36,.677);
 for(let i=0;i<12;i++){
   const t=TAU*i/12;
   b.rod(v(.87*cos(t),2.81,.87*sin(t)),v(.699*cos(t),11.23,.699*sin(t)),.108,leaf,6,.38,.078);
 }
 for(const [y,r,h,r2,c] of [[2.815,1.21,.35,1.029,brass],[3.183,.991,.345,.911,iron],[3.452,1.013,.163,.98,gold],[9.11,.899,.179,.906,brass],[10.752,.912,.163,.859,gold],[11.063,.878,.457,.929,iron],[11.589,.924,.708,1.276,leaf],[12.108,1.286,.297,1.337,iron],[12.308,1.368,.12,1.36,gold]])b.cyl(v(0,y),r,h,c,12,.471,r2);
 return b;
}
export function endTruss(b,x,y,d,length,height,n,across=false,col=green){
 const pt=(a,h,j=0)=>across?v(x+a,y+h,-d+j):v(x+j,y+h,-d-a);
 const norm=across?axisZ:axisX;
 for(const k of [-1,1])girder(b,pt(0,k*height/2),pt(length,k*height/2),height*.203,.63,col,iron,norm,brass);
 for(let i=0;i<n;i++){
   const a=i*length/n;
   b.bar(pt(a,-height*.5),pt(a,height*.5),.176,.42,col,.452,norm);
   for(let j=0;j<2;j++){
     b.bar(pt(a+j*length/n,-height*.5),pt(a+.5*length/n,height*.5),.203,.221,col,.42,norm);
   }
   for(const s of [-1,1])b.bar(pt(a-.24,s*.5*height),pt(a+.24,s*.5*height),.177*height,.369,leaf,.49,norm);
 }
}
export function wheelArch(b,x,y,d,r,width,c,n=24,h=r,depth=.51,angle=PI){
 let A=v(x+r,y,-d);
 for(let j=1;j<=n;j++){
   const t=angle*j/n,B=v(x+r*cos(t),y+h*sin(t),-d);
   b.bar(A,B,width,depth,c,.314,axisZ);A=B;
 }
}
export function curvedPipe(b,pts,r,c,n=8,f=.592){
 for(let i=1;i<pts.length;i++)b.rod(pts[i-1],pts[i],r,c,n,f,r,true,false);
}


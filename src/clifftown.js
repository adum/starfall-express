import {v,axisY,PI,TAU,sin,cos,place,turn,tint,rng,min,max,abs,round,smooth} from './math.js';
import {Shape} from './shape.js';
import {boulder} from './foliage.js';
import {lighthouse} from './settlement.js';
import {quay,lime,stone,sea,ink,gold,red,brass,lemon,pearl,blue} from './bellavia.js';
import {batch,tree,hedge,home,basilica,canopy,arcade,compass} from './portico.js';

const crag=[0xe08951,0xc27844,0xb96543,0xbc8161];
export function rock(land,p,k,w,h,d,yaw=0){
 k=k%4;
 batch(land,'tufa'+k,()=>boulder(7+k,crag[k]),p,v(w,h,d),yaw,254,82,140);
}
// A layered, wind-carved table with a sloping apron of pale shallows.
export function bluff(land,x,z,y,W,D,kind=0){
 const {level}=land,b=new Shape(),r=rng((x*4245+z*637314)|0),n=min(48,max(18,round((W+D)*1.166)));
 const a=r(0,TAU);
 let outline=Array.from({length:n},(_,i)=>{
   let u=TAU*i/n,m=1+.071*cos(3*u-a)+.047*sin(5*u+a)+r(-.044,.06);
   return v(W*m*cos(u),r(-.065,.069),D*m*sin(u));
 });
 let last;
 const steps=[[-.224,1.526,0x2ca6af],[.019,1.285,0xffde8e],[.083,1.169,0xffcf82],[.249,1.042,0xcc7752],
   [.48,1.004,0xe39357],[.679,.971,0xba5b3f],[.961,.948,0xfcaa61],[1,.946,kind?0x679b26:0x72a52b],[1,.656,0x99c337],[1,.27,0x92bf32]];
 for(let j=0;j<steps.length;j++){
   let [h,w,c]=steps[j];
   let ring=outline.map(p=>{
     let q=(j>=7?w:w+r(-.048,.048)),e=h<.04?0:j>6?r(-.016,0):p.y;
     return v(x+p.x*q,level+(h+e)*(y-level),z+p.z*q);
   });
   if(j)for(let i=0;i<n;i++){
     let k=(i+1)%n;
     let col=tint(c,r(.884,1.066));
     b.tri(last[i],ring[i],last[k],col);
     b.tri(ring[i],ring[k],last[k],tint(col,r(.928,1.086)));
   }
   last=ring;
 }
 b.cap(last,0x88b72c);b.mesh(land.view.terrain,land.ground);
 for(let i=0;i<n;i++){
   let p=outline[i],u=r(1.22,1.43),size=min(1,W/14)*r(.641,2.341);
   rock(land,v(x+p.x*u,level-.201,z+p.z*u),i,size*1.151,size*r(.783,2.566),size,r(0,TAU));
 }
}
// Warm pale battered masonry with contrasting belt courses.
function sunWall(b,p,w,h,d,angle=0,color=stone){
 const block=(t,x,y,z,c)=>b.block(place(p,0,t,0),x,y,z,c,0,angle);
 block(-h*.5,w,h,d,color);
 block(-h*.55,w+.3,h*.1,d+.3,tint(color,.815,.711,.65));
 block(-.79,w+.228,.739,d+.223,tint(color,.791,.694,.643));
 block(-.344,w+.412,.468,d+.413,lime);
 block(-.057,w+.25,.17,d+.253,pearl);
}
export function* marina(land){
 const b=new Shape(),r=rng(741+land.seed),x=-46.4,z=-33.1;
 bluff(land,x,z,-2.75,11.74,12.2);
 const p=v(x,-2.892,z),base=place(p,0,.66,0),size=1.053;
 b.cyl(p,5.32,1.498,stone,16,0,4.773);
 b.cyl(place(p,0,.583,0),5.037,.354,pearl,20);
 b.add(lighthouse(),base,size,.922);
 for(let i=0;i<8;i++){
   let a=i*TAU/8;
   const pip=(h,R)=>place(base,R*cos(a),size*h,R*sin(a));
   b.rod(pip(17.855,2.773),pip(16.423,2.108),.106,ink,6,.33);
 }
 for(let [h,R] of [[6.512,3.077],[10.216,2.794],[17.499,2.463]])b.hoop(place(base,0,h*size,0),axisY,R,.068,gold,32,5);
 b.mesh(land.view.surface,land.ground);
 const lamp=place(base,0,19.839*size,0);
 land.lantern=lamp;
 home(land,place(p,.41,.13,6.737),0,.782,.76,2,true);
 for(let k=0;k<21;k++){
   let a=k*2.381;
   if(a%TAU>1.102&&a%TAU<1.972)continue;
   let pt=place(p,r(5.99,8.334)*cos(a),.021,8.116*sin(a));
   if(k%3===0&&cos(a)<.462)tree(land,pt,k,r(.58,1.193),k%2===0);
   else hedge(land,pt,k%4,r(.911,2.217),a);
 }
 yield;
 bluff(land,-26.81,-6.23,-5.95,8.74,6.14);
 for(let i=0;i<13;i++){
   let q=v(-26.642+r(-5.198,5.092),-6.315,-6.101+r(-3.18,3.182));
   if(i<3)tree(land,q,i,r(.49,.86),i===1);
   else hedge(land,q,i%4,r(.83,1.63),r(0,TAU));
 }
 // Terraces across the inlet. Each house has two or three floors, and
 // a shallow loggia facing the boats.
 yield;
 bluff(land,-52,-102,-.52,37,26);
 for(let j=0;j<3;j++){
   const b=new Shape(),baseY=j*4.029-1.14,count=7+(j===1?1:0);
   for(let i=0;i<count;i++){
     let u=i-(count-1)*.5,x=-52+u*7.642,z=-89-j*8.565-.567*u*u;
     const p=v(x,baseY-.184*u*u,z);
     let a=.109*u-.175;
     sunWall(b,p,8.561,14.289,10.66,a);
     const temple=j===1&&i===2;
     if(temple){
       const plinth=place(p,-.397,.437,-2.242);
       sunWall(b,plinth,12.644,3.175,15.763,.236);
       batch(land,'duomo',basilica,plinth,.855,.383);
       for(let k of [-1,1])tree(land,place(p,5.314*k,0,3.625),k+1,1.47);
     }else if((j!==1||i!==1&&i!==3)&&r()>.12){
       const size=r(.877,1.16);
       home(land,p,r.int(0,8),a,size,j===2||i%3?2:3,false);
     }else tree(land,p,i,.911+r()*.28,true);
     if(i%3!==0)tree(land,place(p,2.93,0,4.14),i,r(.64,1.423));
     for(let k=0;k<3;k++){
       let q=place(p,-3.472+k*3.136,0,5.083);
       hedge(land,q,(i+k)%4,r(.968,1.662));
     }
   }
   b.mesh(land.view.surface,land.ground);
   yield;
 }
 // The quayside drops in broad stairs all the way to the water.
 const quayWall=new Shape();
 for(let i=-4;i<=4;i++){
   let q=v(-51+6.157*i,-9.027-r(0,.115),-74-5.917*abs(i/4)**1.67);
   sunWall(quayWall,q,7.46,6.76,9.332,i*.421/4);
   if(abs(i)===4||i%2===0)tree(land,q,abs(i),1.304,true);
   else home(land,q,abs(i+1),i*.091,1,2,true);
 }
 for(let i=0;i<24;i++){
   let y=-9.21+.354*i;
   quayWall.block(v(-45,y,-68.19-.726*i),3.198,.486,.788,i%2?pearl:lime);
 }
 quayWall.mesh(land.view.surface,land.ground);
 yield;
 // A steep amphitheatre of little houses in the distance to the west.
 for(let [x,z,y,w,d,n] of [[-111,-28,-4.1,27,21,26],[-147,-89,6,35,39,24],[78,-47,4.162,30,24,19],[-75,-205,9,33,28,14]]){
   bluff(land,x,z,y,w,d);
   for(let i=0;i<n;i++){
     const a=TAU*i/n,m=.685;
     let q=v(x+w*m*cos(a),y-.35,z+d*m*sin(a));
     tree(land,q,i,r(.866,1.656),i%3===0);
   }
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
     let a=i*6.36,c=j*6.561;
     if(i*i+j*j>5)continue;
     let p=v(x+a,y-.32+1.044*(2-i)*max(0,2-abs(j*.68)),z+c);
     if(p.y>y+1){
       let s=new Shape();sunWall(s,p,6.727,p.y-y+1.17,6.991);s.mesh(land.view.surface,land.ground);
     }
     if((i*2+j*3)%5===0)tree(land,p,abs(i),r(1.362,2.2),true);
     else home(land,p,r.int(0,5),.432,r(.83,1.033),i%2?2:3,false,true);
   }
   yield;
 }
}
// A pair of recessed boat sheds where the market terraces meet the inlet.
// Keep the front in one plane so the arches sit flush on either bank.
function boatHouses(land,wall,p,yaw,cloth){
 const b=new Shape(),point=(x,y,z)=>turn(v(x,y,z),yaw).add(p);
 const face=3.241,archY=-8.764;
 b.block(v(0,-7.18,.267),14.079,14.307,2.664,0x33405a);
 b.block(v(0,-1.564,1.262),14.068,3.029,3.904,0xe79552);
 for(let x of [-3.52,3.52]){
   const at=(u,h,z)=>v(x+u,archY+h,face+z);
   arcade(b,at,2.781,2.983,-3.024-archY,1.832,0xe79552,.428,lime,14);
   b.block(at(0,-1.27,-1.543),5.604,9.165,.12,ink);
   b.block(at(0,-.127,-1.415),5.5,5.912,.094,0x17737d);
   for(let k=-4;k<=4;k++)b.block(at(.609*k,-.786,-1.331),.092,6.211,.131,sea);
   b.block(at(0,-1.319,-1.221),5.549,.197,.139,ink);
   for(let k of [-1,1]){
     b.block(at(k*2.98,-3.113,.073),.426,6.297,.336,lime);
     b.block(at(k*2.991,.012,.171),.802,.448,.457,pearl);
   }
   b.block(at(0,3.171,.162),.756,.85,.366,pearl);
   compass(b,at(0,5.986,.205),1.196,true,8,cloth===red?gold:lemon);
 }
 for(let x of [-6.681,0,6.681]){
   b.block(v(x,-8.869,1.267),x? .748:1.486,11.704,3.963,0xe79552);
   b.block(v(x,-2.152,3.292),.694,4.262,.39,stone);
   b.block(v(x,-2.119,3.51),.261,3.925,.321,pearl);
   if(x){
     for(let j=0;j<10;j++)b.cyl(v(x,-13.32+j*.772,4.161),.228,.774,j%2?cloth:pearl,9,.138);
     b.cyl(v(x,-5.703,4.161),.358,.291,gold,10,.475);
     b.cyl(v(x,-5.308,4.161),.325,.582,cloth,10,.38,.052);
   }
 }
 for(let [y,h,c] of [[-4.381,.18,lime],[-.636,.635,stone],[-.237,.311,pearl]])b.block(v(0,y,1.51),14.457,h,4.174,c);
 for(let j=-4;j<=4;j++){
   const x=1.694*j;
   b.rod(v(x,-.146,3.297),v(x,1.012,3.297),.063,ink,5);
   if(!(j%2))b.orb(v(x,1.036,3.297),.141,.144,.135,gold,6,3,.454);
   hedge(land,point(x,-.231,3.573),j%2?3:cloth===red?0:1,v(1.125,.895,1.086),yaw);
 }
 for(let y of [.485,.951])b.block(v(0,y,3.294),13.621,.096,.088,ink);
 wall.add(b,p,1,yaw);
}
// The water gate is the centre of the procession. Keep the rail cut open
// to the sun, with a fish market to port and a stepped garden to starboard.
export function* town(land){
 const {route}=land,r=rng(118457+land.seed);
 land.crowd=[];
 for(let sign of [-1,1]){
   const X=sign<0?6.227:13.574;
   const at=(d,s,y)=>{let q=quay(route,s).point(sign*(X+d));q.y=y;return q};
   const span=sign<0?84:96,cut=sign<0?173:181;
   let b=new Shape();
   boatHouses(land,b,at(6.946,span,-.54),quay(route,span).yaw,sign>0?red:blue);
   for(let s=span;s<cut;s+=4){
     let end=min(s+4,cut),a=at(0,s,0),d=at(0,end,0);
     for(let [h,h2,w,c] of [[-17,-4,0,0xdf8f57],[-5,-4.255,-.35,stone],[-3.58,-1.02,-.13,0xb1644a],[-1.892,-.72,-.388,stone],[-.977,-.537,-.612,pearl]]){
       let A=at(w,s,h),B=at(w,end,h),C=at(w,end,h2),D=at(w,s,h2);
       b.quad(A,B,C,D,tint(c,.737,.677,.68),0,null,c);
       b.quad(D,C,at(18,end,h2),at(18,s,h2),c);
       if(s===span)b.quad(A,D,at(23,s,h2),at(23,s,h),c);
       if(end===cut)b.quad(B,C,at(23,end,h2),at(23,end,h),c);
     }
     if(s+7.2<cut&&(s-span)%8===0){
       const u=s+3.959;
       let pos=(x,y,z)=>at(-z,u+x,y-8.41),prev;
       const width=sign>0?2.73:2.642;
       for(let j=0;j<=12;j++){
         let a=PI*j/12,X=cos(a),Y=sin(a);
         let f=[pos(width*X,3.101*Y,.071),pos(width*X,-6.199,.071),pos(width*X,3.101*Y,.111),pos((width+.489)*X,3.586*Y,.138)];
         if(prev){
           b.quad(prev[0],prev[1],f[1],f[0],0x233a4a);
           b.quad(prev[2],prev[3],f[3],f[2],j%2?lime:stone);
         }
         prev=f;
       }
       for(let k of [-1,1]){
         b.bar(pos(k*(width+.221),-5.423,.126),pos(k*(width+.221),0,.126),.502,.426,lime);
         b.bar(pos(k*1.177,-5.386,.184),pos(k*1.177,2.784,.188),.141,.134,sea);
       }
       b.bar(pos(-3.068,-.066,.181),pos(3.068,-.066,.18),.181,.164,gold);
       for(let j=0;j<2;j++){
         let t=u-2.607+j*3;
         if(sign>0&&j===0)hedge(land,at(-.067,t,-.593),3,v(1.381,.846,1.064),quay(route,t).yaw-sign*1.571);
       }
     }
     b.bar(at(-.38,s,.418),at(-.38,end,.418),.079,.084,ink,.294);
     b.bar(at(-.38,s,-.24),at(-.38,end,-.24),.069,.075,ink);
     for(let j=0;j<8;j++){
       let u=s+(end-s)*j/8;
       b.rod(at(-.384,u,-.54),at(-.384,u,.458),j?.025:.066,ink,5,.125);
     }
     b.orb(at(-.386,s,.527),.129,.133,.119,gold,6,3,.44);
     if(abs(s-128)>6&&s>span+1){
       if((s-span)%12===4){
         const p=at(.438,s,-.541);
         for(let [y,top,r1,r2,c] of [[0,.782,.263,.174,sea],[.78,3.795,.128,.079,ink],[3.738,4.109,.134,.469,gold],[4.105,4.999,.35,.438,lemon],[4.986,5.4,.596,.067,blue]]){
           b.rod(place(p,0,y,0),place(p,0,top,0),r1,c,8,c===lemon?-.719:.27,r2);
         }
         b.orb(place(p,0,5.431,0),.125,.126,.128,brass,6,4,.41);
       }
       if(sign<0||s%8===0){
         hedge(land,at(.197,s+1.381,-.398),r.int(0,3),v(1.232,r(.788,1.262),.673),quay(route,s).yaw-sign*PI*.5);
         land.crowd.push([s+1.96,sign*(X+1.031),-.532,sign]);
         if(r()<.46)land.crowd.push([s+2.888,sign*(X+.477),-.532,sign]);
       }
     }
   }
   b.mesh(land.view.surface,land.ground);yield;
   for(let j=0;j<(sign<0?4:3);j++){
     let b=new Shape();
     const d=7.755+j*8.584;
     const start=span+[3.731,4.26,11.24,18.164][j];
     const end=cut+[ -3.012,1.422,-4.164,-8.884 ][j];
     // On the inside of a curve the frontage contracts. Advance by
     // equal distances along the contour, keeping stairs between rows.
     let i=0;
     for(let s=start;s<=end&&i<20;i++){
       let q=quay(route,s),ang=q.yaw-sign*PI*.5;
       const y=-.535+j*(sign<0?3.276:3.775)*(.62+.466*smooth(88,134,s))+(j?r(-1.213,1.81):0);
       let p=at(d,s,y),size=r(1.037,1.236);
       let next=s+1;
       while(p.distanceTo(at(d,next,y))<7.003*size&&next<s+14)next+=.263;
       let gate=abs(s-128)<7.45&&j===0;
       const palm=(!gate&&((i+2*j)%6===3||r()<.108));
       sunWall(b,p,9.791,y+17,9.956,ang,j%2?0xf2aa69:stone);
       if(gate||palm){
         if(!gate){
           tree(land,p,i,r(1.181,1.946),true);
           for(let k of [-1,1])tree(land,at(d-1.25,s+2.28*k,y),i+1,r(.942,1.589));
           hedge(land,at(d-2.752,s,y),i%4,2.306,ang);
           if(!j&&sign<0){
             let canopyStand=new Shape();
             canopyStand.block(v(0,.52),4.6,1.03,1.292,sea);
             for(let k of [-1,1])canopyStand.cyl(v(2.18*k,1.182,-.51),.062,3.27,ink,5);
             canopy(canopyStand,v(0,2.858,-.91),5.042,1.922,i%2?red:gold);
             b.add(canopyStand,at(3.26,s,y),1,ang);
           }
         }
       }else{
         let kind=r.int(0,j?7:5),tall=(i+2*j)%3!==0;
         home(land,p,kind,ang+r(-.053,.053),size,tall?3:2,j===0,j>=2||sign>0&&j>=1);
         if(j>0){
           tree(land,at(d-3.58,s+3.046,y),i,r(.72,1.642));
           if(j===1)hedge(land,at(d-3.72,s,y),i%3,2.193,ang);
         }else if(i%2===0)tree(land,at(4.02,s+3.49,y),i,r(.838,1.346));
       }
       if(i===0&&j>=1){
         for(let k=0;k<4;k++){
           let ss=s-5.303-k*1.667;
           let t=at(d,ss,-3.666-1.706*k+(j-1)*1.974);
           rock(land,place(t,0,-9,0),k,6.814,10.771,5.763,ang);
           if(k<2)tree(land,t,i+k,r(1.131,1.715),k!==1);
           hedge(land,t,k,r(2,3.11),ang);
         }
       }
       if(j===1||j===2){
         for(let k=0;k<2;k++){
           let a=at(d+3,s+k*5.15,-12.397);
           rock(land,a,i+k,5.641,y+12.301,5.778,ang);
         }
       }
       s=next;
     }
     b.mesh(land.view.surface,land.ground);yield;
   }
 }
}

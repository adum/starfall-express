import {v,PI,TAU,sin,cos,place,tint,min,rng} from './math.js';
import {Shape} from './shape.js';
import {cypress,crownTree,tuft} from './foliage.js';
import {banner,lime,stone,red,roof,sea,blue,ink,brass,gold,lemon,pearl} from './bellavia.js';

const walls=[0xffcea1,0xf58464,0xffbb40,0xfff5c8,0xec7880,0x6dccc4,0xfd9744,0xffe6a3,0xff9c8d];
const paint=[0x057877,0x228775,0x196788,0x094171,0x9d341c,0x1a7c85,0x1e957a,0xa5363c,0x165e75];
const hibiscus=[0xff2972,0xff5e35,0xf0277b,0xfd4d84,0xfffae9,0xffc620];
const leaves=[0x46923a,0x5fa632,0x3e9929,0x94c72e];
export function batch(land,key,build,p,size,yaw=0,limit=399,shadow=90,mirror=170){
 const g=land.model(key,build);
 if(land.view.tile){shadow=min(shadow,72);mirror=min(mirror,111);limit=min(limit,286)}
 if(!g.userData.cull){
   g.userData.cull=[0,limit];g.userData.ranges={shadow:[0,shadow],mirror:[0,mirror]};
 }
 land.props.put(g,p,size,yaw);
}
export function tree(land,p,k,size,wider=false,yaw=1.09*k){
 const a=k%3;
 if(wider)batch(land,'pine'+a,()=>crownTree(a,leaves,0x8f562a,true),p,size,yaw,309,97,152);
 else batch(land,'cypr'+a,()=>cypress(a),p,size,yaw,323,88,165);
}
// A curved opening cut right through a wall; the inner band is in shadow.
// x is horizontal along the facade. The vault springs from y=0.
export function arcade(b,at,r,rise,top,depth,c,w,trim=pearl,n=20){
 let last;
 for(let i=0;i<=n;i++){
   let a=i*PI/n,X=cos(a),Y=sin(a),x=X*r,y=Y*rise;
   let ring=[at(x,y,0),at(x,top,0),at(x,y,-depth),at(x,top,-depth),at(x,y,.058),at((r+w)*X,y+w*Y,.058)];
   if(last){
     b.quad(last[0],ring[0],ring[1],last[1],c);
     b.quad(last[2],ring[2],ring[3],last[3],c);
     b.quad(last[0],ring[0],ring[2],last[2],tint(c,.568,.526,.572));
     if(w)b.quad(last[4],ring[4],ring[5],last[5],tint(trim,i%2?.92:1));
   }
   last=ring;
 }
}
export function compass(b,origin,r,zface=true,n=8,c=gold){
 const p=(x,y,z)=>place(origin,zface?x:z,y,zface?z:x);
 b.rod(p(0,0,-.038*r),p(0,0,.018*r),r,ink,24,.23);
 b.rod(p(0,0,.018*r),p(0,0,.055*r),r*.86,blue,24,.14);
 for(let j=0;j<n;j++){
   const a=TAU*j/n;
   let mid=p(0,0,r*.29),tip=p((.79+.161*(j%2===0))*r*sin(a),(.79+.161*(j%2===0))*r*cos(a),.071*r);
   for(let k of [-1,1])b.tri(mid,tip,p(.339*r*sin(a+PI*k/n),.339*r*cos(a+PI*k/n),.067*r),k<0?lemon:c,.47);
 }
 b.rod(p(0,0,r*.192),p(0,0,.278*r),r*.128,pearl,8,-.54);
}
function bloom(k){
 const b=new Shape(),r=rng(667+k);
 for(let i=0;i<4;i++){
   let p=v(r(-.65,.65),r(.19,.39),r(-.26,.28));
   tuft(b,p,r(.45,.69),r(.38,.656),r(.396,.591),r.pick(leaves),r,5,.273);
   for(let j=0;j<8;j++){
     let a=j*2.4;
     const c=k===3?hibiscus[5]:hibiscus[(k+(j===5?4:0))%5];
     b.orb(place(p,.393*cos(a),r(.16,.47),.399*sin(a)),.149,.125,.142,c,4,2,-.197,false);
   }
 }
 return b;
}
export function hedge(land,p,key,size=1,yaw=0){
 batch(land,'bloom'+key,()=>bloom(key),p,size,yaw,86,51,56);
}
function casaHue(i){
 return [walls[i%9],paint[i%9],[0xd03924,0xc84b22,0xfa5d27,0xc82c23,0xee5e2c][(i*3+1)%5],banner[(i*7+(i%2?1:0))%6]];
}
function casa(i,tiers,small){
 let b=new Shape(),[wall,shutter,tiles]=casaHue(i);
 const roofY=3*tiers,tip=1.24+(i%3)*.363;
 const W=3.12;
 b.block(v(0,roofY*.5-.347),W*2,roofY+.681,5.99,wall,-.092);
 b.block(v(0,roofY-.186),W*2+.175,.402,6.27,lime);
 b.block(v(0,roofY-.489),W*2+.074,.137,6.09,tint(wall,.727));
 b.block(v(0,.326),W*2+.137,1.038,6.125,tint(wall,.76,.69,.67));
 for(let k of [-1,1]){
   const edge=v(k*(W+.304),roofY,-3.327),ridge=v(0,roofY+tip,-3.327);
   b.quad(edge,place(edge,0,0,6.656),place(ridge,0,0,6.656),ridge,tiles);
   b.bar(edge,place(edge,0,0,6.65),.163,.218,tint(tiles,.81));
   const z=2.996*k;
   b.tri(v(-W,roofY,z),v(W,roofY,z),v(0,roofY+tip,z),wall);
   b.bar(v(0,roofY+tip,z*1.11),v((W+.3)*k,roofY,z*1.11),.267,.224,tiles);
   b.bar(v(0,roofY+tip,-z*1.11),v((W+.3)*k,roofY,-z*1.11),.267,.224,tiles);
   if(!small)b.rod(v(0,roofY+.325,z),v(0,roofY+.325,z*1.039),.263,shutter,7);
 }
 b.block(v(1.628,roofY+tip*.632,-1.273),.68,2.047,.78,wall);
 b.block(v(1.628,roofY+tip*.63+.976,-1.273),.917,.267,.963,tiles);
 for(let j=0;j<tiers;j++){
   const y=j*3+1.51;
   if(j>0&&!small)b.block(v(0,3*j),6.316,.117,6.088,lime);
   for(let k of [-1,1]){
     for(let m of [-1,1]){
       const u=k*1.515,Y=y-(j===0?.32:0),h=j===0?2.454:1.447;
       if(m===1||small){
         const face=(x,y,z)=>v(u+x,Y+y,m*z);
         b.quad(face(-.811,-h/2,3),face(.811,-h/2,3),face(.811,h/2,3),face(-.811,h/2,3),shutter);
         b.quad(face(-.413,-h/2,3.037),face(.413,-h/2,3.037),face(.413,h/2,3.037),face(-.413,h/2,3.037),ink);
         if(!small)b.block(face(0,-h*.5-.039,3.097),1.931,.148,.314,lime);
       }
       const side=(x,y,z)=>v((W+.01+z)*m,Y+y,u+x);
       b.quad(side(-.583,-.66,0),side(.583,-.66,0),side(.583,.66,0),side(-.583,.66,0),shutter);
       if(!small)b.quad(side(-.31,-.67,.025),side(.31,-.67,.025),side(.31,.667,.025),side(-.31,.667,.025),ink);
     }
   }
 }
 return b;
}
export function canopy(b,p,w,reach,c,n=13){
 const top=place(p,-w*.5,0,0);
 const hem=place(top,0,-reach*.477,reach);
 for(let i=0;i<n;i++){
   const a=w*i/n,r=.5*w/n,color=i%2?pearl:c;
   let A=place(top,a,0,0),B=place(hem,a,0,0);
   b.quad(A,place(A,r*2,0,0),place(B,r*2,0,0),B,color,-.167);
   b.cap([B,place(B,r*2,0,0),place(B,r*2,-.145,0),place(B,r*1.61,-.29,0),
    place(B,r*.51,-.29,0),place(B,0,-.145,0)],color,-.212);
 }
 for(let k of [-1,1])b.rod(place(p,k*w*.49,-reach*.87,0),place(p,k*w*.49,-reach*.492,reach),.035,ink,5);
}
function balcon(i,tiers){
 const [wall,shutter,tiles,cloth]=casaHue(i),b=new Shape(),r=rng(512*i+4);
 b.block(v(0,1.053,3.076),5.32,2.391,.151,ink);
 for(let u=-2.62;u<3;u+=1.311)b.block(v(u,1.016,3.169),.1,2.482,.136,tiles);
 b.block(v(0,.347,3.124),5.344,.74,.119,shutter);
 canopy(b,v(0,2.834,3.028),5.894,1.778,cloth===pearl?red:cloth);
 for(let j=1;j<tiers;j++){
   let y=j*3+1.51;
   for(let k of [-1,1]){
     let x=k*1.515;
     for(let t of [-1,1]){
       b.block(v(x+t*.622,y,3.076),.39,1.44,.117,shutter,.05,-t*.4);
       for(let p of [-.423,.34])b.block(v(x+t*.622,y+p,3.152),.388,.08,.064,tint(shutter,1.3),0,-t*.4);
     }
     b.block(v(x,y,3.084),.048,1.442,.047,lime);
     b.block(v(x,y+.131,3.073),.809,.062,.083,lime);
     b.block(v(x,y+.795,3.105),1.84,.179,.34,pearl);
   }
   if(j===1||j%2===1){
     b.block(v(0,y-1.22,3.499),5.044,.25,1.197,pearl);
     for(let a of [-1.06,-.277])b.block(v(0,y+a,4.021),4.938,.074,.079,ink,.328);
     for(let k=-8;k<=8;k++)b.block(v(k*.295,y-.681,4.029),.041,.848,.051,ink,.48);
     for(let k of [-1,1])b.block(v(k*2.36,y-.262,3.539),.082,.089,1,ink,.49);
     let f=r.pick(hibiscus);
     for(let m of [-1,1]){
       const x=m*1.48;
       b.block(v(x,y-.563,4.163),1.47,.31,.286,tiles);
       b.block(v(x,y-.326,4.183),1.477,.298,.353,leaves[1]);
       for(let a=0;a<10;a++)b.orb(v(x+r(-.72,.72),y+r(-.377,-.039),r(4.16,4.35)),.136,.141,.156,a%4?f:lemon,4,2,-.17,false);
     }
   }
 }
 for(let k of [-1,1]){
   for(let j=0;j<5;j++)b.block(v(k*2.987,.289+j*.534,3.043),.337,.461,.177,lime);
 }
 return b;
}
export function home(land,p,i,yaw,scale=1,tiers=2,detailed=false,small=false){
 batch(land,'casa'+i+tiers+small,()=>casa(i,tiers,small),p,scale,yaw,small?328:287,95,166);
 if(detailed)batch(land,'balc'+i+tiers,()=>balcon(i,tiers),p,scale,yaw,115,55,58);
}
// A polychrome tiled cupola, with gilt radial seams and two rows of
// lozenges. Smaller versions top the bell towers above the line.
export function cupola(col=sea,mosaic=true){
 const b=new Shape(),point=(r,t,y)=>v(r*cos(t),y,r*sin(t));
 const N=32;
 for(let [y,r,h,c,t=r] of [[0,4.74,.49,stone],[.44,4.262,1.72,pearl],[2.153,4.648,.294,blue],[2.446,4.487,.576,gold],[2.983,4.46,.271,pearl],[7.889,.791,.16,gold],[8.046,.606,.976,lime],[9.019,.855,.22,brass],[9.186,.824,1.03,col,.064],[10.189,.09,1.194,brass,.051]]){
   b.cyl(v(0,y+.5*h),r,h,c,N,y>=3?.39:.067,t);
 }
 let ring;
 const tiers=[[3.22,4.24],[3.66,4.227],[4.28,4.174],[5.112,3.91],[5.9,3.427],[6.599,2.866],[7.136,2.176],[7.573,1.472],[7.926,.634]];
 for(let j=0;j<tiers.length;j++){
   let [y,r]=tiers[j],pts=Array.from({length:N},(_,i)=>point(r,i*TAU/N,y));
   if(j)for(let i=0;i<N;i++){
     let k=(i+1)%N,c=tint(col,i%2?1.16:1);
     let A=ring[i],B=ring[k],C=pts[k],D=pts[i];
     if((j>=2&&j<=5)&&mosaic){
       let front=(i%2===0)===(j%2===0);
       const inset=j===3||j===4?(i%4>1?lemon:gold):pearl;
       if(front){b.tri(A,B,D,c,.256);b.tri(D,B,C,inset,.32)}
       else {b.tri(A,B,C,inset,.328);b.tri(D,A,C,c,.27)}
     }else b.quad(A,B,C,D,c,.31);
     if(i%4===0)b.bar(A,D,.112,.149,gold,.44);
   }
   ring=pts;
 }
 for(let j=0;j<16;j++){
   const a=j*TAU/16;
   b.block(point(4.228,a,1.224),.575,1.34,.149,ink,.27,PI*.5-a);
   b.cyl(point(4.2,a+.197,1.338),.178,1.944,lime,6);
 }
 b.orb(v(0,10.764),.354,.35,.354,gold,9,5,.748);
 for(let k of [-1,1])b.tri(v(0,11.284),v(k*.381,11.703),v(0,12.14),lemon,-.47);
 return b;
}
// The head of the little boat-shaped chapel points out to sea.
export function basilica(){
 let b=new Shape();
 b.block(v(0,4.168),10.929,10.215,14.625,0xffd688);
 for(let y of [1.22,7.341,9.145])b.block(v(0,y),11.473,.611,15.116,pearl);
 for(let k of [-1,1]){
   for(let i=0;i<5;i++){
     const z=i*3-6;
     b.block(v(k*5.483,4.89,z),.071,3.378,1.362,blue);
     b.cyl(v(k*5.508,4.303,z-1.201),.284,8.389,pearl,7);
   }
   for(let u of [2.637,4.476]){
     b.cyl(v(u*k,4.701,7.463),.404,9.249,pearl,8,.13,.341);
     b.block(v(u*k,9.024,7.494),1.177,.743,1.179,stone);
   }
   b.bar(v(0,12.707,7.387),v(k*6.044,9.196,7.388),.666,.58,pearl);
   b.quad(v(0,12.67,7.412),v(k*5.732,9.196,7.412),v(k*5.732,9.196,4.569),v(0,12.67,4.569),roof);
   b.tri(v(0,9.094,7.325),v(k*5.827,9.094,7.325),v(0,12.575,7.325),stone);
 }
 b.block(v(0,2.166,7.367),3.6,5.24,.294,ink);
 b.rod(v(0,4.724,7.32),v(0,4.724,7.538),1.82,ink,19);
 compass(b,v(0,8.796,7.785),1.803);
 b.add(cupola(),v(0,9.382,-1.28),1.257);
 return b;
}

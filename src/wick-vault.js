import {T,v,place,cross,dir,lerp,sin,cos,sqrt,PI,TAU,tint,min,max,blend,axisX,axisZ,axisY,rng} from './math.js';
import {Shape} from './shape.js';
import {brass,cream,gold,glass,teal,patina,iron,black,green,coal,oak,stone,brick,rust,wine,red,copper,moss,
 W,zones,sides,disc,bevel,lantern,gaslight,tube} from './wick-iron.js';

export class Tiles extends Shape {
 constructor(){super();this.coords=[]}
 face(a,b,c,d,color,u=0,w=0,u1=null,w1=null){
   this.quad(a,b,c,d,color);
   const x=u1??(u+a.distanceTo(b)),y=w1??(w+b.distanceTo(c));
   this.coords.push(u,w,x,w,x,y,u,y);
 }
 geometry(){
   const g=super.geometry();
   g.setAttribute('uv',new T.Float32BufferAttribute(this.coords,2));return g;
 }
}
const soffit=(r,h,a,z=0)=>v(cos(a)*r,h+sin(a)*r,z);

function vault(land,a,b,R,H){
 const block=new Tiles(),n=52,big=R>20,wall=big?0xbf7652:0xad5b42;
 const row=big?0xb16c57:0x954731;
 for(let s of sides){
   const x=s*R;
   block.face(W(x,-3,a),W(x,-3,b),W(x,H,b),W(x,H,a),wall,a,-3,b,H);
 }
 for(let i=0;i<n;i++){
   const t=i*PI/n,q=(i+1)*PI/n;
   block.face(soffit(R,H,t,-a),soffit(R,H,t,-b),soffit(R,H,q,-b),soffit(R,H,q,-a),row,a,t*R,b,q*R);
 }
 block.mesh(land.view.wickFX.brick,land.ground);
 // Bands of pale glazed tile above a dark, water-worn dado.
 const stonework=new Shape();
 for(let s of sides){
   const length=b-a;
   for(let [height,w,y,col] of [[.27,.38,.177,stone],[.16,.142,.459,cream],[.66,.106,1.032,green],[.184,.148,1.462,teal],[.088,.187,1.61,gold],[.17,.145,H-.73,stone],[.251,.25,H-.472,rust],[.42,.44,H-.185,stone]]){
     stonework.block(W((R-.027)*s,y,(a+b)/2),w,height,length,col,.422);
   }
 }
 stonework.mesh(land.view.surface,land.ground);
}
function rib(R,H){
 const b=new Shape();
 const n=R>22?45:35;
 for(let j=0;j<n;j++){
   const t=j*PI/n,q=(j+1)*PI/n,jewel=j===(n-1)*.5;
   const r=R-(jewel?1.697:.978),depth=jewel?1.02:.666;
   const color=jewel?0xe5b274:j%2===0?0xbd9372:0x965f4b;
   const points=z=>[soffit(r,H,t,z),soffit(R+.127,H,t,z),soffit(R+.127,H,q,z),soffit(r,H,q,z)];
   const P=points(-depth),Q=points(depth);
   b.band(P,Q,color,.237);b.cap(P,color,.23,true);b.cap(Q,color,.243);
   b.quad(P[0],P[3],Q[3],Q[0],j%2?0x905642:0xaf7655,.25);
   const m=(t+q)*.5;
   for(let [rad,w,col,f] of [[R-1.18,.176,iron,.591],[R-1.204,.057,copper,.685],[R-.344,.105,green,.514]]){
     for(let k of [-1,1]){
       const z=(rad===R-.344?.708:w>.1?.396:.578)*k;
       b.rod(soffit(rad,H,t,z),soffit(rad,H,q,z),w,col,6,f,w,true,false);
     }
   }
   if(j%2===1){
     let p=soffit(R-.594,H,m,.632);
     b.rod(p,place(p,0,0,.134),.191,iron,8,.468);
     b.rod(place(p,0,0,.139),place(p,0,0,.205),.116,brass,6,.64);
   }
 }
 for(let s of sides){
   const x=s*(R-.572);
   b.block(v(x,(H-2.2)/2),1.334,H+2.6,1.952,0x814932,.191);
   b.block(v(x-s*.524,H*.5),.552,H,1.334,iron,.571);
   b.block(v(x-s*.813,H*.5),.197,H,.184,copper,.68);
   for(let [y,w,h,l,col] of [[H-.614,1.816,.923,2.241,stone],[H-.035,2.182,.327,2.501,0xc3a47d],
    [H-1.137,1.791,.217,2.116,brass],[.173,2.125,.57,2.484,stone],[.644,1.789,.413,2.303,rust]]){
     b.block(v(x,y),w,h,l,col,.39);
   }
 }
 return b;
}
function cornice(f,s,d,x,y,width,h,l,c,finish=.36){
 f.block(W(s*x,y,d),width,h,l,c,finish);
}
function walk(R){
 const b=new Shape(),x=R-1.712;
 b.block(v(x,-.252),3.627,.671,12,0x594945,.422);
 b.block(v(x-1.742,.045),.331,.317,12,stone,.44);
 b.block(v(x-1.671,-.66),.409,.557,12,0x423f3a,.258);
 for(let i=0;i<8;i++){
   b.block(v(x,.153,-5.25+1.5*i),3.351,.146,1.471,i%2?0x8b7761:0x796858,.423);
 }
 const bal=x-1.666;
 for(let j=0;j<6;j++){
   const z=j*2-5;
   b.cyl(v(bal,.814,z),.052,1.196,black,6,.64);
   b.cyl(v(bal,.342,z),.109,.349,iron,6,.58,.061);
   b.orb(v(bal,1.453,z),.101,.119,.101,brass,7,4,.632);
   b.bar(v(bal,-.877,z),v(bal+1.71,-1.458,z),.168,.248,black,.428);
 }
 for(let y of [.742,1.396])b.rod(v(bal,y,-6),v(bal,y,6),y<1?.038:.071,y<1?iron:brass,7,.633);
 return b;
}
function stand(){
 const b=new Shape();
 b.cyl(v(0,1.73),.111,3.233,green,9,.612,.089);
 b.cyl(v(0,.544),.307,.817,iron,9,.461,.178);
 for(let y of [.936,2.694,3.38])b.cyl(v(0,y),.183,.126,brass,9,.62);
 b.cyl(v(0,3.595),.116,.312,black,8,.41,.292);
 for(let s of sides){
   b.hoop(v(0,3.17,.218*s),axisX,.226,.043,copper,9,4,.61);
   b.bar(v(0,2.832),v(0,3.542,.515*s),.064,.064,green,.531);
 }
 return b;
}
function manhole(R,H){
 // Ochre rim and an inset street grate in the curving soffit. The
 // projected bars pass through the same X coordinate as the steel above.
 const b=new Shape(),x=-.307*(R+H),y=H+sqrt(R*R-x*x)-.168,tilt=Math.asin(-x/R);
 const sid=v(cos(tilt),sin(tilt)),ax=v(-sin(tilt),cos(tilt));
 const p=v(x,y);
 const at=(u,z,h=0)=>place(p,0,0,z).addScaledVector(sid,u).addScaledVector(ax,h);
 b.rod(at(0,0,.113),at(0,0,-.723),4.012,iron,36,.483);
 b.rod(at(0,0,-.728),at(0,0,-.763),3.651,0xd1fbff,36,-1);
 b.hoop(at(0,0,-.904),ax,3.792,.175,copper,36,6,.541);
 for(let j=-4;j<=4;j++){
   let u=j*.747,z=sqrt(3.643**2-u*u);
   b.bar(at(u,-z,-.884),at(u,z,-.884),.264,.238,iron,.511,ax);
 }
 for(let z of [-1.11,1.11])b.bar(at(-3.553,z,-1.02),at(3.553,z,-1.02),.346,.195,black,.361,ax);
 return b;
}
export function archBand(b,R,H,t,w,d,z,col,n=44){
 for(let j=0;j<n;j++){
   let a=j*PI/n,q=(j+1)*PI/n;
   const row=h=>[soffit(R,H,a,h),soffit(R+w,H,a,h),soffit(R+w,H,q,h),soffit(R,H,q,h)];
   const A=row(z-d*.5),B=row(z+d*.5),hue=tint(col,j%2?.839:1);
   b.band(A,B,hue,.366);b.cap(B,hue,.425);b.cap(A,hue,.408,true);
   b.quad(A[0],A[3],B[3],B[0],hue,.368);
 }
 for(let s of sides)b.block(v(s*(R+w*.5),.5*(H-2.7),z),w,H+2.7,d,col,.28);
}
export function portal(land,d,R,H,width,height,outward=1){
 const b=new Tiles(),q=new Shape(),z=-d;
 for(let s of sides){
   const x=s*R;
   b.face(v(x,-3,z),v(s*width,-3,z),v(s*width,height,z),v(x,height,z),brick,x,-3,s*width,height);
 }
 // Brick courses stay level over the spandrels of every tunnel mouth.
 for(let i=0;i<42;i++){
   let a=PI*i/42,t=PI*(i+1)/42;
   let A=soffit(R,H,a,z),B=soffit(R,H,t,z);
   let k=b.count;
   b.quad(A,B,v(B.x,height,z),v(A.x,height,z),brick);
   b.coords.push(A.x,A.y,B.x,B.y,B.x,height,A.x,height);
 }
 b.mesh(land.view.wickFX.brick,land.ground);
 archBand(q,R-.318,H,0,1.711,1.826,z,0xd3a376,39);
 const arc=Array.from({length:43},(_,j)=>soffit(R+1.653,H,j*PI/42,z+outward*1.023));
 tube(q,arc,.179,brass,6,.53);
 if(width>29){
   for(let h of [height-.548,height])q.block(W(0,h,d),width*2+.71,.572,2.691,stone,.36);
   q.block(W(0,height+.521,d),width*2+.31,.531,1.67,green,.48);
 }
 q.mesh(land.view.surface,land.ground);
}
export function* sewers(land){
 for(let [a,b,R,H] of zones){
   vault(land,a,b,R,H);yield;
   for(let d=a;d<=b;d+=12){
     const post='wick rib'+R;
     land.put(post,()=>rib(R,H),W(0,0,d));
     if(d===a)yield;
     if(d<b&&(d<288||d>=360)){
       for(let side of sides){
         land.put('walk'+R,()=>walk(R),W(0,0,d+6),1,side>0?0:PI);
         if(d%24===0){
           const x=side*(R-3.718);
           land.put('bracket',stand,W(x,0,d));
           lantern(land,W(x,4.738,d),1.08);
         }
       }
     }
   }
   for(let d=6;d<408;d+=48)if(d>a&&d<b){
     const h=R+H;
     land.put('sewer grate'+R,()=>manhole(R,H),W(0,0,d+.145*h));
     land.halo(W(-h*.321,h-2.893,d+.145*h),0xb2f5ff,15.17,.392,.051);
   }
   yield;
 }
 for(let [d,r,h,w,y,s] of [[-24,16.8,6.8,82,32,1],[108,16.8,6.8,28,38,-1],[192,19.6,8.8,28,38,1],[288,16.8,6.8,20,29,1],[408,16.8,6.8,82,32,-1]]){
   portal(land,d,r,h,w,y,s);yield;
 }
}

import {T,v,place,TAU,sin,cos,mod,windowed} from '../math.js';
import {Shape} from '../shape.js';
import {yard,gun,ink,steel,rust,cream,oxide,chrome,gold,brass,pipe} from './kit.js';

// Station, offset, pipe height, mean flame length and drift.
export const flareSites=[
 [34,-33,20,10.3,.91],[86,18.6,14.93,9.7,1],
 [129,-29.7,25.5,13.8,1.13],[149,42,28,12.73,.746],
 [193,-18.9,15.85,10.67,.96],[231,22.7,18.1,13.4,1.06],
 [259,-18.5,16.16,10.74,.929],[274.119,-37.3,22.67,16.44,1.06],
 [290,33,23.83,11.16,.87],[356,27.8,27.23,14.8,1.24],
 [388,-22,16.97,10.92,.89],[444,33.71,23.66,12.26,1.08],
 [486,-32,19.74,11.56,1.079]
];
export const flash=wave=>windowed(.12,.436,1.21,2.41,wave);

function stack(h,i){
 const b=new Shape(),r=.673+.014*(h-15),c=i%3?oxide:rust;
 b.block(v(),3.769,.795,3.769,0x75524c,.22);
 b.cyl(v(0,1.634),1.867,2.88,steel,12,.443,1.041);
 for(let d of [.49,2.819])b.cyl(v(0,d),d===.49?1.967:1.237,.229,brass,12,.464);
 // Alternating bands on the upper section, blackened over the cap.
 for(let j=0;j<6;j++){
   const y=2.746+(h-3.54)*j/6,len=(h-3.54)/6;
   b.cyl(v(0,y+len*.5),r,len+.044,j<2?gun:j%2?c:cream,11,.421);
   b.cyl(v(0,y),1.13*r,.174,ink,12,.427);
 }
 b.cyl(v(0,h-.487),r*1.26,1.17,ink,14,.47,r*.86);
 for(let j=0;j<3;j++)b.cyl(v(0,h-.083-.361*j),r*(1.047+.119*j),.118,rust,15,.529);
 const terrace=h*.588;
 b.cyl(v(0,terrace),1.757,.248,gun,13,.474);
 for(let y of [.641,1.174])b.hoop(v(0,terrace+y),v(0,1),1.701,.073,gold,15,4,.418);
 for(let j=0;j<8;j++){
   const x=1.69*cos(j*TAU/8),z=1.69*sin(j*TAU/8);
   b.rod(v(x,terrace,z),v(x,terrace+1.168,z),.063,gold,4,.33);
   if(j%2===1)b.bar(v(.433*x,terrace-1.632,.433*z),v(x,terrace,z),.146,.148,steel);
 }
 for(let k of [-1,1]){
   const x=k*.378;
   b.rod(v(x,.58,1.91),v(x,terrace+1.231,1.91),.062,steel,6,.428);
   for(let j=1;j<terrace;j+=2.59)b.bar(v(x,j,.466),v(x,j,1.91),.124,.152,gun,.444);
 }
 for(let y=.689;y<terrace;y+=.483)b.rod(v(-.38,y,1.91),v(.38,y,1.91),.062,chrome,6,.542);
 for(let k of [-1,1]){
   pipe(b,[v(k*3.712,-.438),v(k*3.712,2.16),v(k*.597,2.16)],.321,c);
   b.rod(v(k*(r+.156),.982),v(k*(r+.156),h-.21),.078,brass,5,.647);
 }
 return b;
}

class Plumes{
 constructor(){
   this.p=[];this.uv=[];this.packet=[];this.idx=[];
 }
 vertex(p,x,y,h,seed,id,drift){
   this.p.push(p.x,p.y,p.z);this.uv.push(x,y);
   this.packet.push(h,seed,id,drift);
   return this.p.length/3-1;
 }
 build(land,mat,order){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
   g.setAttribute('packet',new T.Float32BufferAttribute(this.packet,4));
   g.setIndex(this.idx);
   const m=new T.Mesh(g,mat);
   m.frustumCulled=false;m.renderOrder=order;
   land.atmos.add(m);
 }
}

export function* flares(land){
 const fire=new Plumes(),smoke=new Plumes();
 const sources=[];
 for(const [i,[s,x,h,l,dx]] of flareSites.entries()){
   const {p,yaw,at}=yard(land,s,x);
   const m=stack(h,i).mesh(land.view.surface,land.ground);
   m.position.copy(p);m.rotation.y=yaw;
   const tip=at(0,h-.097),seed=1.71*i;
   sources.push({s,tip,l,dx,seed});
   const n=Shape.tile?8:12,rows=Shape.tile?14:23;
   for(let k=0;k<(Shape.tile?4:7);k++){
     for(let j=0;j<=rows;j++)for(let b=0;b<=n;b++){
       const a=fire.vertex(tip,b/n,j/rows,l,seed,k,dx),d=a-n-1;
       if(j&&b)fire.idx.push(d-1,d,a,a,a-1,d-1);
     }
   }
   const marks=Shape.tile?14:24;
   for(let j=0;j<marks;j++){
     for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])smoke.vertex(tip,a,b,l,seed,j/marks,dx);
     const u=smoke.p.length/3;
     smoke.idx.push(u-4,u-3,u-2,u-4,u-2,u-1);
   }
   yield;
 }
 const {gas,plume}=land.view.oilFX;
 fire.build(land,gas,1);
 smoke.build(land,plume,14);
 land.emitters.push(({age:t,s,wave},lights)=>{
   const call=flash(wave);
   for(const {s:d,tip,l,dx,seed} of sources){
     const show=windowed(-59,-22,127,233,d-s);
     if(!show)continue;
     const span=l*(1+call*.682+.107*sin(t*6.11+seed));
     const p=place(tip,.081*span*dx,.297*span,0);
     lights.add(p,span*1.44,span*1.63,0xff7616,show*.653,.099);
     lights.add(p,span*2.8,span*2.8,0xff690a,show*.317);
     lights.add(place(tip,0,span*.109,0),span*.377,span*.774,0xffe83b,show*.752,.239);
     if(d-s>97)continue;
     for(let j=0;j<15;j++){
       const w=mod(t*(.696+.139*sin(j))+j*.687+seed,1);
       const pos=place(tip,span*(w*w*.626*dx+.273*w*cos(j)),span*w*(.812+.37*cos(j*4)),span*w*.28*sin(11*j));
       lights.add(pos,.316,.957,0xff9827,.86*(1-w),.241,-.94*w);
     }
   }
 });
}

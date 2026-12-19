import {v,abs,sqrt,sin,cos,TAU,exp,smooth,clamp,tint} from '../math.js';
import {Shape} from '../shape.js';

// Finish codes reserve two nearby levels of the shared ink channel. Stone
// joints cross the cheeks and crown, but stop at the ears and the jewellery.
export const stone=6/127,relief=7/127,sand=0xb09a72;
const bell=x=>exp(-x*x);
const out=(x,y)=>{
 const u=abs(x),jaw=smooth(4.75,.12,y),edge=4.95-1.81*jaw;
 const skull=1-((x/edge)**2+((y-6.5)/6.4)**2);
 const rim=smooth(-.14,.15,skull);
 const base=sqrt(Math.max(0,skull))*2.61;
 const temple=bell((y-8.94)/2.55)*bell(u/4.3);
 const cheek=bell((u-2.47)/1.34)*bell((y-5.15)/1.16);
 const arc=1-((u-2.04)/1.49)**2,mask=smooth(-.23,.15,arc);
 const lid=6.17+.127*arc+.075*(u-2.04);
 const brow=7.41+.42*Math.max(-.89,arc)-.133*(u-2.04);
 const socket=bell((u-2.08)/1.57)*bell((y-6.86)/.96);
 const line=bell((y-lid)/.106)*mask;
 const arch=bell((y-brow)/.206)*smooth(-1.18,-.09,arc);
 const fold=bell((y-lid-.59*arc)/.085)*mask;
 const eye=bell((y-lid-.18)/.54)*bell((u-2)/1.27);
 const ridge=bell(u/.62)*bell((y-5.72)/2.05);
 const tip=bell(u/.796)*bell((y-4.91)/.595);
 const nostril=bell((u-.93)/.476)*bell((y-4.69)/.415);
 const hole=bell((u-.741)/.259)*bell((y-4.43+.066*u)/.131);
 const philtrum=bell((u-.293)/.17)*bell((y-3.966)/.36);
 const smile=3.088+.537*(u/2.23)**2+.135*bell(u/.483);
 const lips=smooth(2.304,.976,u);
 const seam=bell((y-smile)/.081)*smooth(2.205,1.87,u);
 const lower=bell((y-smile+.319)/.298)*lips;
 const upper=bell((y-smile-.214)/.235)*lips;
 const chin=bell((y-1.5)/.945)*bell(u/1.691);
 const dimple=bell((u-2.013)/.241)*bell((y-3.516)/.264);
 const shadow=bell((y-smile+.784)/.164)*lips;
 let z=.04+base+rim*(.31*temple+.32*cheek-.53*socket+.55*eye-.11*line-.07*fold+.207*arch
   +.918*ridge+.92*tip+.67*nostril-.251*hole+.093*philtrum+.492*upper+.52*lower-.114*seam+.42*chin-.11*shadow-.16*dimple);
 const occlusion=clamp(.245*(1-rim)+.193*socket+.51*line+.15*fold+.102*shadow+.609*hole+.538*seam+.242*dimple);
 return {z,occlusion};
};
export function* portrait(near){
 const b=new Shape(),cols=near?80:32,rows=near?100:40;
 for(let j=0;j<=rows;j++){
   for(let i=0;i<=cols;i++){
     const x=(i/cols-.5)*11.6,y=j/rows*11.9;
     const {z,occlusion}=out(x,y);
     const e=.067;
     const n=v(out(x-e,y).z-out(x+e,y).z,out(x,y-e).z-out(x,y+e).z,2*e).normalize();
     const c=tint(0xc2a87c,1-occlusion);
     const k=b.vert(v(x,y,z),n,c,relief),a=k-cols-1;
     if(j&&i)b.idx.push(a-1,a,k,k,k-1,a-1);
   }
   if(j%6===5)yield;
 }
 // Hollowed pendulous ears and carved concentric rings.
 for(const s of [-1,1]){
   b.orb(v(4.62*s,5.39,.52),.864,2.55,.64,0x9c8968,near?12:7,near?11:5,stone);
   if(!near)continue;
   b.orb(v(4.95*s,5.99,1.03),.412,1.23,.182,0x726449,10,8,stone);
   b.orb(v(4.81*s,5.73,1.097),.296,.823,.18,sand,9,7,stone);
   b.hoop(v(4.71*s,3.31,1.196),v(0,0,1),.597,.149,sand,14,6,stone);
   b.orb(v(4.71*s,3.46,1.25),.318,.428,.27,0xc4ad79,9,5,stone);
 }
 return b;
}

export function lotus(b,p,r,angle=0,petals=8){
 const hue=0xc5aa72;
 b.rod(p,v(p.x,p.y,p.z+.19*r),r,0x7a684a,12,stone,.88*r);
 for(let j=0;j<petals;j++){
   const a=angle+j*TAU/petals;
   const at=(u,h,z)=>v(p.x+r*(cos(a)*h-sin(a)*u),p.y+r*(sin(a)*h+cos(a)*u),p.z+z*r);
   const l=at(-.25,.61,.224),m=at(0,.536,.429),f=at(0,1.052,.17),a0=at(0,.12,.281),d=at(.25,.61,.224);
   b.quad(a0,d,f,m,hue,stone);
   b.quad(a0,m,f,l,sand,stone);
 }
 b.orb(v(p.x,p.y,p.z+.365*r),r*.31,r*.31,r*.246,hue,8,4,stone);
}

// A succession of offset stone corbels carries a tier of lotus petals.
// Every ring alternates long and short leaves like a real opened bud.
export function finial(b,y,size,tiers){
 for(let j=0;j<tiers;j++){
   const r=size*(1-j/(tiers+.3)),n=14-j*2;
   b.cyl(v(0,y,0),r,r*.36,0x99855f,16,stone,r*.91,false);
   for(let i=0;i<n;i++){
     const a=(i+.5*j)*TAU/n;
     const at=(u,h,d)=>v((cos(a)*d-sin(a)*u)*r,y+r*h,(sin(a)*d+cos(a)*u)*r);
     const l=at(-2.65/n,0,.84),m=at(0,.094,1.061),f=at(0,i%2?.635:.764,.664);
     const d=at(2.65/n,0,.84),p=at(0,-.19,.9);
     b.quad(p,m,f,d,sand,stone);
     b.quad(p,l,f,m,0x9e875e,stone);
   }
   y+=r*.394;
 }
 b.cyl(v(0,y+.315*size,0),.178*size,.885*size,0xb29c67,8,stone,.012,false);
}

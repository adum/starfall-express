import {v,TAU,sin,cos,min,max,fbm,tint,rng} from '../math.js';
import {Shape} from '../shape.js';
import {polar,climb,radiusAt,azimuth} from './line.js';
import {bench,cliff,margin,ravine,village,snowfield} from './rock.js';
import {ground,waterline} from './valley.js';

const needles=[
 [0x123944,0x2f805a],[0x153d4e,0x359b7e],[0x164335,0x7fa93d],
 [0x52462c,0xf6af30],[0x294359,0x337375],[0x12344b,0x598175]
];
// Successive sprays have different outlines. The ends of long branches
// hang below the crown, with a second layer of white on the higher trees.
function conifer(species,far){
 const b=new Shape(),rand=rng(5708+species);
 const [dark,leaf]=needles[species],frost=species>=4;
 const tiers=far?3:5,n=far?7:Shape.tile?8:12;
 if(!far)b.cyl(v(0,.125),.036,.582,0x603f31,6,.067,.017);
 const width=rand(.173,.257);
 for(let k=0;k<tiers;k++){
   const t=k/(tiers-1),off=k*.682,lower=(far?-.047:.177)+t*.534;
   const r=width*(1.14-.632*t),row=[];
   const color=tint(leaf,.698+.46*t),cap=frost?0xe6f7ff:color;
   const tip=v(0,lower+(far?.466:.416)-.127*t);
   for(let j=0;j<n;j++){
     const a=TAU*j/n+off;
     const long=far||j%2===0;
     const d=r*rand(.81,1.144)*(long?1:.593);
     row.push(v(d*cos(a),lower+rand(-.053,.048)+(long?0:.066),-d*sin(a)));
   }
   const base=v(0,lower-.017);
   for(let j=0;j<n;j++){
     const p=row[j],q=row[(j+1)%n];
     const paint=tint(cap,rand(.823,1.141));
     if(frost&&!far){
       const u=p.clone().lerp(tip,.179),w=q.clone().lerp(tip,.179);
       b.quad(p,q,w,u,dark);
       b.tri(u,w,tip,paint,.056);
     }else b.tri(p,q,tip,paint);
     if(!far||!k)b.tri(q,p,base,dark);
   }
 }
 return b;
}
export function fir(land,p,h,index,far=false){
 const tree=land.model('fir'+index+(far?'far':''),()=>conifer(index,far));
 if(far)tree.userData.ranges={shadow:[0,0],mirror:[0,176]};
 land.props.put(tree,p,h,p.z*.916);
}

// Jutting strata are rooted well inside the cliff. The last row is a
// shelf of moss or a snow cornice, often carrying a small stand of firs.
function ledge(style,kind){
 const b=new Shape(),rand=rng(653+kind);
 const rock=style===2?0x74849b:style===1?0x77778a:0x78796e;
 const turf=style===2?0xe1f4ff:style===1?0x8e8a89:kind%2?0x99b75a:0x82994a;
 const chip=(cx,cz,h,rad,depth,paint)=>{
   const n=8;
   const skew=rand(-.187,.167),w=rand(.121,.361);
   const axis=Array.from({length:n},(_,i)=>i*TAU/n+rand(-.231,.231));
   let last;
   for(const [l,r,x,c] of [[-1,.594,-2.21,rock],[-.61,.936,-1.27,rock],
     [-.14,1.046,-.13,rock],[-.039,.968,0,rock],[.016,.82,-.091,paint]]){
     const row=axis.map(a=>{
       const u=r*rand(.817,1.168),z=u*sin(a);
       const y=h+depth*l+rad*(skew*z+rand(-.115,.079)-w*max(0,cos(a)));
       return v(cx+rad*(u*cos(a)+x)-3.27*max(-cos(a),0),y,cz-rad*z);
     });
     if(last)for(let i=0;i<n;i++){
       const j=(i+1)%n,q=tint(c,rand(.694,1.201));
       b.tri(last[i],last[j],row[i],q,.041);
       b.tri(last[j],row[j],row[i],tint(q,rand(.862,1.18)),.041);
     }
     last=row;
   }
   for(let i=0;i<n;i++)b.tri(last[i],last[(i+1)%n],v(cx,h+.062,cz),paint,.038);
 };
 chip(.049,0,0,1.12,2.86,turf);
 for(const k of [-1,1]){
   chip(.346,k*.601,rand(-.46,-.079),rand(.438,.722),rand(1.23,2.24),turf);
 }
 if(style===0)for(let i=0;i<12;i++){
   const q=v(rand(.212,.917),rand(-.217,-.057),rand(-.71,.69));
   b.orb(q,rand(.077,.162),rand(.091,.159),.122,rand.pick([0x426b36,0x6f9144,0x95bb4f]),5,2,0,false,.76);
 }
 return b;
}

function rooted(a,r){
 const d=1.83;
 return Math.abs(ground(a,r+d)-ground(a,r-d))<3.214&&
   Math.abs(ground(a+d/r,r)-ground(a-d/r,r))<3.55;
}
export function* groves(land){
 const rand=rng(land.seed+431);
 // Dark stands in the distance define the pale pasture and the lakeshore.
 for(let i=0;i<115;i++){
   const center=rand(0,TAU),radius=rand(79,227);
   const count=Shape.tile?14:27;
   const h=rand(2.43,6.83),species=rand.pick([0,0,1,2]);
   for(let j=0;j<count;j++){
     const a=center+rand(-.103,.103),r=radius+rand(-18,18);
     const y=ground(a,r);
     if(y<waterline+.72||y>54||!rooted(a,r))continue;
     const p=polar(a,r,y-.751);
     fir(land,p,rand(.586,1.142)*h,rand()<.73?species:0,true);
   }
   if(i%8===0)yield;
 }
 for(let i=0;i<480;i++){
   const a=rand(0,TAU),r=rand(35,87),y=ground(a,r);
   if(y<waterline+.39||y>33||!rooted(a,r))continue;
   const q=polar(a,r,y-.213);
   if(q.x> -18&&q.x<12&&q.z>17&&y> -14)continue;
   const meadow=fbm(q.x*.029,q.z*.029,148);
   if(meadow<.41)continue;
   const k=rand.pick([0,0,1,1,2,2,2,3]);
   fir(land,q,rand(2.76,7.8),k);
   if(i%7===0)yield;
 }
 for(let i=0;i<454;i++){
   const a=rand(0,TAU),y=rand(-23,116);
   const d=bench(a,y);
   if(snowfield(a,y)>.041||(village(a,y)>.07&&d>-8&&d<19)||ravine(a)>.712||Math.abs(d)<2.13)continue;
   const rock=cliff(a,y);
   if(rock<6)continue;
   const size=min(rand(1.38,4.31),rock*.23);
   const r=min(rock-.38,margin(y)-3.96-size*1.318);
   if(r<rock-size*1.45)continue;
   const color=y>rand(63,86)?2:y>rand(29,63)?1:0;
   const id=i%4,key='shelf'+color+id;
   const len=rand(.877,1.742)*size;
   land.put(key,()=>ledge(color,id),polar(a,r,y),v(size,size*rand(1.14,1.71),len),a);
   if(y<76&&rand()>(color===0?.157:.588)){
     const h=rand(2.5,6.8)*min(1,size*.63);
     const n=1+rand.int(0,2);
     for(let j=0;j<n;j++){
       const t=a+len/rock*(j/n-.36);
       const pos=polar(t,r+rand(.021,.549)*size,y-.087*size);
       const species=color===2||y>60?rand.pick([4,5]):rand.pick([0,0,1,1,2,2,3]);
       fir(land,pos,h*rand(.651,1.271),species);
     }
   }
   if(i%8===0)yield;
 }
 // A few stands close enough to see the drooping ends of the boughs.
 for(let s=5;s<283;s+=rand(1.818,3.759)){
   const a=azimuth(s),y=s*climb-rand(2.4,6.1);
   if(village(a,y)>.07||ravine(a)>.408||cliff(a,y)<radiusAt(s)-8.74)continue;
   const h=rand(4.654,9.128);
   const snow=y>51;
   const r=radiusAt(s)-rand(5.57,7.43);
   const key=snow?'frostStand':'firStand';
   land.put(key,()=>ledge(snow?2:0,2),polar(a,r-.685,y),v(2.41,4.418,2.94),a);
   fir(land,polar(a,r,y),h,snow?4:rand.pick([0,0,1,2,3]));
   if(rand()>.413)fir(land,polar(a+.04,r-.83,y),h*.626,snow?5:0);
   yield;
 }
}

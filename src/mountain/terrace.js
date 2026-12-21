import {v,place,cos,sin,lerp,tint,rng} from '../math.js';
import {Shape} from '../shape.js';
import {polar} from './line.js';

// Local x runs uphill, z points out into the valley. The level floor
// cuts back into the cliff, with a stone retaining wall at the front.
export function site(a,r,y){
 const side=v(-sin(a),0,-cos(a));
 return (x,h=0,z=0)=>polar(a,r+z,y+h).addScaledVector(side,x);
}
export function terrace(b,pt,w,d,rand,snow=false){
 const rock=snow?0x697589:0x71636a,top=snow?0xe0f3ff:0x8ba934;
 const join=pt(0,-16,-d-.46);
 // Split the base into three buttresses of native rock so an outer
 // corner can overhang the valley without the whole yard floating.
 const rockRand=rng(935);
 for(const k of [-1,0,1]){
   const x=k*w*.585,front=d*(k===0?.919:.77);
   const base=pt(x,-1.44,front-1.436);
   b.rod(pt(x*.48,-13.73,-1.71),base,2.436,rock,7,.047,1.81,false);
   for(let j=0;j<3;j++){
     const q=pt(x+rockRand(-.66,.66),-3.931-2.83*j,front-2.206-j*1.122);
     b.orb(q,rockRand(1.578,2.259),3.664,1.876,tint(rock,rockRand(.922,1.252)),7,3,.119,false,.742);
   }
 }
 const loop=[[-w,-d],[w,-d],[w,d*.67],[w*.823,d],[-w*.817,d],[-w,d*.663]];
 for(let i=0;i<loop.length;i++){
   const p=loop[i],q=loop[(i+1)%loop.length];
   const a=pt(p[0],0,p[1]),c=pt(q[0],0,q[1]);
   b.tri(c,a,pt(0),tint(top,rand(.878,1.101)),.031);
   const n=Math.ceil(a.distanceTo(c)/1.76);
   const dir=a.clone().sub(c).normalize();
   const face=v(-dir.z,0,dir.x);
   for(let j=0;j<n;j++){
     const u=lerp(a,c,j/n),e=lerp(a,c,(j+1)/n);
     const m=lerp(u,e,.5);
     const l=u.clone().lerp(join,.551),f=e.clone().lerp(join,.551);
     b.quad(u,e,f,l,tint(rock,rand(.749,1.177)));
     b.tri(l,f,join,rock);
     if(i===0)continue;
     const span=u.distanceTo(e)/2;
     for(let k=0;k<3;k++){
       const h=.467+k*.161;
       const r=rand(.151,.293);
       const offset=k===0?0:rand(-.156,.186);
       const ink=k===0?(snow?0xc4e0fa:0xad9b79):rock;
       const pos=place(m,0,-.19-k*h,0).addScaledVector(dir,offset);
       b.box(pos,dir.clone().multiplyScalar(span+.04),v(0,h*.511),face.clone().multiplyScalar(r),tint(ink,rand(.842,1.246)));
     }
   }
 }
}
export function fence(b,pt,start,end,z){
 const n=Math.ceil((end-start)/1.48);
 for(let j=0;j<=n;j++){
   const x=start+(end-start)*j/n;
   b.bar(pt(x,-.136,z),pt(x,1.09,z),.147,.151,0x6e4834);
 }
 for(const y of [.36,.918])b.bar(pt(start,y,z),pt(end,y,z),.092,.118,0xb57341);
}

function larkspur(id){
 const b=new Shape(),rand=rng(724+id);
 const colors=[0x7c52ea,0x596aff,0xffcf22,0xff5251,0xfce8d9];
 const n=Shape.tile?19:37;
 for(let j=0;j<n;j++){
   const a=j*2.396,d=rand(.011,1);
   const p=v(d*cos(a),-.082,d*sin(a)*.342);
   const h=rand(.288,.72)*(1.096-.34*d);
   const q=place(p,.13*cos(a),h,.183*sin(a));
   const leaf=rand.pick([0x34722b,0x709820,0x9db92d]);
   b.tri(place(p,-.111,0,0),place(p,.084,0,0),q,leaf);
   b.tri(place(p,0,0,.14),place(p,0,0,-.146),place(q,-.092,-.021,0),leaf);
   if(j%3===1)continue;
   const ink=colors[rand()>.286?id%colors.length:rand.int(0,colors.length-1)];
   const r=rand(.056,.118);
   if(id<2){
     const tip=place(q,.058,.21,0);
     b.tri(place(q,-r,-.12,0),place(q,r,-.12,0),tip,ink,-.192);
     b.tri(place(q,0,-.041,r),place(q,0,-.041,-r),tip,ink,-.252);
   }else b.orb(q,r,r*.777,r,ink,4,2,-.19);
 }
 return b;
}
export function flowers(land,p,yaw,id,size=1){
 land.put('larkspur'+id,()=>larkspur(id),p,size,yaw);
}

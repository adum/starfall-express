import {v,sqrt,sin,mix,min,smooth,clamp,cross,tint,blend,noise} from './math.js';
import {Shape} from './shape.js';
import {pit,rim,bench} from './moon-plan.js';

// Cut one rectangular patch out of the regular grid. Each of its
// boundary vertices anchors a spoke through every ledge to the pit floor.
export function boundary(xs,ds){
 const x0=xs.findIndex(x=>x>=pit.x-85);
 const x1=xs.findIndex(x=>x>=pit.x+82);
 const d0=ds.findIndex(d=>d>=pit.d-86);
 const d1=ds.findIndex(d=>d>=pit.d+86);
 const edge=[];
 for(let i=x0;i<x1;i++)edge.push([xs[i],ds[d0]]);
 for(let j=d0;j<d1;j++)edge.push([xs[x1],ds[j]]);
 for(let i=x1;i>x0;i--)edge.push([xs[i],ds[d1]]);
 for(let j=d1;j>d0;j--)edge.push([xs[x0],ds[j]]);
 return {edge,inside:(i,j)=>i>x0&&i<=x1&&j>d0&&j<=d1};
}

function stratum(color,r,h,x,d){
 const level=-h/5.42;
 const depth=smooth(0,4.3,level);
 const side=Math.abs(sin(level*3.142));
 const band=.5+.5*sin(5.13*h+.641*sin(x*.354+d*.451));
 let c=tint(color,1-.193*depth+side*(.317*band-.13));
 const vein=noise(x*.071,d*.071,88);
 c=blend(c,0x59819a,clamp(vein-.223)*depth*side);
 return c;
}

export function* terraces(land,edge,regolith){
 const b=new Shape(),n=edge.length;
 const levels=[];
 for(let j=4;j>=0;j--){
   const reach=pit.r-j*12.4;
   for(const x of [-10.421,-7.391,-4.181,-3.5,-2.85,-1.782,-.753,0,.65]){
     levels.push(reach+x);
   }
 }
 const spokes=[];
 for(let j=0;j<n;j++){
   const [x,d]=edge[j],dx=x-pit.x,dd=d-pit.d;
   const length=sqrt(dx*dx+dd*dd),shift=rim(x,d)-length;
   const ring=levels.map(r=>r-shift),end=ring[ring.length-1];
   const distances=[3.242,6.437,9.674,12.45,...ring];
   for(let k=1;k<=8;k++)distances.push(mix(end,length,k/8));
   spokes.push(distances.map((r,i)=>{
     const a=i===distances.length-1?x:pit.x+r*dx/length;
     const q=i===distances.length-1?d:pit.d+r*dd/length;
     const {y,color}=regolith(a,q);
     return {p:v(a,y,-q),c:stratum(color,r,bench(r+shift),a,q)};
   }));
   if(j%19===18)yield;
 }
 const rows=spokes[0].length;
 const center=v(pit.x,regolith(pit.x,pit.d).y,-pit.d);
 b.vert(center,v(0,1),spokes[0][0].c);
 for(let j=0;j<n;j++){
   const prev=spokes[(j+n-1)%n],next=spokes[(j+1)%n],line=spokes[j];
   for(let i=0;i<rows;i++){
     const a=line[i],low=i?line[i-1].p:center,high=line[min(rows-1,i+1)].p;
     const normal=cross(high.clone().sub(low),next[i].p.clone().sub(prev[i].p)).normalize();
     const index=b.vert(a.p,normal,a.c),k=1+((j+1)%n)*rows+i;
     if(!i)b.idx.push(0,index,k);
     else b.idx.push(index-1,index,k,k,k-1,index-1);
   }
   if(j%48===47)yield;
 }
 const pitMesh=b.mesh(land.view.terrain,land.ground);
 pitMesh.geometry.computeBoundingBox();
 pitMesh.select=frustum=>{pitMesh.visible=frustum.intersectsBox(pitMesh.geometry.boundingBox)};
 yield;
}

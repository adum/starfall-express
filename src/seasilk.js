import {T,v,axisY,PI,TAU,sin,cos,lerp,blend,tint,min,max,floor,clamp,windowed,smooth,cross} from './math.js';
import {Shape} from './shape.js';
import {spline} from './luce.js';
import {quay,gold,lemon,pearl} from './bellavia.js';
const cyan=0x07d2c5,lagoon=0x0698b6,ocean=0x074c88,navy=0x102c62,gilt=0xff9f17,sun=0xffda45,fire=0xff4a15,coral=0xe1113c,cream=0xffecad;
const N=120,H=.6,steps=24;
function width(a){
 return (1.987+.301*cos((a-14)*.119))*(1-.927*smooth(17,66,a))*(1-smooth(65,72,a))+.042;
}
function size(a,j,y=0,z=0){
 const r=width(a)+y,h=j*TAU/steps;
 return v(r*sin(h),r*cos(h),a+z);
}
// Body vertices share a set of cross sections perpendicular to the wake.
// Two-colour scallops are cut into the skin, so there are no overlapping
// ellipsoids to pull apart on a tight bend.
function armour(){
 let b=new Shape();
 for(let i=0;i<111;i++){
   let a=i*H;
   const w=width(a);
   for(let j=0;j<steps;j++){
     let top=min(j,steps-j-1),underside=top>=8,edge=top===7,band=((i+2)%6)===0;
     const pos=(n,k)=>size(n*H,k,underside?0:.076*(1-n%3*.5)*min(w,1),!underside?(k%2===0?.264:-.166)*min(w,1):0);
     const A=pos(i,j),B=pos(i,j+1),C=pos(i+1,j+1),D=pos(i+1,j);
     let norm=k=>v(sin(k*TAU/steps),cos(k*TAU/steps),.043);
     let f=underside?.102:.353;
     let col=underside?(i%3===2?0xffb948:cream):edge?gilt:top<2?ocean:top>5?cyan:lagoon;
     if(!underside&&!edge&&top>1){
       col=blend(ocean,cyan,(top-1.35)/5.28);
       const s=((i+2*(top>>1))%3);
       col=tint(col,(s===2?.742:s===0?1.173:1)*(band?1.073:1));
     }
     if(a<6.4)col=(i%4===0)?sun:i%4===2?coral:fire;
     let k=b.count;
     b.vert(A,norm(j),col,f);b.vert(B,norm(j+1),col,f);
     b.vert(C,norm(j+1),tint(col,.905),f);b.vert(D,norm(j),tint(col,.905),f);
     b.idx.push(k,k+1,k+2,k,k+2,k+3);
   }
 }
 for(let i=3;i<27;i++){
   const a=i*2.214,w=width(a),scale=min(w*.677,1);
   // Flared, two-tone dorsal spines.
   const p=(x,y,z)=>v(x*scale,w+y*scale,a+z*scale);
   for(let k of [-1,1]){
     let A=p(k*.332,-.322,-.975),B=p(k*.071,1.142,.037),C=p(k*.073,1.153,1.39),D=p(k*.484,-.166,1.07);
     b.quad(A,B,C,D,coral,.21,null,fire);
     b.quad(B,C,p(k*.011,1.704,1.722),p(k*.023,1.864,.94),fire,-.066,null,gilt);
     b.tri(p(k*.023,1.864,.94),p(k*.011,1.704,1.722),p(0,2.013+.55*cos(i*1.476),2.747),sun,-.146);
     if(i%2===0){
       let z=k*5;
       b.quad(size(a,z,.095,-1.632*scale),size(a,z+.79*k,.105),size(a,z,.112,1.472*scale),size(a,z-.79*k,.113),sun,-.268);
       b.quad(size(a,z,.169,-.691*scale),size(a,z+.428*k,.167),size(a,z,.179,.723*scale),size(a,z-.428*k,.166),pearl,-.624);
     }
   }
 }
 // The tail flares into two silk lobes set with blue eyespots.
 for(let k of [-1,1]){
   let prev;
   for(let i=0;i<=18;i++){
     const t=i/18,z=56+16*t,q=sin(t*PI),x=k*(.085+2.73*t+3.316*t*t*t),y=.119+1.453*t*t;
     let row=[[0,-2.581],[.15,-1.76],[.446,-.381],[.807,.661],[.991,1.696]].map(([u,d])=>v(x+k*d*q,y+q*(.217*cos(u*PI)+.885*u-.551),z));
     if(i)for(let j=0;j<4;j++)b.quad(prev[j],row[j],row[j+1],prev[j+1],[coral,fire,gilt,pearl][j],-.126);
     prev=row;
   }
 }
 return b;
}
function wing(k){
 const b=new Shape();
 // Hinged fan of translucent-looking enamel blades, with golden leading edges.
 let last;
 for(let i=0;i<=11;i++){
   const t=i/11,length=6.643+sin(t*PI)*2.818-4.473*t*t;
   const placeAt=(r)=>v(k*(.549+r*length),r*r*(1.792-2.552*t)+1.031*r*sin(t*PI),-r*(1+6.885*t)-1.611*t);
   let row=[0,.251,.52,.785,.934,1].map(placeAt);
   if(i)for(let j=0;j<5;j++)b.quad(last[j],last[j+1],row[j+1],row[j],tint([ocean,lagoon,cyan,gilt,lemon][j],i%2?.861:1),.231);
   if(i%2===0)b.rod(row[0],row[5],.116,i?gold:cream,6,.29,.035);
   last=row;
 }
 return b;
}
// Linear interpolation of adjacent moving frames keeps the scale pattern
// continuous as it rolls out of the water.
function skin(mesh,frames,spacing){
 const g=mesh.geometry,A=g.attributes.position,B=g.attributes.normal,l=A.array.length;
 const F=new Uint16Array(l/3),W=new Float32Array(l/3);
 const pos=A.array.slice(),norm=B.array.slice();
 for(let i=0,j=0;i<l;i+=3,j++){
   const q=clamp(pos[i+2]/spacing,0,frames.length-1.0001);
   F[j]=floor(q);
   W[j]=q-F[j];
 }
 A.setUsage(T.DynamicDrawUsage);B.setUsage(T.DynamicDrawUsage);
 mesh.frustumCulled=false;
 return ()=>{
   const out=A.array,rot=B.array;
   for(let i=0,j=0;i<l;i+=3,j++){
     const a=frames[F[j]],b=frames[F[j]+1],s=W[j],t=1-s;
     for(let k=0;k<3;k++){
       const m=a.mat,n=b.mat;
       let x=t*m[k]+s*n[k],y=t*m[k+3]+s*n[k+3],z=t*m[k+6]+s*n[k+6];
       out[i+k]=t*m[k+9]+s*n[k+9]+pos[i]*x+pos[i+1]*y;
       rot[i+k]=norm[i]*x+norm[i+1]*y+norm[i+2]*z;
     }
   }
   A.needsUpdate=B.needsUpdate=true;
 };
}
function frames(n,gap){
 return Array.from({length:n+1},(_,i)=>({p:v(),arc:i*gap,mat:new Float32Array(12)}));
}
function bend(frames,t,weight){
 const right=v(),up=v(),f=v(),previous=v();
 for(let i=0;i<frames.length;i++){
   const {mat,p,arc}=frames[i];
   const d=weight?4:2;
   f.subVectors(frames[max(0,i-d)].p,frames[min(i+d,frames.length-1)].p).normalize();
   right.crossVectors(axisY,f);
   if(i){
     const mixin=smooth(.052,.70,right.length());
     previous.addScaledVector(f,-previous.dot(f)).normalize();
     right.normalize().lerp(previous,1-mixin);
   }
   // Keep the crest above the spine on the bank out of the loop.
   right.normalize();previous.copy(right);
   right.applyAxisAngle(f,weight*(.193*cos(2.49*t-arc*.167)+.187*sin(.29*arc-t*4)));
   up.crossVectors(f,right).normalize();
   right.toArray(mat,0);up.toArray(mat,3);f.toArray(mat,6);p.toArray(mat,9);
 }
}
// As Luce doubles back to see the passengers, her neck follows a
// widening horizontal loop. Stations on the arch stay above the train.
// The last control points tuck back under the bay as the loop unwinds.
const poses=[
 [13.91,[4,284,14],[13,283,10],[21,281,3],[26,277,-6],[29,272,-14],[34,268,-21],[40,263,-26],[45,258,-28],[48,254,-29]],
 [14.298,[-9,288,15],[-2,290,17],[6,289,15],[14,285,11],[21,282,4],[27,280,-4],[31,276,-11],[34,270,-18],[38,264,-22]],
 [14.883,[-22,288,10],[-23,296,13],[-18,303,15],[-10,305,15.7],[-2,305,16],[6,301,16],[13,296,13],[20,290,7],[25,284,1]],
 [15.862,[-22,305,7],[-29,310,9],[-31,318,13],[-26,325,17],[-18,327,19],[-10,326,18],[-2,322,16],[6,318,14],[14,313,12]],
 [16.595,[-25,318,8],[-32,320,10],[-35,328,13],[-32,335,17],[-24,340,20],[-16,339,18],[-8,335,17],[0,331,17],[8,327,15]],
 [17.146,[-27,324,11],[-35,325,13],[-40,332,15],[-38,341,18],[-32,346,19],[-24,345,18],[-17,342,15],[-9,338,16],[-1,334,16]],
 [17.746,[-34,333,1],[-41,332,7],[-46,335,14],[-44,343,17],[-38,349,19],[-31,351,16],[-23,349,13],[-15,344,12],[-8,339,13]],
 [18.219,[-36,341,-11],[-41,338,-5],[-47,337,2],[-49,341,9],[-45,347,15],[-39,352,17],[-31,351,14],[-25,348,10],[-18,343,10]],
 [18.79,[-32,352,-27],[-40,348,-23],[-46,345,-16],[-51,345,-9],[-53,348,-2],[-50,353,6],[-44,355,11],[-36,357,13],[-28,355,10]],
 [19.36,[-21,368,-37],[-30,366,-33],[-38,363,-27],[-45,362,-22],[-50,356,-15],[-53,358,-7],[-48,363,1],[-42,366,7],[-35,366,10]],
 [20.04,[2,399,-49],[-5,393,-45],[-12,388,-44],[-20,383,-42],[-27,377,-37],[-37,365,-37],[-43,358,-31],[-40,363,-24],[-33,366,-18]],
 [20.67,[15,417,-62],[9,412,-61],[4,408,-59],[-2,402,-55],[-8,396,-54],[-13,390,-48],[-19,384,-40],[-24,378,-33],[-30,372,-27]]
];
function gesture(route,t,p){
 let i=0;
 while(i<poses.length-2&&t>poses[i+1][0])i++;
 const a=poses[i],b=poses[i+1],u=clamp((t-a[0])/(b[0]-a[0]));
 const positions=[p];
 for(let k=1;k<10;k++){
   const vec=[poses[max(0,i-1)][k],a[k],b[k],poses[min(poses.length-1,i+2)][k]].map(q=>v(...q));
   const pose=spline(vec,(1+u)/3);
   const world=quay(route,pose.y).point(pose.x);
   world.y=pose.z;
   positions.push(world);
 }
 return positions;
}
// Wind-swept whiskers. Use local ribbons with a rounded centre and two
// bright tips, their bases fastened to the sides of the muzzle.
export function ribbons(land,head){
 const list=[];
 for(let sign of [-1,1]){
   const b=new Shape(),nodes=frames(28,1),u=sign===1?0:1;
   let prev;
   for(let j=0;j<=28;j++){
     const t=j/28,w=.145-.074*t;
     let row=[];
     for(let k=0;k<6;k++){
       const a=TAU*k/6;
       row.push(v(w*cos(a),w*sin(a),j));
     }
     if(prev)b.band(prev,row,j>25?lemon:j>19?gilt:sun,.13);
     prev=row;
   }
   const update=skin(b.mesh(land.view.surface,head),nodes,1);
   const tip=new Shape();
   tip.orb(v(),.231,.238,.227,gold,9,6,-.412);
   const end=tip.mesh(land.view.surface,head);
   list.push({sign,nodes,update,end});
 }
 return (t,w)=>{
   for(let {sign,nodes,update,end} of list){
     const wave=windowed(0,.356,1.226,2.198,w);
     for(let i=0;i<=28;i++){
       const a=i/28,phase=t*4.675-a*9.01+sign*.576;
       const x=1.451+6.621*sin(1.979*a)-1.689*smooth(.786,1,a);
       const y=-.559-.738*sin(a*5.462)+a*(1.621+wave*.866)*sin(phase)+sin(a*4.24)*.58;
       nodes[i].p.set(sign*(x+.652*a*cos(phase)),y,3.35+.76*sin(a*6.146)-9.87*a*a);
     }
     bend(nodes,t,0);update();
     end.position.copy(nodes[28].p);
   }
 };
}
export function* dragonBody(land,parent,head){
 const whiskers=ribbons(land,head);
 const bones=frames(N,H);
 const f=v(),o=v(),X=v(),Y=v(),Z=v(),mat=new T.Matrix4();
 const suit=armour().mesh(land.view.surface,parent);yield;
 const update=skin(suit,bones,H);
 let fans=[];
 for(let k of [-1,1]){
   let geo=wing(k).geometry();
   for(let [i,size] of [[18,1],[52,.599]]){
     const m=new T.Mesh(geo,land.view.surface);
     m.scale.setScalar(size);
     parent.add(m);fans.push({k,i,m});
   }
 }
 function animate(t,w){
   const q=windowed(13.49,14.116,20.084,20.79,t);
   const swim=q?gesture(land.route,t,head.position):null;
   const r=quay(land.route,t*18+15).r;
   f.set(0,0,-1).applyQuaternion(head.quaternion);
   for(let {arc:a,p} of bones){
     if(swim)p.lerp(spline(swim,a/(N*H)),q);
     const undulation=smooth(1,17,a)*sin(3.776*t-.356*a+.017*p.x);
     p.addScaledVector(r,undulation*(.48+.012*a));
     p.y+=smooth(1,14,a)*.836*sin(4.65*t-a*.265);
     if(a<15){
       o.copy(head.position).addScaledVector(f,a);
       p.lerp(o,smooth(9.847,.411,a)*.696);
     }
   }
   bend(bones,t,1);update();whiskers(t,w);
   for(let {i,k,m} of fans){
     const {mat:a,p}=bones[i];
     X.fromArray(a);Y.fromArray(a,3);Z.fromArray(a,6);
     m.position.copy(p).addScaledVector(X,k*.687).addScaledVector(Y,-.614);
     m.quaternion.setFromRotationMatrix(mat.makeBasis(X,Y,Z));
     const hi=windowed(0,.35,1.35,2,w);
     m.rotateZ(k*(.33*sin(5.477*t-.177*i)-.213+.583*hi*sin(8*w)));
     m.rotateY(k*(.076+.196*cos(t*3-.121*i)));
   }
 }
 return {bones,animate};
}

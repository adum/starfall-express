import {v,axisY,mix,blend,tint,rng,smooth,fbm,noise,abs,TAU,PI,sin,cos} from '../math.js';
import {Shape} from '../shape.js';
import {grade} from './kit.js';

const floorColor=0xe99a54,sand=0xf2b86d,talus=0xae523a;
export function relief(land,x,z){
 const right=land.route.atZ(z),gap=abs(x-right.x);
 const r=land.seed,a=noise(x*.011,z*.019,r+33);
 const hill=smooth(31,110,gap)*smooth(626,473,abs(z+128))+.79*smooth(456,619,-z);
 const dune=sin(z*.118+x*.042+8.56*a);
 const ridge=(.87+.152*dune)*(a*19.118+8.13*noise(z*.047,x*.064,r));
 return grade-.053+.035*sin(z*1.67+x*.397)+hill*(ridge-6.65);
}

function ground(land,start,end){
 const b=new Shape(),r=land.seed;
 const span=[0,1.86,2.65,3.4,4.16,5.5,7.84,10.3,13,16,19.7,24.6,30.31,35,39,43,47,51,55,60,65,70,75,80,85,90,95,101,107,113,120,128,136,144,154,164,175,188,203,222,245,268,300,350,420,569,692];
 const offsets=[...span.slice(1).reverse().map(x=>-x),...span];
 const n=offsets.length,rows=Shape.tile?14:22;
 for(let j=-1;j<=rows+1;j++){
   const z=-mix(start,end,j/rows),route=land.route.atZ(z);
   for(let i=0;i<n;i++){
     const dx=offsets[i],gap=abs(dx);
     const x=route.x+dx;
     const y=relief(land,x,z);
     const wash=fbm(x*.038,z*.042,r+74);
     const hill=smooth(.261,13.3,y);
     let c=blend(floorColor,sand,smooth(.18,.87,wash));
     c=blend(c,talus,hill*.694);
     c=blend(0x8a5b49,c,smooth(1.76,4.43,gap)*.955);
     const k=b.vert(v(x,y,z),axisY,tint(c,.889+.162*wash),.032);
     if(j>=0&&i)b.idx.push(k-n-1,k-n,k,k,k-1,k-n-1);
   }
 }
 const m=b.mesh(land.view.terrain,land.ground);
 m.geometry.computeVertexNormals();
 m.geometry.setDrawRange((n-1)*6,(n-1)*6*rows);
 m.select=(_f,_eye,_far,pass)=>{m.visible=pass==='eye'};
}

// Scalloped talus fans carry a series of iron-rich scarps. Keep the same
// joint pattern from one stratum to the next to make vertical buttresses.
function mesa(land,x,z,w,h,l,seed){
 const r=rng(seed),b=new Shape();
 const n=Shape.tile?41:76,arc=[];
 const ox=r(-1,1),oz=r(-1,1);
 for(let i=0;i<n;i++){
   const a=TAU*i/n,c=cos(a),s=sin(a);
   const k=.76+.31*noise(c*2.8,s*2.8,seed)+.074*sin(12*a+ox);
   arc.push([Math.sign(c)*abs(c)**.584*k,-Math.sign(s)*abs(s)**.609*k,r(.064,.311),r(.831,1.131)]);
 }
 const lean=r(-.17,.27),cap=r(.91,1.08),split=r(.19,.39);
 let last;
 for(let [y,size,col] of [[-.527,1.793,0xa86249],[.091,1.571,0xd67243],
   [split-.062,1.003,0xc6663a],[split,.981,0xaa4129],[split+.026,.978,0xfb9d52],
   [split+.082,.91,0x973432],[.598,.881,0xbc5536],[.617,.871,0xe37a45],[.681,.808,0xb24427],
   [.716,.79,0xe2783f],[.733,.819,0xad3829],[.784,.823,0xe08042],[.801,.774,0x994030],
   [cap-.107,.703,0xb6422b],[cap-.088,.743,0xd5592f],[cap-.027,.738,0xbf4223],[cap,.718,0xef813b]]){
   const ring=arc.map(([u,d,f])=>{
     const k=size*(1+(f-.18)*.48)+r(-.009,.009);
     const terrace=.015*noise(u*4,d*4,seed+501)+.024*ox*d+.016*oz*u;
     return v(x+w*(u*k+y*lean),h*(y+terrace),z+l*(d*k+y*.087*oz));
   });
   if(last)for(let i=0;i<n;i++){
     const j=(i+1)%n;
     const c=tint(col,arc[i][3]*r(.917,1.063));
     b.quad(last[i],last[j],ring[j],ring[i],c,.057,null,tint(c,1.119));
   }
   last=ring;
 }
 b.cap(last,0xe8944e,.036,false,axisY);
 const m=b.mesh(land.view.terrain,land.ground);
 m.select=(_f,_eye,_far,pass)=>{m.visible=pass==='eye'};
}
function outcrop(i){
 const b=new Shape(),r=rng(934+i*29);
 let last;
 const profile=Array.from({length:8},()=>r(.833,1.185));
 for(const [y,w] of [[-.48,1.291],[.18,1],[.731,.843],[1,.523]]){
   const row=profile.map((d,j)=>v(w*d*cos(j*PI/4)+.133*y,y+r(-.112,.124),-w*d*sin(j*PI/4)));
   if(last)b.band(last,row,r.pick([0xb95d36,0xa44931,0xc57742,0x8f4434]),.128,false);
   if(last)b.quad(last.at(-1),last[0],row[0],row.at(-1),0xb9643c,.124);
   last=row;
 }
 b.cap(last,0xe48d51,.144,false,axisY);
 return b;
}
export function* desert(land){
 for(let i=-198;i<990;i+=66){
   ground(land,i,i+66);
   yield;
 }
 const r=rng(land.seed+71);
 // Leave a saddle at the end of the last straight so the sun can sit
 // between the mesas when the locomotive lifts off.
 for(const [x,z,w,h,l] of [
  [-170,-60,71,64,48],[-104,-64,19,42,36],[-108,-134,21,40,17],[-154,-254,51,51,57],
  [-214,-411,74,93,65],[-129,-428,21,77,31],[-159,-454,14,93,17],
  [164,-91,47,77,53],[236,-208,100,104,86],[131,-193,18,68,24],
  [148,-312,30,56,73],[117,-371,14,39,26],[188,-469,47,85,65],
  [59,-587,26,75,36],[98,-615,18,55,32],[37,-609,11,52,27],
  [-73,-686,51,53,32],[-28,-607,16,37,27],[-273,-608,104,79,85],
  [286,-593,134,121,73],[5,-859,217,69,44]
 ]){
   mesa(land,x,z,w*r(.87,1.068),h*r(.87,1.067),l,r.int(0,987613));
   yield;
 }
 for(let j=0;j<14;j++){
   const x=r.sign()*r(304,531),z=-r(-86,724);
   mesa(land,x,z,r(55,113),r(53,135),r(42,130),r.int(0,871346));
   yield;
 }
 for(let j=0;j<987;j++){
   const s=r(-112,600),a=land.route.at(s);
   const x=a.x+r.sign()*r(31,145),z=a.z;
   const q=r.pick([.284,.382,1.137,1.671,2.938,6.047]);
   const name='scree'+r.int(0,4);
   land.put(name,()=>outcrop(j),v(x,relief(land,x,z)-.09*q,z),v(q,q*r(.31,1.298),q*r(.55,1.418)),r(0,TAU));
   if(j%117===0)yield;
 }
 for(let j=0;j<1037;j++){
   const s=r(-101,533),{p,r:right}=land.route.frame(s);
   p.addScaledVector(right,r.sign()*r(3.26,32.7));
   p.y=grade-.074;
   const w=r(.117,.511);
   land.put('chip'+j%5,()=>outcrop(j+34),p,v(w,r(.077,.491)*w+.05,w*.717),r(0,TAU));
   if(j%133===0)yield;
 }
}

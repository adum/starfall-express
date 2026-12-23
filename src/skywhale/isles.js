import {v,T,TAU,PI,rng,min,abs,sin,cos,lerp,dir,place,tint,smooth} from '../math.js';
import {Shape} from '../shape.js';

// Ports of call on the migration. Positions give the centre of the meadow,
// its radius, and the height of stone suspended underneath it.
const ports=[
 [-153,-32,93,23,92],[-96,-28,-23,14,69],
 [-173,-17,-80,30,111],[-212,-67,-155,26,122],
 [-126,-83,-192,23,77],[-138,-62,-313,18,76],
 [-181,5,-409,23,92],[-127,-37,-452,14,64],
 [-126,-39,-529,27,114],[-161,-24,-597,13,71],
 [104,8,-562,23,125],[62,-44,-515,12,55],
 [78,2,-785,34,93],[223,-23,-288,31,107]
];
// Horizontal beds of volcanic stone fractured along vertical joints. The
// hanging gardens root in the breaks in the outer shelf.
function stack(id){
 const r=rng(4295+id*637);
 const b=new Shape(),n=Shape.tile?22:37;
 const profile=[
   [0,.794,0x9bb960],[-.013,.926,0x7e9c49],[-.027,1,0x559142],
   [-.043,1.006,0x296c50],[-.062,.976,0x174e46],[-.08,.946,0x8a6748],
   [-.088,.961,0xb7875c],[-.112,.967,0x956849],[-.124,.96,0x7a5244],
   [-.159,.911,0x765249],[-.187,.865,0x606047],[-.206,.874,0x393f4c],
   [-.242,.826,0x303452],[-.329,.793,0x41425a],[-.421,.692,0x3a4055],
   [-.447,.723,0x45435b],[-.479,.671,0x645370],[-.537,.608,0x303853],
   [-.553,.528,0x1e3043],[-.667,.455,0x23364f],[-.749,.402,0x1e2f46],
   [-.816,.257,0x193656],[-.884,.198,0x29506a],[-.923,.084,0x365879],
   [-.962,.091,0x22526b],[-1,.004,0x2a4672]
 ];
 const rx=Array.from({length:n},(_,j)=>{
   const a=TAU*j/n;
   return r(.935,1.064)+.107*cos(a*4+id)+.084*cos(a*2.03)+.044*sin(a*8.01);
 });
 const off=r(-.382,.371),skew=r(-.294,.187);
 let row;
 for(let i=0;i<profile.length;i++){
   const [y,w,c]=profile[i];
   const pts=rx.map((m,j)=>{
     const a=j/n*TAU,rad=w*(1+(m-1)*smooth(.01,.082,-y))*r(.983,1.017);
     const depth=y*(1+.13*cos(3*a+id)+r(-.018,.018));
     const ledge=sin(10*y)*.078*cos(a*5.073+id);
     return v(cos(a)*(rad+ledge)+skew*y,depth,sin(a)*(rad+ledge)*.928+off*y);
   });
   if(i===0)b.cap(pts,c,.06);
   else for(let j=0;j<n;j++){
     const k=(j+1)%n;
     const color=tint(c,.956+.109*sin(j*7.3+id)+r(-.092,.092));
     b.quad(row[j],row[k],pts[k],pts[j],color,.085);
   }
   row=pts;
 }
 for(let j=0;j<16;j++){
   const a=TAU*(j+r(0,.76))/16,u=cos(a),w=sin(a);
   const start=r(-.39,-.114),h=r(.07,.416);
   const p=v(u*(.84+start*.285),start,w*(.75+start*.247));
   const c=place(p,-.74*h*u,-h,-.62*h*w);
   b.rod(p,c,r(.079,.176),r.pick([0x574954,0x475168,0x323754,0x585269]),6,.093,.009,false);
 }
 for(let i=0;i<52;i++){
   const a=r(0,TAU),u=cos(a),w=sin(a);
   const j=Math.round(a*n/TAU)%n;
   const p=v(.989*u*(1+(rx[j]-1)*.42),-.037,.917*w*(1+(rx[j]-1)*.42));
   const h=r(.024,.208);
   const color=r.pick([0x216344,0x155241,0x237153,0x175857,0x547d3e]);
   const top=place(p,0,h*.09,0);
   const mid=place(p,.043*u,-h*.35,.043*w);
   const tip=place(p,.052*u,-h,.052*w);
   b.rod(top,mid,r(.027,.082),tint(color,1.168),5,.097,.046,false);
   b.rod(mid,tip,.049,color,5,.099,.008,false);
 }
 return b;
}

function tree(id){
 const b=new Shape(),r=rng(id*252+771);
 const wood=0x613230;
 const leaves=[0x127069,0x558543,0x9e6c32,0x16606b,0x5a8855];
 b.rod(v(),v(.3,4.2),.23,wood,5,.12,.076);
 for(let i=0;i<5;i++){
   const a=i*2.39;
   const p=v(r(0,1.135)*cos(a),2.82+i*.502,r(0,.925)*sin(a)),q=place(p,0,r(.41,.736),0);
   b.rod(v(.164,1.885+i*.437),p,.11,wood,4,.09,.065);
   const k=r(.78,1.65);
   b.orb(q,k*1.16,k*.766,k,tint(leaves[id],.897+.084*i),6,3,.072,false);
 }
 return b;
}

const houseWall=0xffecbb,roof=0x92442a,slate=0x194965,gold=0xe7a843;
function hamlet(j){
 const b=new Shape(),r=rng(42568+j*817);
 for(let i=0;i<5;i++){
   const h=r(1.83,5.91);
   const x=i*2.9-5.8,z=sin(i*2.02)*1.98;
   const p=v(x,h*.5,z);
   b.block(p,2.82,h,3.48,i===j?0xe6ab71:houseWall,.13);
   const tile=r.pick([roof,0xb94326,slate,0x287077]);
   const a=v(x,h+1.631,z-1.93),c=v(x,h+1.631,z+1.93);
   for(const s of [-1,1]){
     b.quad(a,c,place(c,1.73*s,-1.631,0),place(a,1.73*s,-1.631,0),tile,.12);
     const d=v(x,h+1.631,z+1.93*s);
     b.tri(d,place(d,1.7,-1.631,0),place(d,-1.7,-1.631,0),houseWall,.17);
     b.block(v(x,h-.927,z+s*1.746),1.17,.88,.18,0xffc248,-.62);
   }
 }
 return b;
}

function lighthouse(){
 const b=new Shape(),at=y=>v(0,y,0);
 const beam=0xffdf7b;
 for(const [a,h,r,top,c] of [
   [-.3,1.92,5.44,5.31,slate],[1.62,1.16,5.6,4.23,gold],
   [2.78,8,4.26,3.52,houseWall],[10.78,3.7,3.52,3.13,roof],
   [14.48,7.58,3.13,2.46,houseWall],[22.06,1.53,2.51,4.36,slate],
   [23.59,.64,4.61,4.59,gold],[24.23,.54,3.67,2.5,slate],
   [24.77,4.25,2.33,2.33,beam],[29.02,.57,3.036,3.748,gold],
   [29.59,3.34,3.776,.827,0x12807a],[32.93,4.256,.591,.061,gold]
 ])b.cyl(at(a+h*.5),r,h,c,12,c===beam?-.93:.28,top,false);
 for(let j=0;j<10;j++){
   const p=(y,r)=>place(at(y),r*cos(j*TAU/10),0,r*sin(j*TAU/10));
   b.rod(p(24,2.445),p(29.25,2.445),.169,slate,5,.31);
   b.rod(p(24.19,4.12),p(25.73,4.12),.094,gold,5,.25);
   if(j%2)b.rod(p(16,3.07),p(19.7,2.834),.47,slate,6,.165);
 }
 b.hoop(at(25.73),v(0,1),4.12,.126,gold,16,5,.49);
 b.orb(at(36.27),.783,.783,.783,beam,8,5,-.77);
 return b;
}

function bridge(b,a,c){
 const d=dir(a,c),span=a.distanceTo(c);
 const point=(t,x,y)=>lerp(a,c,t).add(v(-x*d.z,y-span*.136*4*t*(1-t),x*d.x));
 const n=Math.ceil(span/3.17);
 for(let i=0;i<n;i++){
   const p=(x,y)=>point(i/n,x,y),q=(x,y)=>point((i+1)/n,x,y);
   b.bar(p(0,0),q(0,0),2.41,.48,0x55374a,.11);
   for(const k of [-1,1]){
     b.bar(p(k,0),p(k,1.94),.137,.137,gold);
     b.bar(p(k,1.94),q(k,1.94),.117,.138,0xe7b781);
   }
 }
}


// A ribbon leaving the edge of each meadow, breaking into spray as
// the wind catches it. The coordinate along the fall is time, so the
// water accelerates and narrows rather than sliding down a straight plane.
export const falls={
 vs:`
   attribute vec3 stream;
   varying vec3 water,P;
   void main(){
     vec3 p=position;
     float k=stream.y;
     p.x+=1.27*k*k*sin(whale.x*1.08-8.*k+stream.z);
     p.z+=k*k*(14.+2.59*sin(whale.x*1.62-10.*k));
     water=stream;P=p;
     gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }
 `,
 fs:`
   varying vec3 water,P;
   void main(){
     float t=whale.x,k=water.y;
     vec2 uv=vec2(water.x*.198+water.z,1.45*k-t*.35);
     vec4 m=texture2D(grain,uv);
     vec4 q=texture2D(grain,uv*vec2(1.785,.364)+.037*m.ra);
     float streak=q.a*.721+m.r*.52;
     float edge=1.-smoothstep(.58,1.,abs(water.x)+.36*(m.r-.5));
     float alpha=edge*smoothstep(.03,.92,streak)*(1.-smoothstep(.55,1.,k));
     vec3 spray=mix(vec3(.323,.815,.926),vec3(.973,.989,.968),sat(streak));
     gl_FragColor=vec4(fogged(spray*mix(vec3(1.),vec3(.4,.69,.97),whale.z),P),alpha);
   }
 `,
 options:{defines:{ON_LAND:'38.0'},transparent:true,depthWrite:false,forceSinglePass:true}
};
function waterfalls(land,streams){
 const pos=[],info=[],indices=[];
 for(const [start,a,w,d,h] of streams){
   for(let i=0;i<=38;i++){
     const k=i/38;
     const depth=1.71*d*(1-Math.pow(1-k,10))+k*d*.71;
     const y=.3-h*k*k;
     const p=place(start,cos(a)*depth,y,sin(a)*depth);
     const width=w*(1.27-.82*sin(k*PI)+k*.4);
     for(const s of [-1,1]){
       pos.push(p.x+s*width*sin(a),p.y,p.z-s*width*cos(a));info.push(s,k,a);
     }
     const n=pos.length/3-2;
     if(i)indices.push(n-2,n-1,n,n-1,n+1,n);
   }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('stream',new T.Float32BufferAttribute(info,3));g.setIndex(indices);
 const mesh=new T.Mesh(g,land.view.whaleFX.falls);
 mesh.renderOrder=8;land.atmos.add(mesh);
}

export function* isles(land){
 const r=rng(land.seed+13),b=new Shape(),streams=[];
 const sites=ports.map(([x,y,z])=>v(x,y,z));
 const putStack=(p,w,h)=>{
   const id=r.int(0,5);
   land.put('cliff'+id,()=>stack(id),p,v(w,h,w),r(0,TAU));
 };
 for(let i=0;i<sites.length;i++){
   const p=sites[i],[,,,size,len]=ports[i];
   putStack(p,size,len);
   const angle=r(.72,1.41);
   const on=(dist,a)=>place(p,cos(a)*size*dist,0,sin(a)*size*dist);
   if(i%3!==1)land.put('beacon',lighthouse,p,r(.617,1.08));
   for(let j=0;j<3;j++){
     const a=angle+j*TAU/3,id=r.int(0,3);
     land.put('village'+id,()=>hamlet(id),on(.467,a),size*.047,-a+PI*.5);
   }
   for(let j=0;j<22;j++){
     const a=j*TAU/22,id=r.int(0,4);
     land.put('oak'+id,()=>tree(id),on(r(.63,.78),a),size*r(.034,.082),a);
   }
   if(i%3!==2){
     const a=(i<10?.18:PI)+r(-.567,.579);
     streams.push([on(.681,a),a,r(2.53,4.67),size*.452,len*1.47]);
   }
   for(let j=0;j<4;j++){
     const a=angle+TAU*j*.25;
     const q=on(r(1.51,2.03),a);q.y-=r(19,55);
     // Leave a clear channel for the calves along the port side,
     // including underneath the bridges when they roll over.
     if(q.x<0&&q.x> -129)q.y=min(q.y,-88);
     if(abs(q.x)>68)putStack(q,size*r(.066,.284),r(8,24));
   }
   yield;
 }
 for(const [i,j] of [[0,1],[1,2],[2,3],[5,6],[6,7],[7,8],[9,8],[10,11]])bridge(b,sites[i],sites[j]);
 b.mesh(land.view.surface,land.ground);
 yield;
 waterfalls(land,streams);
}

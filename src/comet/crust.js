import {T,v,PI,TAU,cos,sin,sqrt,noise,smooth,max,abs} from '../math.js';
import {tumble,fissures,release} from './path.js';

// The same parameterization locates the gas vents, the intact crust and
// the rock below it. Longitude wraps on the back, away from the vents.
function relief(x,a){
 const y=sin(a),z=cos(a),r=sqrt(max(0,1-x*x));
 const u=x*3.87+z*r*.7,w=(y*1.88+z*.62)*r;
 const ridge=noise(u,w,47)-.5,breaks=noise(u*2.92,w*3.34+r*z*2.05,351)-.5;
 const chip=noise(u*9.82+w*2.53,w*10.8-8.65*r*z,973)-.5;
 const height=1+.38*ridge+.17*breaks+.079*chip-.104*abs(noise(u*5+1.09*w,w*6+z*3.24*r,791)-.48);
 const neck=smooth(.37,0,abs(x-.205+.059*y+.031*z));
 const width=r*height*(1-.19*neck)*(1.05-.157*x);
 const normal=v(x*.77,r*y,r*z).normalize();
 const p=v(35*x+6*(height-1)*x+1.9*w,
           width*21.6*y-1.86*x+2.72*sin(x*4),
           width*21*z-4*x+1.9*w);
 return {p,normal,height};
}
export const surface=(x,a)=>relief(x,a).p;

// Four fault lines radiate from each jet. Assign whole cells to the
// plates so their broken edges fit back together without any gaps.
const parts=4;
function sample(x,a){
 const data=relief(x,a);
 let hole=0,key=-1,when=-8;
 for(let i=0;i<fissures.length;i++){
   const f=fissures[i],u=(x-f.x)*4.62,w=(a-f.angle)*2.02;
   const d=u*u+w*w+(data.height-1)*1.58;
   if(d>1.58)continue;
   hole=smooth(1.29,.28,d);when=release(f);
   const phi=Math.atan2(w,u)/TAU+.5+.112*i+.21*(data.height-1);
   if(d<.94)key=parts*i+Math.floor(parts*(phi-Math.floor(phi)));
 }
 const floor=data.p.clone().addScaledVector(data.normal,-6.2*hole);
 return {...data,floor,hole,key,when};
}

function rock(points,texture,indices){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));
 g.setAttribute('stonePoint',g.getAttribute('position'));
 g.setAttribute('crust',new T.Float32BufferAttribute(texture,3));
 g.setIndex(indices);g.computeVertexNormals();
 return g;
}
function plate(grid,cells){
 const pts=[],tex=[],idx=[],vertices=new Map(),rim=new Map();
 function vertex(i){
   if(vertices.has(i))return vertices.get(i);
   const {p,normal,height,hole,when}=grid[i];
   const id=pts.length/3;
   pts.push(p.x,p.y,p.z,...p.clone().addScaledVector(normal,-3.28).toArray());
   tex.push(height,-hole,when,height,.87,when);
   vertices.set(i,id);return id;
 }
 for(const cell of cells){
   const quad=cell.map(vertex),[a,b,c,d]=quad;
   idx.push(a,b,d,b,c,d,a+1,d+1,b+1,b+1,d+1,c+1);
   for(let i=0;i<4;i++){
     const a=quad[i],b=quad[(i+1)%4];
     if(!rim.delete(b+':'+a))rim.set(a+':'+b,[a,b]);
   }
 }
 // Leave the side walls flat-shaded. Their normals shouldn't turn
 // the intact surface into a series of bright outlines.
 for(const [a,b] of rim.values()){
   const k=pts.length/3;
   for(const i of [a,b,a+1,b+1]){
     pts.push(pts[3*i],pts[3*i+1],pts[3*i+2]);
     tex.push(tex[3*i],(i===a||i===b) ? .22 : .93,tex[3*i+2]);
   }
   idx.push(k+1,k,k+2,k+2,k+3,k+1);
 }
 const g=rock(pts,tex,idx);
 g.computeBoundingBox();
 const pivot=g.boundingBox.getCenter(v());
 g.setAttribute('position',g.getAttribute('position').clone());
 g.translate(-pivot.x,-pivot.y,-pivot.z);
 return {g,pivot};
}

function* carve(){
 const rings=176,sides=132,grid=[],pts=[],tex=[],idx=[];
 const shell=Array.from({length:fissures.length*parts},()=>[]);
 // Share vertices across the seam and collapse each pole to one point.
 const index=(i,j)=>i===0?0:1+(i-1)*sides+(i===rings?0:j%sides);
 for(let i=0;i<=rings;i++){
   const pole=i===0||i===rings,jitter=pole?0:.312;
   for(let j=0;j<(pole?1:sides);j++){
     const x=-cos((i+jitter*sin(i*53+j*17))*PI/rings);
     const q=sample(x,TAU*((j+jitter*cos(i*191-j*29))/sides-.5)),p=q.floor;
     grid.push(q);
     pts.push(p.x,p.y,p.z);tex.push(q.height,q.hole,q.when);
   }
   if(i===rings)break;
   for(let j=0;j<sides;j++){
     const a=index(i,j),b=index(i+1,j),c=index(i+1,j+1),d=index(i,j+1);
     if(a!==d)idx.push(a,b,d);
     if(b!==c)idx.push(b,c,d);
     if(grid[a].key>=0)shell[grid[a].key].push([a,b,c,d]);
   }
   if(i%12===11)yield;
 }
 yield;
 const body=rock(pts,tex,idx),plates=[];
 yield;
 for(const cells of shell){
   plates.push(plate(grid,cells));
   if(plates.length%parts===0)yield;
 }
 return {body,plates};
}

// Until the break the centre and rotation exactly match the original
// surface. From that instant each piece has its own momentum and spin.
export function* breakup(pass,head,attach){
 const {body,plates}=yield* carve(),rand=pass.rand;
 const core=attach(head,body);
 pass.animate(t=>tumble(t,core.quaternion));
 for(const [i,{g,pivot}] of plates.entries()){
   const vent=fissures[Math.floor(i/parts)],m=attach(head,g);
   const birth=release(vent),q=tumble(birth);
   const offset=pivot.clone().sub(surface(vent.x,vent.angle)).applyQuaternion(q);
   const speed=v(...vent.jet).multiplyScalar(rand(.76,1.34)).addScaledVector(offset,1.86);
   const axis=v(rand(-1,1),rand(-1,1),rand(-1,1)).normalize(),spin=rand(1.12,3.34)*rand.sign();
   const start=pivot.clone().applyQuaternion(q);
   pass.animate(t=>{
     const age=t-birth;
     if(age<=0){
       m.quaternion.copy(core.quaternion);
       m.position.copy(pivot).applyQuaternion(m.quaternion);
     }else{
       m.quaternion.setFromAxisAngle(axis,age*spin).multiply(q);
       m.position.copy(start).addScaledVector(speed,age);
     }
   });
 }
 return core;
}

export const stoneV=`
 attribute vec3 crust,stonePoint;
 varying vec3 P,N,tex,vein;
 void main(){
   P=(modelMatrix*vec4(position,1.)).xyz;
   N=mat3(modelMatrix)*normal;
   tex=stonePoint;
   vein=crust;
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`;
export const stoneF=`
 uniform sampler2D grain;
 uniform float passTime,space,mirrorPass;
 varying vec3 P,N,tex,vein;
 void main(){
   vec3 eye=cameraPosition-P;
   float dist=length(eye);
   vec3 V=normalize(eye),n=normalize(N);
   vec3 face=normalize(cross(dFdx(P),dFdy(P)));
   n=normalize(mix(n,face,.32));
   vec2 uv=vec2(tex.x+.46*tex.z,tex.y-.61*tex.z);
   vec4 a=texture2D(grain,uv*.019);
   vec4 b=texture2D(grain,(tex.yz+.62*tex.xy)*.037+a.ra*.125);
   vec4 c=texture2D(grain,uv*.127+b.ra*.074);
   vec4 d=texture2D(grain,uv*.344+c.ra*.053);
   // Bump the fractured surface in world space, down to individual grains.
   float stripe=abs(.96*b.r+.62*c.a+.21*d.g-.886);
   float h=.21*b.a+.11*c.r+.055*d.g+.18*stripe+.044*a.b;
   vec3 sx=cross(dFdy(P),n),sy=cross(n,dFdx(P));
   n=normalize(n-(sx*dFdx(h)+sy*dFdy(h))/max(.000001,dot(sx,dFdx(P))));
   float rim=pow(1.-clamp(dot(normalize(N),V),0.,1.),3.2);
   vec3 sun=normalize(vec3(-.691,.57,.79));
   float key=smoothstep(-.09,1.,dot(n,sun));
   float second=max(0.,dot(n,normalize(vec3(.9,.35,-.38))));
   float frost=smoothstep(.49,.78,.45*a.r+.43*b.g+.32*c.r+.08*d.g-.13*(1.-vein.x));
   float ash=clamp(.54+.14*vein.x+.37*d.b-.74*stripe,0.,1.);
   float edge=1.-smoothstep(.004,.023,stripe);
   float ice=max(vein.y,smoothstep(.61,.86,a.a+.31*(c.g-.5))*edge);
   vec3 rock=mix(vec3(.064,.083,.146),vec3(.388,.437,.534),b.r*ash);
   rock=mix(rock,vec3(.82,.913,.989),frost);
   vec3 diffuse=vec3(.214,.271,.456)+vec3(1.56,.95,.49)*key+vec3(.047,.42,.69)*second;
   vec3 col=rock*diffuse*ash;
   float spec=pow(max(0.,dot(reflect(-V,n),sun)),36.);
   col+=vec3(1.,.87,.58)*spec*(frost+.14);
   float age=passTime-vein.z;
   float glow=smoothstep(-.43,0.,age)*(1.-smoothstep(.051,.72,age));
   // Light creeps along the fractures before a plate gives way.
   float seam=1.-smoothstep(.018,.136,abs(vein.y+.26+.147*(c.g-.5)));
   col+=vec3(.12,.86,1.)*seam*glow*(.72+.69*edge);
   col+=vec3(.072,.718,.986)*ice*(.49+.52*c.r+.76*edge+.98*glow);
   col+=rim*(vec3(.047,.46,.72)+key*vec3(.94,.674,.36));
   float fleck=smoothstep(.911,.97,c.b)*smoothstep(.51,.72,a.a);
   col+=vec3(.98,.612,.186)*fleck*(.67+.54*key);
   float opacity=smoothstep(.10,.69,space)*smoothstep(3.,12.,dist)*(1.-mirrorPass);
   if(opacity<.002)discard;
   gl_FragColor=vec4(col,opacity);
 }
`;

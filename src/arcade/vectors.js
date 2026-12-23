import {T,v,TAU,rng,cos,sin,cross} from '../math.js';

// A vector display needs ink on the silhouette, including at the
// notches. For each edge keep the normal of the face on its other
// side. As the rock turns, pick out just the new horizon in white.
export const vectorProgram={
 vs:`
   attribute vec3 barycentric,otherA,otherB,otherC,seam;
   attribute float variety;
   varying vec3 world,bary,stroke;
   varying float mineral;
   void main(){
     mat4 transform=modelMatrix*instanceMatrix;
     world=(transform*vec4(position,1.)).xyz;
     vec3 eye=(cameraPosition-world)*mat3(transform);
     vec3 facing=eye*mat3(otherA,otherB,otherC);
     stroke=max(seam,step(facing,vec3(0.)));
     bary=barycentric;
     mineral=variety;
     gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
   }
 `,
 fs:`
   uniform vec2 resolution;
   varying vec3 world,bary,stroke;
   varying float mineral;
   void main(){
     float d=length(cameraPosition-world);
     float px=clamp(resolution.y/734.,.78,2.7);
     vec3 edge=bary/(px*max(fwidth(bary),vec3(.000001)));
     vec3 normal=normalize(cross(dFdx(world),dFdy(world)));
     vec3 icy=vec3(.256,.729,1.);
     vec3 vein=mix(icy,vec3(.826,.309,.963),mineral);
     float lit=max(0.,dot(normal,normalize(vec3(-.562,.752,.43))));
     vec3 c=vec3(.018,.012,.071)+lit*(vec3(.065,.032,.147)+vein*.062);
     vec3 a=stroke*(1.-smoothstep(vec3(.0),vec3(.643)+stroke*1.93,edge));
     float k=max(a.x,max(a.y,a.z));
     c+=vein*min(k*1.633,.83)+vec3(.84)*smoothstep(.515,.88,k);
     vec3 scatter=stroke*exp(-edge*.361);
     c+=.391*max(scatter.x,max(scatter.y,scatter.z))*vein;
     float haze=.76*smoothstep(58.,178.,d);
     gl_FragColor=vec4(mix(c,vec3(.093,.032,.174),haze),1.);
   }
 `,
 options:{side:T.FrontSide}
};

// An irregular belt, two staggered rings, and a fractured face on
// each side. A single winding order keeps every edge paired.
export function ore(seed,kind){
 const rand=rng(seed);
 const n=rand.int(8,11);
 const points=[],faces=[],adjacent=new Map();
 const belt=[],crest=[],back=[];
 const at=p=>points.push(p)-1;
 for(let i=0;i<n;i++){
   const a=TAU*(i+rand(-.235,.235))/n;
   const x=cos(a),y=sin(a);
   const r=i%4===2?rand(.58,.742):rand(.89,1.267);
   belt.push(at(v(x*r,y*r,rand(-.117,.153))));
   const k=rand(.53,.782);
   crest.push(at(v(x*k+.131*y,y*k-.131*x,rand(.472,.799))));
   const m=rand(.542,.872);
   back.push(at(v(x*m-.091*y,y*m+.091*x,rand(-.803,-.467))));
 }
 const near=at(v(rand(-.43,.38),rand(-.162,.413),rand(.79,.963)));
 const far=at(v(rand(-.31,.311),rand(-.35,.35),-.863));
 function facet(i,j,k,a,b,c){
   const order=[i,j,k];
   const normal=cross(points[j].clone().sub(points[i]),points[k].clone().sub(points[i])).normalize();
   const edges=order.map((id,u)=>{
     const h=order[(u+1)%3],l=order[(u+2)%3];
     adjacent.set(h*128+l,normal);
     return l*128+h;
   });
   faces.push({order,edges,ink:[a,b,c]});
 }
 const advance=(a,i)=>a[(i+1)%n];
 for(let i=0;i<n;i++){
   const a=belt[i],b=advance(belt,i),c=crest[i],d=advance(crest,i),e=back[i],f=advance(back,i);
   const crack=rand()>.686?.644:.193;
   facet(a,b,d,.408,.129,.627);
   facet(a,d,c,.437,crack,.129);
   facet(c,d,near,.036,i===1?.407:.036,.496);
   facet(b,a,e,crack,.185,.649);
   facet(b,e,f,.414,.409,.185);
   facet(f,e,far,.187,.052,.418);
 }
 const arrays={position:[],barycentric:[],otherA:[],otherB:[],otherC:[],seam:[],variety:[]};
 for(const {order,edges,ink} of faces){
   const [a,b,c]=edges.map(id=>adjacent.get(id).toArray());
   for(let j=0;j<3;j++){
     arrays.position.push(...points[order[j]].toArray());
     arrays.barycentric.push(+(j===0),+(j===1),+(j===2));
     arrays.otherA.push(...a);arrays.otherB.push(...b);arrays.otherC.push(...c);
     arrays.seam.push(...ink);arrays.variety.push(kind);
   }
 }
 const g=new T.BufferGeometry();
 for(const [key,data] of Object.entries(arrays))g.setAttribute(key,new T.Float32BufferAttribute(data,key==='variety'?1:3));
 return g;
}

import {T,v,turn} from './math.js';
import {material} from './render.js';
import {atmosphere} from './weather.js';

// Drawn by station-art.js at build time. Nothing crosses the center fold.
// Pre-flipped sheets avoid resizing or rotating images during the journey.
import top from './meridian-clock.webp';
import bottom from './meridian-platform.webp';
import labels from './meridian-labels.json';
const atlasSize=2048;
export function printSheet(print,view,key='lettering'){
 const paper=new T.Texture();
 paper.minFilter=T.LinearMipmapLinearFilter;
 paper.anisotropy=4;
 paper.flipY=false;
 function ready(bitmap){
   paper.image=bitmap;
   paper.needsUpdate=true;
   view[key]++;
 }
 function fallback(){
   const page=new Image();
   page.onload=()=>ready(page);
   page.onerror=()=>{view[key]++};
   page.src=print;
 }
 if(typeof createImageBitmap==='function'){
   const bytes=atob(print.slice(print.indexOf(',')+1));
   const data=new Uint8Array(bytes.length);
   for(let i=0;i<bytes.length;i++)data[i]=bytes.charCodeAt(i);
   createImageBitmap(new Blob([data],{type:'image/webp'})).then(ready,fallback);
 }else fallback();
 return paper;
}
export function stationPrint(view){
 view.lettering=0;
 const paper=printSheet(top,view),posters=printSheet(bottom,view);
 return material({...view.u,paper:{value:paper},posters:{value:posters}},`
 varying vec2 address;varying vec3 P;varying float clockFace;
 attribute float kind;
 void main(){
   P=(modelMatrix*vec4(position,1.)).xyz;
   address=uv;clockFace=kind;
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
 `,`
 ${atmosphere}
 uniform sampler2D paper,posters;varying vec2 address;varying vec3 P;varying float clockFace;
 void main(){
   if(mirrorPass>.5&&P.y<.628)discard;
   vec2 uv=vec2(address.x,2.*address.y);
   vec3 color=address.y>.5?texture2D(paper,uv-vec2(0.,1.)).rgb:texture2D(posters,uv).rgb;
   float varnish=1.-smoothstep(.53,.97,night);
   if(clockFace>.5){
     vec2 q=4.*(address-vec2(.25,.75));
     float r=length(q);if(r>.995)discard;
     float glow=.104*pow(1.-.53*r,4.)+.069*meridian.z;
     color*=vec3(1.142,1.057,1.)*(1.+glow);
     color+=vec3(.094,.119,.11)*smoothstep(.17,.75,-q.x+q.y)*smoothstep(.54,.94,r);
     color+=vec3(.019,.42,.391)*meridian.z*(1.-smoothstep(.32,.481,r));
   }else{
     color*=vec3(1.046,.957,.863)*(.859+.141*varnish);
     color+=vec3(.037,.028,.019)+smoothstep(.33,.73,color.r)*.055;
   }
   gl_FragColor=vec4(fogged(color,P),1.);
 }
 `);
}

export class SignPainter{
 constructor(){this.pos=[];this.uv=[];this.kind=[];this.idx=[]}
 type(name,p,w,h,yaw=0){
   const [x,y,width,height]=labels[name]||[0,0,1,1];
   const u=turn(v(w*.5),yaw),n=this.kind.length;
   for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     this.pos.push(p.x+i*u.x,p.y+j*h*.5,p.z+i*u.z);
     this.uv.push((x+(i===-1?2:width-2))/atlasSize,1.-(y+(j===1?2:height-2))/atlasSize);
     this.kind.push(+(name==='dial'));
   }
   this.idx.push(n,n+1,n+2,n+2,n+3,n);
 }
 apply(land){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
   g.setAttribute('kind',new T.Float32BufferAttribute(this.kind,1));g.setIndex(this.idx);
   const m=new T.Mesh(g,land.view.stationFX.paper);
   land.atmos.add(m);return m;
 }
}


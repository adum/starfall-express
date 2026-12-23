import {T,rgb,max,dir} from './math.js';
import {material} from './render.js';

// Oriented strips turn with the camera. The width stays in world units except
// for a subpixel floor so the individual filaments never strobe in the distance.
const lineV=`
 uniform float space,mirrorPass;
 uniform vec2 resolution;
 attribute vec3 tangent;
 attribute vec4 flare;
 attribute vec3 ribbon;
 varying vec4 light;
 varying vec4 q;
 void main(){
   vec4 p=modelViewMatrix*vec4(position,1.);
   vec3 f=mat3(modelViewMatrix)*tangent;
   float d=-p.z;
   vec2 dir=f.xy+p.xy*f.z/max(.5,d);
   vec2 side=normalize(vec2(dir.y,-dir.x)+.000001);
   float radius=ribbon.x*length(modelMatrix[1].xyz);
   float w=max(radius,1.14*d/resolution.y);
   p.xy+=side*w*uv.x;
   q=vec4(uv,ribbon.yz);
   float clear=smoothstep(.11,.843,space)*(1.-smoothstep(312.,498.,length(p.xyz)))*smoothstep(1.,8.,d);
   light=vec4(flare.rgb,flare.a*clear*(1.-mirrorPass)*min(1.,1.3*radius/max(.0001,w)));
   gl_Position=projectionMatrix*p;
 }
`;
const lineF=`
 varying vec4 light,q;
 uniform float passTime;
 uniform sampler2D grain;
 void main(){
   float u=q.y;
   float p=u*3.2-passTime*q.z+q.w;
   float d=abs(q.x);
   float a=1.-smoothstep(.0,1.,d);
   vec4 dust=texture2D(grain,vec2(p*.351,q.x*.163+q.w));
   float intensity=(.526+.793*dust.r)*(.842+.287*dust.g);
   float center=exp(-d*10.);
   float white=.213*center;
   vec3 col=mix(light.rgb,vec3(1.),white);
   gl_FragColor=vec4(col,light.a*(.508*a*a+.659*center)*intensity);
 }
`;
export function wakeMaterial(view,fragment=lineF){
 return material(view.u,lineV,fragment,{transparent:true,depthWrite:false,blending:T.AdditiveBlending,forceSinglePass:true});
}
const value=(f,q)=>typeof f==='function'?f(q):f;
export class Trails{
 constructor(){
   this.pos=[];this.dir=[];this.uv=[];this.hue=[];this.data=[];this.idx=[];
 }
 add(fn,n,radius,colour,alpha,speed=1,offset=0){
   let last=fn(0),p=last;
   for(let j=0;j<=n;j++){
     let u=j/n,next=j===n?p:fn((j+1)/n),t=dir(last,next);
     let r=value(radius,u),a=value(alpha,u),c=rgb(value(colour,u));
     const k=this.pos.length/3;
     for(let s of [-1,1]){
       this.pos.push(p.x,p.y,p.z);this.dir.push(t.x,t.y,t.z);
       this.uv.push(s,u);this.hue.push(c.x,c.y,c.z,a);
       this.data.push(r,speed,offset);
     }
     if(j)this.idx.push(k-2,k-1,k,k,k-1,k+1);
     last=p;p=next;
   }
   return this;
 }
 mesh(pass,parent=pass.root,mat=pass.wakeMat){
   const g=new T.BufferGeometry();
   for(const [attr,data,size] of [['position',this.pos,3],['tangent',this.dir,3],['uv',this.uv,2],['flare',this.hue,4],['ribbon',this.data,3]])
     g.setAttribute(attr,new T.Float32BufferAttribute(data,size));
   g.setIndex(this.idx);
   const o=new T.Mesh(g,mat);o.frustumCulled=false;o.renderOrder=12;parent.add(o);
   return o;
 }
}

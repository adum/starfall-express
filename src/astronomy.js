import {T,v,axisX,axisY,axisZ,TAU,PI,dir,cross,place,orient,clamp,sin,cos,mix,rng,min,max,smooth,hash} from './math.js';
import {Shape} from './shape.js';
import {atmosphere} from './weather.js';
import {material} from './render.js';
import {tourLength} from './starline.js';

const deepVert=`
 attribute vec4 ink;
 attribute vec3 motion;
 uniform float passTime;
 varying vec3 P,N;
 varying vec4 hue;
 void main(){
   vec3 p=position,n=normal;
   if(motion.x>.5){
     float t=passTime*motion.y+motion.z;
     if(motion.x<1.5){
       // A tail beat travels down the spine. Bend the flukes, jaw and fins
       // with it, preserving the cross sections and tilting their normals.
       float q=p.z+.5;
       float tail=smoothstep(.22,1.09,q);
       float phase=t-4.57*q;
       float beat=.135*tail*sin(phase)+.012*cos(t-q);
       float pitch=tail*(-.602*cos(phase)+.244*sin(phase));
       float s=sin(pitch),c=cos(pitch);
       p.yz=vec2(p.y*c+beat,p.z-p.y*s);
       n.yz=mat2(c,-s,s,c)*n.yz;
       float paddle=smoothstep(.138,.4,abs(p.x));
       p.y+=paddle*(.056*sin(t+.3+p.z*7.));
     }else if(motion.x<2.5){
       float r=abs(p.x),a=t-r*6.+p.z*2.;
       p.y+=.272*pow(r*1.9,1.64)*sin(a)+.071*smoothstep(.16,.88,p.z)*sin(t-p.z*9.);
       p.x+=.044*smoothstep(.21,.79,p.z)*cos(t-p.z*6.);
       n.x-=sign(p.x)*n.y*1.15*r*(sin(a)-3.2*r*cos(a));
     }else{
       float sail=p.x*.268+p.z*.114+t;
       p.z+=.23*sin(sail)*sin(p.y*.31);
       p.x+=.17*cos(sail*1.27+p.y*.412);
     }
   }
   hue=ink;
   vec4 point=modelMatrix*vec4(p,1.);
   mat3 m=mat3(modelMatrix);
   vec3 size=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
   P=point.xyz;
   N=normalize(m*(n/size));
   gl_Position=projectionMatrix*viewMatrix*point;
 }
`;
const deepFrag=`
 ${atmosphere}
 varying vec3 P,N;
 varying vec4 hue;
 void main(){
   vec3 ray=cameraPosition-P;
   float depth=length(ray);
   vec3 v=ray/depth,n=normalize(N);
   if(dot(v,n)<0.)n=-n;
   vec3 key=normalize(vec3(.42,.76,.37));
   float rim=pow(1.-clamp(dot(n,v),0.,1.),2.09);
   float nl=dot(n,key),bn=dot(n,vec3(-.7,.4,-.53));
   float f=(hue.a*255.-128.)/127.;
   float metallic=max(f,0.),light=max(-f,0.);
   vec3 base=hue.rgb;
   float spec=clamp(dot(reflect(-v,n),key),0.,1.);
   vec3 glow=mix(cold,hot,smoothstep(-.21,.16,nl));
   vec3 reflected=ambient*(.43+.09*n.y)+hot*.849*max(0.,nl);
   vec3 col=base*(reflected+.103)+base*cold*.31*max(.0,bn);
   col=mix(col,glow,.43*rim)+cold*rim*max(.0,bn)*.43;
   col+=metallic*(hot*(.29*pow(spec,12.)+.75*pow(spec,42.))+.17*rim);
   col=mix(col,base*1.22,light);
   float dist=smoothstep(37.,330.,depth);
   col=mix(col,mix(veilA,voidInk,.46),.34*dist);
   float alpha=smoothstep(.098,.829,space)*(1.-smoothstep(324.,528.,depth));
   if(alpha<.002||mirrorPass>.5)discard;
   gl_FragColor=vec4(col,alpha);
 }
`;
export function spaceMaterial(view){
 return material(view.u,deepVert,deepFrag,{transparent:true,depthWrite:true,forceSinglePass:true});
}
export const brass=0xf7ad42,trim=0xffda85,iron=0x202747,bronze=0xae562c,ivory=0xffecc4,rose=0xe33242,navy=0x29406b,white=0xe3fffc,sky=0x5efafa;
export function curve(b,fn,n,r,c,finish=.44,sides=7){
 let last=fn(0);
 for(let i=1;i<=n;i++){
   let p=fn(i/n),w=typeof r==='function'?r((i-1)/n):r,w2=typeof r==='function'?r(i/n):r;
   b.rod(last,p,w,c,sides,finish,w2,true,false);
   last=p;
 }
}
export function setAxes(root,r,u,f){
 root.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(r,u,f.clone().negate()));
}
// Coordinates are relative to the high point of this crossing. The world
// changes under the train at that point, while the entire encounter persists.
export class Passage {
 constructor(view,route,id,kind,mat){
   this.id=id;this.kind=kind;this.mat=mat;this.view=view;
   this.root=new T.Object3D();view.misc.add(this.root);
   this.rand=rng(96273+id*37873);
   this.alt=id>=tourLength;
   this.shift=(id-route.index)*1200;
   this.center=route.at(816+this.shift);
   this.route=route;
   this.jobs=[];this.flashes=[];
 }
 at(z,x=0,y=0){
   const f=this.route.frame(z+this.shift);
   return f.xyz(x,y).sub(this.center);
 }
 frame(z,x=0,y=0,parent=this.root){
   const f=this.route.frame(z+this.shift);
   const part=this.group(parent,f.xyz(x,y).sub(this.center));
   setAxes(part,f.r,f.u,f.f);return part;
 }
 group(parent=this.root,pos=v()){
   const o=new T.Object3D();o.position.copy(pos);parent.add(o);return o;
 }
 geometry(b,action=0,speed=1,phase=0){
   const g=b.geometry(),motion=new Float32Array(b.count*3);
   if(action)for(let i=0;i<b.count;i++){
     motion[i*3]=action;motion[i*3+1]=speed;motion[i*3+2]=phase;
   }
   g.setAttribute('motion',new T.BufferAttribute(motion,3));
   return g;
 }
 mesh(b,parent=this.root,pos=v(),scale=1){
   const g=b.isBufferGeometry?b:this.geometry(b);
   const m=new T.Mesh(g,this.mat);
   m.renderOrder=7;m.position.copy(pos);
   typeof scale==='number'?m.scale.setScalar(scale):m.scale.copy(scale);
   parent.add(m);
   return m;
 }
 // A luminous object gets a matching, depth-tested halo. A short offset
 // towards the eye puts the glow on the lamp's surface, outside its housing.
 lamp(node,p,r,c,alpha=.76,spark=.17,offset=.082){
   const flash={node,p,r,c,alpha,spark,offset};
   this.flashes.push(flash);
   return flash;
 }
 animate(fn){this.jobs.push(fn)}
 step(route,state){
   this.narrow=smooth(1.03,.427,this.view.w/this.view.h);
   this.root.position.copy(route.at(state.s-state.raw+816));
   this.root.visible=state.space>.099;
   for(const fn of this.jobs)fn(state.sec-30,state);
 }
 lights(layer,eye,state){
   if(!this.flashes.length||!this.root.visible)return;
   this.root.updateMatrixWorld(true);
   let gain=smooth(.22,.814,state.space);
   for(const {node,p,r,c,alpha,spark,offset} of this.flashes){
     const pos=p.clone().applyMatrix4(node.matrixWorld);
     const d=pos.distanceTo(eye);
     if(d>480||d<.2)continue;
     pos.lerp(eye,min(.5,(offset*r)/d));
     layer.add(pos,r,r,c,alpha*gain*smooth(480,273,d),spark);
   }
 }
}


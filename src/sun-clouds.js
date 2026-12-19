import {T} from './math.js';
import {release} from './sun-cycle.js';

// Billowing plasma and the individual sparks share a single quad per
// batch. All motion is evaluated from the ride clock, including on seek.
export class Spray{
 constructor(){
   this.site=[];this.flight=[];this.ink=[];this.cycle=[];
 }
 add(from,delta,a,b,c,d,start,duration,type){
   this.site.push(from.x,from.y,from.z);
   this.flight.push(delta.x,delta.y,delta.z);
   this.ink.push(a,b,c,d);
   this.cycle.push(start,duration,type);
 }
 mesh(land,mat,order){
   const g=new T.InstancedBufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));
   g.setIndex([0,1,2,2,1,3]);
   for(const name of ['site','flight','ink','cycle']){
     g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(this[name]),name==='ink'?4:3));
   }
   g.instanceCount=this.site.length/3;
   const node=new T.Mesh(g,mat);
   node.frustumCulled=false;node.renderOrder=order;land.atmos.add(node);
   return node;
 }
}

// The feet of a prominence remain on the surface. The outer shell of a
// mass ejection lags behind the rising knot, then escapes into space.
export const fluxTime=`
 uniform vec4 solar;
 uniform float high;
 attribute vec3 cycle;
 attribute vec4 ink;
 vec2 eruption(float life,float kind){
   if(kind<.5)return vec2(0.,1.);
   float growth=kind>1.5?smoothstep(${release[0]},${release[1]},life):smoothstep(0.,.92,life);
   float energy=smoothstep(-.06,.12,life)*(1.-smoothstep(.68,1.,life));
   energy*=.29+.681*smoothstep(.014,.674,life);
   if(kind>1.5)energy*=smoothstep(.061,.29,life);
   return vec2(growth,energy);
 }
 float falloff(float d){
   return (1.-smoothstep(.32,.994,high))*(1.-smoothstep(277.,620.,d));
 }
`;
export const cloudV=`
 ${fluxTime}
 attribute vec3 site,flight;
 varying vec4 sampleUV;
 varying float power;
 void main(){
   float life=(solar.x-cycle.x)/cycle.y;
   vec2 pulse=eruption(life,cycle.z);
   vec3 p=site+flight*pulse.x;
   vec4 h=viewMatrix*vec4(p,1.);
   float w=sin(ink.w+solar.x*1.97);
   float r=ink.x*(1.+.136*w+.128*solar.y);
   if(cycle.z>.5)r*=.48+1.39*pulse.x;
   power=ink.y*pulse.y*falloff(length(h.xyz))*smoothstep(.3*r,1.45*r,-h.z);
   sampleUV=vec4(position.xy,ink.zw);
   h.xy+=r*position.xy;
   gl_Position=power<.001?vec4(2.,2.,2.,1.):projectionMatrix*h;
 }
`;
export const cloudF=`
 uniform sampler2D grain;
 uniform vec4 solar;
 varying vec4 sampleUV;
 varying float power;
 void main(){
   float t=solar.x;
   vec2 uv=sampleUV.xy;
   vec2 q=uv*vec2(.181,.101)+sampleUV.zw+vec2(.031*sampleUV.z,-.086)*t;
   vec4 a=texture2D(grain,q);
   vec4 b=texture2D(grain,q*2.67+.246*a.ra+vec2(0.,.116*t));
   vec4 cinder=texture2D(grain,q*vec2(6.4,5.4)+.2*b.ra-.043*t);
   float density=.45*a.r+.272*b.a+.088*b.g+.19*cinder.g;
   float d=dot(uv,uv)+.38*(.5-b.r)+.21*(.5-cinder.a);
   float weight=pow(max(0.,1.-d),2.)*smoothstep(.332,.715,density);
   vec3 c=mix(vec3(.91,.027,.009),vec3(1.,.323,.038),smoothstep(.44,.682,density));
   gl_FragColor=vec4(c,weight*power);
 }
`;

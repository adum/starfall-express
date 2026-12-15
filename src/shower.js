import {T,v,dir,place,lerp,smooth,clamp,sin,cos,hash,rng,floor,min,max} from './math.js';
import {atmosphere} from './weather.js';
import {material} from './render.js';

// Drops have fixed horizontal birth points in a wrapping volume. The box
// follows the camera but every streak has a continuous world-space path.
const showerV=`
 ${atmosphere}
 attribute vec4 seed;
 uniform vec2 resolution;
 uniform vec3 travel;
 varying vec2 tc;
 varying vec4 light;
 void main(){
   vec3 box=seed.w>.38?vec3(68.,55.,68.):vec3(33.,29.,33.);
   float speed=22.+14.*seed.y;
   vec3 fall=vec3(-3.36-1.8*seed.z,-speed,1.816+seed.x);
   vec3 focus=eye+vec3(0.,-3.,-.357*box.z);
   vec3 p=mod(seed.xyz*box+fall*now-focus+box*.5,box)-box*.5+focus;
   vec3 away=p-eye;
   float d=length(away);
   float rain=(1.-high)*(1.-underRoof(p.z))*(1.-mirrorPass);
   float alpha=(1.-smoothstep(.44,.97,d/box.x))*smoothstep(2.,10.,d);
   alpha*=min(1.,smoothstep(-1.,.15,p.y-sea));
   vec2 edge=abs((p.xz-focus.xz)/box.x);
   alpha*=(1.-smoothstep(.33,.5,edge.x))*(1.-smoothstep(.39,.5,edge.y));
   vec3 drift=fall-travel;
   vec3 path=drift*(.0087+.0091*seed.w);
   vec4 tip=viewMatrix*vec4(p,1.);
   vec3 axis=mat3(viewMatrix)*path;
   vec2 proj=axis.xy-tip.xy*axis.z/min(-.1,tip.z);
   vec2 perp=normalize(vec2(-proj.y,proj.x)+.00001);
   float w=(.63+.45*seed.x)*max(.68,resolution.y/1080.);
   float wd=max(.0065,-tip.z*2./(projectionMatrix[1][1]*resolution.y)*w);
   tip.xyz+=axis*position.y;
   tip.xy+=perp*position.x*wd;
   gl_Position=projectionMatrix*tip;
   tc=vec2(position.x,position.y);
   float neon=.5+.5*sin(p.z*.196+p.x*.067);
   vec3 color=mix(vec3(.41,.879,1.),vec3(1.,.532,.86),neon);
   float glint=pow(seed.w,4.);
   light=vec4(mix(color,vec3(.79,.881,1.),.45),rain*alpha*(.26+.49*glint)*(.7+.41*seed.x));
 }
`;
const showerF=`
 varying vec2 tc;
 varying vec4 light;
 void main(){
   float a=(1.-tc.x*tc.x)*(1.-tc.y*tc.y);
   gl_FragColor=vec4(light.rgb,a*light.a);
 }
`;
export function shower(land){
 const {view,route}=land;
 const count=view.tile?5500:view.preview?7800:14600;
 const r=rng(318003+route.index),g=new T.InstancedBufferGeometry();
 const coords=new Float32Array(count*4);
 for(let i=0;i<coords.length;i++)coords[i]=r();
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
 g.setIndex([0,1,2,0,2,3]);
 g.setAttribute('seed',new T.InstancedBufferAttribute(coords,4));g.instanceCount=count;
 const m=view.cityRain??=material({...view.u,travel:{value:v()}},showerV,showerF,{
   transparent:true,depthWrite:false,forceSinglePass:true,blending:T.AdditiveBlending
 });
 const travel=m.uniforms.travel.value;
 const mesh=new T.Mesh(g,m);
 mesh.renderOrder=39;mesh.frustumCulled=false;
 land.atmos.add(mesh);
 land.updaters.push(state=>{
   mesh.visible=state.high<.94;
   const normal=dir(route.at(state.s-6),route.at(state.s+6));
   travel.copy(normal).multiplyScalar(min(42,state.v));
 });
}

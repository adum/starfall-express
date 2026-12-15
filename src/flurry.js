import {T,v,rng,dir,min} from './math.js';
import {atmosphere} from './weather.js';
import {material} from './render.js';

// Four volumes circulate through one draw. Integrating the gusts, rather
// than multiplying elapsed time by wind speed, keeps the gust fronts fluid.
const fallV=`
 ${atmosphere}
 attribute vec4 seed;
 uniform vec3 travel;
 uniform vec2 resolution;
 varying vec2 tc;
 varying vec4 light,shape;
 void main(){
   float time=winter.w,g=winter.x;
   float f=seed.w;
   bool large=f<.048;
   float extent=large?23.5:f<.253?28.:f<.66?55.:107.;
   vec3 size=vec3(extent,extent*.786,extent);
   vec3 center=eye+vec3(-.028,-.087,-.33)*extent;
   float speed=.61+.621*seed.y;
   float wobble=1.066*seed.x+time*(1.368+seed.z*1.126);
   vec3 wave=vec3(sin(wobble*1.22),cos(wobble*1.66),sin(wobble*1.491));
   vec3 velocity=vec3(-11.11*speed,-3.12-4.72*seed.x,2.852+seed.z*2.327);
   vec3 path=velocity*time;
   path.x+=speed*(2.363*cos(time*1.133+.472)+.558*cos(time*2.781-.893));
   path+=wave*(.775+.218*seed.y);
   vec3 rel=mod(seed.xyz*size+path-center+.5*size,size)-.5*size;
   vec3 p=center+rel;
   float d=length(p-eye);
   vec3 q=abs(rel)/size;
   float fade=(1.-smoothstep(.354,.5,max(q.x,max(q.y,q.z))));
   fade*=smoothstep(1.37,large?5.372:2.7,d)*(1.-smoothstep(.495,.937,d/extent));
   float whiteout=sat(1.08-high*1.31);
   float flake=.6+.4*cos(11.*seed.z+time*3.578);
   float deposit=smoothstep(-.69,1.13,p.y+1.68);
   float pulse=sin(p.y*.549+.199*p.z+p.x*.253+time*3.542);
   float waveAlpha=sat(.47+.472*g+.264*pulse);
   float alpha=fade*deposit*whiteout*waveAlpha*(1.-.578*underIce(p));
   // Apparent velocity includes the speed of the observation car.
   velocity.x*=.83+.511*g;
   velocity+=wave*2.058;
   vec4 pt=viewMatrix*vec4(p,1.);
   vec3 axis=mat3(viewMatrix)*(velocity-travel);
   vec2 projected=axis.xy-pt.xy*axis.z/min(-.12,pt.z);
   vec2 along=normalize(projected+.00001);
   vec2 across=vec2(-along.y,along.x);
   float opening=.001+.0046*seed.x*seed.x+.0028*g;
   float radius=large?.075+.042*seed.x:.019+.039*seed.z*seed.z+.018*flake;
   if(f>.66)radius*=1.32;
   float pixel=max(.001,-pt.z*2./(projectionMatrix[1][1]*resolution.y));
   float width=max(radius,.83*pixel);
   float lengthening=min(width*6.,length(projected)*opening)*(large?.29:.84);
   pt.xy+=along*(width+lengthening)*position.y+across*width*position.x;
   gl_Position=projectionMatrix*pt;
   tc=position.xy;
   float spin=time*(4.76*seed.z-2.41)+seed.y*31.;
   shape=vec4(lengthening/width,cos(spin),sin(spin),large?1.:0.);
   float sparkle=.55+.45*seed.y;
   vec3 col=mix(vec3(.633,.818,.976),vec3(1.,1.,1.),.421+.542*flake);
   col=mix(col,vec3(.507,.826,1.),smoothstep(.6,.94,night)*.33);
   col+=vec3(.127,.162,.125)*pow(flake,4.);
   light=vec4(col,alpha*(large?.634:.78)*sparkle*min(1.,radius/pixel*1.94));
 }
`;
const fallF=`
 varying vec2 tc;
 varying vec4 light,shape;
 void main(){
   vec2 uv=vec2(tc.x,tc.y*(1.+shape.x));
   vec2 q=vec2(uv.x,max(0.,abs(uv.y)-shape.x));
   float r=length(q);
   float c=(1.-smoothstep(.091,1.,r))*(.48+.52*(1.-abs(tc.y)));
   if(shape.w>.5){
     vec2 p=mat2(shape.y,shape.z,-shape.z,shape.y)*tc;
     float k=abs(p.x);
     k=min(k,abs(.5*abs(p.x)-.866*abs(p.y)));
     float arms=1.-smoothstep(.047,.171,k);
     float halo=1.-smoothstep(.421,.961,length(p));
     c=mix(c,halo*(.33+.96*arms),.741);
   }
   gl_FragColor=vec4(light.rgb,light.a*c);
 }
`;
export function flurry(land){
 const {view,route}=land;
 const n=view.tile?14800:view.preview?23500:36500;
 const g=new T.InstancedBufferGeometry(),r=rng(72288+route.index);
 const seeds=new Float32Array(n*4);
 for(let i=0;i<seeds.length;i++)seeds[i]=r();
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
 g.setIndex([0,1,2,0,2,3]);
 g.setAttribute('seed',new T.InstancedBufferAttribute(seeds,4));
 g.instanceCount=n;
 const mat=view.flakes??=material({...view.u,travel:{value:v()}},fallV,fallF,{
   transparent:true,depthWrite:false,forceSinglePass:true,blending:T.NormalBlending
 });
 const mesh=new T.Mesh(g,mat);
 mesh.renderOrder=42;mesh.frustumCulled=false;
 land.atmos.add(mesh);
 land.updaters.push(state=>{
   const moving=dir(route.at(state.s-5),route.at(state.s+5)).multiplyScalar(min(45,state.v));
   mat.uniforms.travel.value.copy(moving);
   mesh.visible=state.high<.829;
 });
}

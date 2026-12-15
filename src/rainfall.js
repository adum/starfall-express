import {T,rng} from './math.js';
import {rainLayers} from './storm-score.js';
import {material} from './render.js';

// A moving window onto two periodic volumes. Wrapping the falling drops in
// *world* coordinates keeps a given drop on its course even through a curve.
const rainV=`
 attribute vec4 drops;
 attribute vec4 traits;
 uniform vec4 squall,gale;
 uniform vec3 eye;
 uniform float high;
 uniform vec2 resolution;
 varying vec2 quad;
 varying vec4 dye;
 void main(){
   float t=squall.x;
   float zone=traits.w;
   vec3 span=mix(vec3(37.,23.,32.),vec3(139.,76.,92.),zone);
   vec3 shift=mix(vec3(2.,0.,11.),vec3(9.,2.,42.),zone);
   float speed=26.5+12.6*drops.w;
   float gust=sin(t*1.74+traits.x*4.);
   float air=squall.z;
   float swell=t*10.5-2.3*cos(t*1.86)-.42*cos(4.071*t+.264);
   swell+=4.71*(tanh((t-7.69)*.91)+tanh((t-9.46)*.96)+tanh((t-18.38)*.88)+tanh((t-20.337)*1.12));
   swell-=4.5*tanh((t-13.525)*.92);
   vec3 fall=vec3(swell+gust*1.597+t*(traits.z-.51)*3.,-speed*t,t*(2.+traits.x*4.5));
   vec3 d=mod(span*drops.xyz+fall-eye+shift+.5*span,span)-.5*span;
   vec3 r=abs(d)/span;
   float edge=1.-smoothstep(.405,.5,max(r.x,max(r.y,r.z)));
   vec3 P=d+eye-shift;
   vec4 q=viewMatrix*vec4(P,1.);
   float depth=-q.z;
   float fade=smoothstep(1.27,4.87,depth)*(1.-smoothstep(37.,80.,depth));
   vec3 vel=vec3(13.77*air+gust*2.78+(traits.z-.51)*3.,-speed,16.+traits.x*10.);
   vec3 viewVel=mat3(viewMatrix)*vel;
   vec2 tangent=viewVel.xy+q.xy*(viewVel.z/max(depth,3.));
   float px=max(.00001,2.*depth/(projectionMatrix[1][1]*resolution.y));
   float width=max(px*.873,(.007+.011*traits.y)*(1.+zone*.52));
   vec2 ortho=normalize(vec2(-tangent.y,tangent.x)+.0001);
   quad=position.xy;
   q.xy+=tangent*(.0076+.0089*traits.y)*quad.y+ortho*width*quad.x;
   float dropsize=traits.y*traits.y;
   float a=(.085+.306*dropsize)*(.859+.666*gale.w+.765*gale.y);
   a*=mix(1.,.462,zone)*min(1.,.0185/width+.187);
   dye=vec4(vec3(.561,.757,1.)+.178*gale.w,edge*fade*a*squall.y*(1.-high));
   gl_Position=projectionMatrix*q;
 }
`;
const rainF=`
 varying vec2 quad;
 varying vec4 dye;
 void main(){
   float a=(1.-abs(quad.x))*(1.-quad.y*quad.y)*(.754+.246*quad.y);
   gl_FragColor=vec4(dye.rgb,dye.a*a);
 }
`;
// Short-lived impacts are parameterized on the actual elliptic coach roofs.
// A few of them collect in the gutters and scatter from the lee-side edge.
const splashV=`
 attribute vec4 drops;
 attribute vec4 traits;
 uniform vec4 squall,gale;
 uniform float high;
 uniform vec2 resolution;
 varying vec2 quad;
 varying vec4 dye;
 void main(){
   float t=squall.x,drain=traits.w;
   float n=t*(3.9+4.7*traits.z)*(1.-.666*drain)+traits.x;
   float f=fract(n);
   float x=mix(1.66*sin(drops.x*6.283+.731*floor(n)),1.71*sign(drops.w-.34),drain);
   float z=mix(-4.575,4.575,fract(drops.y+floor(n)*.413));
   float y=3.895+.517*sqrt(max(0.,1.-.338*x*x));
   vec3 P=vec3(x,y,z);
   P.y+=f*(1.-f)*(.26+.77*drops.z)-f*f*(.054+1.72*drain);
   P.x+=f*(.157+.37*drain)*squall.z+f*(traits.y-.518)*.421;
   P.z+=f*(.143+.194*traits.z+.682*drain);
   vec4 q=modelViewMatrix*vec4(P,1.);
   quad=position.xy;
   float size=max(.014+.027*traits.y,-q.z*1.75/(projectionMatrix[1][1]*resolution.y));
   q.xy+=size*quad*vec2(.846,1.23+.8*drain);
   q.x+=quad.y*size*mix(1.-2.*f,-.48,drain);
   dye=vec4(.685,.898,1.,(.573+.246*traits.z)*(1.-f*f)*squall.y*(1.-high));
   gl_Position=projectionMatrix*q;
 }
`;
const splashF=`
 varying vec2 quad;
 varying vec4 dye;
 void main(){
   gl_FragColor=vec4(dye.rgb,dye.a*max(0.,1.-dot(quad,quad)));
 }
`;
export function rainEffects(u){
 const make=(a,b)=>material(u,a,b,{transparent:true,depthWrite:false,forceSinglePass:true});
 return {rain:make(rainV,rainF),splash:make(splashV,splashF)};
}

export function field(land,mat,near,far,seed,order,layers=1){
 // Repeat the near/far split with fresh seeds in one instanced draw.
 const batch=near+far,n=batch*layers,geo=new T.InstancedBufferGeometry();
 geo.instanceCount=n;
 geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
 geo.setIndex([0,1,2,0,2,3]);
 const r=rng(land.seed+seed),drops=new Float32Array(n*4),traits=new Float32Array(n*4);
 for(let j=0;j<4*n;j++){
   drops[j]=r();
   traits[j]=j%4===3?(j%(4*batch)<4*near?0:1):r();
 }
 geo.setAttribute('drops',new T.InstancedBufferAttribute(drops,4));
 geo.setAttribute('traits',new T.InstancedBufferAttribute(traits,4));
 const mesh=new T.Mesh(geo,mat);
 mesh.frustumCulled=false;mesh.renderOrder=order;land.atmos.add(mesh);
 return mesh;
}
export function* downpour(land){
 const {fx,view}=land,small=view.tile;
 const shower=field(land,fx.rain,small?3240:6440,small?2400:5900,945,33,rainLayers);
 const splashes=[];
 for(let i=0;i<3;i++)splashes.push(field(land,fx.splash,small?101:281,small?45:132,6571+i*31,31,rainLayers));
 land.updateTrain=(stock,state)=>{
   shower.visible=state.high<.892;
   const active=state.age> -1.63&&state.age<22.55;
   for(let i=0;i<3;i++){
     let a=splashes[i],b=stock.groups[i];
     a.visible=active;
     if(active){a.position.copy(b.position);a.quaternion.copy(b.quaternion)}
   }
 };
 yield;
}

import {T,v,rng,TAU,cos,sin} from '../math.js';
import {Shape} from '../shape.js';
import {motherPosition} from './cells.js';
import {optics} from './light.js';
import {stains,gauze} from './specimens.js';
import {dishCenter,closure,dropX,dropZ,splash} from './line.js';

// Tiny suspended particles, clusters of rising bubbles and two local
// outbursts. Birth and motion depend on slide time, including on a seek.
export const plankton={
 vs:optics+stains+`
   attribute vec3 home;
   attribute vec4 mote;
   varying vec2 disk;
   varying vec4 shade;
   varying float bubble;
   void main(){
     float seed=mote.x,type=mote.y,t=culture.x;
     float radius=mote.w;
     vec3 p=home;
     float k=1.;
     float w=t+seed;
     bubble=0.;
     vec3 c=dye(mote.z);
     if(type<1.5){
       p+=vec3(sin(w*.73),cos(w*.62),sin(.48*w))*(1.48+1.27*sin(seed));
       p+=.27*sin(2.7*t+home.zxy);
       k=type<.5?.62:.951;
       k*=.71+.29*sin(2.9*t+7.*seed);
     }else if(type<2.5){
       p.y=mod(home.y+(.951+.591*sin(seed))*t,30.)-12.;
       p.x+=.653*cos(w*1.396)+.713*sin(t*.43);
       p.z+=.543*sin(w*1.061);
       bubble=1.;
       k=smoothstep(-12.,-8.,p.y)*(1.-smoothstep(15.,18.,p.y));
     }else if(type<3.5){
       // Bursts of fluorescence run out from the train.
       float pulse=flashAt(p);
       p.y+=pulse*(2.3+sin(seed+t));
       p.x+=pulse*2.718*sin(seed+t*1.41);
       k=pulse;
       radius*=1.17+.89*pulse;
       c+=vec3(.255,.321,.247);
     }else{
       bool split=type<4.5;
       float age=t-(split?${closure}:${splash});
       float u=max(0.,age-.166*fract(seed));
       float a=6.283*fract(seed*73.);
       float span=(split?10.:19.)*(.41+.67*fract(8.7*seed));
       float h=1.-exp(-1.916*u);
       k=smoothstep(0.,.113,u)*(1.-smoothstep(.43,split?1.23:2.39,u));
       vec3 aim=vec3(cos(a),sin(a),sin(seed));
       if(split){
         p+=h*span*vec3(.22*aim.x-.44*aim.y,aim.y,.68*aim.z);
         p.z-=6.86*u;
       }else{
         p.xz+=vec2(cos(a),sin(a))*span*h;
         p.y+=(.72+sin(9.*seed))*26.*u-33.41*u*u;
         k*=smoothstep(-11.,3.,p.y);
       }
       bubble=step(.67,fract(seed*2.1));
       c+=.264;
     }
     float d=distance(eye,p);
     float pulse=flashAt(p);
     float outOfFocus=1.-smoothstep(3.,17.,d);
     float r=radius*(1.+1.83*outOfFocus+.377*pulse);
     vec4 q=viewMatrix*vec4(p,1.);
     k*=aperture(p)*smoothstep(2.31,9.69,d);
     k*=1.-.46*outOfFocus;
     k*=1.-smoothstep(78.+77.*bubble,167.+49.*bubble,d);
     shade=vec4(attenuate(c+.31*pulse,p),k);
     disk=position.xy;
     q.xy+=disk*max(r,-q.z*.0013);
     gl_Position=k<.004?vec4(-2.,0.,0.,1.):projectionMatrix*q;
   }
 `,
 fs:`
   varying vec2 disk;
   varying vec4 shade;
   varying float bubble;
   void main(){
     float r=dot(disk,disk);
     if(r>1.)discard;
     float edge=sqrt(1.-r);
     float near=exp(-5.59*r)+.142*edge;
     float rim=exp(-19.*abs(edge-.349));
     float shine=1.-smoothstep(.056,.267,length(disk-vec2(-.382,.559)));
     float a=mix(near,.053+.49*rim+.842*shine+.267*(1.-edge),bubble);
     vec3 c=shade.rgb+mix(vec3(.43)*near,vec3(.21)*rim+.78*shine,bubble);
     gl_FragColor=vec4(c,min(1.,a*shade.a));
   }
 `,
 options:gauze
};

export function suspension(land){
 const rand=rng(land.seed+1367),centers=[],params=[];
 function add(p,type,color,k){
   centers.push(p.x,p.y,p.z);
   params.push(rand(.001,27),type,color,k);
 }
 const ice=[0,7,7,7,3,4,2];
 for(let j=0;j<(Shape.tile?1586:3951);j++){
   const z=rand(-450,35),x=land.route.atZ(z).x+rand(-76,76);
   if(Math.hypot(x,z-dishCenter)>251)continue;
   const k=rand(.044,.212);
   add(v(x,rand(-11.7,16.89),z),rand()<.8?0:1,rand.pick(ice),k);
 }
 for(let j=0;j<(Shape.tile?61:146);j++){
   const z=rand(-448,28),x=land.route.atZ(z).x+rand.sign()*rand(8,64);
   const y=rand(0,19),k=rand(.211,.95);
   for(let n=0;n<7;n++){
     const a=rand(0,TAU),r=rand(0,2.084);
     const p=v(x+r*cos(a),y+rand(-4,4),z+r*sin(a));
     add(p,2,rand.pick([7,0,7,3]),k*rand(.163,1.07));
   }
 }
 for(let j=0;j<(Shape.tile?1420:3542);j++){
   const z=rand(-454,31);
   const x=land.route.atZ(z).x+rand.sign()*rand(4,51);
   add(v(x,rand(-12,14),z),3,rand.pick([0,2,1,4,7]),rand(.083,.241));
 }
 const mother=motherPosition(land.route,closure),bead=v(dropX,18.3,dropZ);
 for(let j=0;j<189;j++){
   add(mother,4,rand.pick([0,2,7,4,3]),rand(.083,.398));
   add(bead,5,rand.pick([1,2,4,7,5]),rand(.113,.71));
 }
 const geo=new T.InstancedBufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
 geo.setIndex([0,1,2,0,2,3]);
 geo.setAttribute('home',new T.InstancedBufferAttribute(new Float32Array(centers),3));
 geo.setAttribute('mote',new T.InstancedBufferAttribute(new Float32Array(params),4));
 geo.instanceCount=params.length/4;
 const veil=new T.Mesh(geo,land.view.dishFX.plankton);
 veil.frustumCulled=false;
 veil.renderOrder=8;
 land.atmos.add(veil);
}

import {T,rng,TAU,cos,sin,sqrt} from '../math.js';
import {Shape} from '../shape.js';
import {dishCenter,bottom,radius} from './line.js';
import {stains} from './specimens.js';
import {optics} from './light.js';

const onBed=optics+`
 vec3 bedLight(vec3 c,vec3 p){
   // Match the cloud layer on the underlying glass during the descent.
   vec3 lit=attenuate(c,p);
   if(stratus>0.)lit=mix(lit,reentryCloud(normalize(p-eye)),stratus);
   return lit;
 }
`;

// Raised islands on the agar. Each patch has a central dome, branching
// growth rings and a ragged fringe of smaller satellite colonies.
export const island={
 instanced:true,
 vs:stains+`
   attribute vec4 colony;
   varying vec3 P,pigment;
   varying vec2 local;
   varying vec2 pattern;
   void main(){
     vec3 center=instanceMatrix[3].xyz;
     float k=instanceMatrix[0].x;
     local=position.xy;
     pattern=colony.zw;
     vec2 q=local;
     float a=atan(q.y,q.x)+colony.z;
     float d=length(q)*(.99+.082*cos(a*4.+colony.x)+.047*sin(7.*a+colony.x));
     float bump=smoothstep(.0,.24,1.-d);
     vec4 n=textureLod(grain,q*.327+.012*center.xz,1.);
     float thick=(1.-smoothstep(.14,.96,d))*.52+.32+.25*n.a;
     float y=(bump*thick-.062)*colony.y;
     P=center+vec3(k*q.x,y,q.y*k);
     pigment=dye(colony.x);
     gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }
 `,
 fs:onBed+`
   varying vec3 P,pigment;
   varying vec2 local,pattern;
   void main(){
     vec4 n=texture2D(grain,local*.431+.03*P.xz);
     vec4 b=texture2D(grain,local*1.581+.43*n.ar);
     float a=atan(local.y,local.x)+pattern.x;
     float r=length(local)+.132*(n.r-.5)+.044*(b.a-.5);
     r*=.964+.073*cos(4.*a+pattern.y)+.072*sin(7.*a+pattern.y);
     r+=.025*sin(16.*a+pattern.y)*smoothstep(.28,1.,r);
     if(r>.914)discard;
     float edge=exp(-61.*abs(r-.875));
     float vein=pow(.5+.5*cos(a*42.+cos(r*22.+pattern.x)+3.17*n.r),6.);
     float ripple=pow(.5+.5*sin(r*53.+pattern.x+4.61*n.a),4.);
     float spot=smoothstep(.6,.91,b.g);
     float growth=.13+.351*n.r+.236*b.a+.231*ripple+.54*edge;
     growth+=.28*vein*smoothstep(.21,.68,r)+.41*spot;
     vec3 c=deep*.43+pigment*growth*(.31+.46*smoothstep(.28,.94,r));
     c+=pigment*.19*exp(-3.7*r)+.13*foam*(.4*edge+spot+.29*ripple);
     c*=.967+.08*sin(pattern.y+1.28*culture.x+13.*r);
     c+=vec3(.069,.127,.145)*(.46+.58*r+.356*vein);
     c+=.218*mix(foam,pigment,.7)*edge;
     c+=flashAt(P)*(pigment*.522+.215*foam);
     gl_FragColor=vec4(bedLight(c,P),1.);
   }
 `
};

export const buds={
 instanced:true,
 vs:stains+`
   attribute vec4 colony;
   varying vec3 P,N,tone;
   void main(){
     tone=dye(colony.x);
     P=(instanceMatrix*vec4(position,1.)).xyz;
     N=normal;
     gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }
 `,
 fs:onBed+`
   varying vec3 P,N,tone;
   void main(){
     vec3 E=normalize(eye-P),n=normalize(N);
     float edge=1.-abs(dot(n,E));
     float shine=pow(max(0.,dot(reflect(-E,n),normalize(vec3(-.438,.801,.095)))),25.);
     float h=smoothstep(-.51,.79,n.y);
     vec3 c=tone*(.124+.419*h+.42*edge*edge)+.51*shine;
     c+=.097*foam*h;
     c+=flashAt(P)*tone*.76;
     gl_FragColor=vec4(bedLight(c,P),1.);
   }
 `,
 options:{side:T.FrontSide}
};

export function gardens(land){
 const rand=rng(land.seed+26178),islands=[],satellites=[];
 const add=(x,z,k,tint)=>{
   const height=(.14+.052*rand())*k;
   islands.push([x,bottom,z,k,tint,height,rand(0,TAU),rand(0,TAU)]);
   const n=Shape.tile?5:Math.floor(rand(6,12));
   for(let j=0;j<n;j++){
     const a=rand(0,TAU),r=rand(.87,1.21)*k;
     const w=rand(.021,.113)*k;
     satellites.push([x+r*cos(a),bottom+w*.12,z+r*sin(a),w,tint,0,0,0]);
   }
 };
 // Make groups with different sizes, with room for the dish's etched scale.
 function family(x,z,k){
   const tint=rand.pick([0,0,1,2,3,3,4,4,5,6]);
   add(x,z,k,tint);
   for(let j=0;j<5;j++){
     const a=rand(0,TAU),r=rand(1.01,1.68)*k;
     add(x+r*sin(a),z+r*cos(a),rand(.077,.383)*k,tint);
   }
 }
 for(let i=0;i<77;i++){
   const a=rand(0,TAU),k=rand(7.4,21.7),r=sqrt(rand())*(radius-2*k-15);
   const x=r*sin(a),z=dishCenter+r*cos(a);
   if(Math.abs(x-land.route.atZ(z).x)<27)continue;
   family(x,z,k);
 }
 for(let i=0;i<28;i++){
   const s=-14+i*16.4,k=rand(5.7,11.7);
   const p=land.route.frame(s).xyz((i%2?1:-1)*rand(8.4,23),0);
   family(p.x,p.z,k);
 }
 function batch(layer,geo,items){
   const mesh=new T.InstancedMesh(geo,layer,items.length);
   const attrs=new T.InstancedBufferAttribute(new Float32Array(items.length*4),4);
   const mat=new T.Matrix4();
   let index=0;
   for(const [x,y,z,k,tone,height,seed,key] of items){
     const r=layer===land.view.dishFX.buds?k*.68:k;
     mat.makeScale(k,r,k);
     mat.setPosition(x,y,z);
     mesh.setMatrixAt(index,mat);
     attrs.setXYZW(index++,tone,height,seed,key);
   }
   geo.setAttribute('colony',attrs);
   land.atmos.add(mesh);
 }
 const n=Shape.tile?8:13;
 const mini=islands.filter(a=>a[3]<=5.7),large=islands.filter(a=>a[3]>5.7);
 batch(land.view.dishFX.island,new T.PlaneGeometry(2,2,5,5),mini);
 batch(land.view.dishFX.island,new T.PlaneGeometry(2,2,n,n),large);
 batch(land.view.dishFX.buds,new T.SphereGeometry(1,5,3),satellites);
}

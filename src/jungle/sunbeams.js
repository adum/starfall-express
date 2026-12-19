import {T,v,rng} from '../math.js';
import {Shape} from '../shape.js';

const columns=`
 attribute vec4 ink;
 varying vec3 coord;
 varying float d;
 void main(){
   vec4 p=viewMatrix*vec4(position,1.);
   coord=ink.xyz;
   d=-p.z;
   gl_Position=projectionMatrix*p;
 }
`;
const shafts=`
 uniform float now,high,mirrorPass;
 uniform sampler2D grain;
 varying vec3 coord;
 varying float d;
 void main(){
   float x=coord.x,z=coord.z,h=coord.y;
   float u=texture2D(grain,vec2(.243*x+.0013*now,z)).g;
   float v=texture2D(grain,vec2(.554*x-.0023*now,z)).r;
   float dust=(.22+.65*u+.22*v)*(.5+.5*smoothstep(.38,.56,u));
   float edge=smoothstep(0.,.29,x)*(1.-smoothstep(.54,1.,x));
   float light=dust*smoothstep(0.,.41,h)*(1.-smoothstep(.54,1.,h));
   float haze=smoothstep(1.,13.,d)*(1.-smoothstep(26.,97.,d));
   gl_FragColor=vec4(1.,.94,.53,light*haze*edge*(1.-high)*(.082-.053*mirrorPass));
 }
`;
const motes=`
 attribute vec4 ink;
 uniform float now,high;
 uniform vec2 resolution;
 varying float intensity;
 void main(){
   float t=now+ink.r*6.28;
   vec3 drift=vec3(sin(t*.53)+.56*cos(2.*t),.93*sin(.82*t),cos(.42*t));
   vec4 p=viewMatrix*vec4(position+drift,1.);
   float d=-p.z;
   intensity=(.47+.39*sin(2.1*t+position.x))*(1.-high)
      *smoothstep(1.,6.,d)*(1.-smoothstep(45.,92.,d));
   gl_Position=projectionMatrix*p;
   gl_PointSize=clamp(resolution.y*(.074+.072*ink.g)/max(d,1.),1.,12.);
 }
`;
const grains=`
 varying float intensity;
 void main(){
   vec2 p=2.*gl_PointCoord-1.;
   float a=1.-smoothstep(.01,.926,dot(p,p));
   gl_FragColor=vec4(1.,.919,.481,intensity*a);
 }
`;

export function sunbeams(land){
 const {route,view,atmos}=land;
 const material=(vertexShader,fragmentShader)=>{
   const m=new T.ShaderMaterial({uniforms:view.u,vertexShader,fragmentShader,transparent:true,
     blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
   m.userData.owned=true;return m;
 };
 const b=new Shape(),dust=new Shape(),r=rng(land.seed+2391);
 for(const d of [5,32,73,120,132,144,147,155,166,171,182,195,201,206,214,228,238,244,260,264,283,313,345,373,414,436]){
   const f=route.frame(d),x=r(-21,1.5),h=r(21,32);
   for(let i=0;i<4;i++){
     const w=r(1.52,11.23),u=x+r(-7,8),z=r(-1.43,2.83),seed=r.int(0,255);
     const point=(t,y)=>f.xyz(u+t*w+y*h*.734,y*h-2.78,z+y*h*.224);
     const a=b.count;
     b.vert(point(0,0),v(),seed);b.vert(point(1,0),v(),0xff0000|seed);
     b.vert(point(1,1),v(),0xffff00|seed);b.vert(point(0,1),v(),0x00ff00|seed);
     b.idx.push(a,a+1,a+2,a,a+2,a+3);
   }
 }
 b.mesh(material(columns,shafts),atmos).renderOrder=4;
 for(let i=0;i<2568;i++){
   const d=r(-21,499);
   const p=route.at(d);
   p.x+=r(-17,17);p.y+=r(-1.48,17.541);
   dust.vert(p,v(0,1,0),r.int(0,0xffffff));
 }
 const g=dust.geometry();g.setIndex(null);
 const pollen=new T.Points(g,material(motes,grains));pollen.renderOrder=5;
 atmos.add(pollen);
}

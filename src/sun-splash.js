import {v,sin,cos,sqrt,rng,TAU} from './math.js';
import {Spray} from './sun-clouds.js';
import {solarCurve} from './sun-cycle.js';

// The burst throws a few distinct streams out of the torn film. Fast
// flecks separate from the tips, then heavier drops fall into the wake.
export function spray(land){
 const r=rng(925831+land.seed),drops=new Spray();
 for(let j=0;j<34;j++){
   const a=j*2.4,rad=r(.04,.52),reach=r(9,34),up=r(11,44);
   const lag=r(.014,.152),size=r(.31,.733);
   for(let k=0;k<17;k++){
     const f=k/17,offset=a+r(-.05,.05)+.31*f;
     const radius=rad+f*.38;
     const speed=reach*(1.-f*.64)*r(.82,1.16);
     const start=lag+.154*f;
     drops.add(v(cos(a)*radius,1.-radius*radius*.63,sin(a)*radius),
       v(cos(offset)*speed,up*(1.-f*.45)+r(-3,3),sin(offset)*speed),
       size*r(.57,1.39),r(.012,.034),r(.11,.47),r(0,TAU),start,r(1.18,1.68),0);
   }
 }
 for(let k=0;k<475;k++){
   const a=r(0,TAU),reach=r(6,48),radius=sqrt(r())*.68;
   drops.add(v(radius*cos(a),.872-.52*radius*radius,radius*sin(a)),
     v(cos(a)*reach,r(14,61),sin(a)*reach),
     r(.062,.283),r(.004,.021),r(.2,.76),r(0,TAU),r(.017,.315),r(1.14,1.96),1);
 }
 // Heavier blobs leave the rim as it disintegrates.
 for(let k=0;k<23;k++){
   const a=r(0,TAU),reach=r(9,33),radius=r(.39,.82);
   drops.add(v(radius*cos(a),.94-.64*radius*radius,radius*sin(a)),
     v(cos(a)*reach,r(17,48),sin(a)*reach),
     r(.57,1.11),r(.014,.034),r(.46,.86),r(0,TAU),r(.083,.26),r(1.32,1.79),2);
 }
 return drops.mesh(land,land.view.sunFX.spray,5);
}

export const sprayV=`
 ${solarCurve}
 uniform vec4 boil,swell;
 uniform vec2 resolution;
 attribute vec3 site,flight,cycle;
 attribute vec4 ink;
 varying vec4 stream;
 varying vec2 st;
 void main(){
   float t=boil.w-cycle.x;
   float angle=dot(boil.xy,vec2(.241,.057));
   mat2 turn=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
   vec3 p=site*vec3(boil.z,swell.x,boil.z);
   p.xz=boil.xy+turn*p.xz;
   p.y+=solarFloor(p.xz);
   float fall=36.8;
   vec3 launch=flight;
   launch.xz=turn*launch.xz;
   launch.y*=sqrt(swell.x/20.);
   p+=t*launch;
   p.y-=fall*t*t;
   vec4 h=viewMatrix*vec4(p,1.);
   vec3 velocity=mat3(viewMatrix)*(launch-vec3(0.,2.*fall*t,0.));
   vec2 path=velocity.xy+velocity.z*h.xy/max(.2,-h.z);
   float speed=length(path);
   vec2 dir=path/max(.0001,speed);
   float width=ink.x*(1.-.263*t);
   float r=max(width,1.74*-h.z/resolution.y);
   float tail=speed*ink.y;
   st=position.xy;
   h.xy+=vec2(-dir.y,dir.x)*st.x*r+dir*(st.y*(1.42*r+tail)-.56*tail);
   float fade=smoothstep(0.,.067,t)*(1.-smoothstep(.48*cycle.y,cycle.y,t));
   fade*=smoothstep(1.9,7.,-h.z)*min(1.,1.62*width/r);
   stream=vec4(t,ink.z,ink.w,fade);
   gl_Position=fade<.001?vec4(2.,2.,2.,1.):projectionMatrix*h;
 }
`;
export const sprayF=`
 uniform sampler2D flowMap;
 varying vec2 st;
 varying vec4 stream;
 void main(){
   vec4 wave=texture2D(flowMap,st*vec2(.018,.041)+vec2(stream.z,.19*stream.x));
   float r=length(vec2(st.x*(1.16-.36*st.y),st.y+.077*wave.x))+.235*(wave.a-.5);
   float center=1.-smoothstep(.0,.79,r);
   float weight=1.-smoothstep(.48,1.,r);
   vec3 c=mix(vec3(1.,.13,.01),vec3(1.,.47,.021),weight);
   c+=center*vec3(.284,.58,.236)+.19*(wave.a-.45);
   c.g*=1.-.4*stream.x;
   gl_FragColor=vec4(c,stream.w*(.22+.64*stream.y)*weight);
 }
`;

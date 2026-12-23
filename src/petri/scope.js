import {T,v,sin,windowed} from '../math.js';
import {Shape} from '../shape.js';
import {bottom} from './line.js';
import {gauze} from './specimens.js';

export const axisX=-11,axisZ=-241;

export const objective={
 vs:`
   attribute vec4 ink;
   varying vec3 P,N,Q;
   varying vec4 paint;
   void main(){
     Q=position;
     N=mat3(modelMatrix)*normal;
     paint=ink;
     P=(modelMatrix*vec4(position,1.)).xyz;
     gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }
 `,
 fs:`
   varying vec3 P,N,Q;
   varying vec4 paint;
   float stripe(float x,float center,float w){
     return exp(-abs(x-center)*w);
   }
   float lineMark(vec2 p,vec2 a,vec2 b){
     vec2 d=b-a;
     return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));
   }
   // Engrave the magnification into the centre barrel.
   float engraving(float theta){
     vec2 p=vec2((theta-.27)*25.,Q.y-41.);
     float d=lineMark(p,vec2(-6.,-3.),vec2(-6.,3.));
     d=min(d,lineMark(p,vec2(-10.,-.8),vec2(-4.9,-.8)));
     d=min(d,lineMark(p,vec2(-10.,-.8),vec2(-7.9,3.)));
     d=min(d,abs(length(vec2(p.x+.76,max(0.,abs(p.y)-.91)))-2.08));
     p.x-=5.02;
     d=min(d,lineMark(p,vec2(-1.8,-1.8),vec2(1.8,1.8)));
     d=min(d,lineMark(p,vec2(-1.8,1.8),vec2(1.8,-1.8)));
     return 1.-smoothstep(.32,.44+fwidth(p.x),d);
   }
   void main(){
     vec3 E=normalize(eye-P),n=normalize(N),r=reflect(-E,n);
     float rim=pow(1.-abs(dot(n,E)),2.);
     float theta=atan(Q.x,Q.z);
     float a=atan(r.x,r.z);
     float u=sin(a);
     float rib=cos(172.*theta);
     float reflection=.183+.17*sin(3.*a)+.22*cos(5.*a+.25);
     float glint=.96*stripe(a,-.829,5.)+.37*stripe(a,-1.18,33.);
     glint+=.513*stripe(a,1.16,4.)+.57*stripe(u,.36,26.)+.49*stripe(a,.172,33.);
     glint+=.55*pow(max(0.,r.y),4.)+.36*rim;
     float brush=texture2D(grain,vec2(theta*.13,Q.y*.114)).g;
     vec3 metal=mix(vec3(.67,.89,1.),vec3(.831,.723,1.),culture.z);
     float finish=paint.a;
     vec3 c=paint.rgb*(.451+reflection+.105*brush);
     if(finish>.93){
       // Iridescent anti-reflection coating over a convex lens.
       float d=length(Q.xz)/11.5;
       c=mix(foam,vec3(.113,.241,.659),smoothstep(.12,.81,d))*.76;
       c+=vec3(1.,.52,.44)*stripe(d,.75,20.)+.56*sun*stripe(d,.84,59.);
       c+=vec3(.64,.996,1.)*(.27*glint+.61*pow(max(0.,1.-d),.98));
     }else{
       if(finish>.74){
         float k=.51+.49*rib;
         c*=.39+.68*k;
         glint*=.14+.64*k*k;
       }
       c+=metal*glint*(.249+paint.r*.59);
       c+=.1*horizon*max(0.,-n.y);
       if(finish>.625&&finish<.702)c*=1.-.959*engraving(theta);
       if(finish<.18)c=paint.rgb*(.63+.51*reflection+.53*glint)+.27*metal*glint;
       if(finish<.09)c=paint.rgb*(1.16+.41*glint);
     }
     float d=distance(eye,P);
     float attenuation=1.-exp(-.00477*max(0.,d-43.));
     c=mix(c,mix(haze,sky,.52),attenuation);
     c=mix(c,fogged(c,P),max(high,stratus));
     gl_FragColor=vec4(c,1.);
   }
 `
};

export const shaft={
 vs:`
   varying vec2 ray;
   varying vec3 P;
   void main(){
     vec3 p=modelMatrix[3].xyz;
     vec2 side=normalize((eye-p).zx)*vec2(1.,-1.);
     float h=.5*(position.y+1.);
     float r=mix(34.,11.3,h);
     P=vec3(p.x+side.x*position.x*r,mix(${bottom},p.y,h),p.z+side.y*position.x*r);
     ray=vec2(position.x,h);
     gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }
 `,
 fs:`
   varying vec2 ray;
   varying vec3 P;
   void main(){
     float d=abs(ray.x);
     float u=ray.y;
     float k=1.-smoothstep(.11,1.,d);
     float bar=exp(-19.*abs(d-.484))+.57*exp(-12.*abs(d-.66));
     float spread=.31*k+.079*bar+.16*pow(k,9.);
     vec3 tint=mix(vec3(.49,.95,1.),vec3(1.,.69,.47),culture.z);
     vec3 c=mix(tint,vec3(.87,.996,1.),u*u);
     float d0=distance(eye,P);
     float a=(spread*(.31+u*u)+.34*k*pow(u,11.))*smoothstep(.0,.21,u);
     a*=smoothstep(5.,29.,d0)*(1.-smoothstep(176.,365.,d0));
     gl_FragColor=vec4(c,a*(1.-high)*(1.-stratus));
   }
 `,
 options:{...gauze,blending:T.AdditiveBlending}
};

const silver=0xc2d3df,steel=0x8297b3,rubber=0x0c1832;
function barrel(color,main=false){
 const b=new Shape();
 function band(y,h,r,c=steel,finish=0,r2=r){
   b.cyl(v(0,y+.5*h),r,h,c,main?96:69,finish,r2);
 }
 b.orb(v(0,1.8),11.5,3.97,11.5,0xaffdff,64,15,1);
 band(0,.86,13.27,rubber);
 band(.76,.95,13.68,0x9cfaff,-1);
 band(1.53,1.21,14.41,silver);
 band(2.59,9.5,14.69,steel,0,22.81);
 band(9.1,.72,20.41,rubber,0,21.1);
 band(12,1.36,23.37,silver);
 band(13.22,2.67,23.21,rubber);
 band(15.8,3.1,23.1,silver,0,25.2);
 band(18.61,37.74,25.23,silver,main?.318:0);
 band(21.6,7.2,25.35,color,-.77);
 for(const y of [20.43,29.11,52.48])band(y,.78,25.44,rubber);
 band(55.8,1.87,25.84,steel);
 band(57.6,10.52,26.03,0x46536a,.669);
 band(68,2.5,26.32,steel);
 band(70.5,19.6,24.13,rubber);
 band(76.21,2.71,24.42,steel,.64);
 band(85,7.7,28.54,steel,.68);
 band(92.5,6,29.34,rubber);
 return b;
}

export function microscope(land){
 const {objective,shaft}=land.view.dishFX;
 const turret=new T.Group();
 land.atmos.add(turret);
 barrel(0x1474fc,true).mesh(objective,turret);
 for(const side of [-1,1]){
   const b=barrel(side>0?0xf73255:0xffaf09).mesh(objective,turret);
   b.position.set(side*96,26,-25);
   b.rotation.z=side*.43;
   b.rotation.x=.28;
   b.scale.setScalar(.81);
 }
 const wheel=new Shape();
 wheel.cyl(v(0,113,-32),105,34,rubber,96);
 wheel.cyl(v(0,101,-32),105.41,3.1,steel,96);
 wheel.cyl(v(0,128,-32),108,11,steel,96,.66);
 wheel.mesh(objective,turret);
 const cone=new T.Mesh(new T.PlaneGeometry(2,2),shaft);
 cone.frustumCulled=false;
 cone.renderOrder=-1;
 land.atmos.add(cone);
 land.updaters.push(({age})=>{
   const lift=12.24*(1-windowed(.86,5.67,10.68,17.7,age));
   turret.position.set(axisX,24.19+lift+1.18*sin(age*.9),axisZ);
   cone.position.copy(turret.position);
 });
}

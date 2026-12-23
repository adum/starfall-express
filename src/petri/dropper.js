import {T,v,smooth,windowed} from '../math.js';
import {Shape} from '../shape.js';
import {dropX,dropZ,splash} from './line.js';
import {gauze} from './specimens.js';

export const pipette={
 vs:`
   attribute vec4 ink;
   varying vec3 Q,P,N;
   varying float part;
   void main(){
     vec3 q=position;
     part=ink.a;
     if(part>.64){
       // Thin the thread linking the pendant drop to the pipette.
       float neck=smoothstep(17.3,18.4,culture.x)*(1.-smoothstep(19.26,19.508,culture.x));
       float stem=smoothstep(.61,.996,q.y);
       float flare=.458*smoothstep(.912,.9996,q.y)/max(.072,length(q.xz));
       q.xz*=1.+neck*(flare-.43*smoothstep(.51,.91,q.y));
       q.y+=neck*.465*stem;
     }
     Q=q;
     P=(modelMatrix*vec4(q,1.)).xyz;
     N=normalize(mat3(modelMatrix)*normal);
     gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }
 `,
 fs:`
   varying vec3 Q,P,N;
   varying float part;
   void main(){
     vec3 E=normalize(eye-P),n=normalize(N);
     vec3 R=reflect(-E,n);
     float angle=atan(Q.x,Q.z);
     float h=Q.y;
     float rim=pow(1.-abs(dot(n,E)),2.);
     float gleam=exp(-49.*abs(R.x+.53))+.49*exp(-17.*abs(R.x-.47));
     gleam+=.55*exp(-97.*abs(R.x+.77));
     float glow=pow(max(0.,dot(R,normalize(vec3(-.358,.61,.841)))),33.);
     vec3 liquid=mix(vec3(1.,.259,.195),vec3(.08,.854,.991),culture.z);
     vec3 edge=mix(vec3(1.,.896,.164),vec3(.886,1.,.192),culture.z);
     vec3 c;
     float a;
     if(part<.31){
       // Thick borosilicate lip, enamel graduations and long soft reflections.
       float lip=exp(-.67*abs(h-.89));
       float stripe=1.-smoothstep(.24,.51,abs(mod(h+2.4,4.8)-2.4));
       float major=1.-step(.5,abs(mod(h+12.,24.)-12.));
       float ink=stripe*(1.-smoothstep(.41+.51*major,.467+.51*major,abs(angle+.19)));
       ink*=smoothstep(22.,23.,h);
       c=mix(horizon,vec3(.436,.814,.94),.39+.24*rim);
       c+=foam*.304*rim+.52*lip+.83*gleam+.261*glow;
       c=mix(c,vec3(.029,.064,.171),ink*.926);
       a=.207+.797*rim+.79*gleam+.366*lip+.74*ink;
     }else{
       float hot=pow(max(0.,dot(n,normalize(vec3(-.471,-.698,.546)))),2.);
       float pool=part<.64?.26+.22*sin(angle*3.):.5-.46*n.y;
       vec4 grain0=texture2D(grain,vec2(.035*P.x+.013*P.z,.041*P.y+.064*culture.x));
       float pearl=smoothstep(.766,.94,grain0.g);
       c=mix(liquid,edge,.716*pool+.191*hot+.11*grain0.a);
       c*=.798+.293*grain0.r+.261*hot;
       c+=vec3(.861,1.,1.)*(.73*glow+.276*gleam+.53*rim+.312*pearl);
       c+=edge*(.43*rim+.26*hot);
       a=.912+.18*rim;
     }
     float d=distance(P,eye);
     c=mix(c,haze,.71*smoothstep(46.,247.,d));
     a*=1.-smoothstep(217.,346.,d);
     gl_FragColor=vec4(c,min(1.,a)*(1.-high)*(1.-stratus));
   }
 `,
 options:{...gauze,side:T.FrontSide}
};

export const splashRim={
 vs:`
   varying vec3 P;
   varying vec2 local;
   void main(){
     float t=culture.x-${splash};
     float a=uv.x*6.283185,f=uv.y;
     float u=clamp(t*.694,0.,1.);
     float lift=sin(3.14159*pow(u,.74));
     float spire=pow(.5+.5*cos(13.*a+sin(7.*a)),2.64)*(.61+.38*cos(5.*a));
     float h=(f*(6.42+9.*spire*f)+sin(f*3.14))*lift;
     float r=4.+23.*u+2.43*f*f*lift+.79*sin(a*7.)*lift;
     P=modelMatrix[3].xyz+vec3(r*cos(a),h,r*sin(a));
     local=vec2(f,spire);
     gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }
 `,
 fs:`
   varying vec3 P;
   varying vec2 local;
   void main(){
     float t=culture.x-${splash};
     float lip=smoothstep(.731,.98,local.x);
     float a=smoothstep(0.,.059,t)*(1.-smoothstep(.72,1.43,t));
     a*=.18+.45*lip+.17*local.y;
     vec3 c=mix(vec3(1.,.483,.206),vec3(.179,.954,1.),culture.z);
     c+=.35*lip+.28*local.y;
     gl_FragColor=vec4(c,a);
   }
 `,
 options:gauze
};

export function dropPose(t){
 const lift=windowed(14.27,17.59,20.28,23.74,t);
 const tip=112.9-lift*74;
 const growth=smooth(17.14,19.29,t);
 const release=splash-.422;
 const delta=Math.max(0,t-release);
 const r=(1.79+4.743*growth)*(1-smooth(splash+.14,splash+.68,t));
 const y=38.9-8.81-29.56*delta*delta;
 const height=t<release?tip-1.7-7.11*growth:y;
 return {tip,r,height,release,attached:t<release};
}

export function dropper(land){
 const {pipette,splashRim}=land.view.dishFX;
 const holder=new T.Group();
 holder.rotation.z=.341;
 land.atmos.add(holder);
 const wall=new Shape();
 wall.cyl(v(0,.751),5.33,1.5,0,54,-.79,5.04);
 wall.cyl(v(0,18.511),5.04,34.04,0,54,-.79,13.42);
 wall.cyl(v(0,93.51),13.42,116,0,54,-.79);
 wall.mesh(pipette,holder).renderOrder=2;
 const column=new Shape();
 column.cyl(v(0,17.75),4.16,35.5,0,48,0,12.36);
 column.cyl(v(0,101.5),12.36,132,0,48);
 column.orb(v(0,0),4.06,1.53,4.06,0,36,10);
 column.mesh(pipette,holder).renderOrder=1;
 const sphere=new Shape();
 sphere.orb(v(),1,1,1,0,62,52,.411);
 const pendant=sphere.mesh(pipette,land.atmos);
 pendant.renderOrder=3;
 const crown=new T.Mesh(new T.PlaneGeometry(1,1,227,9),splashRim);
 crown.frustumCulled=false;
 crown.position.set(dropX,18.31,dropZ);
 crown.renderOrder=6;
 land.atmos.add(crown);
 land.updaters.push(({age:t})=>{
   const {tip,r,height}=dropPose(t);
   holder.position.set(dropX,tip,dropZ);
   pendant.position.set(dropX,height,dropZ);
   pendant.visible=r>.017;
   const squash=smooth(splash,splash+.64,t);
   pendant.scale.set(r*(1+.96*squash),r*(1.01-.63*squash),r*(1+.96*squash));
   crown.visible=t>=splash&&t<splash+1.437;
 });
}

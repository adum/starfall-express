import {T,PI,TAU,sin,cos} from '../math.js';
import {Shape} from '../shape.js';
import {optics} from './light.js';
import {stains,gauze} from './specimens.js';

// Specimen x selects a ciliate, an amoeba, a spherical colony, a rod,
// or the dividing cell. All three layers share the same deformation.
export const morph=`
 attribute vec4 specimen;
 vec3 skin(vec3 n){
   float kind=specimen.x,theta=specimen.z;
   float t=culture.x+theta;
   vec3 p=n;
   if(kind<.5){
     // The oral groove runs around one side of the ciliate.
     float h=.71+.184*n.x-.13*exp(-8.*abs(n.y+.18*sin(n.x*4.)))*smoothstep(.2,.86,n.z);
     h*=1.+.033*sin(n.x*8.-t*3.);
     p*=vec3(1.39,h,h);
     p.y+=.195*(1.-n.x*n.x)+.098*sin(t*2.3+n.x*3.);
     p.z+=.115*sin(n.x*2.7+t*1.71);
   }else if(kind<1.5){
     // Soft moving lobes on a flattened amoeba.
     float a=atan(n.y,n.x),s=dot(n.xy,n.xy);
     float r=.79+s*(.098*cos(3.*a+t)+.125*sin(5.*a+theta-.48*t));
     float w=.5+.5*sin(a*7.+.7*sin(t*1.52+4.*a)+.85*t+.49*n.z);
     r+=s*s*w*w*(.19+.225*sin(t*1.66+2.*a));
     r+=.05*cos(3.*n.z+theta)*sin(2.*a+1.96*t);
     p*=vec3(1.124,.94,.77)*r;
     p.x+=.061*sin(t+5.*p.y);
   }else if(kind<2.5){
     p*=1.+.019*sin(7.*n.y+1.92*t)*cos(6.*n.x-.54*t);
   }else if(kind<3.5){
     p.x*=1.75-.42*n.x*n.x;
     p.yz*=.502;
     p.y+=.074*sin(t*3.+p.x*1.9)+.081*p.x*p.x;
   }else{
     // At closure each hemisphere has become a whole sphere. Cubing the
     // daughter radius gives half the mother's volume. Keep the two poles
     // distinct so they can pull apart without a triangle spanning the gap.
     float f=specimen.w;
     float h=min(1.,f);
     p.x*=mix(1.,1.587401*abs(n.x),h);
     p.yz*=sqrt(mix(1.,2.519842*n.x*n.x,h));
     p.x+=sign(n.x)*max(0.,f-1.);
     p*=1.+.015*sin(5.*p.y+2.*t)*cos(4.*p.x-t);
   }
   return p;
 }
`;

export const membrane={
 instanced:true,
 vs:morph+stains+`
   varying vec3 P,N,shell,pole;
   varying vec2 type;
   void main(){
     vec3 n=position;
     vec3 u=normalize(cross(n,abs(n.x)>.84?vec3(0.,1.,0.):vec3(1.,0.,0.)));
     vec3 v=cross(n,u);
     vec3 d=skin(n);
     vec3 r=skin(normalize(n+.0015*u))-d;
     vec3 f=skin(normalize(n+.0015*v))-d;
     vec3 normalVector=cross(r,f);
     // Use an analytic normal at the new inner poles.
     if(specimen.x>3.5&&specimen.w>=1.)
       normalVector=vec3(d.x-sign(n.x)*(.7937+specimen.w-1.),d.yz);
     N=normalize(mat3(instanceMatrix)*normalVector);
     pole=n;
     P=(instanceMatrix*vec4(d,1.)).xyz;
     shell=dye(specimen.y);
     type=specimen.xz;
     gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }
 `,
 fs:optics+`
   varying vec3 P,N,shell,pole;
   varying vec2 type;
   void main(){
     vec3 E=normalize(eye-P),n=normalize(N);
     float facing=abs(dot(n,E));
     vec3 R=reflect(-E,n);
     float edge=1.-facing;
     float bright=pow(edge,2.46);
     float rim=exp(-24.*abs(facing-.212));
     float second=exp(-37.*abs(facing-.458));
     float t=culture.x+type.y;
     // Two different scales of mottling move slowly over the membrane.
     vec2 uv=pole.xy+.421*pole.z+vec2(.014,-.021)*t;
     vec4 m=texture2D(grain,.68*uv);
     vec4 b=texture2D(grain,uv*1.92+.12*m.ar);
     float granule=smoothstep(.63,.914,b.g);
     float pattern=.82*m.r+.35*b.r;
     float groove=0.;
     if(type.x<.5){
       float angle=atan(pole.z,pole.y);
       float ribs=sin(pole.x*91.+3.*angle+2.2*sin(pole.x*7.+t));
       groove=.119*pow(.5+.5*ribs,3.);
     }
     float shine=pow(max(0.,dot(R,normalize(vec3(-.563,.74,.27)))),54.);
     shine+=.36*pow(max(0.,dot(R,normalize(vec3(.811,-.36,.47)))),41.);
     float bar=exp(-43.*abs(R.y-.67))*smoothstep(-.1,.56,R.z);
     float wave=flashAt(P);
     vec3 dyeColor=mix(shell,vec3(.842,1.,.661),wave*.462);
     vec3 c=dyeColor*(.29+.51*pattern+.44*edge+groove+.357*granule);
     c+=dyeColor*(.51*second+1.1*bright+.764*rim+.385*wave);
     c+=vec3(.76,.932,1.)*(1.32*shine+.69*bar+.36*rim+.164*second+.35*bright);
     float a=.238+.155*pattern+.404*bright+.33*rim+.15*second+.59*shine+.26*bar+.089*granule+groove;
     a=min(.992,a+.196*wave)*aperture(P)*smoothstep(4.,14.,length(eye-P));
     gl_FragColor=vec4(attenuate(c,P),a);
   }
 `,
 options:{...gauze,side:T.FrontSide}
};

// Two unconnected halves meeting at the equator, with equal angular spacing
// around their common axis. See skin() for the hourglass animation.
export function envelope(n=34,around=52){
 if(Shape.tile){n=Math.ceil(n*.66);around=Math.ceil(around*.66)}
 const pos=[],idx=[];
 for(const side of [-1,1]){
   for(let i=0;i<=n;i++){
     const a=.5*PI*i/n,x=side*(i?sin(a):.000001),r=cos(a);
     for(let j=0;j<around;j++){
       const t=TAU*j/around,k=pos.length/3,l=j===around-1?k+1-around:k+1;
       pos.push(x,r*cos(t),r*sin(t));
       if(i){
         if(side>0)idx.push(k-around,l-around,k,k,l-around,l);
         else idx.push(k-around,k,l-around,k,l,l-around);
       }
     }
   }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setIndex(idx);
 return g;
}

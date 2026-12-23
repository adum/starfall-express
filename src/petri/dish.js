import {T,v,TAU,sin,cos} from '../math.js';
import {Shape} from '../shape.js';
import {dishCenter,radius,bottom,lip,dropX,dropZ,splash} from './line.js';
import {axisX,axisZ} from './scope.js';
import {optics,stageSky} from './light.js';

const plateVS=`
 varying vec3 P;
 void main(){
   vec4 q=modelMatrix*vec4(position,1.);
   P=q.xyz;
   gl_Position=projectionMatrix*viewMatrix*q;
 }
`;
const stage=`
 const vec2 center=vec2(0.,${dishCenter}.);
 const float radius=${radius}.;
 varying vec3 P;
 float ring(float d,float w){return 1.-smoothstep(w*.44,w+fwidth(d),abs(d));}
 // Interlaced caustics on the bed of the dish.
 vec3 medium(vec2 uv){
   float t=culture.x*.043;
   vec4 n=texture2D(grain,uv*.0041+vec2(t*.059,.12));
   vec4 m=texture2D(grain,uv*.012+.103*n.ar+vec2(.04,-.087*t));
   vec4 b=texture2D(grain,uv*.028+m.ra*.042);
   vec4 speck=texture2D(grain,uv*.088);
   float h=.59*n.r+.27*m.a+.14*b.r;
   float network=exp(-49.*abs(.23*n.a+.51*m.r+.26*b.a-.486));
   float flare=smoothstep(.33,.774,h);
   vec3 tint=mix(vec3(.014,.157,.182),vec3(.195,.054,.215),culture.z);
   vec3 c=deep*(.41+.38*m.a)+tint*(.2+1.13*flare);
   c+=tint*(.127*network+.235*abs(speck.r-.4)+.21*b.a);
   // Rings of minute spots embedded beneath the clear surface.
   vec2 g=uv*.117+vec2(n.r,m.a)*.34;
   vec4 hsh=texelFetch(grain,ivec2(mod(floor(g),256.)),0);
   float r=length((fract(g)-.5)+(hsh.ra-.5)*.51);
   float size=.021+.169*hsh.b;
   float disk=ring(r-size,.021)+.41*(1.-smoothstep(.31*size,size,r));
   c+=mix(foam,shallows,hsh.g)*smoothstep(.16,.83,hsh.a)*disk*.202;
   c+=shallows*pow(speck.g,12.)*.36;
   return c;
 }
`;
export const agar={
 vs:plateVS,
 fs:stage+stageSky+optics+`
   void main(){
     vec2 p=P.xz-center;
     float r=length(p),edge=r-radius;
     float plane=1.-smoothstep(0.,2.,edge);
     vec3 c=medium(p);
     vec3 glow=mix(vec3(.09,.95,.88),vec3(.62,.4,1.),culture.z);
     float field=exp(-.000147*dot(p,p));
     c+=field*glow*.117;
     vec2 point=P.xz-vec2(${axisX}.,${axisZ}.);
     float focus=length(point);
     c+=sun*(.156*ring(focus-23.,1.4)+.083*ring(focus-27.,.91));
     c+=foam*.376*(1.-smoothstep(1.,35.,focus));
     c+=.14*sun*exp(-.00038*dot(point,point));
     c+=glow*(.22*exp(-.089*abs(edge))+.32*ring(edge+3.,.33));
     float angle=atan(p.x,p.y);
     float vernier=abs(fract(angle*57.29578)-.5);
     float scale=(1.-smoothstep(.092,.19,vernier))*ring(edge+7.,2.);
     c+=.46*sun*scale;
     vec3 desk=zenith*.49+.08*sky+vec3(.033,.09,.145)*texture2D(grain,P.xz*.0027).a;
     desk+=glow*(.142*exp(-.039*abs(edge))+.098*ring(edge-7.,1.2));
     desk+=.087*sun*exp(-.009*abs(p.x+32.)-.002*abs(p.y));
     vec2 bench=P.xz;
     float shadow=exp(-dot(bench+vec2(315.,47.),bench+vec2(315.,47.))*.000192);
     float green=exp(-dot(bench+vec2(235.,-27.),bench+vec2(235.,-27.))*.000526);
     desk+=vec3(.41,.19,.061)*shadow+vec3(.029,.32,.281)*green;
     float contact=smoothstep(63.,71.,length(bench+vec2(319.,48.)));
     contact*=smoothstep(31.,39.,length(bench+vec2(237.,-26.)));
     vec2 rack=abs(bench+vec2(241.,679.));
     contact*=.37+.63*smoothstep(32.,75.,length(max(vec2(0.),rack-vec2(153.,23.))));
     desk*=.329+.671*contact;
     desk+=.024*vec3(.36,.718,1.)*texture2D(grain,bench*vec2(.003,.037)).r;
     c=mix(desk,c,plane);
     c+=flashAt(P)*.18*foam*plane;
     vec3 base=fogged(c,P);
     if(r>477.){
       vec3 direction=normalize(P-eye);
       vec3 lab=labSky(direction);
       if(stratus>0.)lab=mix(lab,reentryCloud(direction),stratus);
       base=mix(base,lab,smoothstep(477.,763.,r)*(1.-high));
     }
     gl_FragColor=vec4(base,1.);
   }
 `
};

export const glass={
 vs:`
   varying vec3 N,P;
   varying float height;
   void main(){
     vec4 p=modelMatrix*vec4(position,1.);
     P=p.xyz;N=normal;height=position.y;
     gl_Position=projectionMatrix*viewMatrix*p;
   }
 `,
 fs:`
   varying vec3 N,P;
   varying float height;
   void main(){
     vec3 E=normalize(eye-P);
     vec3 n=normalize(N);
     float rim=pow(1.-abs(dot(E,n)),2.4);
     vec3 r=reflect(-E,n);
     float bar=1.-smoothstep(.034,.073,abs(r.y-.075));
     bar+=.73*exp(-36.*abs(r.x+.66))+.48*exp(-47.*abs(r.x-.32));
     float edge=exp(-abs(height-${lip-1}.)*.51)+exp(-abs(height+11.)*.43);
     float meniscus=exp(-abs(height-18.3)*1.3);
     float stripe=pow(max(0.,cos(atan(r.x,r.z)*13.)),19.);
     vec3 c=mix(sky,shallows,.28+.23*stripe);
     c+=sun*(.376*bar+.51*edge+.84*rim+.15*stripe+.29*meniscus);
     float alpha=.18+.23*rim+.12*bar+.297*edge+.2*meniscus+.096*stripe;
     float d=length(eye-P);
     c=mix(c,horizon,.49*smoothstep(48.,228.,d));
     gl_FragColor=vec4(c,min(.97,alpha)*(1.-high)*(1.-stratus));
   }
 `,
 options:{transparent:true,depthWrite:false,forceSinglePass:true}
};

export const film={
 vs:plateVS,
 fs:stage+`
   void main(){
     vec2 uv=P.xz;
     float d=length(eye-P);
     float t=culture.x;
     float edge=length(uv-center)-radius;
     if(edge>-.25)discard;
     vec4 n=texture2D(grain,uv*.0061+.009*t);
     vec4 m=texture2D(grain,uv*.016+.15*n.ar-t*.009);
     vec3 N=normalize(vec3(.069*(m.a-.5),1.,.059*(n.a+m.r-1.)));
     vec3 E=normalize(eye-P),r=reflect(-E,N);
     float fres=pow(1.-abs(dot(E,N)),3.);
     float light=exp(-.002*abs(uv.x+38.)-.242*abs(uv.y+135.));
     float ripple=exp(-58.*abs(m.r*.773+n.r*.227-.53));
     float ref=pow(max(0.,dot(r,normalize(vec3(-.323,.33,-1.)))),176.);
     vec3 c=mix(haze,shallows,.32+.29*m.r)+sun*(ref+.11*ripple+.28*light);
     float time=t-${splash};
     float dr=length(uv-vec2(${dropX}.,${dropZ}.))-38.*time;
     float waves=ring(dr,2.3)+.79*ring(dr+8.,1.4)+.32*ring(dr+14.,1.1);
     waves*=smoothstep(0.,.237,time)*(1.-smoothstep(1.47,3.51,time));
     c+=mix(vec3(1.,.515,.211),foam,culture.z)*waves*.916;
     float a=(.122+.18*fres+.143*ref+.046*ripple+.4*waves)*smoothstep(0.,13.,d);
     a*=smoothstep(0.,3.,abs(eye.y-18.3))*(1.-stratus)*(1.-high);
     gl_FragColor=vec4(c,a);
   }
 `,
 options:{transparent:true,depthWrite:false,forceSinglePass:true}
};

function glassWall(){
 const b=new Shape();
 const profile=[[.2,-14],[1.3,-13.4],[1.7,-11.9],[1.7,24.65],[1.43,25.52],[.81,lip],
   [.12,lip],[-.58,25.83],[-1.27,24.874],[-1.31,20],[-1.31,18.7],[-2.84,18.25],[-1.31,17.93],[-1.31,-9],[-3.6,-12]];
 const segments=Shape.tile?160:304;
 for(let i=1;i<profile.length;i++){
   const [r,y]=profile[i-1],[R,Y]=profile[i];
   for(let j=0;j<=segments;j++){
     const t=j*TAU/segments,x=sin(t),z=cos(t);
     const n=v(x*(Y-y),r-R,z*(Y-y)).normalize();
     const k=b.vert(v((radius+r)*x,y,dishCenter+(radius+r)*z),n,0);
     b.vert(v((radius+R)*x,Y,dishCenter+(radius+R)*z),n,0);
     if(j)b.idx.push(k-2,k,k+1,k-2,k+1,k-1);
   }
 }
 return b;
}

export function slide(land){
 const {agar,glass,film}=land.view.dishFX;
 const horizontal=(mat,size,y,layer)=>{
   const plate=new T.Mesh(new T.PlaneGeometry(size,size),mat);
   plate.position.set(0,y,dishCenter);
   plate.rotation.x=-Math.PI*.5;
   plate.renderOrder=layer;
   land.atmos.add(plate);
 };
 horizontal(agar,1580,bottom,0);
 const wall=glassWall().mesh(glass,land.atmos);
 wall.renderOrder=-3;
 horizontal(film,2*radius,18.3,-2);
}

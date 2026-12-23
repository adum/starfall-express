import {T,rng,cos,sin,TAU,sqrt,PI,v} from '../math.js';
import {Shape} from '../shape.js';
import {optics} from './light.js';
import {stains,gauze,spherePoint} from './specimens.js';
import {morph} from './membrane.js';

// The granules have actual positions inside the cell. A small camera-facing
// patch reconstructs each curved surface in the fragment shader.
export const cytoplasm={
 instanced:true,
 vs:morph+stains+`
   varying vec3 P,pigment;
   varying vec2 disk;
   varying float mode;
   void main(){
     float u=culture.x+specimen.z;
     float scale=normal.x;
     float side=sign(position.x);
     mode=normal.y;
     vec3 center=position;
     if(specimen.x>3.5){
       // The nuclei divide before the waist closes. Keep inclusions in
       // their own half as the membrane contracts.
       float stage=specimen.w;
       float drift=smoothstep(.0,.84,stage);
       float sep=max(0.,stage-1.);
       center.x=mix(center.x,.794*(side+center.x)-.326*side,drift)+side*sep;
       center.yz*=1.-.21*drift;
       if(mode<.5){
         center.x=side*(.001+.76*drift+sep);
         scale*=1.-.209*drift;
       }
     }else{
       float r=length(position);
       center=mix(vec3(0.),skin(normalize(position)),r);
     }
     center.y+=.024*sin(2.1*u+normal.z);
     center.z+=.029*sin(.86*u+normal.z*2.);
     vec3 stain=dye(specimen.y),core=coreDye(specimen.y);
     pigment=mode<.5?core:mode<1.5?mix(stain,vec3(.85,.99,1.),.36):
         mode<2.5?mix(dye(4.),core,.42):mode<3.5?stain:core;
     P=(instanceMatrix*vec4(center,1.)).xyz;
     vec4 q=viewMatrix*vec4(P,1.);
     q.xy+=uv*scale*length(instanceMatrix[0].xyz);
     disk=uv;
     gl_Position=projectionMatrix*q;
   }
 `,
 fs:optics+`
   varying vec3 P,pigment;
   varying vec2 disk;
   varying float mode;
   void main(){
     float d2=dot(disk,disk);
     if(d2>1.)discard;
     float z=sqrt(max(0.,1.-d2));
     vec3 n=vec3(disk,z);
     float edge=1.-z;
     float rim=exp(-17.*abs(z-.36));
     float light=dot(n,vec3(-.49,.56,.67));
     float gleam=pow(max(0.,dot(n,vec3(-.415,.485,.769))),44.);
     float a=.976;
     vec3 c=pigment*(.58+.38*light+.63*edge+.55*rim)+.76*gleam;
     if(mode<.5){
       vec2 q=disk*.49+vec2(.041,.017)*culture.x+.014*P.xy;
       vec4 m=texture2D(grain,q);
       vec4 b=texture2D(grain,2.91*q+.24*m.ra);
       float knot=1.-smoothstep(.174,.249,length(disk-vec2(.231,-.166)));
       float belt=sin(culture.x+.57*P.z+.21*P.y)*.09;
       float wrap=sin(16.*disk.y+5.22*cos(disk.x*5.+m.r+2.*belt)+2.6*m.a);
       float curl=smoothstep(.57,.964,wrap)*smoothstep(.246,.69,z);
       float pulse=.62+.35*sin(2.66*culture.x+P.z*.17);
       float strand=exp(-47.*abs(m.r+.21*b.a-.62));
       vec3 stain=mix(.565*pigment,vec3(.404,.025,.219),.47);
       float f=.114+.422*light+.247*edge+.326*m.a+.173*b.g+.21*strand+.441*rim;
       c=mix(stain,pigment,f)+.181*pigment*curl+.087*b.b;
       c+=vec3(1.,.72,.42)*(.288*rim+.94*knot*pulse+.212*strand+.12*curl)+.8*gleam;
     }else if(mode<1.5){
       a=.23+.63*edge+.29*rim+.49*gleam;
       c+=.24*vec3(.38,.8,.98);
     }else{
       c+=pigment*(.43+.26*z);
     }
     float wave=flashAt(P);
     c=mix(c,c*1.184+vec3(.202,.376,.183),wave);
     a*=1.-smoothstep(.86,1.,d2);
     gl_FragColor=vec4(attenuate(c,P),min(1.,a)*aperture(P)*smoothstep(6.,15.,length(eye-P)));
   }
 `,
 options:gauze
};

export function inclusions(kind,small=false){
 const rand=rng(kind*28574+8590),pos=[],info=[],uv=[],idx=[];
 function granule(p,r,mode){
   const k=pos.length/3,phase=rand(0,TAU);
   for(let i=0;i<4;i++){
     pos.push(p.x,p.y,p.z);
     info.push(r,mode,phase);
   }
   uv.push(-1,-1,1,-1,1,1,-1,1);
   idx.push(k,k+1,k+2,k,k+2,k+3);
 }
 if(kind===2){
   // A sphere of minute green beads, with smaller colonies suspended inside.
   const count=small?68:Shape.tile?148:329;
   for(let i=0;i<count;i++){
     const h=1-2*(i+.5)/count,a=i*PI*(3-sqrt(5)),r=sqrt(1-h*h);
     granule(v(r*cos(a),h,r*sin(a)).multiplyScalar(.971),rand(.022,.051),3);
   }
   for(const p of [v(-.37,.36,-.3),v(.39,.2,.33),v(.08,-.52,-.23),v(-.38,-.12,.22)]){
     const k=rand(.115,.222);
     granule(p,k,1);
     if(!small)for(let j=0;j<16;j++)granule(spherePoint(rand,k*.83).add(p),.032,j%3?3:2);
   }
 }else{
   const thickness=kind===3?.64:kind===0?.859:1;
   for(let j=0;j<(small?12:Shape.tile?37:86);j++){
     granule(spherePoint(rand,rand(.27,.911)),rand(.011,.041)*thickness,rand.pick([2,3,3,4,1]));
   }
   for(let j=0;j<(small?4:10);j++){
     granule(spherePoint(rand,rand(.42,.755)),rand(.069,.18)*thickness,1);
   }
   if(!small){
     // Folded strings of warm granules curled around the nucleus.
     for(let i=0;i<5;i++){
       const p=spherePoint(rand,rand(.49,.7)),a=rand(0,TAU);
       for(let j=0;j<=12;j++){
         const q=(j-6)/6,h=.054*cos(q*3.8),r=.18*q;
         const x=p.x+r*cos(a)+h*sin(a),y=p.y+r*sin(a)-h*cos(a);
         if(kind!==4||x*p.x>0)granule(v(x,y,p.z),(.032+.012*cos(q*2))*thickness,2);
       }
     }
   }
   if(kind===4)for(const side of [-1,1])granule(v(side*.01),.34,0);
   else if(kind===3){
     for(let j=-1;j<2;j++)granule(v(.41*j+.014,.1,.02),.165,j?4:0);
   }else{
     granule(v(-.112,.067,.043),.289*thickness,0);
     granule(v(.261,-.14,.13),.123*thickness,4);
   }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('normal',new T.Float32BufferAttribute(info,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(idx);
 return g;
}

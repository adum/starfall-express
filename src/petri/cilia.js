import {T,rng,cos,sin,TAU,sqrt} from '../math.js';
import {Shape} from '../shape.js';
import {optics} from './light.js';
import {stains,gauze} from './specimens.js';
import {morph} from './membrane.js';

// Ribbons have a real three-dimensional spine. Both margins are expanded
// perpendicular to the projected tangent so even the finest hairs catch light.
export const cilia={
 instanced:true,
 vs:morph+stains+`
   varying vec3 P,strong;
   varying vec2 along;
   vec3 stroke(vec3 root,float f){
     float t=culture.x,angle=normal.x;
     float phi=specimen.z+angle;
     if(specimen.x>2.5){
       float w=10.9*f-5.*t+phi;
       vec2 q=vec2(cos(w),sin(w));
       vec2 axis=vec2(sin(angle),cos(angle));
       float h=f*(normal.y-.24*cos(t+phi));
       return root+vec3(-h,f*(.32*axis+q*.27+vec2(.46*sin(6.4*f-3.*t),.49*cos(4.61*f-t))));
     }
     float beat=sin(t*12.-position.x*12.+angle*2.);
     vec3 tip=position;
     tip.x-=.51+.46*beat;
     tip.yz+=vec2(position.z,-position.y)*(.38*beat);
     return root+normal.y*f*(tip+.46*vec3(beat*f,sin(phi+t*5.)*f,0.));
   }
   void main(){
     vec3 root=skin(position);
     float u=uv.y;
     P=(instanceMatrix*vec4(stroke(root,u),1.)).xyz;
     vec3 t=mat3(instanceMatrix)*(stroke(root,u+.01)-stroke(root,u-.01));
     vec4 p=viewMatrix*vec4(P,1.);
     vec3 aim=mat3(viewMatrix)*t;
     vec2 side=normalize(vec2(-aim.y,aim.x)+vec2(.000001));
     float width=normal.z*length(instanceMatrix[0].xyz)*(1.-.67*u);
     p.xy+=side*uv.x*max(width,-p.z*.00044);
     along=uv;
     strong=mix(dye(specimen.y),vec3(.901,.965,1.),.23+.34*u);
     gl_Position=projectionMatrix*p;
   }
 `,
 fs:optics+`
   varying vec3 P,strong;
   varying vec2 along;
   void main(){
     float wave=flashAt(P);
     float a=(1.-.66*abs(along.x))*(.88-.265*along.y);
     vec3 c=strong*(1.13+.49*wave)+.12*along.y;
     gl_FragColor=vec4(attenuate(c,P),a*aperture(P)*smoothstep(6.,14.,length(eye-P)));
   }
 `,
 options:gauze
};

export function hairs(rod,small){
 const rand=rng(rod?81763:18894),pos=[],info=[],uv=[],idx=[];
 function hair(x,angle,h,length,width,steps){
   const y=cos(angle)*h,z=sin(angle)*h;
   for(let j=0;j<=steps;j++){
     const k=pos.length/3;
     for(const side of [-1,1]){
       pos.push(x,y,z);
       info.push(angle,length,width);
       uv.push(side,j/steps);
     }
     if(j)idx.push(k-2,k-1,k,k,k-1,k+1);
   }
 }
 if(rod){
   const n=small?2:6;
   for(let i=0;i<n;i++){
     const h=.112*sqrt(i);
     hair(-sqrt(1-h*h),TAU*i/n,h,rand(1.51,3.46),small?.049:.032,small?18:32);
   }
 }else{
   const rows=small?8:Shape.tile?14:23;
   for(let i=0;i<rows;i++){
     const x0=1-2*(i+.5)/rows;
     const m=Math.ceil((small?8:Shape.tile?12:18)*sqrt(1-x0*x0));
     for(let j=0;j<m;j++){
       const x=x0+rand(-.3,.3)/rows;
       hair(x,TAU*(j+.38*i)/m,sqrt(1-x*x),rand(.111,.197),small?.017:.0084,small?2:4);
     }
   }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('normal',new T.Float32BufferAttribute(info,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(idx);
 return g;
}

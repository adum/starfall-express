import {T,v,axisY,sin,cos} from '../math.js';
import {Shape} from '../shape.js';
import {ink} from './kit.js';

// One transparent pass on the wood and rugs. Lay the reflected colours
// of the low windows down first, then the softer occlusion under objects.
export function pools(land){
 const b=new Shape(),uv=[];
 function patch(p,angle,w,d,strength,color){
   const m=cos(angle),n=sin(angle);
   const at=(x,z)=>v(p.x+m*x+n*z,p.y,p.z+m*z-n*x);
   b.quad(at(-w,-d),at(-w,d),at(w,d),at(w,-d),color,strength,axisY);
   uv.push(-1,-1,-1,1,1,1,1,-1);
 }
 land.shade=(p,angle,w,d,opacity=.51)=>patch(p,angle,w,d,opacity,ink);
 land.glassLight=(p,angle,color)=>patch(p,angle,4.312,7.962,-.371,color);
 return ()=>{
   const g=b.geometry();
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   const mesh=new T.Mesh(g,land.view.libraryFX.pools);
   mesh.layers.set(1);
   mesh.renderOrder=-1;
   land.ground.add(mesh);
 };
}

export const poolsV=`
 attribute vec4 ink;
 varying vec2 st;
 varying vec4 dye;
 uniform vec3 eye;
 void main(){
   st=uv;
   dye=vec4(ink.rgb,(ink.a*2.-1.)*(1.-smoothstep(41.,87.,distance(eye,position))));
   gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
 }
`;
export const poolsF=`
 varying vec2 st;
 varying vec4 dye;
 uniform vec4 folio;
 void main(){
   float r=length(st);
   float a=dye.a;
   vec3 color=dye.rgb;
   if(a<0.){
     float spoke=cos(12.*atan(st.y,st.x));
     float rim=abs(r-.721);
     float petal=abs(r-.438-.18*spoke);
     vec3 cool=vec3(.12,.76,1.);
     vec3 warm=vec3(1.,.585,.143);
     vec3 glass=mix(cool,warm,smoothstep(.42,.65,r+.092*spoke));
     color=mix(color,glass,.738);
     color=mix(color,color.bgr,folio.w*.701);
     a=-a*(.38+.44*exp(-64.*petal*petal)+.58*exp(-344.*rim*rim));
     a*=1.-smoothstep(.741,1.,r);
   }else a*=1.-smoothstep(.186,.991,r);
   gl_FragColor=vec4(color,a);
 }
`;

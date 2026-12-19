import {T,ceil,sin,PI,floor,hash} from '../../math.js';
import {ahead} from '../kit.js';
import {both} from '../form.js';
import {frame} from '../map.js';

// The two rails are drawn in front of the engine then unspool behind the
// tail car. The soft flanges are wider than the thin white-hot running face.
export const threadV=`
 attribute vec3 ribbon;
 varying vec3 path;
 void main(){
   path=ribbon;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }
`;
export const threadF=`
 uniform vec2 span;
 varying vec3 path;
 void main(){
   float behind=span.y-path.x;
   float crest=smoothstep(0.,18.,path.x-span.x)*(1.-smoothstep(0.,29.,-behind));
   float r=abs(path.y);
   float dash=pow(.5+.5*cos(path.x*2.471+path.z),7.);
   float speed=pow(.5+.5*cos(path.x*.49+behind*.71+path.z*1.58),8.);
   float edge=1.-smoothstep(.142,.165,r);
   float line=exp(-8.41*abs(r-.532));
   float haze=exp(-4.63*r);
   vec3 filament=mix(vec3(1.,.265,.051),vec3(1.,.851,.227),.5+.5*path.z);
   vec3 white=vec3(1.,.993,.869);
   vec3 c=mix(filament,white,edge*.792+.39*haze+.193*speed);
   float fade=.95*edge+.79*haze+(.36+.483*speed+.397*dash)*line;
   gl_FragColor=vec4(c,crest*fade*(1.-smoothstep(.78,.999,r)));
 }
`;

export function lightRails({land,services,motion,effects}){
 const train=services.find(q=>q.id==='kite');
 const {pitch,cars,lead,line}=train;
 const range=pitch*(cars-1)+lead;
 const points=[],ribbon=[],idx=[];
 const segments=ceil(line.length*1.75);
 for(const side of both){
   for(let i=0;i<=segments;i++){
     const s=i*line.length/segments;
     const {xyz}=frame(line,s);
     for(let j=0;j<2;j++){
       const k=points.length/3;
       for(const r of both){
         const x=side*1.56+(j?0:r*.812);
         xyz(x,j?r*.812:0).toArray(points,points.length);
         ribbon.push(s,r,side);
       }
       if(i)idx.push(k-4,k-3,k,k,k-3,k+1);
     }
   }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));
 g.setAttribute('ribbon',new T.Float32BufferAttribute(ribbon,3));
 g.setIndex(idx);
 const mat=land.view.junctionFX.thread;
 const mesh=new T.Mesh(g,mat);
 mesh.renderOrder=11;mesh.layers.set(1);
 land.atmos.add(mesh);
 motion.push(({age:t})=>{
   const nose=train.position(t);
   mat.uniforms.span.value.set(nose-range-25,nose+11);
   mesh.visible=nose>-40&&nose<line.length+range+25;
 });
 // Fixed seeds in rail space keep the released sparks attached to the
 // same places when the viewer jumps, changes size or replays the ride.
 effects.push(({age:t},light)=>{
   if(!mesh.visible)return;
   const last=train.position(t)-range;
   if(last<0)return;
   const end=floor(last/.58);
   for(let i=end-74;i<=end;i++){
     const s=i*.58;
     if(s<0||s>line.length)continue;
     const u=(last-s)/43,side=i%2?1:-1;
     const p=frame(line,s).xyz(side*(1.56+u*(1+hash(i,81)*3)),u*(hash(i,993)*6.45-1.2));
     if(ahead(land.view.camera,p)<5)continue;
     const size=.43+.87*hash(i,581);
     light.add(p,size,size,i%3?0xff9236:0xffe88e,.78*sin(u*PI),.52);
   }
 });
}

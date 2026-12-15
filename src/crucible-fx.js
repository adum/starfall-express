import {T,v,rng,sin,cos,TAU,smooth,mod,fract,min,sqrt,abs,clamp,windowed} from './math.js';
import {atmosphere} from './weather.js';
import {material} from './render.js';
import {inMill} from './works-road.js';

const vertex=`
 attribute vec4 ink;
 varying vec3 P,N;
 varying vec4 hue;
 void main(){
   P=(modelMatrix*vec4(position,1.)).xyz;
   N=normalize(mat3(modelMatrix)*normal);hue=ink;
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`;
const metal=`
 ${atmosphere}
 varying vec3 P,N;varying vec4 hue;
 void main(){
   float down=step(.73,hue.g);
   float t=mill.x;
   vec2 u=vec2(P.x*.79+P.z*.63,P.y-.9*P.x+.48*P.z);
   u=mix(vec2(P.x+.52*P.y,P.z),vec2(P.x*.53+P.z*.89,P.y*.35),down);
   vec2 scroll=mix(vec2(t*.013,-t*.144),vec2(.013*t,.68*t),down);
   vec4 warp=texture2D(grain,u*.064+scroll*.41);
   vec2 p=u*.137+scroll+.142*warp.ar;
   vec4 rough=texture2D(grain,p);
   vec4 flow=texture2D(grain,p*1.236+.048*rough.ra+vec2(.096*t,-.041*t));
   float lace=abs(.67*flow.a+.33*rough.r-.509);
   float f=.34*rough.r+.35*flow.r+.28*warp.a+.24*(1.-smoothstep(.009,.078,lace));
   float fres=1.-abs(dot(normalize(N),normalize(eye-P)));
   f+=.21*down+.127*fres-.20*(1.-hue.r);
   vec3 c=mix(vec3(.51,.026,.007),vec3(1.,.18,.004),smoothstep(.19,.461,f));
   c=mix(c,vec3(1.,.694,.034),smoothstep(.416,.805,f));
   c=mix(c,vec3(1.,.995,.647),smoothstep(.72,.951,f));
   float white=smoothstep(.795,.955,f);
   c+=vec3(.252,.171,.089)*white;
   gl_FragColor=vec4(fogged(c,P),1.);
 }
`;
const brick=`
 ${atmosphere}
 varying vec3 P,N;varying vec4 hue;
 void main(){
   vec2 uv=vec2((abs(N.x)>.68?P.z:P.x)*.731,P.y*1.87);
   uv.x+=.5*mod(floor(uv.y),2.);
   vec2 tile=floor(uv);
   vec2 st=fract(uv);
   vec2 d=min(st,1.-st);
   vec2 edge=smoothstep(vec2(.022,.044)-min(vec2(.02),fwidth(uv)),vec2(.042,.081)+fwidth(uv),d);
   float r=fract(52.982*fract(dot(tile,vec2(.06711056,.00583715))));
   float mortar=(1.-edge.x*edge.y)*(1.-smoothstep(.4,1.257,fwidth(uv.y)));
   float haze=texture2D(grain,uv*vec2(.018,.012)).r;
   vec3 rust=mix(hue.rgb*vec3(.39,.468,.57),hue.rgb*vec3(.819,.555,.395),r)*(.668+.668*haze);
   vec3 c=mix(rust,vec3(.087,.097,.124),mortar*.695);
   c+=vec3(.073,.087,.133)*smoothstep(8.,34.,P.y);
   c+=vec3(.171,.044,.012)*(1.-smoothstep(-9.,14.,P.y));
   gl_FragColor=vec4(fogged(c,P),1.);
 }
`;
const beams=`
 ${atmosphere}
 varying vec3 P,N;varying vec4 hue;
 void main(){
   vec2 ray=vec2(P.z,P.x*.74+P.y*.66);
   vec4 n=texture2D(grain,ray*.043+mill.x*.0028);
   float band=pow(.5+.5*sin(ray.x*3.5+.35*n.r),2.);
   float t=clamp((hue.a*255.-128.)/127.,0.,1.);
   float alpha=t*(.38+.63*n.a)*(.682+.366*band);
   alpha*=smoothstep(3.,18.,length(eye-P))*(1.-smoothstep(69.,184.,length(eye-P)));
   gl_FragColor=vec4(hue.rgb,alpha);
 }
`;
const sparkVS=`
 attribute vec4 dye;
 varying vec4 c;
 void main(){
   c=dye;
   gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
 }
`;
const sparkFS=`
 varying vec4 c;
 void main(){gl_FragColor=c;}
`;
export const pool=0xff4f00,stream=0xfffa00;
export function prepare(land){
 const view=land.view,u=view.u;
 if(!view.worksFX){
   const add={blending:T.AdditiveBlending,transparent:true,depthWrite:false,forceSinglePass:true};
   view.worksFX={
     heat:material(u,vertex,metal),brick:material(u,vertex,brick),
     shafts:material(u,vertex,beams,add),flecks:material(u,sparkVS,sparkFS,add)
   };
 }
 view.compileWorks();
 land.fx=view.worksFX;
 land.kilns=[];land.jets=[];land.vapors=[];land.highlights=[];
 land.updaters.push(({age:t,s,wave})=>{
   u.mill.value.set(t,s,inMill(t),wave);
   land.kilns.length=0;land.jets.length=0;land.highlights.length=0;
 });
}
// A single streaming mesh holds the trails. Use both ends of the ballistic
// path so even the finest hot scale follows a parabola and falls to the floor.
class Flecks{
 constructor(land){
   let capacity=this.capacity=land.view.tile?1120:3250;
   const g=new T.BufferGeometry(),idx=[];
   for(let i=0;i<capacity;i++){
     let n=i*4;idx.push(n,n+1,n+2,n,n+2,n+3);
   }
   this.xyz=new T.BufferAttribute(new Float32Array(12*capacity),3).setUsage(T.DynamicDrawUsage);
   this.tint=new T.BufferAttribute(new Float32Array(16*capacity),4).setUsage(T.DynamicDrawUsage);
   g.setAttribute('position',this.xyz);g.setAttribute('dye',this.tint);g.setIndex(idx);
   this.mesh=new T.Mesh(g,land.fx.flecks);this.mesh.frustumCulled=false;this.mesh.renderOrder=26;
   land.atmos.add(this.mesh);
   this.eye=land.view.camera.position;
 }
 add(x,y,z,dx,dy,dz,w,bright,life=0,blue=0){
   if(bright<.016||this.n>=this.capacity)return;
   const ox=this.eye.x-x,oy=this.eye.y-y,oz=this.eye.z-z;
   const a=dy*oz-dz*oy,b=dz*ox-dx*oz,c=dx*oy-dy*ox;
   const k=w/(sqrt(a*a+b*b+c*c)||.1),i=4*this.n++;
   const X=a*k,Y=b*k,Z=c*k;
   this.xyz.setXYZ(i,x+X,y+Y,z+Z);this.xyz.setXYZ(i+1,x-X,y-Y,z-Z);
   this.xyz.setXYZ(i+2,x-dx-X*.224,y-dy-Y*.224,z-dz-Z*.224);
   this.xyz.setXYZ(i+3,x-dx+X*.224,y-dy+Y*.224,z-dz+Z*.224);
   let red=1.44,green=1.016-.836*life,bl=.396*(1-life)**2;
   if(blue){red=.271;green=.797;bl=1.571}
   this.tint.setXYZW(i,red,green,bl,bright);
   this.tint.setXYZW(i+1,red,green,bl,bright);
   this.tint.setXYZW(i+2,red,green*.499,bl*.12,bright*.211);
   this.tint.setXYZW(i+3,red,green*.499,bl*.12,bright*.211);
 }
 draw(){
   let count=this.n,geo=this.mesh.geometry;
   geo.setDrawRange(0,6*count);this.mesh.visible=!!count;
   for(let a of [this.xyz,this.tint]){
     a.clearUpdateRanges();a.addUpdateRange(0,count*a.itemSize*4);a.needsUpdate=true;
   }
 }
}
export function heat(land,p,strength,size=6.2,warm=0xff6114){
 if(strength<=.001)return;
 land.kilns.push({p,strength,cost:p.distanceToSquared(land.view.camera.position)/(1+strength)});
 land.highlights.push([p,size,size,warm,strength*.713,0]);
}
export function blast(land,p,age,k=1,n=280){
 if(age>=0&&age<1.24)land.jets.push({p,age,k,n});
}
export function fizz(land,p,k=1,n=124){
 if(k>0)land.jets.push({p,age:-1,k,n});
}
export function ignition(land){
 const r=rng(433001+land.seed),g=new Flecks(land);
 const grains=Array.from({length:604},()=>{
   const a=r(0,TAU);
   return {x:cos(a),z:sin(a),d:r(2,18),v:r(2,19.4),f:r(),spin:r(.784,1.866),w:r(.014,.077),delay:r(0,.072),trail:r(.009,.068)};
 });
 const rising=Array.from({length:land.view.tile?163:591},()=>[r(-31,31),r(),r(0,117),r(.023,.085),r(.062,.184)]);
 const u=land.view.u;
 land.updaters.push(({s,age:t,high})=>{
   land.kilns.sort((a,b)=>a.cost-b.cost);
   for(let i=0;i<4;i++){
     const q=land.kilns[i],l=u.kilns.value[i];
     if(q)l.set(q.p.x,q.p.y,q.p.z,q.strength);else l.set(0,-42,0,0);
   }
   g.n=0;
   const fade=windowed(-4.249,-2.58,23.619,26.652,t)*(1-high);
   if(fade>.001){
     for(let {p,age,k,n} of land.jets){
       const front=age<0;
       const dist=land.view.camera.position.distanceTo(p);
       const power=fade*(1-smooth(77,138,dist));
       if(power<.025)continue;
       const count=min(n,grains.length)*(land.view.tile?.5:1);
       for(let i=0;i<count;i++){
         const {x,z,d,v,f,spin,w,delay,trail}=grains[i];
         let time=front?fract(t*spin+f)/spin:age-delay;
         if(time<0)continue;
         const up=v*k,spread=d*k*(front?.532:1),lift=up*time-16*time*time;
         if(lift<-.23)continue;
         let width=(w+.00039*dist)*min(k,1.21);
         const length=trail*(front?.85:1.34);
         g.add(p.x+x*(.236+spread*time),p.y+lift,p.z+z*(.241+spread*time),
           x*spread*length,(up-32*time)*length+width*1.393,z*spread*length,width,
           power*(1-smooth(.61,1.25,time))*(.8+.3*cos(54*time+f)),clamp(.29*f+.65*time));
       }
     }
     for(let [x,a,z,w,speed] of rising){
       let d=fract(a+speed*t),y=d*26-6,D=mod(s+z,117);
       const k=fade*smooth(-4,9,D)*(1-smooth(71,115,D))*sin(d*3.142);
       let X=x+1.549*sin(8*d+z);
       const clear=1-windowed(-6,1,6,11,y)*smooth(4,0,abs(X));
       g.add(X,y,9-s-D,.04*cos(z+9*d),2.794*w,.119*sin(z),w,k*clear,.27+d*.69);
     }
     land.smithSparks?.(g,t,fade);
   }
   g.draw();
 });
 land.particles=(state,light,steam)=>{
   const t=state.age,vis=windowed(-4.623,-2.611,24.83,26.746,t);
   if(vis<.001)return;
   const eye=land.view.camera.position;
   for(let [p,w,h,c,g,m] of land.highlights){
     if(p.z<eye.z+3)light.add(p,w,h,c,g*vis*(1-smooth(77,157,eye.distanceTo(p))),m);
   }
   for(let f of land.vapors)f(state,light,steam,vis);
 };
}

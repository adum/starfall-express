import {T,v,axisX,axisZ,cos,sin,max,sqrt,PI,TAU,abs,clamp,smooth,mix,place,lerp,hash,rng,windowed} from './math.js';
import {material} from './render.js';
import {level,meridian,localTime} from './dune-line.js';

// All the charge in a frame uses one transient ribbon buffer, whether it
// is following a copper vein or jumping the gap between two electrodes.
const flashVert=`
 attribute vec4 current;
 attribute vec4 tail;
 varying float width;
 varying vec4 pigment;
 uniform vec2 resolution;
 uniform float high,mirrorPass;
 void main(){
   vec4 p=viewMatrix*vec4(position,1.);
   vec3 a=mat3(viewMatrix)*tail.xyz;
   vec2 n=normalize(vec2(-a.y,a.x)+.00000001);
   float minWidth=max(.001,-p.z)*1.31/(projectionMatrix[1][1]*resolution.y);
   float R=max(abs(tail.w),minWidth);
   float atten=clamp(abs(tail.w)/R,.357,1.);
   p.xy+=sign(tail.w)*n*R;
   p.xy+=normalize(a.xy+.000001)*.076*R*sign(current.w);
   gl_Position=projectionMatrix*p;
   width=sign(tail.w);
   pigment=vec4(current.rgb,abs(current.w)*(1.-high)*atten*mix(1.,.657,mirrorPass));
 }
`;
const flashFrag=`
 varying float width;
 varying vec4 pigment;
 void main(){
   float q=abs(width);
   float ray=1.-smoothstep(.061,1.,q);
   float core=pow(max(0.,1.-q),3.);
   gl_FragColor=vec4(mix(pigment.rgb,vec3(1.),core*.361),pigment.w*(.37*ray+.872*core));
 }
`;
const grainsVert=`
 attribute vec4 speed;
 attribute vec4 timing;
 uniform vec4 flux;
 uniform vec3 eye;
 uniform float high;
 varying vec4 tint;
 varying vec2 local;
 varying float drop;
 void main(){
   vec3 p=position;
   float t=flux.x;
   float u=mod(t+timing.x,9.732);
   float r=timing.z;
   float phase=timing.y;
   float sz=speed.w;
   float f=0.;
   vec3 rgb=vec3(1.);
   vec2 stretch=vec2(1.);
   drop=timing.w;
   float angled=0.;
   if(drop>.5){
     float d=u<3.?1.183:4.676;
     float clock=(u-d-phase*.635)/(1.006+r*.849);
     if(clock<=0.||clock>=1.){gl_Position=vec4(-2.,0.,0.,1.);return;}
     float pulse=4.*clock*(1.-clock);
     p+=speed.xyz*vec3(.427+clock,pulse,.427+clock);
     f=smoothstep(.0,.18,pulse);
     sz*=.566+.427*pulse;
     float climb=1.-2.*clock;
     stretch.y=1.+2.66*abs(climb);
     angled=-climb*.134*speed.x;
     rgb=mix(vec3(.26,.775,1.),vec3(.899,.233,1.),step(2.,d));
   }else{
     float induced=smoothstep(.73,1.3,u)*(1.-smoothstep(1.52,2.66,u))
        +smoothstep(4.18,5.27,u)*(1.-smoothstep(5.55,6.37,u));
     p.x+=speed.x*sin(phase*9.76+t*.61)+2.*cos(2.78*phase+1.08*t);
     p.y+=speed.y*(.33+.32*cos(t*1.21+r*8.413)+induced*.684);
     p.z+=speed.z*sin(t*.71+phase*15.)+1.33*cos(phase*18.27+t*2.67);
     float glint=pow(.5+.5*sin(t*4.17+phase*128.+p.y),9.);
     f=.273+.427*induced+.855*glint;
     stretch.x=1.+glint*2.61;
     rgb=mix(vec3(.434,.797,1.),vec3(1.,.493,.145),step(.389,r));
     rgb=mix(rgb,vec3(.883,.387,1.),induced*.55);
     angled=phase*.206-.103;
   }
   vec4 pos=viewMatrix*vec4(p,1.);
   local=uv*2.-1.;
   float d=distance(eye,p);
   float fade=(1.-smoothstep(46.,103.,d))*smoothstep(3.,7.,d);
   float size=max(sz,-pos.z*.00141);
   vec2 s=local*stretch*size;
   pos.xy+=mat2(1.,angled,-angled,1.)*s;
   tint=vec4(rgb,fade*(1.-high)*f*sz/size);
   gl_Position=projectionMatrix*pos;
 }
`;
const grainsFrag=`
 varying vec2 local;
 varying float drop;
 varying vec4 tint;
 void main(){
   float r=dot(local,local);
   float body=1.-smoothstep(.09,.97,r);
   float core=1.-smoothstep(.0,.52,r);
   float hot=core*.814;
   gl_FragColor=vec4(mix(tint.rgb,vec3(1.),hot),tint.w*body);
 }
`;
export function sparkEffects(u){
 const params={transparent:true,blending:T.AdditiveBlending,depthWrite:false,forceSinglePass:true};
 return {plasma:material(u,flashVert,flashFrag,params),dust:material(u,grainsVert,grainsFrag,params)};
}

function stream(world,mat,limit,parameters,dynamic){
 const geo=new T.BufferGeometry(),attrs={};
 for(const [name,n] of Object.entries(parameters)){
   const attr=attrs[name]=new T.BufferAttribute(new Float32Array(limit*4*n),n);
   if(dynamic)attr.setUsage(T.DynamicDrawUsage);
   geo.setAttribute(name,attr);
 }
 let idx=limit<16384?new Uint16Array(limit*6):new Uint32Array(limit*6);
 for(let j=0;j<limit;j++){
   let o=j*6,i=j*4;
   idx[o]=idx[o+3]=i;idx[o+1]=i+1;idx[o+2]=idx[o+4]=i+2;idx[o+5]=i+3;
 }
 geo.setIndex(new T.BufferAttribute(idx,1));
 const mesh=new T.Mesh(geo,mat);
 mesh.frustumCulled=false;mesh.renderOrder=dynamic?28:17;
 world.atmos.add(mesh);
 return {geo,attrs,mesh};
}
class Current {
 constructor(land,limit){
   Object.assign(this,stream(land,land.fx.plasma,limit,{position:3,tail:4,current:4},true));
   this.limit=limit;this.count=0;
 }
 line(a,b,r,c,strength=1,end=r){
   if(strength<.004||this.count>=this.limit)return;
   const {position,tail,current}=this.attrs;
   const R=(c>>16)/255,G=(c>>8&255)/255,B=(c&255)/255;
   const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
   const n=4*this.count++;
   for(let i=0;i<4;i++){
     const p=i<2?a:b;
     position.setXYZ(n+i,p.x,p.y,p.z);
     tail.setXYZW(n+i,dx,dy,dz,(i===0||i===3?-1:1)*(i<2?r:end));
     current.setXYZW(n+i,R,G,B,i<2?-strength:strength);
   }
 }
 ring(p,x,y,R,r,c,g,start=0,end=TAU,n=36){
   if(g<.012)return;
   let before;
   for(let i=0;i<=n;i++){
     const a=mix(start,end,i/n);
     const q=v().copy(p).addScaledVector(x,R*cos(a)).addScaledVector(y,R*sin(a));
     if(i)this.line(before,q,r,c,g);
     before=q;
   }
 }
 bolt(a,b,seed,r,c,strength,wiggle=.281,n=9){
   let last=a;
   for(let j=1;j<=n;j++){
     const k=j/n,p=lerp(a,b,k),w=wiggle*sin(PI*k);
     p.x+=w*(hash(j,2,seed)*2-1);
     p.y+=w*(hash(j,4,seed)*2-1);
     p.z+=w*(hash(j,7,seed)*2-1);
     this.line(last,p,r*(1.1-.435*k),c,strength);
     last=p;
   }
 }
 flush(){
   this.geo.setDrawRange(0,this.count*6);
   this.mesh.visible=this.count>0;
   for(let attr of Object.values(this.attrs)){
     attr.clearUpdateRanges();attr.addUpdateRange(0,this.count*4*attr.itemSize);
     attr.needsUpdate=true;
   }
 }
}

export function conduit(land){
 const ribbon=land.ribbon=new Current(land,land.view.tile?3680:9248);
 const actions=land.ambient=[];
 land.particles=(state,lights,steam)=>{
   ribbon.count=0;
   if(state.high<.995)for(let emit of actions)emit(state,lights,steam);
   ribbon.flush();
 };
}

export function* filings(land){
 const {view,route,peaks,ribbon}=land,tile=view.tile;
 const random=rng(land.seed+694);
 const wet=peaks.filter(q=>q.major&&abs(q.x-9)<84);
 const n=tile?11:29,traces=tile?2137:5797;
 const {geo,attrs:{position,speed,timing,uv}}=stream(land,land.fx.dust,wet.length*n+traces,{position:3,speed:4,timing:4,uv:2},false);
 let count=0;
 function add(x,y,z,rad,angle,dx,dy,birth,drop){
   const m=count++*4,r=random(),f=random();
   for(let j=0;j<4;j++){
     position.setXYZ(m+j,x,y,z);speed.setXYZW(m+j,cos(angle)*dx,dy,sin(angle)*dx,rad);
     timing.setXYZW(m+j,birth,r,f,drop);
     uv.setXY(m+j,+(j===1||j===2),+(j>=2));
   }
 }
 for(const {x,z,h,w,base,birth} of wet)for(let i=0;i<n;i++)
   add(x,max(base+.2,level),z,random(.037,.142),random(0,TAU),w*random(.33,1.68),h*random(.177,.894),birth,1);
 yield;
 for(let j=0;j<traces;j++){
   let s=random(-50,520),q=route.at(s),x=q.x+random(-42,42),z=q.z;
   let y=max(level,land.floor(x,z))+random(.085,1.237);
   if(abs(x-q.x)<5.123&&random()<.66)continue;
   add(x,y,z,random(.011,.069),random(.35,1.24),random(2,5),random(1,9),meridian(x,z),0);
   if(j%1681===0)yield;
 }
 geo.setDrawRange(0,count*6);
 land.ambient.push(({age:t},lights,steam)=>{
   const eye=view.camera.position;
   let active=0;
   for(let q of wet){
     const {x,z,w,h,base,birth}=q;
     let dist=(eye.x-x)**2+(eye.z-z)**2;
     if(dist>83**2)continue;
     const u=localTime(t,birth);
     const arrive=u<3,clock=arrive?u-1.1:u-4.64;
     const k=windowed(-.22,.28,.546,1.64,clock)*(1-smooth(39,83,sqrt(dist)));
     if(k<=.005)continue;
     const point=v(x,max(level,base)+.156,z);
     const hue=arrive?0x37bfff:0xca51ff;
     const Y=(arrive?smooth(0,.672,clock):smooth(.994,-.061,clock))*h;
     const p=place(point,0,Y*.941,0);
     lights.add(p,w*2.676,w*2.676,hue,k*.467,.23);
     lights.add(point,w*3.458,w*2,hue,k*.442,.327);
     if(q.wet&&clock>0&&(!tile||active<5)){
       point.y=level+.058;
       for(let j=0;j<2;j++){
         const radius=w*(.574+clock*1.774+j*.201);
         ribbon.ring(point,axisX,axisZ,radius,j?.094:.178,hue,k*(j?.594:.897),0,TAU,tile?16:30);
       }
     }else if(!q.wet&&active<11){
       for(let j=-1;j<=1;j+=2){
         let wind=place(point,w*j,clock*1.921,.416*w);
         steam.add(wind,w*3.112,w*(1+clock),arrive?0x493856:0xb5647a,.269*k,.773+q.birth*.11,j*.091);
       }
     }
     active++;
   }
 });
}

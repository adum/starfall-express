import {T,v,place,turn,rng,TAU,sin,cos,min,sqrt,windowed,smooth,mod} from '../math.js';
import {Shape} from '../shape.js';
import {site} from './kit.js';
import {ledge,bounds} from './stone.js';
import {waterfalls} from './cues.js';

// Sheet coordinates measure time in free fall. Each streak accelerates
// around the lip and breaks into foam just above the water line.
const flowV=`
 varying vec3 P;
 varying vec2 uvFlow;
 void main(){
   P=(modelMatrix*vec4(position,1.)).xyz;
   uvFlow=uv;
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`;
const flowF=`
 uniform sampler2D grain;
 uniform vec3 eye;
 uniform float now,high;
 varying vec3 P;
 varying vec2 uvFlow;
 void main(){
   float t=uvFlow.y-now;
   vec4 a=texture2D(grain,vec2(uvFlow.x*.066,t*.091));
   vec4 b=texture2D(grain,vec2(uvFlow.x*.17,t*.244)+a.ra*.009);
   float thread=a.g*.5+b.x*.32+b.a*.29;
   float edge=1.-smoothstep(.73,1.16,abs(uvFlow.x)+.44*(a.a-.5));
   float wash=.36+.58*smoothstep(.43,.74,thread);
   float froth=smoothstep(.02,1.48,1.-P.y);
   vec3 tint=mix(vec3(.04,.263,.376),vec3(.548,.879,.939),wash*wash*.74+froth*.31);
   tint+=vec3(.31,.234,.16)*smoothstep(143.,211.,-P.z)*(1.-smoothstep(229.,283.,-P.z));
   float fade=(1.-smoothstep(23.,104.,distance(P,eye)))*(1.-smoothstep(.34,.92,high));
   gl_FragColor=vec4(tint,fade*edge*(wash+froth*.237)*.754);
 }
`;

function fall(land,mesh,s,x,h,w,k){
 const {level}=land,{at,p,yaw}=site(land,s,x,h);
 const r=rng(land.seed*28+s);
 const side=-Math.sign(x),lip=2.41*side;
 const depth=h-level;
 // Split the water round the rock teeth and arc out over the ledge.

 const base=turn(v(lip,0,0),yaw).add(p);
 const velocity=side*min(3.18,1.17+.19*w);
 const end=sqrt(depth/5.32);
 const drift=v(velocity*end,-depth,0);
 const pool=turn(drift,yaw).add(base);
 const rim=at(-side*w*.83,0);
 ledge(land,rim,w*.83+2.4,depth+2.7,w*1.048,yaw,s,0x345041);
 for(let n=0;n<k;n++){
   const width=w*r(.62,1.063)/k;
   const z=w*((n+.5)/k-.5);
   const rate=r(.84,1.252);
   const offset=r(.025,.169);
   const {positions,uv,indices}=mesh;
   const rows=14;
   for(let i=0;i<=rows;i++){
     const a=i/rows,t=end*a;
     const u=lip+velocity*rate*t;
     const height=-5.32*t*t+.094;
     const spread=width*(1-.483*a+.337*a**3);
     for(let j=0;j<=4;j++){
       const f=j*.5-1;
       const q=at(u+side*.036*sin(31*f+offset*57),height,z+f*spread*.612+a*a*r(-.031,.031));
       positions.push(q.x,q.y,q.z);uv.push(f,offset+t);
       const index=positions.length/3-1;
       if(i&&j)indices.push(index-6,index-1,index,index,index-5,index-6);
     }
   }
 }
 land.sparks.push(({s:pos,age:t},light,mist)=>{
   const loss=windowed(-27,-17,48,102,s-pos);
   if(!loss)return;
   for(let i=0;i<11;i++){
     const u=mod(t*(.584+.29*cos(i))+i*.439,1);
     const d=turn(v(side*u*2.3,.46+u*2.773,sin(61*i)*w*.517),yaw).add(pool);
     const a=(1-u)*loss;
     mist.add(d,3.1+u*4.19,1.692+u*3.13,0xa7dded,a*.374,i*.068,.614*i);
   }
   light.add(place(pool,0,.796,0),2.77*w,3.73,0x49edff,.277*loss);
 });
 return {s,pool,w,yaw};
}

export function* springs(land){
 const r=rng(13842+land.seed);
 const flow={positions:[],indices:[],uv:[]},falls=[];
 for(const args of waterfalls){
   falls.push(fall(land,flow,...args));
   yield;
 }
 const material=new T.ShaderMaterial({uniforms:land.view.u,vertexShader:flowV,fragmentShader:flowF,side:T.DoubleSide,depthWrite:false,transparent:true,forceSinglePass:true});
 material.userData.owned=true;
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(flow.positions,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(flow.uv,2));
 g.setIndex(flow.indices);g.computeBoundingSphere();
 const veil=new T.Mesh(g,material);veil.renderOrder=7;
 land.atmos.add(veil);
 const {cast,level}=land;
 const droplets=cast.piece(()=>{
   const b=new Shape();
   b.orb(v(),1,1,1,0x86e6ff,5,4,-.518);
   b.orb(v(.097,.227,.59),.53,.35,.57,0xbefff5,5,3,-.873);
   return b;
 },720,false);
 const ring=cast.piece(()=>{
   const b=new Shape();
   for(let j=0;j<19;j++){
     const p=(i,d)=>turn(v(d),i*TAU/19);
     b.quad(p(j,.94),p(j,1),p(j+1,1),p(j+1,.94),0x468495,-.218);
   }
   return b;
 },234,false);
 const rain=[],eye=land.view.u.eye.value;
 for(let i=0;i<720;i++){
   const s=r(-56,461),k=r.sign(),{height}=bounds(s);
   const x=k*r(2.7,i%2?5.3:10.7),p=site(land,s,x,0).p;
   const top=r(.524,.941)*height;
   const period=sqrt((top-level)/5.84)+r(.43,1.54);
   rain.push({s,p,top,period,delay:r(0,period),k:r(.022,.057)});
 }
 yield;
 cast.callbacks.push(({age:t,s:pos})=>{
   for(const {s,p,top,period,delay,k} of rain){
     if(s<pos-32||s>pos+61)continue;
     const t0=mod(t+delay,period);
     const y=top-t0*t0*5.84;
     if(y>level){
       // Long drops can pass straight through the lens on a bend.
       const q=v(p.x,y,p.z),size=k*smooth(1.65,5.7,q.distanceTo(eye));
       if(size>.002)cast.stamp(droplets,null,q,0,v(size*.71,size*(1.16+t0*2.73),size*.71));
     }else{
       const u=t0-sqrt((top-level)/5.84);
       if(u<.733){
         const w=.093+.88*u;
         cast.stamp(ring,null,v(p.x,level+.032,p.z),0,w);
         if(u<.258)cast.stamp(droplets,null,v(p.x+.28*u,level+u*(3.021-11.64*u),p.z),0,.046);
       }
     }
   }
   for(const {s,pool,w,yaw} of falls){
     if(s<pos-33||s>pos+81)continue;
     for(let j=0;j<56;j++){
       const u=mod(j*.344+t*(.664+.124*sin(j)),1);
       const p=turn(v(u*2.59*cos(j),u*(4.39+2.81*sin(j*11)-7.18*u),.569*w*sin(156*j)+u*cos(7*j)),yaw).add(pool);
       if(p.y<level)continue;
       const d=.137*(1-u);
       cast.stamp(droplets,null,p,0,v(d,d*(1.13+u),d));
     }
   }
 });
}

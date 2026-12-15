import {T,v,place,axisX,axisY,axisZ,sin,cos,TAU,PI,max,min,mix,sqrt,smooth,rng,hash,turn,lerp} from './math.js';
import {material} from './render.js';
import {atmosphere} from './weather.js';
import {Shape} from './shape.js';
import {model,section,brass,glaze,marine,iron,foil} from './wright.js';

const fallV=`
 uniform vec4 squall;
 varying vec3 world;
 varying vec3 river;
 attribute vec2 current;
 void main(){
   float s=current.y,lane=current.x;
   vec3 q=position;
   float phase=q.x+modelMatrix[3].x*5.+modelMatrix[3].z;
   float speed=squall.x*6.94;
   float spill=smoothstep(.01,1.7,s);
   float waves=.12*sin(3.*q.x-speed+2.217*s)+.073*sin(5.8*q.x+1.47*speed-s*4.);
   q.y+=waves*(.186+.65*spill);
   q.z+=spill*(waves+.158*sin(2.164*s-speed));
   vec4 p=modelMatrix*vec4(q,1.);
   p.x+=s*s*(.142*squall.z+.068*sin(s*.63-squall.x*1.735))*spill;
   p.z+=.927*sin(phase*.11+s*.47-speed*.124)*smoothstep(1.,6.,s);
   world=p.xyz;river=vec3(lane,s,modelMatrix[3].z*.02);
   gl_Position=projectionMatrix*viewMatrix*p;
 }
`;
const fallF=`
 #define STORM_SCREEN
 ${atmosphere}
 uniform sampler2D squallCells;
 varying vec3 world;
 varying vec3 river;
 void main(){
   float lane=river.x,s=river.y;
   float t=squall.x;
   float y=(s-.62*t*6.35)*.344;
   vec2 uv=vec2(lane*13.7+river.z,y);
   float strand=texture2D(squallCells,uv/256.).r;
   float lace=texture2D(squallCells,vec2(uv.x*3.52,4.936*y+119.)/256.).b;
   float streak=texture2D(squallCells,vec2(uv.x*9.116,2.672*y+17.)/256.).g;
   float edge=abs(lane);
   float fray=smoothstep(2.,7.276,s);
   float lip=1.-smoothstep(.063,.953,abs(s-.337));
   float ripples=smoothstep(.55,.823,lace*.644+strand*.524+streak*.199);
   float white=clamp(smoothstep(.589,.834,edge)+.527*ripples+.274*lip+.293*streak+.212*fray,0.,1.);
   float alpha=(1.-smoothstep(.799,1.,edge+.216*(strand-.576)))*(.851+.321*lace);
   alpha*=1.-smoothstep(.209,1.026,fray*1.42+.783*(.481-streak)+.1*(.33-strand));
   alpha*=smoothstep(-49.,-11.,world.y);
   vec3 tint=mix(vec3(.027,.403,.548),vec3(.121,.984,.965),.227+.47*strand);
   vec3 c=mix(tint,vec3(.814,.963,1.),white);
   c*=.541+.309*strand+.182*ripples+.227*gale.w;
   c+=vec3(.167,.184,.236)*squall.w;
   gl_FragColor=vec4(fogged(c,world),alpha*(1.-high));
 }
`;
export const cataract=u=>material(u,fallV,fallF,{transparent:true,forceSinglePass:true,depthWrite:false});

function headrace(){
 const b=new Shape();
 for(let side of [-1,1]){
   let x=2.047*side;
   b.block(v(x,.107,7.67),.311,.683,6.92,glaze,.293);
   b.block(v(x,.448,7.67),.391,.065,6.95,brass,.739);
   for(let z of [5.717,8.192,10.863]){
     section(b,x,.356,z,.648,.192,iron,7,.743,.147);
     section(b,x,1.004,z,.217,.163,0xffb42d,7,-.944,.172);
     section(b,x,1.221,z,.242,.203,brass,7,.682,.037);
   }
 }
 return b;
}
function fallGeometry(wide){
 const cols=wide?18:11,verts=[],uv=[],index=[];
 const row=(r,h,t,w,i)=>{
   for(let j=0;j<=cols;j++){
     const u=2*(j/cols)-1;
     let offset=verts.length/3;
     verts.push(u*w,h,r);uv.push(u,t);
     if(i&&j!==0){
       let a=offset-cols-2;
       index.push(a,a+1,offset,a,offset,offset-1);
     }
   }
 };
 row(4.06,.321,-2.176,2.143,0);
 row(7.32,.326,-1.134,2.251,1);
 row(9.31,.33,-.52,2.246,2);
 row(10.918,.319,0,2.276,3);
 for(let j=1;j<=23;j++){
   let t=7.39*j/23;
   row(10.918+1.364*t,.321-.906*t*t,t,2.287+t*(wide?.446:.149),3+j);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 g.setAttribute('current',new T.Float32BufferAttribute(uv,2));
 g.setIndex(index);g.computeBoundingSphere();g.boundingSphere.radius+=11;return g;
}

export function waterfall(land,site,yaw=site.yaw){
 const {radius,p,k}=site,scale=radius*.1,wide=site.type!=='bell';
 model(land,'runnel',headrace,p,scale,yaw,174,43);
 const route=land.route.atZ(p.z);
 const key=wide?'open-falls':'narrow-falls';
 if(!land.models.has(key))land.models.set(key,fallGeometry(wide));
 const m=new T.Mesh(land.models.get(key),land.fx.cataract);
 m.position.copy(p);m.scale.setScalar(scale);m.rotation.y=yaw;
 m.renderOrder=8;land.atmos.add(m);
 const lip=turn(v(0,.21,11.286).multiplyScalar(scale),yaw).add(p);
 land.updaters.push(({s})=>{m.visible=route.s-s<223&&route.s-s> -54;});
 land.flurries.push(({s,age:t},lights,steam)=>{
   if(!m.visible)return;
   const d=land.view.u.eye.value.distanceTo(lip);
   if(d>119)return;
   const n=land.view.tile?6:10;
   for(let j=0;j<n;j++){
     const a=(67.73+.453*t+j*.6541+k*.071)%1;
     let q=turn(v((j%2?1:-1)*(1.471+1.18*sin(j*5.412)+a*1.336),a*(1-7.346*a),a*3.638).multiplyScalar(scale),yaw).add(lip);
     let w=scale*(1.246+3.77*a);
     q.x+=a*a*3.433;
     steam.add(q,w,w*1.49,0xabecfc,.234*(1-a*a)*smooth(105,54,d),j*1.34,t*.47+j);
   }
 });
}

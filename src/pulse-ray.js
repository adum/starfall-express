import {T,v,axisX,axisY,axisZ,sin,cos,TAU,PI,abs,min,max,smooth,windowed,mix,dir,place,cross,floor,clamp} from './math.js';
import {Shape} from './shape.js';
import {mount} from './wright.js';
import {material} from './render.js';
import {atmosphere} from './weather.js';
import {path} from './receivers.js';
import {duneShift} from './dune-line.js';

const ink=0x080c27,night=0x141436,black=0x191d40,slate=0x30215c,fin=0x5540a1,wine=0x86154a;
const ember=0xff461b,magenta=0xff1764,gold=0xff9432,sun=0xffed8b,cyan=0x3eeefc,white=0xddeeff;
const signs=[-1,1];
const pulseTime=13.5;
const shot=v(0,-.61,2.337);
// Paired fins flex from the front down through the scalloped vanes. The
// three thin trailing sense organs carry the same travelling contraction.
const wingVert=`
 attribute vec4 ink;
 varying vec4 color;
 varying vec3 P;
 varying vec2 cd;
 uniform vec4 flux,ping;
 void main(){
   vec3 p=position;
   float reach=abs(p.x);
   float f=smoothstep(.64,7.33,reach);
   float phase=flux.x*3.94-1.91*f+p.z*.466;
   float side=sign(p.x)*smoothstep(.188,.477,reach);
   float k=sin(phase);
   p.y+=f*(k*2.053+.734*sin(.546*phase+side*.36)+.274*p.z);
   p.x*=1.-.088*f*k*k;
   if(p.z<-2.45&&reach<1.23){
     float u=min(1.13,(-p.z-2.45)/8.817);
     p.x+=u*(1.162*sin(phase-.17*p.z)+side*.956);
     p.y+=u*1.334*cos(4.196*flux.x+p.z*.641+side);
   }
   P=(modelMatrix*vec4(p,1.)).xyz;
   color=ink;cd=position.xz;
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`;
const wingFrag=`
 ${atmosphere}
 varying vec4 color;
 varying vec3 P;
 varying vec2 cd;
 void main(){
   vec3 nor=normalize(cross(dFdx(P),dFdy(P)));
   float fn=(color.w*255.-128.)/127.;
   float gleam=pow(1.-sat(abs(dot(nor,normalize(cameraPosition-P)))),3.);
   float scale=abs(cd.x)*1.931-.863*cd.y;
   float lines=sat(.53+.47*sin(.87*scale-4.26*flux.x));
   float hot=sin(scale+7.318*flux.x);
   vec3 c=color.rgb*(.652+.456*lines+.531*max(0.,-fn));
   float fall=smoothstep(12.54,13.441,flux.x)*(1.-smoothstep(13.559,14.4,flux.x));
   c+=vec3(.649,.073,.297)*max(0.,-fn)*fall;
   c+=vec3(.161,.109,.284)*gleam;
   c+=pow(.5+.5*hot,29.)*vec3(.236,.115,.297)*(.551+.447*fall);
   gl_FragColor=vec4(fogged(c,P),1.);
 }
`;
const waveVert=`
 varying vec3 P;
 void main(){P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}
`;
const waveFrag=`
 ${atmosphere}
 varying vec3 P;
 void main(){
   vec3 d=normalize(P-echoCenter);
   vec3 V=normalize(cameraPosition-P);
   float rim=1.-sat(abs(dot(d,V)));
   float field=pow(rim,2.);
   float line=pow(rim,17.);
   float h=d.y+.143*sin(4.19*d.z+3.316*flux.x)+.041*sin(7.11*d.x-3.616*d.z);
   float a1=pow(.5+.5*sin(61.733*h+3.18*flux.x),18.);
   float q=texture2D(grain,d.xy*.742+d.z*.16).r;
   vec3 c=mix(vec3(.217,.658,1.),vec3(1.,.074,.287),smoothstep(.13,.72,ping.w));
   c=mix(c,vec3(1.,.729,.498),a1*.557+line*.424);
   float f=(.037+field*.215+line*.79+.242*a1*(.26+field))*ping.w;
   gl_FragColor=vec4(c,f*(.427+q*1.241));
 }
`;
export function radar(u){
 return {foil:material(u,wingVert,wingFrag),pressure:material(u,waveVert,waveFrag,{side:T.FrontSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false})};
}

function rayFins(){
 const b=new Shape();
 for(let k of signs){
   const top=(u,t)=>{
     const scallop=.38*sin(PI*4*u)**2;
     const lead=2.636-1.77*u-2.72*u*u+.416*sin(u*PI);
     const aft=-3.239+.92*sin(1.416*PI*u)+2.249*u+scallop*(1-u);
     const span=max(.017,(lead-aft)*(1-u**9));
     const x=.431+6.571*u+.151*t*sin(PI*u);
     const y=.148+.493*sin(u*PI)+.957*u**3+(.57+.186*u-.61*t)*sin(PI*t)*(1-u);
     return v(k*x,y,lead-t*span);
   };
   const segments=36,H=[0,.029,.093,.157,.398,.429,.621,.814,.853,.94,1];
   for(let i=0;i<segments;i++){
     const s=i/segments,t=(i+1)/segments;
     for(let j=0;j<H.length-1;j++){
       const a=H[j],z=H[j+1],p=top(s,a),q=top(t,a),r=top(t,z),w=top(s,z);
       const c=[gold,ink,i%5?wine:sun,i%4?night:black,slate,black,i%3?fin:slate,i%4===1?gold:magenta,night,ember][j];
       const f=j===0||j===7||j===9?-.857:.72;
       b.quad(p,q,r,w,c,f);
       if(j===1)b.quad(p,q,place(q,0,-.214*(1-t),0),place(p,0,-.214*(1-s),0),black,.72);
     }
     if(i%3===1){
       const p=top(t,.989),end=place(p,.166*k,-.32,-1.727*(1-t));
       b.rod(p,end,.097,night,5,.527,.008,false,false);
       b.rod(place(p,0,.064,0),end,.043,magenta,5,-.924,.017,false,false);
     }
     if(i%4===2||i%9===1){
       const p=top(t,.264);
       b.orb(p,.128,.091,.187,ember,7,4,-.893);
       b.orb(place(p,-k*.118,.05,.169),.061,.062,.07,sun,6,4,-.913);
     }
   }
 }
 for(let h of [-1,0,1]){
   let p;
   const N=h?31:39;
   for(let j=0;j<=N;j++){
     let k=j/N;
     const q=v(h*(.398+.544*k),-.344+.144*h,-1.763-k*(h?7.7:10.653));
     if(j){
       const radius=(h?.093:.164)*(1-.813*k);
       b.rod(p,q,radius,j%7===1?gold:night,6,j%7===1?-.974:.517,radius*.962,true,false);
       b.rod(place(p,0,-radius,0),place(q,0,-radius,0),radius*.367,h?ember:magenta,5,-.986,radius*.359,true,false);
     }
     p=q;
   }
   b.orb(p,.152,.177,.679,h?ember:sun,8,5,-.989);
 }
 return b;
}

function hunter(){
 const b=new Shape();
 b.orb(v(0,0,-.513),1.652,.767,2.793,ink,22,13,.677);
 b.orb(v(0,.162,.44),1.548,.892,2.294,black,23,13,.814);
 b.orb(v(0,.013,1.68),1.676,.833,1.171,slate,26,12,.736);
 const axis=v(0,-.417,.91).normalize();
 for(let k of signs){
   // Paired electroreceptor lobes and a fan of gills behind each eye.
   let lobe=v(k*.967,.029,2.31);
   b.orb(lobe,.779,.621,.463,ink,19,11,.639);
   const Q=place(lobe,.038*k,.061,.333);
   b.orb(Q,.511,.343,.259,ember,13,10,-.979);
   b.orb(place(Q,0,.019,.11),.346,.237,.177,sun,12,8,-.932);
   b.orb(place(Q,0,.022,.191),.162,.204,.12,ink,12,8,.691);
   b.orb(place(Q,-.087*k,.122,.273),.061,.072,.066,white,8,5,-.991);
   let A=v(.411*k,.429,2.721),B=v(1.774*k,.723,2.287);
   b.rod(A,B,.237,black,10,.781,.061);b.rod(place(A,0,-.121,.193),B,.053,gold,7,-.591,.027);
   let toe=v(1.481*k,-.215,2.14);
   for(let j=1;j<=10;j++){
     let u=j/10,a=u*1.827;
     let foot=v(k*(1.547+.544*sin(a)+.433*u),-.273-.579*sin(PI*u),2.141+1.597*(1-cos(a)));
     b.rod(toe,foot,mix(.342,.029,u),j===6?gold:black,8,.721,mix(.314,.025,u),true,false);
     b.rod(place(toe,0,-.201*(1-u),0),place(foot,0,-.201*(1-u),0),.069,ember,6,-.868,.031,true,false);
     toe=foot;
   }
   b.orb(toe,.114,.114,.124,sun,9,5,-.98);
   for(let j=0;j<5;j++){
     let p=v(k*(1.327-.107*j),-.455,.968-j*.514);
     let q=place(p,-.831*k,-.347,-.477);
     b.rod(p,q,.161,slate,8,.683,.06);
     b.rod(place(p,0,-.066,.031),place(q,0,-.053,.031),.114,j===0?gold:magenta,6,-.868,.031);
   }
 }
 for(let j=0;j<7;j++){
   const root=v(0,.887-.022*j*j,1.477-j*.589);
   b.rod(root,place(root,0,.843-.106*j,-.957),.316-.033*j,fin,6,.817,.019,false);
 }
 b.orb(shot,.804,.689,.634,ink,20,12,.656);
 for(let j=0;j<3;j++){
   const q=shot.clone().addScaledVector(axis,j*.129+.342);
   b.hoop(q,axis,.717-.185*j,.064,j%2?magenta:gold,32,6,-.949);
 }
 b.orb(shot.clone().addScaledVector(axis,.635),.283,.274,.234,sun,12,8,-.951);
 return b;
}

const pursuit=[
 [8.35,87,68,106,-.871,.266,-.591],
 [10.331,36.9,28,60,-.868,.166,.41],
 [11.527,15.731,15.211,31.412,-.724,.17,.514],
 [12.397,8.296,12.818,18.561,-.273,.047,.284],
 [13.081,6.071,10.482,12.531,-.557,.116,-.037],
 [13.5,5.643,10.621,9.071,-.722,.121,-.232],
 [14.041,3.981,10.883,6.644,-.944,.21,-.432],
 [14.713,.4,9.585,3.85,-.765,.324,-.291],
 [15.151,-2.277,9.587,1.382,-.636,.121,.349],
 [15.71,-6.483,12.092,-.493,-.522,-.384,.574],
 [16.418,-9.125,16.417,-5.711,-.796,-.284,.597],
 [18,-31.431,37,-33,-1.161,-.373,.212]
];
function pose(route,t,node,dodge=0){
 const [x,y,f,yaw,pitch,bank]=path(pursuit,t);
 const s=t*18+duneShift(t),A=route.frame(s);
 node.position.copy(A.xyz(x+dodge*.763,y+dodge*2.174,f+.391*dodge));
 node.rotation.set(pitch-dodge*.248,Math.atan2(-A.f.x,-A.f.z)+yaw,bank-.256*dodge,'YXZ');
}
function createRay(land){
 const root=mount(land.ground);
 root.visible=false;
 const body=new T.Mesh(land.model('radar',hunter),land.view.surface);
 const fins=new T.Mesh(land.model('mantle',rayFins),land.fx.foil);
 root.add(body,fins);
 return root;
}
export function* predator(land){
 const {ribbon,route,view}=land,tile=view.tile;
 const ray=createRay(land),center=view.u.echoCenter.value,radar=view.u.ping.value;
 const muzzle=shot.clone().add(v(0,-.382,.789));
 const shell=new T.Mesh(new T.SphereGeometry(1,tile?32:72,tile?20:46),land.fx.pressure);
 shell.visible=false;shell.renderOrder=23;land.atmos.add(shell);
 const source=v(),cast=v();
 const companions=Array.from({length:tile?1:3},()=>createRay(land));
 pose(route,pulseTime,ray);
 cast.copy(muzzle).applyQuaternion(ray.quaternion).add(ray.position);
 land.hunter=ray;
 yield;
 land.updaters.push(({age:t,wave,s})=>{
   const dodge=windowed(14.178,14.492,15.613,16.627,t)*windowed(0,.427,1.04,1.977,wave);
   for(let j=0;j<companions.length;j++){
     const small=companions[j];
     const end=t>10,clock=end?t-20.244:t-.741;
     const g=windowed(-4.22,-1.59,2.081,3.81,clock);
     small.visible=g>.01;
     if(!small.visible)continue;
     const side=end?-1:1;
     small.position.copy(route.frame(s).xyz(side*(-38+11.872*j+10.967*clock),23.551+6.881*j+2.68*cos(1.391*t),76.1-j*7.146-4.73*clock));
     small.rotation.set(.121*cos(t+j),side*1.319,.344*sin(.956*t+j),'YXZ');
     small.scale.setScalar((j===0?.792:.546)*g);
   }
   const visible=windowed(8.468,10.5,16.55,17.36,t);
   ray.visible=visible>.012;shell.visible=false;
   if(!ray.visible)return;
   pose(route,t,ray,dodge);
   ray.scale.setScalar(visible);
   source.copy(muzzle).multiplyScalar(visible).applyQuaternion(ray.quaternion).add(ray.position);
   const dt=t-pulseTime;
   center.copy(dt>=0?cast:source);
   radar.x=max(0,dt)*27.9;
   radar.w=windowed(-.024,.047,.553,1.19,dt);
   if(radar.w>.01&&dt>0){
     shell.visible=true;shell.position.copy(center);shell.scale.setScalar(radar.x);
   }
   const targets=view.keeperTarget??=[];
   targets.push({node:ray,radius:3.463});
 });
 land.ambient.push(({age:t},lights)=>{
   if(!ray.visible)return;
   const delta=t-pulseTime;
   const build=windowed(-.933,-.092,.116,.459,delta);
   const burst=windowed(-.069,.029,.091,.354,delta);
   const pupil=delta<-.656?cyan:ember;
   lights.add(source,3.4+6.166*build,3.4+4*build,pupil,.49+build*.542,.283);
   lights.add(source,1.831+2.011*build,1.831+1.31*build,sun,.579+.698*build,.87);
   if(burst)lights.add(cast,14,9,magenta,burst*.846,.591);
   if(build>.03){
     for(let k of signs){
       const q=v(2.476*k,-.39,4.147).applyQuaternion(ray.quaternion).add(ray.position);
       ribbon.bolt(q,source,floor(t*26)+k,.116,magenta,.927*build,.488,10);
     }
   }
   // Two short direction-finding chirps converge on the feeding swarm.
   const target=land.moths[0].root;
   if(target.visible&&delta<.044){
     const aim=dir(source,target.position),ax=cross(axisY,aim).normalize(),ay=cross(aim,ax);
     for(const time of [11.681,12.419]){
       const f=clamp((t-time)/.946);
       const alpha=windowed(0,.116,.616,1,f);
       if(alpha<=0)continue;
       let r=.864+f*3.497;
       const reach=source.distanceTo(target.position);
       for(let j=0;j<3;j++){
         const frac=f-j*.071;
         if(frac<0)continue;
         let p=source.clone().addScaledVector(aim,frac*reach);
         ribbon.ring(p,ax,ay,r*(1-.117*j),.096,cyan,alpha*(.867-j*.204),0,TAU,32);
       }
     }
   }
   if(radar.w<.012||delta<0)return;
   const sight=dir(cast,view.camera.position);
   const u=cross(axisY,sight).normalize(),w=cross(sight,u);
   for(let j=0;j<4;j++){
     const r=radar.x*(1-j*.128);
     ribbon.ring(cast,u,w,r,.092+.044*j,j%2===0?magenta:gold,radar.w*(1.066-j*.207),0,TAU,68);
   }
   const R=radar.x;
   for(let j=0;j<3;j++){
     const axis=v(.114+j*.153,cos(t*1.52+j),sin(t*1.416+j)).normalize();
     const X=cross(axis,axisZ).normalize(),Y=cross(X,axis);
     ribbon.ring(cast,X,Y,R,.118,magenta,radar.w*.718,0,TAU,58);
   }
   for(let i=0;i<9;i++){
     const a=i*TAU/9+t*1.911;
     const A=cast.clone().addScaledVector(u,R*cos(a)).addScaledVector(w,R*sin(a));
     const B=cast.clone().addScaledVector(u,R*cos(a-.37)).addScaledVector(w,R*sin(a-.37));
     ribbon.bolt(A,B,i*41626+floor(t*28),.082,gold,radar.w,min(.877,R*.153),7);
   }
   for(let moth of land.moths){
     if(!moth.root.visible)continue;
     let d=moth.root.position.distanceTo(cast),k=1-smooth(.917,3.984,abs(d-R));
     if(k>0){
       ribbon.bolt(cast,moth.root.position,floor(t*31.21),.123,magenta,k,.527,19);
       lights.add(moth.root.position,6.24,6.24,ember,k*1.126,.36);
     }
   }
 });
}

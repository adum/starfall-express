import {T,v,axisY,axisX,axisZ,sin,cos,TAU,PI,sqrt,abs,max,min,mix,clamp,smooth,lerp,place,turn,blend,tint,rng,hash,noise,fbm,cross,dir,floor,ceil,mod} from './math.js';
import {Shape} from './shape.js';
import {spruce,boulder,shrub} from './foliage.js';
import {house} from './settlement.js';
import {Soil,scatter} from './ground.js';
import {paint} from './stock.js';

const {gold,navy,dark,red,ivory,bronze,honey,steel}=paint;
const snow=0xfffbff,slate=0x334667;
const signs=[-1,1];
function tower(){
 let b=new Shape(),w=0xffddac;
 b.block(v(0,2.41),5.38,7.46,8.58,w);
 for(let k of signs){
   const a=v(0,9.67,-4.8),d=v(k*3.38,5.98,-4.8),c=place(d,0,0,9.6),e=place(a,0,0,9.6);
   b.quad(a,d,c,e,snow);b.bar(d,c,.44,.42,slate);
   b.tri(v(0,9.68,k*4.29),v(2.681,6.01,k*4.29),v(-2.681,6.01,k*4.29),w);
   for(let j=0;j<4;j++){
     let x=2.693*k,z=-3.26+1.66*j;
     b.block(v(x,3.02,z),.19,3.84,1.038,slate);
     b.block(v(x+k*.126,3.02,z),.189,3.28,.623,0xffa72d,-.891);
     b.block(v(x,3.515,z),.45,.143,.719,bronze);
   }
 }
 let p=v(0,0,4.316);
 b.block(place(p,0,5.67,0),4.18,13.862,4.51,0xffdda2);
 for(let y of [1.38,8.052,12.244,13.174]){
   b.block(place(p,0,y,0),4.528,.384,4.842,bronze);
   b.block(place(p,0,y+.198,0),4.666,.126,4.919,snow);
 }
 for(let j=0;j<4;j++){
   let n=turn(v(0,0,1),j*PI*.5),dist=j%2===0?2.26:2.13;
   let at=(r,h=10.07)=>place(p,n.x*r,h,n.z*r);
   b.rod(at(dist-.16),at(dist+.118),1.38,slate,24,.23);
   b.rod(at(dist+.11),at(dist+.18),1.226,gold,24,.65);
   b.rod(at(dist+.18),at(dist+.211),1.034,0xffc15c,24,-.68);
   b.bar(at(dist+.243),at(dist+.243,10.899),.101,.123,dark);
   b.bar(at(dist+.243),place(at(dist+.243),n.z*.383,-.409,-n.x*.383),.136,.116,dark);
   b.block(at(dist-.074,5.124),1.572,3.766,.383,slate,.38,j*PI*.5);
   b.block(at(dist+.118,5.092),.946,3.24,.229,honey,-.815,j*PI*.5);
   b.block(at(dist+.229,5.373),.992,.144,.123,bronze,.25,j*PI*.5);
 }
 for(let [y,r,h,d,c] of [[12.751,2.96,1.83,3.171,slate],[13.79,3.672,1.44,2.716,snow],[16.9,2.935,6.67,.187,slate],[17.536,2.663,6.04,.167,snow]]){
   b.cyl(place(p,0,y,0),r,h,c,4,.14,d,false);
 }
 b.cyl(place(p,0,20.398,0),.118,2.79,gold,7,.71,.061);
 b.orb(place(p,0,20.543,0),.381,.381,.381,gold,10,7,.74);
 b.orb(place(p,0,21.935,0),.129,.129,.129,honey,8,6,-1);
 return b;
}
function cabin(i){
 let b=new Shape(),coat=[red,0xf7b12a,0xc92731][i%3];
 b.block(v(0,.33),2.48,.158,2.27,navy,.39);
 b.block(v(0,.46),2.383,.183,2.247,snow,.11);
 b.block(v(0,-.659),2.229,1.96,2.049,navy,.48);
 b.block(v(0,-1.476),2.337,.73,2.106,coat,.51);
 b.block(v(0,-1.208),2.39,.113,2.135,ivory,.52);
 b.block(v(0,-1.911),2.103,.128,1.871,navy,.36);
 for(let j of signs){
   b.block(v(0,-.381,j*1.028),1.941,1.168,.058,0xffb546,-.572);
   b.block(v(0,-.386,j*1.083),.104,1.231,.067,navy,.53);
   b.block(v(j*1.123,-.35),.078,1.101,1.803,0x549ebd,.68);
   b.block(v(j*1.171,-.35),.065,1.142,.672,navy,.53);
 }
 b.bar(v(0,.46),v(0,1.631),.162,.172,steel,.44);
 b.rod(v(-.581,1.658),v(.574,1.658),.159,dark,7,.53);
 return b;
}
function cableLine(land,soil,d,slant){
 const f=land.route.frame(d),b=new Shape(),length=168*sqrt(1+slant*slant),rim=2.751;
 let tangent=f.r.clone().addScaledVector(f.f,slant);
 tangent.y=0;tangent.normalize();
 const normal=cross(axisY,tangent),yaw=Math.atan2(-tangent.z,tangent.x);
 const point=(t,offset,extra=0)=>{
   const p=f.p.clone().addScaledVector(tangent,(t-.5)*length+extra).addScaledVector(normal,offset);
   p.y=20.559+(t-.5)**2*43+7*t;
   return p;
 };
 for(let k of signs){
   let offset=rim*k,prev=point(0,offset);
   for(let j=1;j<=48;j++){
     let p=point(j/48,offset);
     b.rod(prev,p,.069,dark,5,.32,.069,false,false);prev=p;
   }
 }
 // Continuous loop over two terminal wheels with a short deceleration inside
 // each snow-capped turning house. The cabins remain upright on both slopes.
 const turn=PI*rim*2.37,half=length+turn;
 for(let j=0;j<12;j++){
   let i=(j+1)%3,mesh=land.actor('gondola'+i,()=>cabin(i),v(),1.17);
   land.updaters.push(({age})=>{
     const a=mod(age*6.94+half*j/6+d*.315,half*2);
     const back=a>=half,z=back?a-half:a;
     const t=back?1-min(1,z/length):min(1,z/length);
     const angle=(back?PI:0)+PI*max(0,z-length)/turn;
     mesh.position.copy(point(t,cos(angle)*rim,sin(angle)*rim));mesh.position.y-=1.94;
     mesh.rotation.set(.05*sin(age+j),yaw-angle,.061*sin(age*1.4+j+.1*d),'YXZ');
   });
 }
 for(let j of [0,1]){
   const p=point(j,0),base=soil.spot(p.x,p.z),P=y=>place(p,0,y,0);
   base.y-=3.07;
   b.rod(base,P(-4.51),1.078,slate,9,.44,.711,false);
   b.rod(P(-5.15),P(1.436),.765,red,8,.46);
   b.cyl(P(-4.85),3.81,.49,slate,16,.39,4.58,false);
   b.cyl(P(-4.53),4.58,.179,snow,16);
   b.cyl(P(.16),rim,.235,navy,24,.39);
   b.cyl(P(.8),4.518,.439,red,18,.42);
   b.cyl(P(1.27),4.813,.647,snow,18,.06,1.72,false);
   b.cyl(P(1.84),.626,.548,slate);
   b.orb(P(2.22),.396,.407,.396,0xff4d32,8,5,-1);
 }
 b.mesh(land.view.surface,land.ground);
}
function floe(i){
 let b=new Shape(),r=rng(5511+i*9),A=[],B=[];
 for(let j=0;j<8;j++){
   let a=(j+r(-.22,.21))*TAU/8,d=r(.79,1.181);
   let p=v(cos(a)*d,-.36,sin(a)*d);
   A.push(p);B.push(place(p,0,r(.65,.84),0));
 }
 b.band(A,B,0x5fd5ef,.32,true,null,null,0xd4f3ff);
 b.cap(B,snow,.17);return b;
}
export function* alpine(land){
 const {seed,route,level,rand:r}=land;
 const soil=new Soil(land,(x,z,d,s,k)=>{
   let n=fbm(x*.036,z*.036,k),m=noise(x*.012,z*.012,k+201),a=sin((s+8)*.029);
   return -6.252+a*5.82+(n-.487)*10.2+smooth(32,166,d)*(6+36*m)+.65*sin(x*.201+z*.074)-smooth(138,226,d)*8;
 },(x,y,z,k)=>{
   let n=noise(x*.02,z*.023,k)*.62+.38*noise(x*.075,z*.075,k+175);
   return blend(0x79bdde,blend(0xa6b9de,0xe6e4ea,smooth(.2,.71,n)),smooth(level-.36,level+1.21,y));
 });
 yield* soil.build(3.195,342);
 let sites=[],chimneys=[];
 for(let [s,k] of [[43,-1],[197,1],[284,-1],[440,-1]]){
   let f=route.frame(s),spot=f.xyz(r(28,43)*k),p=soil.spot(spot.x,spot.z);
   if(p.y<level+2.96)continue;
   let az=Math.atan2(-f.r.z,f.r.x)+r(-.336,.355);
   if(s!==440)land.put('chapel',tower,place(p,0,-.492,0),r(.88,1.16),az);
   sites.push({p,w:6.93});
   for(let j=0;j<76;j++){
     let x=p.x+r(-31,31),z=p.z+r(-29,30),a=soil.spot(x,z);
     let size=r(.771,1.372),w=4.164*size;
     if(a.y<level+.291 || land.clear(x,z)<14 || sites.some(o=>o.p.distanceToSquared(a)<(w+o.w)**2))continue;
     let i=r.int(0,6);
     land.put('chalet'+i,()=>house(i,true),place(a,0,-.296,0),size,az+r(-.389,.366));
     if(r()<.257)chimneys.push(place(a,-size,4.789*size,.94*size));
     sites.push({p:a,w});
   }
   yield;
 }
 for(let [s,slant] of [[119,.434],[348,-.371]]){cableLine(land,soil,s,slant);yield}
 for(let pass=0;pass<18;pass++){
   scatter(land,soil,-31+pass*32,pass*32,pass<14?.345:.677,5.25,145,(p,s,side,d)=>{
     if(p.y<level-.113||sites.some(o=>o.p.distanceToSquared(p)<(o.w+1.13)**2))return;
     if(side===1&&d<15.13)return;
     if(noise(p.x*.087,p.z*.087,seed)<.233)return;
     let i=r.int(0,4),tall=r(.339,1.374),low=d>(land.view.tile?21:52);
     if(d<8.3)tall*=.68;
     land.put('fir'+low+i,()=>spruce(i,true,low),place(p,0,-.41,0),v(tall*r(.769,1.126),tall,tall),r(0,TAU),r(-.045,.041));
   });
   yield;
 }
 scatter(land,soil,-24,464,.87,3.869,73,(p,s,side,d)=>{
   let i=r.int(0,4);
   if(p.y>level-.43){
     let w=min(r(.46,2.9),max(.38,(d-2.45)*.632));
     land.put('snowcap'+i,()=>boulder(i,[0xabb8df,0x93add1,0x6284a7,0xc9dafa,0x8798bb][i]),place(p,0,-.28,0),v(w*1.38,w*.79,w*1.018),r(0,TAU));
   }else{
     p.y=level-.042;
     let w=r(.64,4.04);
     if(abs(d)<5)w*=.67;
     land.put('ice'+i,()=>floe(i),p,v(w*1.16,.38*w,w*r(.58,1.18)),r(0,TAU));
   }
 });
 yield;
 land.particles=(state,lights,steam)=>{
   let {s,t,high}=state;if(high>.56)return;
   const eye=land.view.camera.position;
   for(let p of chimneys){
     if(p.distanceToSquared(eye)>87**2)continue;
     for(let j=0;j<5;j++){
       let a=mod(t*1.24+p.x+j,5),w=1.02+a*.627;
       steam.add(place(p,-a*.55,a*1.53,0),w,w,snow,.551*(1.-a/5),.32);
     }
   }
   for(let j=0;j<395;j++){
     let q=mod(hash(j,33)*90-s,90)-13;
     const p=route.at(s+q);
     p.x+=(hash(j,seed)-.46)*77+sin(t*1.4+j)*.777;
     p.y=-7+mod(28*hash(j,72)-t*(1.13+.711*hash(j,612)),28);
     let a=(.111+.27*hash(j,420))*(1-high);
     lights.add(p,a,a*1.189,0xfcf8ff,1.021,.31);
   }
 };
}

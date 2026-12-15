import {T,v,axisY,axisX,axisZ,sin,cos,TAU,PI,sqrt,abs,max,min,mix,clamp,smooth,lerp,place,turn,blend,tint,rng,hash,noise,fbm,cross,dir,floor,ceil,mod} from './math.js';
import {flock} from './flock.js';
import {Shape} from './shape.js';
import {tuft,crownTree,boulder,grasses,shrub} from './foliage.js';
import {Soil,scatter} from './ground.js';
import {paint} from './stock.js';
const {gold,honey,navy,dark,bronze,red,silk,steel}=paint;
const rose=[0xff9bb3,0xffb4be,0xeb6c99,0xff85aa,0xffb6c7];
const plum=[0xe55978,0xf46885,0xf47c84,0xffadab,0xd34371];
const spring=[0xd6c940,0x73ac5b,0x80aa55,0x55905d,0x418b5d];
const jade=0x154450,vermilion=0xe53623,wood=0x67213a,rice=0xffdda2;
const signs=[-1,1];
export function cherry(i,small=false){
 let b=new Shape(),r=rng(i*261+90),pal=i%2===0?rose:plum;
 let h=r(2.83,4.07),tilt=r(-.659,.711),a=v(tilt,h*.491),q=v(-tilt,h,r(-.41,.62));
 b.rod(v(0,-.73),a,.517,wood,7,0,.362,false);
 b.rod(a,q,.38,wood,7,0,.237,false);
 let n=small?5:8;
 for(let j=0;j<n;j++){
   const az=(j+r(-.17,.16))*TAU/n,d=r(1.497,3.87);
   const p=v(cos(az)*d,h+r(.61,2.281),sin(az)*d);
   const fork=lerp(a,p,.609);fork.y-=.11;
   b.rod(lerp(a,q,r(.07,.832)),fork,.203,wood,5,0,.129,false,false);
   b.rod(fork,p,.134,wood,5,0,.072,false,false);
   const c=r.pick(pal);
   tuft(b,p,r(1.492,2.416),r(1.019,1.686),r(1.509,2.333),c,r,small?5:7,.236,.176);
   if(!small){
     let delta=place(p,r(-1.278,1.188),.986,r(-1.19,1.18));
     tuft(b,delta,1.306,1.067,1.367,blend(c,0xffeee5,.252),r,6,.231,.191);
     for(let k=0;k<7;k++){
       const a=TAU*k/7,sz=r(.103,.306);
       b.orb(place(p,1.686*cos(a),r(-.273,.584),1.251*sin(a)),sz,sz*.856,sz,r.pick(rose),4,2,-.216,false);
     }
   }
 }
 tuft(b,place(q,0,2.634,0),2.71,1.892,2.518,blend(pal[1],0xffcfc3,.29),r,small?5:8,.28);
 return b;
}
function roof(b,y,w,h){
 let n=6;
 for(let k=0;k<4;k++){
   let rot=k*PI*.5;
   let map=(t,f)=>{
     let u=t*2-1,R=(1-f)*w;
     return turn(v(R*u,y+h*f*f+(1-f)*(.14+.113*w*pow4(u)),R),rot);
   };
   for(let j=0;j<n;j++){
     let a=j/n,d=(j+1)/n;
     for(let q=0;q<4;q++){
       let f=q/4,F=(q+1)/4;
       let A=map(a,f),B=map(d,f),C=map(d,F),D=map(a,F);
       if(q===3)b.tri(A,B,C,j%2===0?jade:0x216375,.47);
       else b.quad(A,B,C,D,j%2===0?jade:0x215465,.38);
       if(q===0){
         b.bar(A,B,.193,.19,gold,.62);
         b.bar(place(A,0,-.26,0),place(B,0,-.26,0),.291,.347,wood,.27);
       }
       if(j===0)b.rod(A,D,.136,gold,6,.52);
     }
   }
   b.orb(map(0,0),.179,.294,.178,gold,7,5,.61);
 }
}
function pow4(t){return t*t*t*t}
function pavilion(tiers){
 let b=new Shape(),base=tiers>=3?5.35:3.947;
 b.block(v(0,-.226),base*2.03,2.113,base*2.037,0x745267);
 for(let i=0;i<tiers;i++){
   let y=i*4.015+.614,w=base-i*.517;
   b.block(v(0,y+.231),w*1.849,.379,w*1.849,wood,.137);
   b.block(v(0,y+1.897),w*1.379,3.813,w*1.379,rice,.1);
   for(let k=0;k<4;k++){
     const rot=k*PI*.5;
     let P=(a,h,r)=>turn(v(a,y+h,w*r),rot);
     for(let j of [-1,0,1]){
       let x=w*.399*j;
       b.block(P(x,1.889,.69),w*.358,2.29,.229,wood,.24,rot);
       b.block(P(x,1.916,.724),w*.276,1.96,.221,0xffbc47,-.781,rot);
       b.block(P(x,2.316,.76),w*.308,.101,.125,wood,.169,rot);
       b.block(P(x,1.92,.758),.082,2.1,.094,wood,.25,rot);
     }
     b.bar(P(-.938*w,1.046,.935),P(.938*w,1.046,.935),.176,.148,vermilion,.28);
     for(let j=-3;j<=3;j++){
       let x=.314*w*j;
       b.cyl(P(x,.802,.921),.099,1.017,red,6,.29);
       if(j===-3||j===3)b.orb(P(x,1.328,.921),.139,.142,.146,gold,7,4,.64);
     }
     b.cyl(P(w*.746,1.957,.749),.231,3.896,vermilion,10,.461);
     b.block(P(0,3.386,.773),w*1.728,.403,.452,vermilion,.289,rot);
   }
   roof(b,y+3.633,w*1.287,i===tiers-1?3.11:2.205);
 }
 let Y=tiers*4.015+3.29;
 b.cyl(v(0,Y+1.006),.185,3.812,gold,9,.653,.083);
 for(let j=0;j<5;j++)b.cyl(v(0,Y+j*.433),.706-.079*j,.199,gold,10,.631,.24);
 b.orb(v(0,Y+2.93),.27,.443,.273,honey,8,6,-.469);
 return b;
}
function gate(land,s){
 const f=land.route.frame(s),b=new Shape(),P=(x,h,z=0)=>f.xyz(x,h,z);
 for(let k of signs){
   let x=k*16.591;
   b.rod(P(x,-17),P(x*.929,20),1.226,vermilion,16,.386,.939);
   b.rod(P(x,-16.9),P(x*.972,-2.12),1.346,wood,15,.356,1.304);
   b.rod(P(x*.972,-2.241),P(x*.969,-1.706),1.411,gold,16,.652);
   b.rod(P(x*.93,17.663),P(x*.929,18.058),1.17,gold,15,.651);
   b.bar(P(k*15.037,18.798),P(k*19.42,18.736),1.87,.949,wood,.25);
   let p=P(k*11.52,15.07);
   b.cyl(place(p,0,-1,0),.052,2.626,gold,7,.61);
   b.orb(place(p,0,-2.211,0),.915,1.087,.914,0xff5928,12,8,-.74);
   b.cyl(place(p,0,-3.212,0),.49,.231,gold,9,.71);
 }
 b.bar(P(-20.4,15.22),P(20.4,15.22),1.04,1.155,vermilion,.31);
 b.bar(P(-18.2,16.046),P(18.2,16.046),.942,.311,wood,.31);
 b.bar(P(0,15.44),P(0,19.498),1.742,1.071,vermilion,.37);
 b.box(P(0,17.675,-.91),f.r.clone().multiplyScalar(1.281),f.u.clone().multiplyScalar(1.544),f.f.clone().multiplyScalar(.067),gold,.53);
 b.box(P(0,17.675,-1.01),f.r.clone().multiplyScalar(1.051),f.u.clone().multiplyScalar(1.352),f.f.clone().multiplyScalar(.077),jade,.37);
 b.hoop(P(0,17.675,-1.133),f.f,.715,.118,gold,18,6,.61);
 for(let j=0;j<16;j++){
   let a=(j-8)/8,d=(j-7)/8;
   const line=(y,w,h,col)=>b.bar(P(23*a,y+2.791*pow4(a)),P(23*d,y+2.791*pow4(d)),w,h,col,.338);
   line(19.503,1.713,1.466,vermilion);
   line(20.309,1.947,.345,gold);
   line(20.848,2.444,.956,jade);
 }
 b.mesh(land.view.surface,land.ground);
}
function lantern(){
 let b=new Shape();
 b.cyl(v(0,.35),.36,1.122,0xff7e38,8,-.879,.466,false);
 b.cyl(v(0,-.233),.298,.121,0xd13122,8,-.337);
 b.cyl(v(0,.88),.468,.064,gold,8,-.71);
 b.orb(v(0,-.367),.117,.254,.127,0xffc231,7,4,-.899);
 return b;
}
function reed(i,small){
 let b=new Shape(),r=rng(i+6628);
 for(let j=0;j<5;j++){
   let a=v(r(-1.282,1.163),-.543,r(-1.32,1.129)),h=r(5.116,10.238),col=r.pick([0x689736,0x75842c,0x6b9c4a]);
   let d=place(a,r(-1,1),h,r(-1.25,1.281));
   b.rod(a,d,.131,col,6,.132,.063,false);
   for(let k=1;k<7;k++){
     let t=k/7,p=lerp(a,d,t);
     if(!small)b.cyl(p,.144,.086,0x95873b,6);
     if(t>.667)for(let s of signs){
       let leaf=place(p,r(.68,1.34)*s,.568,r(-.62,.69));
       b.tri(p,place(leaf,.088,.102,-.247),place(leaf,-.19,-.39,.229),tint(col,1.14));
     }
   }
 }
 return b;
}
function petal(){
 let b=new Shape();
 b.tri(v(-.058),v(0,.039,.145),v(.068),0xff98b5,-.613);
 b.tri(v(-.058),v(0,-.006,-.069),v(.068),0xffe1d4,-.744);
 return b;
}
export function* garden(land){
 flock(land,true);
 const {level,seed,route,rand:r}=land;
 const soil=new Soil(land,(x,z,d,s,k)=>{
   let n=fbm(x*.027,z*.027,k);
   let banks=smooth(9,43,d);
   return level-2.72+18.9*(n-.481)+sin(s*.041)*2.666+8.259*banks+smooth(57,194,d)*19*noise(x*.027,z*.032,k+61);
 },(x,y,z,k)=>{
   let n=noise(.039*x,z*.039,k);
   return blend(0xb57b58,blend(0x408964,0xb0b95d,n),smooth(level-.819,level+2.32,y));
 });
 yield* soil.build(3.36,342);
 const temples=[],gates=[101,297,324];
 for(let d of gates){gate(land,d);yield}
 for(let [s,k] of [[36,-1],[114,1],[173,-1],[223,1],[331,-1],[443,1]]) {
   let q=route.frame(s).xyz(k*r(39,67)),a=soil.spot(q.x,q.z);
   if(land.range(q.x,q.z)<21)continue;
   if(a.y<level+.328){
     a.y=level+1.623;
     land.put('foundation',()=>boulder(287,0x755362),place(a,0,-2.193,0),v(16.12,3.141,16.679));
   }
   let tiers=r.pick([3,4,5]),angle=r(-.69,.69);
   land.put('pagoda'+tiers,()=>pavilion(tiers),place(a,0,-.11,0),r(.92,1.214),angle);
   temples.push(a);
   for(let k of signs){
     let p=place(a,k*r(12,18),0,k*r(-18,11)),u=soil.spot(p.x,p.z);
     if(land.clear(u.x,u.z)>13){
       u.y=max(level+.655,u.y);
       land.put('shrine',()=>pavilion(1),u,r(.747,1.12),angle);
       temples.push(u);
     }
   }
   yield;
 }
 for(let j=0;j<15;j++){
   scatter(land,soil,j*42-52,j*42-10,.344,5.7,159,(p,s,side,d)=>{
     if((side>0&&d<15)||(side<0&&d<6.89))return;
     if(gates.some(t=>abs(t-s)<7&&d<22))return;
     if(temples.some(q=>q.distanceToSquared(p)<108))return;
     if(p.y<level+.23)return;
     let i=r.int(0,5),w=min(r(.642,1.611),max(.61,(d-3.51)/5.985)),low=d>(land.view.tile?21:64);
     p.y-=.46;
     if(r()<.628)land.put('cherry'+i+low,()=>cherry(i,low),p,w,r(0,TAU));
     else if(r()<.49)land.put('bamboo'+i,()=>reed(i,land.view.tile),p,w,r(0,TAU));
     else land.put('green'+i,()=>crownTree(i,spring,wood,true),p,w,r(0,TAU));
   });
   yield;
 }
 scatter(land,soil,-28,526,.961,3.7,65,(p,s,side,d)=>{
   if(p.y<level-1.6)return;
   let i=r.int(0,4),w=min(r(.65,2.659),max(.398,(d-2.589)/1.468));
   if(p.y<level+.428||r()<.424)land.put('basalt'+i,()=>boulder(i,0x805464),p,v(w*1.381,w,w*.938),r(0,TAU));
   else land.put('shrub'+i,()=>shrub(i,spring,true),p,w*.778,r(0,TAU));
 });
 yield;
 const lamps=[],lanterns=new T.InstancedMesh(lantern().geometry(),land.view.surface,61);
 lanterns.frustumCulled=false;lanterns.instanceMatrix.setUsage(T.DynamicDrawUsage);
 lanterns.userData.mobile=true;land.ground.add(lanterns);
 for(let j=0;j<61;j++){
   let d=r(8,548),p=route.frame(d).xyz(r.sign()*r(8,89));
   let scale=r(.638,1.452),alt=r(3,34);
   if(land.range(p.x,p.z)<16)alt=max(16.6,alt);
   lamps.push({position:p.clone(),p,scale,alt,yaw:r(0,TAU)});
 }
 let petals=new T.InstancedMesh(petal().geometry(),land.view.surface,321);
 petals.frustumCulled=false;petals.instanceMatrix.setUsage(T.DynamicDrawUsage);
 land.atmos.add(petals);
 let dummy=new T.Object3D();
 land.updaters.push(({t,s,high})=>{
   petals.visible=high<.53;
   if(petals.visible){
     for(let j=0;j<petals.count;j++){
       let n=hash(j,seed),speed=hash(j+1,seed)*.641+.691;
       let d=mod(n*68-s,68)-13;
       route.at(s+d,dummy.position);
       let u=mod(hash(j,12)*64+t*1.346*speed,64)-26;
       dummy.position.x+=u+1.141*sin(j+t*2.9);dummy.position.y=-7+mod(hash(j,74)*23-t*speed,23);
       dummy.rotation.set(.636*sin(t+u)+j+t*4*speed,j+speed*t,u*.3+t*1.521);
       dummy.scale.setScalar(speed*(1-high)*1.164);
       dummy.updateMatrix();petals.setMatrixAt(j,dummy.matrix);
     }
     petals.instanceMatrix.needsUpdate=true;
   }
   let n=0;
   for(let {position,p,scale,alt,yaw} of lamps){
     position.y=alt+sin(t*.46+p.x)*1.094+2.51*cos(t*.19+p.z);
     position.x=p.x+5.619*sin(t*.127+p.z);
     dummy.position.copy(position);dummy.scale.setScalar(scale);
     dummy.rotation.set(0,yaw,.129*cos(t*1.12+p.x));
     dummy.updateMatrix();lanterns.setMatrixAt(n++,dummy.matrix);
   }
   lanterns.instanceMatrix.needsUpdate=true;
 });
 land.particles=(state,lights)=>{
   if(state.high>.43)return;
   for(let {position,scale} of lamps){
     if(position.distanceToSquared(land.view.camera.position)>180**2)continue;
     lights.add(position,scale*4.959,scale*5.229,0xff903e,.669,.13);
   }
 };
}

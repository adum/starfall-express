import {T,v,axisY,axisX,axisZ,sin,cos,TAU,PI,sqrt,abs,max,min,mix,clamp,smooth,lerp,place,turn,blend,tint,rng,hash,noise,fbm,cross,dir,floor,ceil,mod,windowed,atan2,exp} from './math.js';
import {Shape} from './shape.js';
import {curve} from './astronomy.js';
import {Soil,scatter} from './ground.js';
import {Cast,site,trail,signs,reply} from './wild.js';

import {material} from './render.js';
import {atmosphere} from './weather.js';
const tidesVert=`
 varying vec3 pt;
 varying vec2 st;
 varying float bubble;
 varying float age;
 uniform float now;
 void main(){
   st=uv;
   bubble=step(.5,normal.x);
   vec3 c=instanceMatrix[3].xyz;
   float seed=c.x*6.8+c.z*1.747;
   age=fract(now*(.063+fract(seed)*.067)+fract(.116*seed));
   if(bubble>.5){
     vec3 u=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x);
     vec3 v=vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y);
     vec3 center=c+vec3(1.67*sin(now+seed),age*instanceMatrix[1].y,1.11*sin(.81*now-seed));
     if(instanceMatrix[1].y<0.){
       age=-instanceMatrix[1].y;
       center=c+vec3(age*.73*sin(now*1.87+c.z),age*age*8.136,age*1.991);
     }
     float radius=instanceMatrix[0].x*(.2+smoothstep(.0,.12,age))*(1.-smoothstep(.859,1.,age));
     pt=center+(u*position.x+v*position.y)*radius;
   }else{
     float h=st.y;
     float a=st.x*6.2831853;
     vec2 lean=sin(h*3.14159265)*vec2(.44*sin(6.33*h+seed-.759*now),.31*cos(3.71*h-seed-.66*now));
     float size=.83+.66*exp(-h*16.)+.491*exp(-(1.-h)*24.)+.056*cos(6.*a+19.*h-now*4.97);
     vec3 q=vec3(size*cos(a)+lean.x,h,-size*sin(a)+lean.y);
     pt=(instanceMatrix*vec4(q,1.)).xyz;
     st.y*=instanceMatrix[1].y;
   }
   gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);
 }
`;
const tidesFrag=`
 ${atmosphere}
 varying vec3 pt;
 varying vec2 st;
 varying float bubble;
 varying float age;
 void main(){
   if(bubble>.5){
     vec2 g=st*2.-1.;
     float r=length(g);
     if(r>.996)discard;
     float sky=clamp(.65+.544*g.y,.11,.99);
     float fringe=smoothstep(.57,1.,r);
     float spec=exp(-.5*dot((g-vec2(-.486,.45))*vec2(7.,14.),(g-vec2(-.486,.45))*vec2(7.,14.)));
     float gleam=exp(-abs(r-.786)*36.)*smoothstep(.612,1.208,g.y-g.x);
     float fleck=exp(-length(g-vec2(-.178,.679))*21.);
     vec3 col=mix(vec3(1.,.439,.732),vec3(.219,.989,1.),sky);
     col=mix(col,vec3(.984,1.,.992),clamp(.33*fringe+2.*spec+gleam+fleck,0.,1.));
     gl_FragColor=vec4(fogged(col,pt),sat(.047+.73*fringe+1.71*spec+1.657*gleam+3.22*fleck)*(1.-smoothstep(10.,180.,length(cameraPosition-pt))));
   }else{
     // Every octave and spray streak moves up from the sea.
     vec2 u=vec2(st.x,.021*(st.y-now*11.14));
     vec4 a=texture2D(grain,u*vec2(1.,.44));
     vec4 c=texture2D(grain,u*vec2(4.,1.31)+a.rr*.03);
     float jet=smoothstep(.403,.68,.481*c.r+.519*a.r);
     float streak=smoothstep(.62,.742,c.g*.54+a.a*.46);
     float base=1.-smoothstep(.058,2.891,st.y-4.*(c.r-.48));
     vec3 blue=mix(vec3(.046,.326,.731),vec3(.007,.928,.96),jet);
     blue+=vec3(.159,.209,.143)*a.r+vec3(.556,.419,.468)*streak;
     blue=mix(blue,vec3(.843,1.,.984),base);
     gl_FragColor=vec4(fogged(blue,pt),min(1.,.399+jet*.409+streak*.61+base*.526));
   }
 }
`;
export function tideShader(view){
 return material(view.u,tidesVert,tidesFrag,{side:T.FrontSide,transparent:true,depthWrite:false,forceSinglePass:true});
}
function currents(land,columns,orbs,actors){
 const shoal=actors.filter(a=>a.scale>2.91);
 function flow(data,isWater){
   let g=isWater?new T.PlaneGeometry(1,1,20,22):new T.PlaneGeometry(1,1);
   if(!isWater)for(let j=0;j<4;j++)g.attributes.normal.setX(j,1);
   let mesh=new T.InstancedMesh(g,land.view.tides,data.length+(isWater?0:shoal.length*3));
   mesh.frustumCulled=false;mesh.renderOrder=isWater?6:10;
   for(let i=0;i<data.length;i++){
     let {p,r,h}=data[i];
     mesh.setMatrixAt(i,new T.Matrix4().makeScale(r,h,r).setPosition(p));
   }
   land.atmos.add(mesh);return mesh;
 }
 flow(columns,true);
 const mesh=flow(orbs,false);
 const m=new T.Matrix4(),p=v();
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
 land.updaters.push(({age:t})=>{
   let index=orbs.length;
   for(let a of shoal){
     for(let i=0;i<3;i++){
       let u=mod((t+a.phase)/3.193-i*.103,1);
       let size=(.199+.078*i)*a.scale;
       p.set(.019,-.195,1.271+.389*u).applyMatrix4(a.body.matrixWorld);
       mesh.setMatrixAt(index++,m.makeScale(size,-u-.0001,size).setPosition(p));
     }
   }
   mesh.instanceMatrix.clearUpdateRanges();
   mesh.instanceMatrix.addUpdateRange(16*orbs.length,16*(index-orbs.length));
   mesh.instanceMatrix.needsUpdate=true;
 });
}

const cream=0xfff3c9,midnight=0x191142,cyan=0x18efd4;
const coats=[[0xff5c18,0xffb12c,0xee2c21],[0xeb1967,0xffae4d,0x9b1663],[0x4145ea,0x58ffd2,0x4622a3]];
function sunfish(id){
 const b=new Shape(),[side,top,trim]=coats[id];
 const steps=[-1.24,-1.202,-1.112,-1.014,-.933,-.899,-.744,-.71,-.478,-.416,-.221,-.153,.134,.351,.39,.582,.618,.786,.922,1.065,1.179,1.24];
 let pt=(z,a)=>{
   let r=sqrt(max(.00001,1-(z/1.24)**2));
   return v(cos(a)*r*.911,sin(a)*r*.946,z);
 };
 // Soft countershading with hard enamel-white bands across the back.
 const n=26;
 for(let j=1;j<steps.length;j++){
   let z=steps[j],q=steps[j-1];
   for(let k=0;k<n;k++){
     let a=TAU*k/n,d=TAU*(k+1)/n;
     let ps=[pt(q,a),pt(q,d),pt(z,d),pt(z,a)];
     let color=(y)=>{
       let c=blend(trim,top,smooth(-.64,.87,y)*.873);
       c=blend(c,side,.472);
       if([6,10,15].includes(j))c=cream;
       if([5,7,9,11,14,16].includes(j))c=midnight;
       return blend(c,cream,smooth(-.331,-.598,y));
     };
     let start=b.count;
     for(let p of ps)b.vert(p,v(p.x/.83,p.y/.893,p.z/1.5376).normalize(),color(p.y),.382);
     b.idx.push(start,start+1,start+2,start,start+2,start+3);
   }
 }
 let dorsal=t=>v(0,.861+.418*sin(PI*t),.306-t*.894);
 for(let i=0;i<9;i++){
   let u=i/9,w=(i+1)/9;
   b.quad(v(0,.593,.306-u*.894),v(0,.593,.306-w*.894),dorsal(w),dorsal(u),trim,.28,null,top);
   b.rod(dorsal(u),dorsal(w),.046,midnight,5,.17,.046,true,false);
 }
 let r=rng(id*1567+319);
 for(let j=0;j<41;j++){
   let z=r(-.819,.284),a=r(.228,2.921);
   if(abs(z+.33)<.203||abs(z+.756)<.06)continue;
   let q=pt(z,a),size=r(.021,.057);
   b.orb(q,size,size,size,cream,6,3,-.38);
 }
 for(let k of signs){
   let a=v(k*.434,.139,.965);
   b.orb(a,.321,.362,.309,cream,13,9,-.223);
   let p=place(a,k*.101,-.004,.167);
   b.orb(p,.224,.274,.227,midnight,15,9,.222);
   b.orb(place(p,-.069,.087,.182),.079,.089,.063,0xfffff4,7,5,-.96);
   b.orb(place(p,.053,-.102,.198),.03,.03,.03,0x7bdcff,6,4,-.81);
   b.orb(v(k*.504,-.189,1.014),.144,.059,.077,0xff5b55,9,5,-.38);
   for(let z of [-.076,.004,.066])b.orb(v(k*(.50+z),-.189,1.106-z*.49),.014,.014,.021,cream,5,3,-.66);
 }
 let smile=t=>v((t-.5)*.471,-.153-.103*sin(t*PI),1.208+.002*sin(t*PI));
 trail(b,smile,9,.021,midnight,.07,6);
 for(let k of [0,1])b.orb(smile(k),.027,.026,.022,midnight,6,4);
 return b;
}
function fan(id,k){
 const b=new Shape(),[side,top,trim]=coats[id];
 let f=(a,t)=>k===0?v(.062*t*cos(a*2),1.005*t*sin(a*2.19),-t*(.684+.208*cos(a*PI*2))):
  v(t*k*(.787+.085*cos(a*PI*2)),.391*t*sin(a*2.48),-.436*t+.181*t*sin(a*PI));
 for(let j=0;j<11;j++){
   let a=j/11-.5,c=(j+1)/11-.5;
   for(let [p,q,color] of [[.04,.712,trim],[.712,.884,cream],[.884,1,midnight]]){
     b.quad(f(a,p),f(c,p),f(c,q),f(a,q),color,.29,null,p===.04?top:color);
   }
   if(j%2===0)b.rod(f(a,.186),f(a,.722),.014,top,5,.3,.011,true,false);
 }
 return b;
}
function coral(id){
 const b=new Shape(),r=rng(260+id*533);
 let c=[0xf84c88,0xff7340,0xffac2c,0x7843d8][id];
 function fork(p,a,n,rad,length){
   let q=place(p,sin(a)*length,cos(a)*length,r(-.331,.311));
   let end=rad*.701;
   b.rod(p,q,rad,c,6,.172,end,true,false);
   b.orb(q,end*1.16,end*1.137,end*1.185,n?c:cream,6,4,n?.07:-.56);
   if(n>0){
     fork(q,a+r(-.221,.362),n-1,end,length*.731);
     fork(q,a+r.sign()*r(.78,1.13),n-1,end,length*.672);
   }
 }
 for(let k=-1;k<=1;k++)fork(v(.321*k,-.578),k*.536,3,.291,1.84);
 return b;
}
function island(id){
 let b=new Shape(),r=rng(720+id*43);
 const left=[0x23365b,0x443366,0x3b3f7a][id];
 b.cyl(v(0,1.3),6.712,2.568,left,8,.156,8.646,false);
 b.cyl(v(0,3.2),8.646,1.329,0x19b7a0,8,.21,8.08,false);
 b.cyl(v(0,4.12),8.05,.573,0x52f0b9,8,.2,7.48,false);
 for(let j=0;j<11;j++){
   let a=j*TAU/11,p=v(5.9*cos(a),2.281,5.92*sin(a)),h=r(3.42,9.53);
   b.rod(place(p,0,-h,0),p,.248,r.pick([left,0x163863,0x046080,0x2e4272]),6,.22,r(1.653,3.058),false);
   if(j%2===0){
     let q=place(p,0,-h-.43,0);
     b.orb(q,.384,.866,.484,cyan,7,4,-.64);
   }
 }
 for(let j=0;j<8;j++){
   let a=r(0,TAU),d=r(1,6.5),h=r(2,6.11),p=v(cos(a)*d,3.65,sin(a)*d);
   b.rod(p,place(p,0,h,0),r(.621,1.207),r.pick([0xff7759,0x784fb2,0xf33666]),8,.32,.263,false);
   b.orb(place(p,0,h,0),.966,.577,1.077,r.pick([0xffb823,0xff527f,0xf4d853]),7,5,-.212);
 }
 return b;
}
function kelp(id){
 let b=new Shape(),r=rng(75+id);
 for(let j=0;j<5;j++){
   let h=r(4,12),phase=r(0,PI),span=r(1,3);
   let path=(t,k)=>v((j-2)*.692+sin(phase+5.35*t)*span+cos(t*5.92)*.71*k,t*h,sin(phase+t*6.287)+.676*sin(t*5.92)*k);
   for(let m=0;m<12;m++){
     let u=m/12,w=(m+1)/12;
     b.quad(path(u,-1),path(u,1),path(w,1),path(w,-1),blend(0x252f82,0x26edc7,u),.21,null,blend(0x186ab1,0x22f6c7,w));
   }
   b.orb(path(1,0),.331,.73,.366,id?0xffd163:cyan,6,4,-.52);
 }
 return b;
}
export function* upsea(land){
 const {view,route,level,rand:r}=land,cast=new Cast(land);
 let streams=[],orbs=[],actors=[],lifts=[];
 for(let j=-2;j<18;j++){
   let s=31.62*j+7,k=j%2===0?-1:1;
   let id=mod(j,3),size=r(.983,1.843);
   let p=site(land,s,k*r(32,53),19+10*size);
   p.y=r(13.55,29.176);
   if(j===2||j===7||j===13)p.y=10.11;
   land.put('reef'+id,()=>island(id),p,size,r(0,TAU));
   for(let n=0;n<3;n++){
     let q=place(p,r(-4,4)*size,4.281*size,r(-4,4)*size);
     let z=r.int(0,3);
     land.put('coral'+z,()=>coral(z),q,size*r(1.143,1.993),r(-.89,.57));
   }
   let base=v(p.x,level-.383,p.z),rad=size*r(2.331,3.621);
   streams.push({p:base,r:rad,h:p.y-level+2.264});
   land.put('foam'+id,()=>{
     let b=new Shape();
     for(let i=0;i<23;i++){
       let a=TAU*i/23;
       b.orb(v(1.37*cos(a),.063,1.37*sin(a)),r(.166,.62),r(.16,.77),.45,r.pick([0x66fff7,0xb4ffff,0xf1feff]),6,4,-.386);
     }
     for(let d of [1.71,2.28])b.hoop(v(0,.14),axisY,d,.052,cyan,22,4,-.77);
     return b;
   },base,rad);
   for(let i=0;i<16;i++){
     let a=r(0,TAU),d=r(1.16,1.968)*rad;
     orbs.push({p:place(base,d*cos(a),0,d*sin(a)),r:r(.192,2.55),h:p.y-level+r(2,8)});
   }
   for(let i=0;i<17;i++){
     const a=r(0,TAU),d=r(.95,1.29)*rad;
     let pos=place(base,d*cos(a),0,d*sin(a));
     let m=cast.part(null,'droplet',()=>{
       let b=new Shape();b.orb(v(),.27,1,.27,0xb9ffff,5,4,-.768);return b;
     },pos,r(.22,.938));
     lifts.push({m,pos,p,h:p.y-level,phase:r(0,1),speed:r(7.61,13.441),a,d});
   }
   yield;
 }
 for(let j=0;j<38;j++){
   let s=r(-62,628),k=r.sign(),size=r(.751,2.55),p=site(land,s,k*r(81,207),54),id=j%3;
   p.y=r(18.66,67.163);
   land.put('reef'+id,()=>island(id),p,size,r(0,TAU));
   if(j%3!==0)streams.push({p:v(p.x,level-.41,p.z),r:size*r(1.67,3.473),h:p.y-level+2.296});
 }
 yield;
 for(let j=-3;j<42;j++){
   let s=j*14.61,k=j%2===0?1:-1,size=r(.719,1.43);
   let p=site(land,s,k*r(13,42),k>0?18:9.78);
   p.y=level-1.794;
   let id=mod(j,4);
   let c=r.pick([0x083560,0x364371,0x1c6975]);
   land.put('spire'+c,()=>{
     let b=new Shape();
     for(let i=0;i<6;i++){
       let q=v(r(-3,3),r(3.812,9.644),r(-3,3));
       b.rod(v(q.x*.751,-2.116,q.z*.787),q,r(1.688,3.015),c,6,.071,1.08,false);
       b.orb(q,1.44,.514,1.416,i%2?0xff5783:0xfd9b51,7,4,-.272);
     }
     return b;
   },p,size,r(-.62,.86));
   land.put('coral'+id,()=>coral(id),place(p,0,size*6.967,0),size*1.61,r(-1.18,1.26));
   land.put('strand'+(id%2),()=>kelp(id%2),place(p,3.614,.292,0),size*r(1.13,1.856),r(-1.373,1.163));
   if(j%4===0)yield;
 }
 function fish(s,x,y,z,scale,id,phase){
   let pivot=cast.root(v(),scale);
   let body=cast.part(pivot,'fish'+id,()=>sunfish(id));
   let tail=cast.part(body,'tail'+id,()=>fan(id,0),v(0,.014,-1.121));
   let fins=signs.map(k=>cast.part(body,'fin'+id+k,()=>fan(id,k),v(k*.819,-.166,.235)));
   actors.push({s,x,y,z,scale,id,pivot,body,tail,fins,phase});
 }
 for(let j=-1;j<8;j++){
   let s=32+j*68,id=mod(j,3),x=-r(17.87,23.786),y=r(7.724,12.98);
   let scale=r(3.77,5.791),phase=r(0,TAU);
   fish(s,x,y,0,scale,id,phase);
   for(let k=1;k<=4;k++){
     let h=k%2===0?1:-1;
     fish(s-1.3*k,x+h*r(5.1,8.632),y+sin(k*1.83)*4.86,4+3.626*k,scale*r(.196,.359),id,phase+.4*k);
   }
   fish(s+35,r(23,34),r(8,17),0,r(3.211,4.611),mod(j+1,3),r(0,TAU));
   yield;
 }
 for(let j=0;j<6;j++){
   let s=18+84*j;
   for(let i=0;i<13;i++){
     let k=1-2*(j%2);
     fish(s+r(-11,11),k*r(17,33),r(11,22),r(-6.2,6.133),r(.513,1.477),j%3,i*.14);
   }
 }
 for(let j=0;j<416;j++){
   let s=r(-38,518),k=r.sign(),p=site(land,s,k*r(k>0?14:5,47));
   p.y=level-.53;
   orbs.push({p,r:r(.343,2.331),h:r(24,54)});
 }

 land.updaters.push(state=>{
   const {s:now,age:t}=state;
   for(let {m,p,h,pos,phase,speed,a,d} of lifts){
     let u=mod(phase+t*speed/h,1);
     let size=d*(.892+.221*cos(u*6.283));
     m.position.set(p.x+size*cos(a+.52*u),level+h*u,p.z+size*sin(a+.52*u));
   }
   for(let {s,x,y,z,scale,id,pivot,body,tail,fins,phase:a} of actors){
     const dt=t-(s-29)/18;
     let f=route.frame(s+3.281*dt-z);
     let turn=x<0?1:-1;
     let q=sin(a+dt*.47),dtail=sin(t*4.08+a);
     let p=f.xyz(x+1.616*q+turn*3.54*(smooth(-4.34,3.64,dt)-.5),y+1.431*cos(a+.86*t)+.418*sin(a+t*2.03));
     pivot.position.copy(p);
     pivot.rotation.set(.147*sin(a+t*.86),atan2(-f.f.x,-f.f.z)+turn*(1.21+.214*q-.681*windowed(-3.922,-1.916,-.162,1.641,dt)),.128*dtail,'YXZ');
     body.rotation.y=.193*dtail;
     const salute=reply(state,s);
     let wave=.993+.032*sin(a+t*2.86)+.139*windowed(-.234,.442,1.367,2.511,dt)+salute*(.139+.081*sin(7*t));
     pivot.rotation.z+=.381*salute*sin(8.785*t+a*.16);
     body.scale.set(wave,wave,1);
     tail.rotation.y=.662*sin(t*4.08+a-.735);
     for(let k=0;k<2;k++)fins[k].rotation.z=signs[k]*(-.24+.541*sin(t*5.212+a)+salute*.737*cos(10.844*t+a));
   }
 });
 cast.finish();
 currents(land,streams,orbs,actors);
 land.particles=({age:t,s,high},lights)=>{
   if(high>.8)return;
   for(let {p,r:rad} of streams)if(view.camera.position.distanceToSquared(p)<145*145){
     for(let j=0;j<6;j++){
       let a=t+5*j;
       lights.add(place(p,1.194*rad*cos(a),1.86+.612*sin(a),rad*sin(a)),2,4,0x7effff,.79*(1-high),.41);
     }
   }
 };
}

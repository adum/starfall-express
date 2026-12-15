import {T,v,dir,axisX,axisY,axisZ,orient,turn,place,lerp,cross,PI,TAU,sin,cos,mod,smooth,windowed,mix,clamp,abs,hash,floor,rng,min,max} from './math.js';
import {Shape} from './shape.js';
import {material} from './render.js';
import {atmosphere} from './weather.js';
import {black,panel,steel,silver,hot,gold,volt,mint,lilac,stop} from './blocks.js';
import {enclosed} from './district.js';

const sides=[-1,1],colors=[0xff9e09,0xe0d4c2,0xd51c51,0x185a86,0x323251,0x664cef];
function skyCab(id){
 const b=new Shape(),body=colors[id],glass=0x133562,lamp=0xb9fbff;
 const ring=(h,w,a,z)=>{
   let f=-a+.26,r=z-.27,d=w-.24;
   return [v(-d,h,-a),v(d,h,-a),v(w,h,f),v(w,h,r),v(d,h,z),v(-d,h,z),v(-w,h,r),v(-w,h,f)];
 };
 const keel=ring(-.62,.972,2.05,2.11),chassis=ring(-.34,1.16,2.524,2.52);
 const fender=ring(.075,1.196,2.53,2.56),bonnet=ring(.25,1.094,2.29,2.281);
 const p=ring(.256,1.017,1.696,1.91),q=ring(.94,.857,.715,1.34);
 const roof=ring(1.031,.88,.7,1.31);
 b.band(keel,chassis,black,.58);b.cap(keel,steel,.46);
 b.band(chassis,fender,body,.52);b.band(fender,bonnet,body,.45);b.cap(bonnet,body,.55);
 b.band(p,q,glass,.981);b.band(q,roof,body,.44);b.cap(roof,body,.71);
 for(let j=0;j<8;j++)b.bar(p[j],q[j],.078,.067,panel,.68);
 b.bar(v(0,.43,-1.51),v(0,.902,-.811),.045,.04,silver,.44);
 b.block(v(0,-.193,-2.536),1.893,.235,.068,black,.4);
 b.block(v(0,-.075,-2.582),1.791,.058,.049,lamp,-.97);
 b.block(v(0,-.089,2.53),1.94,.211,.149,black,.65);
 b.block(v(0,-.064,2.63),1.81,.079,.055,stop,-1);
 b.block(v(0,-.354,2.522),.554,.215,.071,0xffeb89,-.56);
 b.block(v(0,-.675,0),1.09,.162,3.532,volt,-.851);
 for(let s of sides){
   b.bar(v(s*1.038,.273,.26),v(s*.871,.964,.33),.131,.127,black,.62);
   b.block(v(s*1.198,-.183,0),.068,.161,4.318,black,.54);
   b.block(v(s*1.238,-.241,.06),.072,.072,3.871,mint,-.891);
   b.block(v(s*.778,-.069,-2.574),.437,.177,.1,lamp,-1);
   b.block(v(s*.757,-.043,2.624),.414,.146,.117,stop,-.99);
   b.bar(v(s*1.04,-.045,1.652),v(s*1.116,.437,2.53),.139,.269,body,.42);
   if(id===0)for(let k=0;k<9;k++)b.block(v(s*1.218,-.069+.089*(k%2),k*.212-.83),.043,.089,.177,0xffefa2,.23);
   for(let z of [-1.57,1.57]){
     let p=v(s*1.212,-.387,z);
     b.cyl(p,.468,.527,black,10,.74,.423);
     b.cyl(place(p,0,.23,0),.461,.154,body,10,.43);
     b.cyl(place(p,0,.32,0),.303,.048,0x0c2031,10,.33);
     b.cyl(place(p,0,-.297,0),.431,.138,volt,10,-.96,.458);
     b.hoop(place(p,0,.36,0),axisY,.245,.041,volt,10,4,-.89);
   }
 }
 if(id===0){
   b.block(v(0,1.102,.33),1.144,.127,.583,black,.42);
   b.block(v(0,1.287,.33),.992,.248,.47,0xffcc48,-.974);
   for(let j=0;j<4;j++)b.block(v(-.31+j*.2,1.292,.58),.127,.139,.053,black);
 }
 return b;
}
function sentry(){
 const b=new Shape();
 b.orb(v(),1.342,.86,.869,panel,16,8,.761);
 b.orb(v(0,.29,-.066),1.278,.654,.822,0xd2dcec,18,6,.601);
 b.block(v(0,-.147,.641),1.734,.462,.332,black,.42);
 for(let j of [-1,1]){
   b.bar(v(.84*j,0,0),v(1.706*j,.24,0),.43,.49,steel,.58);
   b.cyl(v(1.687*j,.233),.602,.561,panel,10,.698);
   b.cyl(v(1.687*j,.544),.624,.146,0xf1ecef,10,.698);
   b.cyl(v(1.687*j,.628),.402,.068,black,10,.72);
   b.cyl(v(1.687*j,-.059),.53,.111,volt,10,-.96);
   b.orb(v(1.693*j,.131,.559),.173,.083,.104,j===1?stop:volt,7,5,-.91);
   b.rod(v(.864*j,.5,-.227),v(1.071*j,1.413,-.427),.037,black,5,.67);
   b.orb(v(1.071*j,1.413,-.427),.097,.09,.09,stop,6,4,-.83);
 }
 b.rod(v(0,0,.648),v(0,0,1),.594,black,16,.59);
 b.hoop(v(0,0,1.02),axisZ,.49,.058,silver,20,5,.63);
 b.hoop(v(0,0,1.049),axisZ,.337,.056,hot,20,5,-.994);
 b.orb(v(0,0,1.05),.206,.206,.103,stop,12,6,-1);
 b.cyl(v(0,-.765),.511,.337,black,14,.63);
 b.cyl(v(0,-.961),.439,.094,0xb6ffff,14,-.981);
 return b;
}
const beamV=`
 attribute float ratio;
 varying vec3 P,N;
 varying float level;
 void main(){
   level=ratio;
   vec4 p=modelMatrix*vec4(position,1.);
   P=p.xyz;N=mat3(modelMatrix)*normal;
   gl_Position=projectionMatrix*viewMatrix*p;
 }
`;
const beamF=`
 ${atmosphere}
 varying vec3 P,N;
 varying float level;
 void main(){
   vec3 E=normalize(cameraPosition-P);
   float edge=pow(abs(dot(E,normalize(N))),1.42);
   float fog=texture2D(grain,P.xy*.062+vec2(.04,.081)*now).r;
   float a=(.14+edge*.86)*(.64+.72*fog)*exp(-level*3.906)*(1.-level*level);
   gl_FragColor=vec4(.386,.741,1.,a*(.209+.291*smoothstep(5.,15.,length(cameraPosition-P))));
 }
`;
function shafts(land){
 const b=new Shape();
 b.rod(v(),v(0,-1),.037,0xffffff,24,0,.267,true,false);
 const g=b.geometry(),att=[];
 for(let i=0;i<b.pos.length;i+=3)att.push(-b.pos[i+1]);
 g.setAttribute('ratio',new T.Float32BufferAttribute(att,1));
 const mat=land.view.cityBeam??=material(land.view.u,beamV,beamF,{transparent:true,depthWrite:false,blending:T.AdditiveBlending,forceSinglePass:true});
 return ()=>{
   let m=new T.Mesh(g,mat);m.renderOrder=31;
   land.atmos.add(m);return m;
 };
}
export function traffic(land){
 const {route,view}=land;
 const fleet=[],patrol=[],beam=shafts(land);
 const cab=(speed,start,lane,level,id,s=.993)=>{
    const mesh=land.actor('cab'+id,()=>skyCab(id),v(),s);
    fleet.push({mesh,speed,start,lane,level,id,s});
 };
 // Offset timetables produce overtakes and crossings at different heights.
 for(let j=-4;j<7;j++){
   cab(28.6,-38+107*j,-7.69,4.57,(j+6)%6,1.018);
   cab(-31.3,271+87*j,5.58,-3.128,(j+8)%6,.836);
   cab(-23,173+137*j,-5.528,-2.52,(j+7)%6,.793);
 }
 for(let j=-4;j<10;j++){
   cab(-26,108+j*66,8.68,-11.68,(j+8)%6,.796);
   cab(32,-47+j*56,-7.81,-13.83,(j+10)%6,.768);
 }
 for(let [s,k,y] of [[11,-1,9.33],[82,-1,9.41],[131,1,11.341],[238,1,10.41],[277,-1,9.8],[393,-1,9.211],[460,1,17.93]]){
   const mesh=land.actor('observer',sentry,v(),1.021);
   const shaft=beam();
   patrol.push({s,k,mesh,shaft,y});
 }
 const lanes=(d,x,y)=>{
   const p=route.at(d),q=route.frame(d);
   return v(p.x+q.r.x*x,y,p.z+q.r.z*x);
 };
 land.updaters.push(state=>{
   const {age,t,s}=state;
   const wave=windowed(.03,.45,1.68,2.43,state.wave);
   for(const car of fleet){
     let {mesh,speed,start,lane,level,id}=car;
     const d=start+speed*age,forward=speed>0?1:-1;
     mesh.visible=d>-124&&d<595&&d>s-18&&d<s+173&&state.high<.89;
     if(!mesh.visible)continue;
     const h=level+.29*sin(d*.098+id)+.16*sin(t*3.8+id);
     const x=lane+.327*cos(d*.088+id);
     const a=lanes(d-1.5*forward,x,h),b=lanes(d+1.5*forward,x,h);
     orient(mesh,lerp(a,b,.5),dir(a,b),.076*sin(d*.056+id));
   }
   for(const drone of patrol){
     let {s:d,k,mesh,shaft,y}=drone;
     mesh.visible=shaft.visible=d>s-21&&d<s+123&&state.high<.81;
     if(!mesh.visible)continue;
     let a=t*1.088+d;
     const x=k*(7.39+.681*cos(a)),h=y+.566*sin(a*1.44)+.349*wave*cos(state.wave*7.38);
     let p=lanes(d+1.581*sin(a*.685),x,h);
     mesh.position.copy(p);
     let turn=-k*(.219+.29*sin(a)+.624*smooth(44,6,d-s));
     mesh.rotation.set(.136+.14*sin(a)+wave*.164*sin(7.42*state.wave),turn,cos(a*2.)*.101,'YXZ');
     const hit=route.at(d-11.5+9.6*cos(a*.71));
     hit.x+=k*(3.8+3.6*sin(a*.891))*(1.-wave);hit.y=-4.3;
     const pos=mesh.localToWorld(v(0,-.961,0));
     shaft.position.copy(pos);shaft.scale.setScalar(pos.distanceTo(hit));
     shaft.quaternion.setFromUnitVectors(v(0,-1,0),dir(pos,hit));
   }
 });
 return (state,lights)=>{
   let eye=view.camera.position;
   for(const {mesh:m,speed,s} of fleet){
     if(!m.visible||m.position.distanceToSquared(eye)>14100)continue;
     const back=speed>0,c=back?0xff2815:0xa1eaff;
     for(let k of sides){
       const p=m.localToWorld(v(.76*k,-.05,back?2.71:-2.72));
       lights.add(p,3.62*s,1.98*s,c,.744,.45);
     }
     const p=m.localToWorld(v(0,-.88,0));
     lights.add(p,5.18*s,1.96*s,volt,.412,.031);
   }
   for(const {mesh:m} of patrol){
     if(!m.visible)continue;
     let p=m.localToWorld(v(0,0,1.174));
     lights.add(p,5.03,1.62,0xff3428,.89,.27);
     p=m.localToWorld(v(0,-1.036,0));
     lights.add(p,4.26,3.27,0x7ce5ff,1,.258);
   }
 };
}

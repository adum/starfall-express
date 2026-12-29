import {T,axisY,cross,v,orient,sin,cos,PI,place,tint,smooth,windowed,mix} from '../math.js';
import {Shape} from '../shape.js';
import {greeting} from './line.js';

// Use the model's own space for the fine guard hairs, so the grain
// follows the neck when an animal looks up from the brush.
const vs=`
 attribute vec4 ink;
 uniform mat4 shadowMatrix;
 varying vec3 P,N,fur,local,shadowUV;
 void main(){
   vec4 point=modelMatrix*vec4(position,1.);
   P=point.xyz;
   N=mat3(modelMatrix)*normal;
   fur=ink.rgb;
   local=position;
   shadowUV=(shadowMatrix*point).xyz;
   gl_Position=projectionMatrix*viewMatrix*point;
 }
`;
const fs=`
 varying vec3 P,N,fur,local,shadowUV;
 void main(){
   vec3 E=normalize(cameraPosition-P),n=normalize(N);
   if(dot(n,E)<0.)n=-n;
   vec2 uv=vec2(local.z+.48*local.x,local.y+.539*local.x);
   vec4 speckle=texture2D(grain,uv*vec2(.078,.104));
   vec4 hair=texture2D(grain,uv*vec2(.407,.153)+speckle.rg*.016);
   n=normalize(n+.315*(hair.rga-.5));
   float nl=dot(n,lightDir);
   float light=shadow(shadowUV,max(0.,nl),P);
   vec3 fill=vec3(.111,.051,.026)+ambient*(.59+.228*n.y);
   vec3 bounce=direct*max(0.,.782*nl+.172)*light;
   vec3 paint=fur*(.597+.413*speckle.a+.368*hair.g);
   vec3 edge=sun*pow(1.-sat(dot(E,n)),3.)*(.04+.118*light);
   vec3 c=paint*(fill+bounce)+edge;
   gl_FragColor=vec4(fogged(c,P),1.);
 }
`;
export const coatLight={vs,fs};

const ivory=0xd8cbb4,hoof=0x352722,ear=0x693c25;
const sides=[-1,1];

// Broad bases at the brow taper to two ridged tips, curling down
// behind the jaw and then forwards on the outside of each cheek.
function horn(b,side){
 const point=u=>{
   const a=6.08*u-.43,r=.194-.072*u;
   return v(side*(.096+.152*smooth(0,.84,u)),.004+.86*r*cos(a),
     .054+r*sin(a)-.103*u**6);
 };
 const n=Shape.tile?18:40;
 let last;
 for(let i=0;i<=n;i++){
   const u=i/n,p=point(u),f=point(u+.002).sub(point(u-.002)).normalize();
   // Keep each ring's first vertex pointing out of the spiral.
   const x=v(side,0,0);
   x.addScaledVector(f,-x.dot(f)).normalize();
   const y=cross(f,x);
   const width=(.088-.077*u)*((i&1)?.973:1.024);
   const ring=[];
   for(let k=0;k<8;k++){
     const a=k*PI*.25;
     ring.push(p.clone().addScaledVector(x,cos(a)*width).addScaledVector(y,sin(a)*width*.91));
   }
   const c=tint(0xc4a67b,((i&1)?.87:.96)-.124*u);
   if(last)b.band(last,ring,c,.047);
   else b.cap(ring,c,0,true);
   last=ring;
 }
 b.cap(last,0x897357);
}

function head(type,coat){
 const b=new Shape(),light=tint(coat,1.31);
 b.orb(v(),.134,.138,.17,coat,11,7);
 b.orb(v(0,-.031,-.114),.109,.116,.127,light,10,7);
 b.rod(v(0,-.02,-.113),v(0,-.124,-.263),.107,coat,9,0,.071);
 b.orb(v(0,-.14,-.25),.079,.069,.101,ivory);
 b.orb(v(0,-.119,-.325),.063,.039,.041,hoof,9,5);
 for(const side of sides){
   const x=side*.119;
   b.orb(v(.867*x,.006,-.117),.021,.019,.029,0x251c14,7,5,.38);
   b.rod(v(.73*x,.026,.078),v(x*1.59,.102,.163),.048,coat,7,0,.005);
   b.rod(v(.91*x,.053,.064),v(x*1.56,.106,.141),.028,ear,6,0,.004);
   if(type==='ram')horn(b,side);
   if(type==='ewe'){
     const root=v(.61*x,.079),knee=v(.813*x,.209,.048);
     b.rod(root,knee,.038,0xa28763,7,.029,.024);
     b.rod(knee,v(x,.276,.118),.024,0x876745,7,.03,.004);
   }
 }
 return b;
}

// Use each individual hoof's height on the triangulated shelf. The rear
// hocks bend outwards and the knees sit in front of the fetlocks.
function body(type,coat,feet){
 const b=new Shape(),dark=tint(coat,.74),pale=tint(coat,1.27);
 const bulk=type==='ram'?1.089:1;
 b.orb(v(0,.731,.045),.204*bulk,.209,.47,ivory,14,7);
 b.orb(v(0,.804),.237*bulk,.248,.546,coat,16,9,0,true,.842);
 b.orb(v(0,.797,.382),.205,.208,.213,ivory,12,7);
 b.orb(v(0,.827,-.319),.223*bulk,.26,.233,dark,12,7);
 b.rod(v(0,.939,.493),v(0,.782,.622),.059,dark,7,0,.042);
 for(const [x,y,z,back] of feet){
   const thigh=v(x*.91,.761,back?.313:-.337);
   b.orb(thigh,back?.135:.119,back?.264:.237,back?.177:.145,coat,10,7);
   const knee=v(x,.528+y*.22,back?.282:-.348+(z+.37)*.43);
   const hock=v(x,.312+y*.66,back?z+.072:z-.006);
   const foot=v(x,y+.087,z);
   b.rod(thigh,knee,.124,coat,8,0,.072);
   b.rod(knee,hock,.076,pale,7,0,.042);
   b.orb(hock,.041,.055,.045,pale,7,4);
   b.rod(hock,foot,.033,back?tint(ivory,.786):pale,7,0,.027);
   b.rod(foot,place(foot,0,-.127,-.022),.033,hoof,7,0,.054);
 }
 return b;
}

function neck(coat){
 const b=new Shape();
 b.rod(v(),v(0,.387,-.337),.188,coat,10,0,.109);
 b.rod(v(0,-.053,-.114),v(0,.352,-.407),.114,tint(coat,1.18),9,0,.062);
 return b;
}

// Only the last bend has a herd. Two ewes and their lambs shelter on
// lower benches while the big rams stand in profile above them.
const shelf=[
 [387,12.7,-1.63,1.115,'ram'],[394.5,8.91,-1.97,.911,'ewe'],
 [396,9.21,-2.542,.604,'lamb'],[412.9,9.08,-1.089,.574,'lamb'],
 [414.7,9.56,-1.686,.931,'ewe'],[421,14.3,1.391,1.051,'ram']
];
export function* bighorns(land){
 const group=[];
 const {route,ground,elevation,view}=land;
 for(const [i,[s,x,yaw,size,type]] of shelf.entries()){
   const frame=route.frame(s),p=frame.xyz(x);
   const forward=frame.f.clone().setY(0).normalize().multiplyScalar(cos(yaw)).addScaledVector(frame.r,sin(yaw));
   const right=cross(forward,axisY);
   const feet=[];
   let h=0;
   for(const side of sides)for(const back of [false,true]){
     const dx=side*(back?.153:.131);
     const dz=(back?.398:-.379)+.052*side*cos(2.51*i);
     const q=p.clone().addScaledVector(right,dx*size).addScaledVector(forward,-dz*size);
     const y=elevation(q.x,-q.z);
     feet.push([dx,y,dz,back]);
     h+=.25*y;
   }
   p.y=h;
   for(const foot of feet)foot[1]=(foot[1]-h)/size;
   const coat=type==='ram'?0x805134:type==='ewe'?0x986a45:0xb78b60;
   const root=body(type,coat,feet).mesh(view.canyonFX.coatLight,ground);
   orient(root,p,forward);
   root.scale.setScalar(size);
   const throat=new T.Mesh(land.model('neck'+type,()=>neck(coat)),view.canyonFX.coatLight);
   const skull=new T.Mesh(land.model('head'+type,()=>head(type,coat)),view.canyonFX.coatLight);
   root.add(throat);throat.add(skull);
   throat.position.set(0,.859,-.347);
   throat.userData.mobile=true;
   skull.position.set(0,.386,-.338);
   group.push({throat,skull,s,type,target:{node:root,y:.884,radius:size*1.19,kind:type}});
   yield;
 }
 land.updaters.push(({s,age,wave})=>{
   const hail=greeting(age,wave);
   for(const [i,{throat,skull,s:at,type,target}] of group.entries()){
     const grazing=type!=='ram';
     const passing=s-at;
     const alert=windowed(-45+i*2.31,-32+i*2.31,6,28,passing);
     const lift=Math.max(alert,hail);
     const pitch=mix(grazing?-1.366+.138*sin(2.39*age+i):-.17,.044+.156*hail,lift);
     throat.rotation.x=pitch+.041*sin(age*3.16+i);
     skull.rotation.x=-.438*pitch-.114+.043*sin(5.6*age+i);
     skull.rotation.y=(i===5?-1:1)*(.171*sin(age*1.7+i)+lift*(.916*smooth(-32,2,passing)-.34));
     skull.rotation.z=.051*sin(age*2.315+i);
     if(passing> -88&&passing<9)land.targets.push(target);
   }
 });
}

import {T,v,axisY,axisX,axisZ,sin,cos,TAU,PI,sqrt,abs,max,min,mix,clamp,smooth,lerp,place,turn,blend,tint,rng,hash,noise,fbm,cross,dir,floor,ceil,mod} from './math.js';
import {Shape} from './shape.js';
import {boulder,grasses,shrub,tuft} from './foliage.js';
import {Soil,scatter} from './ground.js';
import {atmosphere} from './weather.js';
import {material} from './render.js';

const palettes=[
 [0x563aa8,0xbd44df,0xff86d8,0xffc795],
 [0x242596,0x2477bb,0x41e6eb,0xd6fffc],
 [0x421581,0xa83c98,0xff558b,0xffd466],
 [0x1a458e,0x19a29c,0x88ffce,0xb3fff6],
 [0x273faa,0x5083ff,0xa499fc,0xe4eaff]
];
function mushroom(index,small=false){
 let r=rng(index*367+27),b=new Shape(),[dark,mid,glow,spot]=palettes[index%5];
 let size=small?10:18,spread=small?3.29:r(4.59,6.75);
 let lean=r(-.157,.224),height=r(7.29,11.27),H=r(.357,.72)*spread;
 const ring=(radius,y,undulate=0)=>{
   let points=[];
   for(let j=0;j<size;j++){
     let t=TAU*j/size,q=radius*(1+.041*cos(3*t+.7)+.039*cos(5*t));
     points.push(v(q*cos(t)+lean*min(y,height),y+undulate*sin(4*t+.824),q*sin(t)));
   }
   return points;
 };
 let last,stem=[[-.17,1.43,0x261642,0],[.16,1.103,0x51388b,0],[.59,.606,0x8548ad,-.257],[.87,.714,0x986bdd,-.26],[1,1.737,glow,-.63]];
 for(let [y,w,c,f] of stem){
   let points=ring(w,y*height);
   if(last)b.band(last,points,tint(c,.63),f,true,null,null,y<0?c:blend(c,glow,.25));
   last=points;
 }
 let base=ring(spread,height-H*.29,.135);
 for(let i=0;i<size;i++){
   let j=(i+1)%size;
   b.quad(last[i],last[j],base[j],base[i],i%2?mid:glow,-.6,null,glow);
   if(!small)b.rod(last[i],base[i],.046,spot,4,-.82,.086,false,false);
 }
 last=base;
 let old=glow;
 const bands=[[1,-.18,glow,-.91],[.99,-.08,spot,-.97],[.97,.02,glow,-.81],[.862,.361,mid,-.37],[.69,.682,blend(mid,dark,.48),-.27],[.429,.883,dark,-.25],[.131,.996,blend(dark,mid,.368),-.32]];
 for(let [q,y,c,f] of bands){
   const pts=ring(q*spread,height+H*y,.132*q);
   b.band(last,pts,old,f,true,null,null,c);old=c;
   if(!small && (y===.361||y===.682)){
     for(let i=0;i<size;i+=2){
       let m=pts[i],p=last[i],a=lerp(m,p,r(.26,.64));
       const R=r(.104,.394);
       b.orb(a,R,R*.86,R,spot,6,4,-.897,false);
     }
   }
   last=pts;
 }
 b.cap(last,dark,-.44);
 return b;
}
function basalt(i){
 let b=new Shape(),r=rng(23+i);
 for(let j=0;j<6;j++){
   let x=j===0?0:r(-3,3.5),z=j===0?0:r(-2.7,2.9),h=j===0?11:r(3.4,8.5);
   let ex=r(-.31,.31)*h;
   let color=r.pick([0x483a87,0x443870,0x195280,0x284982]);
   b.rod(v(x,-1,z),v(x+ex,h,z),1.82,color,6,0,1.586,false);
   b.rod(v(x+ex,h,z),v(x+ex,h+3.71,z),1.601,0x644fc1,6,-.23,.014,false);
   b.rod(v(x+ex,h-.131,z),v(x+ex,h+.038,z),1.611,i%2===0?0x35eaea:0xf28fd5,6,-.74,1.62,false,false);
 }
 return b;
}
function starflower(i){
 let b=new Shape(),col=palettes[i];
 b.orb(v(0,.05),1.13,.13,1.12,0x146778,9,3,.26,false);
 for(let j=0;j<10;j++){
   let a=j*TAU/10,d=v(cos(a)*.54,.67+.35*(j%2),sin(a)*.54);
   b.rod(v(0,.13),d.clone().multiplyScalar(.648),.05,col[1],5,-.416,.22,false,false);
   b.rod(d.clone().multiplyScalar(.648),d,.22,col[2],5,-.723,.009,false,false);
 }
 b.orb(v(0,.626),.234,.281,.24,0xffe68b,8,5,-1);
 return b;
}
const veilV=`
 uniform float now;
 varying vec3 pos,norm;
 varying vec2 t;
 varying float part;
 attribute float fringe;
 void main(){
   vec3 p=position;
   float phase=now*1.47+dot(modelMatrix[3].xz,vec2(.097,.118));
   float s=sin(phase),h=max(0.,-p.y);
   float pulse=1.+.089*s;
   p.xz*=pulse;
   p.y*=1.-.073*s;
   if(fringe>.0){
     p.x+=.142*h*sin(phase+fringe+h*.637);
     p.z+=.154*h*cos(phase*.861+fringe*2.+h*.758);
     p.y+=h*.047*cos(phase*1.335+fringe);
   }else p.y+=.072*sin(uv.x*50.27+phase)*uv.y;
   vec4 pt=modelMatrix*vec4(p,1.);
   pos=pt.xyz;norm=normalize(mat3(modelMatrix)*normal);t=uv;part=fringe;
   gl_Position=projectionMatrix*viewMatrix*pt;
 }
`;
const veilF=`
 ${atmosphere}
 varying vec3 pos,norm;
 varying vec2 t;
 varying float part;
 void main(){
   float r=1.-abs(dot(normalize(cameraPosition-pos),normalize(norm)));
   float q=.5+.5*sin(modelMatrixFix);
   vec3 low=mix(vec3(.66,.22,.97),vec3(.08,.48,.94),q);
   vec3 hi=mix(vec3(1.,.49,.74),vec3(.21,1.,.98),q);
   vec3 col;
   float fade;
   if(part>0.){
     col=mix(hi,low,t.y)+vec3(.15);
     fade=(.38+.44*cos(t.y*7.-now+part)*.5)*(1.-t.y*.83);
   }else{
     float vein=pow(.5+.5*cos(t.x*75.398),21.);
     float lip=smoothstep(.85,.99,t.y);
     col=mix(low,hi,r*.67+.23*t.y)+hi*vein*.39;
     col=mix(col,vec3(1.),lip*.85);
     fade=.44+.48*r+.21*lip+.16*vein;
   }
   fade*=1.-smoothstep(60.,218.,length(cameraPosition-pos));
   if(biome==21.)fade*=1.-smoothstep(22.,81.,length(cameraPosition-pos));
   gl_FragColor=vec4(col,fade);
 }
`.replace('modelMatrixFix','pos.x*.042+pos.z*.026');
function jellyGeometry(){
 let data=[],face=[],coord=[],fringe=[];
 function add(p,u,w,k){
   data.push(p.x,p.y,p.z);coord.push(u,w);fringe.push(k);
 }
 let n=48,m=13;
 for(let j=0;j<=m;j++){
   let a=j*PI*.56/m,h=cos(a)*2.226;
   for(let i=0;i<=n;i++){
     let t=i*TAU/n,r=sin(a)*2.62*(1+.052*cos(12*t));
     let p=v(r*cos(t),h+.164*cos(t*12)*sin(a),r*sin(t)),k=data.length/3;
     add(p,i/n,j/m,0);
     if(i>0&&j>0)face.push(k-n-2,k-1,k-n-1,k-n-1,k-1,k);
   }
 }
 let rand=rng(650);
 for(let i=0;i<22;i++){
   let t=i*TAU/22,R=rand(.33,2.122),height=rand(3.226,7.032);
   for(let j=0;j<=17;j++){
     let a=j/17,p=v(R*cos(t)*(.8+.113*a),.6-height*a,R*sin(t));
     let w=(.15-.118*a)*(i%2?.41:1),k=data.length/3;
     add(place(p,-w,0,-.41*w),0,a,i+1);add(place(p,w,0,.41*w),1,a,i+1);
     if(j>0)face.push(k-2,k-1,k,k,k-1,k+1);
   }
 }
 let geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(data,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(coord,2));
 geo.setAttribute('fringe',new T.Float32BufferAttribute(fringe,1));
 geo.setIndex(face);geo.computeVertexNormals();return geo;
}
export function jellyShader(view){
   return material(view.u,veilV,veilF,{transparent:true,depthWrite:false,forceSinglePass:true});
}
export function jellyfish(land,spots){
 const geo=jellyGeometry(),mat=land.view.jelly;
 const actors=[];
 for(let [x,y,z,scale] of spots){
   let mesh=new T.Mesh(geo,mat);
   mesh.scale.setScalar(scale);
   mesh.position.set(x,y,z);mesh.renderOrder=14;
   land.atmos.add(mesh);actors.push({mesh,x,y,z,scale});
 }
 land.updaters.push(({t})=>{
   for(let {mesh,x,y,z,scale} of actors){
     mesh.position.y=y+scale*.966*sin(t*.781+x)+2.77*sin(t*.28+z);
     mesh.position.x=x+4.32*cos(t*.146+y);
     mesh.rotation.z=.119*cos(t*.338+x);
   }
 });
 return actors;
}
export function* nocturne(land){
 const {seed,route,level,rand:r}=land;
 const soil=new Soil(land,(x,z,d,s,k)=>{
   const q=fbm(x*.029,z*.029,k);
   return level-3.1+(q-.416)*27+sin(s*.045)*1.55+smooth(33,155,d)*14;
 },(x,y,z,k)=>{
   let w=noise(x*.081,z*.081,k+5),base=blend(0x2a2054,0x141b41,w);
   return blend(0x21a2be,blend(base,0x397696,clamp((y-level)*.185)*w),smooth(level,level+2.66,y));
 });
 yield* soil.build(3.35,308);
 let specks=[],flowers=[];
 const cluster=(p,d,scale,small=false)=>{
   const i=r.int(0,4);
   land.put('gill'+i+small,()=>mushroom(i,small),p,scale,r(0,TAU),r(-.13,.13));
   if(d<99&&scale>.38&&!small)specks.push([place(p,0,scale*8.54,0),scale*14,palettes[i][2]]);
 };
 for(let i=0;i<27;i++){
   let f=route.frame(-24+21*i),k=i%2===0?-1:1;
   let p=f.xyz(k*r(27,57)),q=soil.spot(p.x,p.z),d=land.range(p.x,p.z);
   if(d<24)continue;
   q.y-=1.07;cluster(q,d,min((d-13)*.076,r(1.33,2.274)));
 }
 yield;
 scatter(land,soil,-39,590,3.27,12,151,(p,s,side,d)=>{
   if(side>0&&d<18.39)return;
   if(p.y<level-2&&d<38)return;
   let size=min((d-8)*.082,r(.396,1.656));
   if(size<.24)return;
   cluster(place(p,0,-.56,0),d,size,d>107);
 });
 yield;
 scatter(land,soil,-57,590,4.83,54,211,(p,s,side,d)=>{
   let i=r.int(0,4),sz=r(.7,3.77);
   land.put('crag'+i,()=>basalt(i),place(p,0,-1.83,0),v(sz*.84,sz,sz*.75),r(0,TAU));
 });
 yield;
 scatter(land,soil,-34,514,.79,4.37,66,(p,s,side,d)=>{
   let k=r.int(0,4),sz=r(.411,1.435);
   if(p.y>level+.33){
     let kind=r.int(0,2);
     if(kind===0)cluster(place(p,0,-.29,0),d,sz*.26,true);
     if(kind===1)land.put('fern'+k,()=>grasses(k,[0x317c96,0x4458b2,0x4ed2cf],[0x5ceacc,0xff81f1,0x4fa8ff]),p,sz*2.26,r(0,TAU));
     if(kind===2)land.put('rock'+k,()=>boulder(k,0x533575),place(p,0,-.23,0),v(sz*1.71,sz*1.433,sz*1.334),r(0,TAU));
   }else{
     p.y=level+.073;
     land.put('lily'+k,()=>starflower(k),p,sz,r(0,TAU));
     flowers.push([place(p,0,.78*sz,0),sz*3.4,palettes[k][2]]);
   }
 });
 yield;
 const spots=[[-23,20,-58,1.69],[26,18.8,-132,1.81],[-69,20,-191,2.25]];
 for(let s of [43,89,186,273,379,471]){
   const side=s===86||s===379?1:-1;
   for(let j=0;j<4;j++){
     let w=route.frame(s+r(-6,38)).xyz(side*r(12,69));
     spots.push([w.x,r(16,28)+2*j,w.z,j===0?r(1.62,2.41):r(.42,1.33)]);
   }
 }
 let medusae=jellyfish(land,spots);
 land.particles=(state,lights)=>{
   const {t,s,high}=state;
   if(high>.2)return;
   const eye=land.view.camera.position;
   for(let [p,size,c] of specks)if(eye.distanceToSquared(p)<124**2)lights.add(p,size,size*.754,c,.49);
   for(let [p,size,c] of flowers)if(eye.distanceToSquared(p)<67**2)lights.add(p,size,size,c,.74,.31);
   for(let {mesh,scale} of medusae){
     let p=mesh.position;if(p.distanceToSquared(eye)>145**2)continue;
     lights.add(p,12*scale,10*scale,0x36afff,.47);
   }
   for(let i=0;i<284;i++){
     let n=hash(i,seed),z=hash(i,18);
     let d=mod(i*8.329-s,118)-9,pt=route.at(d+s);
     pt.x+=(n-.533)*79+sin(t*.834+i)*1.159;
     pt.y=-5+z*21+1.8*sin(i+1.4*t);
     let size=.208+.49*hash(i,7);
     lights.add(pt,size,size,n>.65?0x75fff4:0xffd45b,.719+.55*sin(i+t*2.98),.81);
   }
 };
}

import {T,v,axisY,axisZ,PI,TAU,sin,cos,sqrt,abs,mix,lerp,max,min,place,tint,turn,rng,smooth,windowed,dir} from './math.js';
import {Shape} from './shape.js';
import {material} from './render.js';
import {atmosphere} from './weather.js';
import {column,basalt,peat,slate,grey,stone,turf,moss} from './basalt.js';

const wash=0xfff0c8,cerise=0xd8271d,trim=0x922d22,slop=0x822315;
const pitch=0x12232c,rail=0x17313e,copper=0xb46c38,brass=0xffbb53,rust=0x703821;
const teal=0x1b5b67,flame=0xffcb57;

// Cross the moving cone with a plane containing its axis and perpendicular to
// the line of sight. Ease out of the sheet as the lens turns directly on us.
const beamVS=`
 ${atmosphere}
 varying vec2 pos;
 varying vec3 world;
 varying float light;
 void main(){
   vec3 axis=normalize(vec3(beaconDir.x*position.z,beaconDir.y,beaconDir.z*position.z));
   vec3 sight=normalize(eye-lampRoom);
   vec3 side=cross(axis,sight);
   float across=max(.0001,length(side));
   float range=position.x;
   vec3 center=lampRoom+axis*range;
   float r=2.+.149*range;
   world=center+side*(position.y*r/across);
   pos=position.xy;
   float near=1.-smoothstep(168.,388.,distance(eye,lampRoom));
   float forward=max(0.,dot(axis,sight));
   light=near*(1.-high)*soundings.z*(.717+.134*night+.222*forward);
   light*=smoothstep(.031,.154,across);
   gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }
`;
const beamFS=`
 ${atmosphere}
 varying vec2 pos;
 varying vec3 world;
 varying float light;
 void main(){
   float l=pos.x,y=abs(pos.y),t=soundings.x;
   vec4 dust=texture2D(grain,vec2(.00471*l-.141*t,.103*pos.y+.013*t+world.z*.005));
   float fall=(1.-smoothstep(79.,228.,l))*58./(58.+l);
   float body=(1.-smoothstep(.441,.781,y))*.412+exp(-4.9*y*y)*.321+exp(-7.5*y)*.274;
   float s=.656+dust.r*.397+dust.g*.229;
   float level=(.654+exp(-.049*l)*1.04)*s*body*fall*light;
   level*=smoothstep(.216,1.53,l)*smoothstep(6.31,31.,length(world-eye));
   vec3 warm=mix(vec3(1.,.682,.311),vec3(1.,.876,.557),exp(-4.*y*y));
   gl_FragColor=vec4(warm,level);
 }
`;
export function beaconPaint(view){
 return material(view.u,beamVS,beamFS,{depthWrite:false,transparent:true,forceSinglePass:true,blending:T.AdditiveBlending});
}
function beacon(land){
 const g=new T.BufferGeometry(),tri=[],positions=[];
 for(let side of [-1,1])for(let j=0;j<=32;j++){
   let x=228*(j/32)**1.523,i=positions.length/3;
   positions.push(x,1,side,x,-1,side);
   if(j)tri.push(i-2,i-1,i,i,i-1,i+1);
 }
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(tri);
 const cone=new T.Mesh(g,land.view.seaFX.beam);
 cone.name='Rotating Fresnel beam';cone.frustumCulled=false;cone.renderOrder=23;
 land.atmos.add(cone);
}

function* heart(land,r){
 const p=land.islet,b=new Shape();
 // A roughly elliptical skerry, rising on the exposed western side.
 b.cyl(place(p,.55,-7.2,0),15.601,15.65,basalt,23,.257,9.156,false);
 for(let j=0;j<26;j++){
   const a=j*2.3982;
   const edge=j<14,R=edge?r(10.84,14.096):r(6.964,8.186);
   const x=R*sin(a),z=.926*R*cos(a);
   const top=(edge?-3.473:.32)+r(-1.513,1.152)+max(0.,-sin(a))*(edge?3.736:2.36);
   const first=b.pos.length;
   column(b,place(p,x,-14.421,z),r(2.65,5.182),r(2.971,5.388),14.421+top,r,
     {lean:r(-1.821,1.314),lawn:top>-.64,tilt:-.071});
   for(let q=first;q<b.pos.length;q+=3){
     const x=b.pos[q]-p.x,z=b.pos[q+2]-p.z;
     const margin=smooth(9.921,13.323,sqrt(x*x+z*z));
     b.pos[q+1]=min(b.pos[q+1],1.216+2.337*margin);
   }
   if(j%10===6)yield;
 }
 for(let j=0;j<16;j++){
   const a=r(0,TAU),R=r(14.652,20.07);
   column(b,place(p,R*sin(a),-14.633,R*cos(a)),r(1.492,4.261),r(1.246,4.713),r(5.661,11.137),r,{spike:r(.328,.716)});
 }
 b.mesh(land.view.terrain,land.ground);
}
function hut(b,base,size,yaw,roof=cerise){
 const p=(x,y,z)=>turn(v(x*size,y*size,z*size),yaw).add(base);
 const box=(x,y,z,w,h,d,c,fn=.232)=>b.block(p(x,y,z),w*size,h*size,d*size,c,fn,yaw);
 box(0,-.23,0,6.663,1.231,4.446,slate);
 box(0,1.404,0,6.152,2.763,3.821,wash);
 for(let side of [-1,1]){
   const x=3.075*side;
   b.tri(p(x,2.722,1.922),p(x,2.722,-1.922),p(x,4.422,0),wash);
   b.quad(p(-3.396,2.542,2.216*side),p(3.396,2.542,2.216*side),p(3.396,4.428,0),p(-3.396,4.428,0),roof,.447);
   box(0,2.534,side*2.172,6.83,.216,.183,trim);
   for(let j=-3;j<=3;j++)b.rod(p(.927*j,2.538,2.216*side),p(.927*j,4.428,0),.037*size,trim,5,.465);
   box(2.714*side,4.036,0,.563,1.97,.661,0xffd491);
   box(2.714*side,4.931,0,.724,.272,.785,pitch);
   for(let s of [-1,1]){
     box(1.966*s,1.676,side*1.923,1.133,1.372,.198,teal);
     box(1.966*s,1.676,side*2.013,.825,1.061,.146,flame,-.851);
     box(1.966*s,1.676,side*2.133,.067,1.061,.096,pitch);
   }
   box(0,1.161,side*1.913,1.079,2.364,.211,trim);
   box(0,1.703,side*2.056,.558,.661,.131,flame,-.838);
 }
 box(0,4.413,0,6.81,.156,.229,trim);
}
function fence(b,p,h,R,a,d,n,bright=false){
 let prev;
 for(let j=0;j<=n;j++){
   const phi=mix(a,d,j/n);
   const point=y=>place(p,R*sin(phi),h+y,R*cos(phi));
   let posts=[point(0),point(.681),point(1.312)];
   b.rod(posts[0],point(1.386),.058,rail,6,.495,.041);
   if(prev)for(let i=1;i<3;i++){
     b.rod(prev[i],posts[i],i===2?.072:.027,i===2&&bright?brass:rail,5,.411);
   }
   prev=posts;
 }
}
function pier(land,b){
 const p=land.islet;
 b.cyl(place(p,0,-1.031,0),10.663,4.317,slate,28,.222,9.464,false);
 b.cyl(place(p,0,1.014,0),9.648,.552,stone,28,.327);
 b.cyl(place(p,0,1.332,0),9.831,.158,0xc8b294,28,.336);
 fence(b,p,1.371,9.294,1.25,TAU+.899,36);
 hut(b,place(p,1.339,1.426,-6.358),1.148,.986);
 hut(b,place(p,-5.371,1.392,3.794),.841,.473,slop);
 const lower=(x,y,z)=>turn(v(x,y,z),1.088).add(p);
 for(let j=0;j<18;j++){
   let z=9.485+j*.392,h=1.38-j*.441;
   b.block(lower(0,h-.792,z),2.431,1.671,.501,j%2?grey:stone,.314,1.088);
   if(j%4===0)for(let k of [-1,1])b.cyl(lower(k*1.238,h+.027,z),.09,2.173,rail,7,.412);
 }
 for(let sign of [-1,1])b.rod(lower(1.238*sign,2.467,9.485),lower(1.238*sign,2.467-.441*16,9.485+.392*16),.084,rail,7,.521);
 // Twin fog sirens face seaward from the keeper's hut.
 const foot=lower(3.16,1.376,7.766);
 b.cyl(place(foot,0,1.588,0),.221,3.49,rail,9,.361);
 for(let k of [0,.817]){
   let q=place(foot,0,2.419+k,0),d=place(q,1.061,0,1.067);
   b.rod(q,d,.218,copper,12,.433,.563);
   b.rod(d,place(d,.022,0,.022),.492,pitch,12,.117);
 }
}
function tower(land,b){
 const pt=land.islet;
 const y=(h,x=0,z=0)=>place(pt,x,h,z);
 function band(h,k,start,end,c,finish=.289){
   b.cyl(y((h+k)*.5),start,k-h,c,42,finish,end);
 }
 band(1.36,2.287,4.972,4.826,stone);
 band(2.287,2.562,4.922,4.922,wash);
 band(2.562,2.721,4.864,4.487,trim);
 const R=h=>4.362-.1087*(h-2.72);
 let levels=[2.72,5.819,9.771,13.392,16.951];
 for(let i=0;i<4;i++){
   const a=levels[i],d=levels[i+1];
   band(a,d,R(a),R(d),i%2===0?wash:cerise,.323);
   band(d-.108,d+.015,R(d)+.082,R(d)+.062,i%2===0?0xefdbaf:trim,.391);
 }
 for(let i=0;i<3;i++){
   for(let face of [1.116,2.573,4.61,.119]){
     if(i===0&&face===.119)continue;
     const h=[7.613,11.613,15.211][i];
     const P=(x,y,d)=>turn(v(x,h+y,R(h+y)+d),face).add(pt);
     b.block(P(0,0,.019),.947,1.573,.327,rail,.451,face);
     b.block(P(0,0,.206),.603,1.207,.077,flame,-.849,face);
     b.block(P(0,0,.265),.084,1.234,.089,teal,.387,face);
     b.block(P(0,0,.269),.659,.073,.096,teal,.518,face);
     b.block(P(0,-.8,.181),1.102,.187,.594,0xfad6ae,.296,face);
   }
 }
 const door=(x,h,d)=>turn(v(x,h,R(h)+d),.876).add(pt);
 b.block(door(0,3.934,.071),1.934,2.965,.47,pitch,.371,.876);
 b.block(door(0,3.937,.262),1.533,2.821,.382,teal,.421,.876);
 b.block(door(0,4.511,.489),.771,.786,.092,flame,-.827,.876);
 b.block(door(0,5.553,.343),2.343,.324,1.093,trim,.354,.876);
 for(let j=0;j<6;j++)b.block(door(0,2.395-j*.212,.521+.396*j),2.027,.592,.508,stone,.283,.876);
 band(16.891,17.321,2.884,3.008,pitch);
 band(17.321,17.654,3.172,3.428,wash);
 band(17.654,17.837,3.44,3.505,trim);
 for(let j=0;j<18;j++){
   let a=j*TAU/18;
   const P=(r,h)=>y(h,r*sin(a),r*cos(a));
   b.bar(P(2.764,16.319),P(4.439,18.126),.238,.316,rail,.534);
   b.bar(P(2.764,17.858),P(4.356,18.026),.216,.234,pitch,.443);
 }
 band(17.861,18.301,4.579,4.579,pitch,.424);
 band(18.298,18.434,4.626,4.626,cerise,.458);
 band(18.431,18.522,4.56,4.52,wash);
 band(18.501,19.297,2.706,2.608,cerise);
 band(19.292,19.595,2.779,2.781,rail,.477);
 band(19.582,19.726,2.618,2.615,brass,.481);
 fence(b,pt,18.497,4.311,0,TAU,27,true);
 // The rings are a rotating Fresnel drum housed in an iron cage.
 for(let j=0;j<12;j++){
   let a=TAU*j/12;
   const P=(e,h)=>y(h,e*sin(a),e*cos(a));
   b.rod(P(2.371,19.63),P(2.371,22.238),.083,rail,7,.591);
   if(j%2===1)b.rod(P(2.375,19.671),y(22.172,2.378*sin(a+PI/6),2.378*cos(a+PI/6)),.04,rail,6,.595);
 }
 band(22.198,22.329,2.687,2.687,brass,.589);
 band(22.316,22.554,2.947,2.947,rail,.511);
 band(22.543,22.67,3.053,3.053,trim);
 band(22.666,23.173,3.016,2.414,cerise);
 band(23.165,23.881,2.419,1.552,cerise);
 band(23.872,24.636,1.556,.407,cerise);
 for(let j=0;j<12;j++){
   let a=TAU*j/12;
   b.rod(y(22.687,3.038*sin(a),3.038*cos(a)),y(24.644,.352*sin(a),.352*cos(a)),.049,trim,5,.434);
 }
 band(24.623,24.945,.516,.485,pitch);
 b.orb(y(25.261),.446,.461,.446,brass,14,8,.636);
 b.cyl(y(26.361),.081,2.612,rail,7,.41);
 b.rod(y(26.957,1.731,.489),y(26.957,-1.731,-.489),.064,pitch,6,.376);
 b.tri(y(27.587,1.685,.469),y(26.963,.474,.141),y(26.338,1.685,.469),trim);
 b.tri(y(27.289,-1.229,-.34),y(26.963,-2.023,-.58),y(26.619,-1.229,-.34),brass);
}
function lens(){
 const b=new Shape();
 b.cyl(v(),1.434,2.481,0xffffac,18,-1);
 for(let side of [-1,1]){
   const m=v(0,0,side*1.361);
   b.orb(m,1.166,1.196,.66,0xffffdf,14,8,-1);
   for(let j=0;j<4;j++)b.hoop(place(m,0,0,(.243+j*.113)*side),axisZ,1.144-j*.199,.051,0xffc049,18,4,-.844);
   b.cyl(v(1.446*side,0,0),.19,2.448,copper,8,.431);
 }
 return b;
}
function semaphore(land){
 const p=place(land.islet,-3.822,1.243,7.183);
 const b=new Shape();
 b.cyl(place(p,0,4.331,0),.106,9.388,rail,8,.473,.059);
 b.orb(place(p,0,9.141,0),.167,.167,.167,brass,8,5,.519);
 for(let side of [-1,1])b.rod(place(p,side*2.152,.261,0),place(p,0,5.537,0),.029,pitch,5,.341);
 b.mesh(land.view.surface,land.ground);
 const g=new Shape(),nu=15,nv=3;
 for(let j=0;j<nu;j++)for(let k=0;k<nv;k++){
   g.quad(v(),v(),v(),v(),k===1?wash:cerise,.327,axisZ);
 }
 let flag=g.mesh(land.view.surface,land.ground);
 flag.userData.mobile=true;flag.frustumCulled=false;
 const attr=flag.geometry.attributes.position;attr.setUsage(T.DynamicDrawUsage);
 land.updaters.push(({age:t})=>{
   let i=0;
   const sample=(j,k)=>{
     const u=j/nu,step=k/nv;
     const wind=t*10.793-u*9.4-.852*step;
     attr.setXYZ(i++,p.x+3.774*u,p.y+8.786-1.928*step+u*(sin(wind)*.263+.31*sin(4.131*t-u*3.1)),
        p.z-.76*u+u*(.514*sin(wind)+.284*cos(.492*wind)));
   };
   for(let j=0;j<nu;j++)for(let k=0;k<nv;k++){
     sample(j,k);sample(j,k+1);sample(j+1,k+1);sample(j+1,k);
   }
   attr.needsUpdate=true;
   flag.geometry.computeVertexNormals();
 });
}
export function* lighthouse(land){
 const r=rng(land.seed+776);
 yield* heart(land,r);yield;
 const b=new Shape();
 pier(land,b);yield;
 tower(land,b);
 b.mesh(land.view.surface,land.ground).name='Skerry light';
 yield;
 const light=land.lantern;
 const eye=land.actor('Fresnel',lens,light);
 const targets=[{node:eye,radius:6.2},{node:eye,y:-8.3,radius:6.4},{node:eye,y:-16.1,radius:7.2}];
 beacon(land);semaphore(land);
 land.updaters.push(state=>{
   eye.rotation.y=land.bearing;
   if(state.age>11.826&&state.age<17.738)land.view.keeperTarget=targets;
 });
 land.lanterns=(state,lights)=>{
   const camera=land.view.camera.position;
   const cover=windowed(5.9,7.134,8.153,9.407,state.age)*.33+windowed(10.685,11.824,18.517,19.677,state.age);
   const near=cover*(1-state.high);
   if(near<.001)return;
   const flare=land.aperture;
   const scale=near*land.view.u.soundings.value.z;
   const P=light.clone().addScaledVector(dir(light,camera),2.46);
   lights.add(P,12.831,12.831,0xffb13a,scale*(.84+flare*.442),.66);
   lights.add(P,25.41,25.41,0xff9643,scale*(.227+flare*.45),.293);
   lights.add(P,6.672,6.672,0xffffb9,scale*.943,.677);
   lights.add(P,55,2.678,0xffe8a1,scale*(.196+flare*.741),.847);
   lights.add(P,71.39,66.713,0xffc377,scale*flare*.253,.111);
 };
}


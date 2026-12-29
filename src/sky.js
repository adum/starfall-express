import {T,v,axisY,mix,sin,cos,PI,TAU,rng,clamp,place,min,max,lerp,hash} from './math.js';
import {alpineClouds} from './mountain/air.js';
import {canyonSky,banks} from './canyon/light.js';
import {stageSky} from './petri/light.js';
import {nightSky} from './lanterns/light.js';
import {whaleSky} from './skywhale/light.js';
import {arcadeSky} from './arcade/light.js';
import {mountainSky,lakeLayer} from './mountain/light.js';
import {engineSky} from './magitech/light.js';
import {inkSky} from './library/light.js';
import {basinSky} from './oilfield/light.js';
import {emberSky} from './embers-light.js';
import {midnight} from './laundry/stage.js';
import {jungleSky} from './jungle/light.js';
import {junctionSky,moonlet,satellite} from './junction/light.js';
import {lunarSky} from './moon-light.js';
import {solarSky} from './sun-light.js';
import {castleSky} from './castle-light.js';
import {mawSky} from './maw-light.js';
import {rumbleSky} from './rumble-light.js';
import {pianoSky} from './piano-light.js';
import {atmosphere} from './weather.js';
import {material} from './render.js';

import {atlanticSky} from './cape-light.js';
import {skyScenes} from './alien-light.js';
import {binarySky} from './lodestar-light.js';
import {deepSky,surfaceFromOrbit,orbitalLimb} from './deepsky.js';

const skyVert=`
 varying vec3 worldDir;
 void main(){
   vec3 view=vec3(position.xy/vec2(projectionMatrix[0][0],projectionMatrix[1][1]),-1.);
   worldDir=view*mat3(viewMatrix);
   gl_Position=vec4(position.xy,1.,1.);
 }
`;
const skyFrag=`
 ${atmosphere}
 uniform vec2 resolution;
 varying vec3 worldDir;
 vec3 planet(vec3 col,vec3 d,vec3 center,vec3 data,vec3 A,vec3 B,float density,float pattern,float timer){
   float front=dot(d,center);
   if(front<.38)return col;
   vec3 right=normalize(cross(center,vec3(0.,1.,0.)));
   vec3 up=cross(right,center);
   vec2 uv=vec2(dot(d,right),dot(d,up))/(front*data.x);
   float c=cos(data.y),s=sin(data.y);
   uv=mat2(c,-s,s,c)*uv;
   float rad=length(uv);
   if(rad>3.2)return col;
   float pixel=max(fwidth(rad),.0005);
   float glow=exp(-max(0.,rad-1.)*5.);
   col+=B*glow*.21*density;
   float ring=length(uv*vec2(1.,4.06));
   float width=max(fwidth(ring),.001);
   vec3 light=normalize(vec3(-.70,.66,.43));
   if(rad<1.+pixel){
     vec3 n=vec3(uv,sqrt(max(0.,1.-rad*rad)));
     float t=n.y;
     vec2 st=n.xy*.074+vec2(n.z*.04+.013*pattern+timer*.00017,.09);
     vec4 q=texture2D(grain,st);
     float bands=t+.035*(q.a-.5)+.03*(texture2D(grain,st*2.5).x-.5)+n.z*.055;
     float n1=texture2D(grain,vec2(.21*pattern+n.x*.013,bands*.19)).x;
     float stripes=.45*sin(bands*32.)+.25*sin(bands*67.)+.11*cos(bands*184.)+.07*sin(26.*bands);
     float h=.28+.45*n1+.27*stripes+.3*(q.a-.45);
     h=mix(h,.18+.7*q.a+.25*(n1-.5),step(.5,pattern));
     vec3 pc=mix(A,B,sat(h));
     float lux=dot(n,light);
     float glare=.30*pow(sat(dot(n,normalize(light+vec3(0.,0.,1.)))),6.);
     pc=pc*(.49+.68*max(0.,lux))+B*glare;
     pc+=B*pow(1.-n.z,1.7)*.48;
     pc=mix(mix(A,zenith,.62),pc,smoothstep(-.22,.18,lux)*.65+.35);
     pc+=.26*B*smoothstep(.88,1.,rad);
     col=mix(col,pc,density*(1.-smoothstep(1.-pixel,1.+pixel,rad)));
   }
   if(data.z>.01&&(uv.y<0.||rad>1.-pixel)&&ring>1.18&&ring<2.14){
     float r=ring+width*.14;
     float b=smoothstep(1.20,1.32,r)*(1.-smoothstep(1.84,1.93,r));
     float edge=1.-smoothstep(.006,.006+width,abs(r-2.015));
     float gap=1.-smoothstep(.017,.017+width,abs(r-1.702));
     float az=.70+.18*cos(31.*r)+.09*cos(132.*r)+.07*cos(251.*r);
     float shade=1.-.55*smoothstep(.53,.93,uv.x)*smoothstep(.25,.55,uv.y+.41);
     vec3 tone=mix(A,B,.56+.44*az)*1.2*shade;
     col=mix(col,tone,sat((b*az*(1.-gap)+edge*.75)*data.z*density*1.25));
   }
   return col;
 }
 ${deepSky}
 ${surfaceFromOrbit}
 ${skyScenes}
 ${atlanticSky}
 ${pianoSky}
 ${rumbleSky}
 ${mawSky}
 ${castleSky}
 ${emberSky}
 ${solarSky}
 ${lunarSky}
 ${junctionSky}
 ${jungleSky}
 ${basinSky}
 ${inkSky}
 ${engineSky}
 ${mountainSky}
 ${arcadeSky}
 ${whaleSky}
 ${nightSky}
 ${stageSky}
 ${canyonSky}
 ${midnight}
 ${binarySky}
 void main(){
   vec3 d=normalize(worldDir);
   vec3 col=gradientSky(d);
   float glow=max(0.,dot(d,sunDir));
   col+=sun*pow(glow,73.)*.31;
   float size=biome==1.?.0056:(biome==4.?.004:.0013);
   col=mix(col,vec3(1.,.989,.83),smoothstep(1.-size-.0003,1.-size,glow));
   if(biome==2.){
     vec2 u=d.xz/(.43+max(0.,d.y));
     float line=.044+.28*texture2D(grain,u*.133+vec2(now*.002,0.)).r;
     float beam=exp(-9.5*abs(d.y-line))*smoothstep(line-.026,line+.012,d.y);
     float line2=.168+.296*texture2D(grain,u*.22+vec2(.13+now*.0032,.16)).x;
     beam+=exp(-12.*abs(d.y-line2))*smoothstep(line2-.023,line2+.009,d.y)*.48;
     col+=mix(vec3(.06,.87,.69),vec3(.59,.17,.93),smoothstep(-.9,.42,d.x))*
       (.17+texture2D(grain,vec2(u.x*.78+.01*now,.4)).x)*beam*.97;
   }
   if(biome==30.)col=rooftopSky(d);
   else if(biome==31.)col=monsoon(d);
   else if(biome==41.)col=desertAir(d);
   else if(biome==40.)col=labSky(d);
   else if(biome==39.)col=silkSky(d);
   else if(biome==38.)col=cloudSea(d);
   else if(biome==37.)col=gameSky(d);
   else if(biome==36.)col=alpineSky(d);
   else if(biome==35.)col=engineSky(d);
   else if(biome==34.)col=librarySky(d);
   else if(biome==33.)col=redrockSky(d);
   else if(biome==32.)col=vec3(.019,.034,.076);
   else if(biome==29.)col=switchyard(d);
   else if(biome==28.)col=seleneSky(d);
   else if(biome==27.)col=coronaSky(d);
   else if(biome==26.)col=ashSky(d);
   else if(biome==25.)col=summerSky(d);
   else if(biome==24.)col=passSky(d);
   else if(biome==23.)col=riftSky(d);
   else if(biome==22.)col=palaceSky(d);
   else if(biome==21.){
     col=mix(reefCeiling(d),col,smoothstep(sea-1.,sea+11.,altitude));
     if(altitude>sea&&d.y<0.)
       col=mix(col,reefSurface(d),smoothstep(0.,.066,-d.y)*smoothstep(0.,10.,altitude-sea));
   }
   else if(biome==20.){
     vec2 p=vec2(dot(d,normalize(vec3(-sunDir.z,0.,sunDir.x))),d.y-sunDir.y);
     float r=max(abs(p.x),abs(p.y));
     col=gradientSky(d)+sun*(.12*(1.-smoothstep(.12,.124,r))+.14*(1.-smoothstep(.089,.092,r))+.22*pow(glow,58.));
     col=mix(col,vec3(1.,1.,.86),1.-smoothstep(.064,.066,r));
   }
   else if(biome==19.)col=mix(texture2D(stormMap,gl_FragCoord.xy/resolution).rgb,col,smoothstep(.16,.985,high));
   else if(biome==18.)col=lodeSky(d);
   else if(biome==14.)col=overcast(d);
   else if(biome==16.){
     col+=vec3(.685,.364,.151)*pow(sat(dot(d,sunDir)),9.);
     col=mix(col,horizon,.32*(1.-smoothstep(.0,.331,abs(d.y))));
   }else if(biome==15.){
     col+=vec3(.543,.291,.113)*pow(sat(dot(d,sunDir)),8.);
     col=mix(col,horizon,.508*(1.-smoothstep(.0,.362,abs(d.y))));
   }else if(biome>=6.)col=wildSky(col,d);
   else if(biome==5.){
     float r=length(d-orbDir)/orbData.x;
     col+=vec3(1.,.249,.036)*(.61*exp(-abs(r-1.)*4.2)+.18*exp(-abs(r-1.)*1.47));
     col=mix(vec3(.079,.055,.141),col,smoothstep(.983,1.,r));
     col+=vec3(1.,.77,.30)*1.58*exp(-abs(r-1.)*72.);
   }else col=planet(col,d,orbDir,orbData,planetA,planetB,.67+night*.21,biome==1.||biome==4.?1.:0.,now);
   if(biome<6.)col=planet(col,d,normalize(vec3(.61,.3,-1.)),vec3(.044,-.12,0.),planetA,planetB,.67,1.,now);
   float cirrus=texture2D(grain,(d.xz/max(.12,d.y)+vec2(now*.003,0.))*.051).a;
   if(biome!=14.&&biome<18.)col=mix(col,cloudHigh,smoothstep(.48,.94,cirrus)*.26*smoothstep(-.09,.25,d.y));
   if(high>.001){
     vec3 stars=cosmos(d);
     if(sector==3.){
       stars=starSun(stars,d,flyDir,flyData.x,0.);
       stars=starSun(stars,d,moonDir,moonData.x,1.);
     }else{
       if(sector==4.)stars=vortex(stars,d);
       else stars=planet(stars,d,flyDir,flyData,flyA,flyB,.989,flyPattern,flightTime);
       stars=planet(stars,d,moonDir,moonData,mix(vec3(.12,.227,.59),veilB,.28),mix(vec3(.833,.923,1.),cold,.421),1.,1.-flyPattern,flightTime);
     }
     stars=homeward(stars,d);
     float blendSky=biome==28.&&phase>943.?max(space,smoothstep(.65,.994,high)):space;
     if(sector==GREAT_COMET&&phase<816.)blendSky=smoothstep(.0,.693,space);
     col=mix(col,stars,blendSky);
   }
   col=mix(col,cloudHigh,mist*.75);
   if(stratus>0.)col=mix(col,reentryCloud(d),stratus);
   if(biome==13.&&winter.w< -2.64)col=mix(col,cloudFront(d),incomingSnow());
   float dither=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
   if(biome==16.)col=mix(col,vec3(.059,.177,.204),.986*smoothstep(0.,80.,-cameraPosition.z)*(1.-smoothstep(222.,395.,-cameraPosition.z))*(1.-high));
   gl_FragColor=vec4(col+dither/255.,1.);
 }
`;
const cloudVert=`
 ${atmosphere}
 attribute vec3 origin;
 attribute vec3 info;
 varying vec2 tex;
 varying float opacity,lightness;
 void main(){
   vec3 center=origin;
   vec3 rt=normalize(cross(center,vec3(0.,1.,0.)));
   vec3 up=normalize(cross(rt,center));
   float k=mod(info.z,8.);
   tex=vec2((mod(k,2.)+position.x+.5)/2.,(3.-floor(k*.5)+position.y+.5)/4.);
   bool nearCloud=info.z>=8.;
   if(nearCloud){
     center=origin-cameraPosition;
     if(biome==36.){
       float swap=sign(sin(origin.x*7.31+origin.y*.76));
       rt*=swap;
       up*=.674+.187*sin(origin.z*2.27);
       center.x+=info.x*.079*sin(now*.143+origin.z*.115);
       center.z+=info.x*.068*cos(now*.121+origin.x*.042);
     }
     rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
     up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
     opacity=smoothstep(2.,14.,length(center))*(1.-smoothstep(108.,300.,length(center)))*(1.-space*.92);
     if(biome==36.){
       float height=smoothstep(19.,96.,altitude);
       float depth=-(mat3(viewMatrix)*center).z;
       opacity=smoothstep(25.,84.,depth)*(1.-smoothstep(297.,414.,depth));
       opacity*=mix(.416,.862,height)*(1.-smoothstep(.1,.89,high));
       if(info.x<41.)opacity*=.43;
     }
     if(biome==12.)opacity*=.53;
     if(biome==14.)opacity*=.799;
     // A wide patch can cover the lens even when its centre is far to one
     // side. Feather in view depth before crossing its plane.
     if(biome>=14.||(sector==GREAT_COMET&&phase>816.))opacity*=smoothstep(3.,32.,-(mat3(viewMatrix)*center).z)*(1.-stratus);
     if(biome==13.)opacity*=1.-incomingSnow();
     if(mirrorPass>.5)opacity=0.;
   }else{
     float t=biome==41.?(now-36.*floor((now+6.)/36.))*.00038:now*.0021;
     mat2 rot=mat2(cos(t),sin(t),-sin(t),cos(t));
     center.xz=rot*center.xz;
     rt.xz=rot*rt.xz;
     up.xz=rot*up.xz;
     center.y-=altitude*.31;
     opacity=(biome==17.?.33:biome==16.?.294:biome==14.?.103:biome==13.?.64:biome==12.?.067:biome==7.||biome==8.?.15:biome==11.?.27:biome==2.||biome==5.?.32:.96)*(1.-high);
   }
   if(biome==41.){
     rt*=sign(cos(origin.x+origin.y));
     up*=.512+.139*sin(origin.z*.33);
     opacity*=.483*(1.-stratus);
   }
   lightness=info.y;
   vec3 p=center+(rt*position.x+up*position.y*.5)*info.x;
   gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*p,1.);
 }
`;
const cloudFrag=`
 ${atmosphere}
 uniform sampler2D vapor;
 varying vec2 tex;
 varying float opacity,lightness;
 void main(){
   vec4 c=texture2D(vapor,tex);
   if(biome==41.){
     vec4 fleck=texture2D(grain,tex*vec2(3.5,7.3));
     vec4 cell=texture2D(grain,tex*vec2(1.154,1.273));
     c.a*=smoothstep(.173,.518,.64*cell.r+.22*fleck.a+.14*c.a);
     c.r=sat(c.r+.743*(.57*cell.g+.43*fleck.r-.47));
   }
   vec3 tint=mix(cloudLow,cloudHigh,sat(c.r*.83+c.g*.18));
   tint+=vec3(.16,.10,.03)*pow(c.r,4.)*(1.-night);
   tint=mix(tint,haze,lightness);
   gl_FragColor=vec4(tint,c.a*opacity);
 }
`;
function clouds(list,mat){
 const g=new T.BufferGeometry(),o=[],p=[],w=[],i=[];
 for(const [pos,size,light,k] of list){
   const n=p.length/3;
   for(let [x,y] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){
     p.push(x,y,0);o.push(...pos.toArray());w.push(size,light,k);
   }
   i.push(n,n+1,n+2,n,n+2,n+3);
 }
 for(const [name,data] of [['position',p],['origin',o],['info',w]])g.setAttribute(name,new T.Float32BufferAttribute(data,3));
 g.setIndex(i);
 const mesh=new T.Mesh(g,mat);
 mesh.frustumCulled=false;mesh.renderOrder=9;
 return mesh;
}
const starVert=`
 ${atmosphere}
 uniform vec2 resolution;
 attribute vec3 seed;
 varying vec3 star;
 ${orbitalLimb}
 float clearSky(vec3 center,float radius){
   float edge=inversesqrt(1.+radius*radius);
   return 1.-smoothstep(edge-.0006,edge+.0001,dot(center,position));
 }
 void main(){
   vec3 pos=position;
   gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*pos*1550.,1.);
   float rate=.8+seed.y*2.;
   float twinkle=.81+.19*mix(sin(seed.x*9.+now*rate),sin(seed.x*9.+flightTime*rate),space);
   float skyMask=clearSky(orbDir,orbData.x)*clearSky(normalize(vec3(.61,.3,-1.)),.044);
   skyMask*=clearSky(sunDir,biome==1.?.107:(biome==4.?.091:.052));
   if(biome==29.){
     skyMask*=clearSky(${moonlet},.035);
     skyMask*=clearSky(${satellite},.051);
   }
   float orbitMask=1.;
   if(high>.001){
     float limb=limbHeight(pos.x);
     orbitMask=clearSky(flyDir,flyData.x)*clearSky(moonDir,moonData.x)*smoothstep(limb,limb+.018,pos.y);
   }
   float light=max(space,night*(1.-high)*.84)*mix(skyMask,orbitMask,space);
   if(biome==30.||biome==32.||biome==33.||biome==34.||biome==35.||biome==36.||biome==38.||biome==39.||biome==40.||biome==41.)light*=space;
   if(biome==13.)light*=1.-incomingSnow();
   light*=1.-stratus;
   float fade=smoothstep(-.1-space*.47,.22-space*.55,position.y);
   float radius=(1.15+seed.z*2.25+4.3*pow(seed.z,8.));
   gl_PointSize=max(1.,radius*clamp(resolution.y/990.,.55,1.7));
   star=mix(vec3(.55,.76,1.),vec3(1.,.84,.53),seed.y)*(.55+seed.z)*twinkle*light*fade*(1.+.459*space);
 }
`;
const starFrag=`
 varying vec3 star;
 void main(){
   vec2 p=abs(gl_PointCoord-.5)*2.;
   float r=length(p);
   float c=exp(-r*r*6.)+.21*max(0.,1.-r)+.29*exp(-32.*min(p.x,p.y))*(1.-min(1.,r));
   gl_FragColor=vec4(star*c,1.);
 }
`;
export class Sky {
 constructor(view){
   let u=view.u;
   view.horizon=material(u,skyVert,skyFrag,{depthWrite:false});
   const sky=new T.Mesh(new T.PlaneGeometry(2,2),view.horizon);
   sky.frustumCulled=false;sky.renderOrder=5;
   sky.layers.enable(lakeLayer);
   view.misc.add(sky);
   const cm=this.cloudMat=material(u,cloudVert,cloudFrag,{transparent:true,depthWrite:false,forceSinglePass:true});
   let rand=rng(324),list=[];
   for(let i=0;i<32;i++){
     let t=TAU*(i+rand(-.36,.36))/32,rad=rand(850,1070);
     list.push([v(sin(t)*rad,rand(19,64)-17,-cos(t)*rad),rand(308,575),rand(.21,.49),i%8]);
   }
   for(let i=0;i<13;i++){
     let t=TAU*(i+rand(-.24,.24))/13,rad=rand(630,830);
     let y=rand(45,140),width=rand(234,466);
     if(sin(t)<-.23&&sin(t)>-.72&&cos(t)>.42)y=-35;
     list.push([v(sin(t)*rad,y,-cos(t)*rad),width,rand(.025,.18),(i*5+1)%8]);
   }
   this.belt=clouds(list,cm);view.misc.add(this.belt);
   let pts=[],b=[];
   for(let i=0;i<10500;i++){
     let a=rand(0,TAU),y=rand(-1,1),r=Math.sqrt(1-y*y);
     pts.push(sin(a)*r,y,-cos(a)*r);b.push(rand(),rand(),rand()**3);
   }
   let g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
   g.setAttribute('seed',new T.Float32BufferAttribute(b,3));
   this.stars=new T.Points(g,material(u,starVert,starFrag,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
   this.stars.frustumCulled=false;this.stars.renderOrder=6;view.misc.add(this.stars);
 }
 bank(route){
   if(route.canyon)return clouds(banks(route.index),this.cloudMat);
   if(route.mountain){
     const cloud=clouds(alpineClouds(route.index),this.cloudMat);
     cloud.layers.enable(lakeLayer);
     return cloud;
   }
   if(route.vale||route.reef||route.piano||route.rumble||route.maw||route.castle||route.embers||route.sun||route.moon||route.junction||route.laundry||route.jungle||route.caverns||route.oilfield||route.library||route.magitech||route.arcade||route.skywhale||route.lanterns||route.petri)return new T.Group();
   let list=[],rand=rng(route.index*191+366);
   for(let side of [-1,1]){
     const d=side>0?432:0;
     for(let j=0;j<33;j++){
       let s=d+side*rand(48,192);
       let a=route.at(s);
       a.x+=rand.sign()*rand(19,142);
       a.y=rand(24,106);
         if(route.squall){a.y+=69;a.x*=1.936;a.z-=side*113;}
         if(route.dunes){a.y+=119;a.x*=2.414;a.z-=side*78;}
         if(route.works){a.y+=81;a.x*=1.862;a.z-=side*65;}
         if(route.sewer){a.y+=49;a.x*=1.52;a.z-=side*54;}
       if(route.station){a.y+=43;a.x*=1.37;a.z-=side*62;}
       list.push([a,rand(53,127),rand(.015,.24),8+rand.int(0,7)]);
     }
   }
   return clouds(list,this.cloudMat);
 }
 update(state){
   this.stars.visible=state.high>.001||this.stars.material.uniforms.biome.value>=28||(this.stars.material.uniforms.night.value>.11&&this.stars.material.uniforms.biome.value<14&&this.stars.material.uniforms.biome.value!==12);
   this.belt.visible=state.high<.999&&(this.cloudMat.uniforms.biome.value<18||this.cloudMat.uniforms.biome.value===25);
 }
}


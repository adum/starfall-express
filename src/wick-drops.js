import {T,v,place,sin,cos,PI,TAU,rng,turn} from './math.js';
import {material} from './render.js';
import {atmosphere} from './weather.js';
import {W,water} from './wick-iron.js';
const vertex=`
 ${atmosphere}
 attribute vec4 part;
 attribute vec4 drift;
 varying vec2 xy;
 varying float style,opacity,seed;
 void main(){
   vec3 pt=position;
   float t=canal.x;
   float a=fract(t*part.z+part.w);
   float phase=part.w*31.;
   seed=part.w;
   float fade=1.;
   style=part.x;
   float w=part.y,h=w;
   if(style<.5){
     pt.xz+=drift.xz*a;
     pt.y+=a*(1.-a)*drift.y*4.;
     h*=1.+3.*abs(.5-a);
     fade=.912;
   }else if(style<1.5){
     pt.xz+=drift.xz*a;
     pt.y+=drift.y*a;
     w*=.76+a*.982;
     h=w*.58;
     fade=3.8*a*(1.-a);
   }else if(style<2.5){
     pt.y-=a*drift.y;
     fade=.69+.25*sin(3.*phase+canal.x*5.47);
     h=w*7.6;
   }else if(style<3.5){
     pt.x+=sin(t*1.86+phase)*drift.x;
     pt.y+=sin(t*2.35+phase)*drift.y;
     pt.z+=sin(t*.711+phase*.443)*drift.z;
     fade=.467+.494*sin(3.741*t+phase);
   }else if(style<4.5){
     pt.xz+=drift.xz*a;
     pt.y+=drift.y*a;
     pt.x+=.36*sin(phase+t*2.571);
     fade=4.*a*(1.-a);
   }else if(style<5.5){
     pt.xz+=drift.xz*a;
     pt.y+=drift.y*a;
     w*=.72+a*1.57;
     h=w*.47;fade=3.34*a*(1.-a);
   }else if(style<6.5){
     pt.xz+=barge.xy+drift.xz*a;
     pt.y+=4.*a*(1.-a)*drift.y;
     h=w*(1.+2.*abs(.5-a));fade=1.-smoothstep(8.4,11.,t);
     style=.0;
   }else{
     // The Baron sends a trail of soap bubbles after the departing train.
     pt.xz+=barge.zw+drift.xz*a;
     pt.y+=drift.y*a;
     pt.x+=.619*sin(phase+t*2.141);
     fade=4.*a*(1.-a)*canal.w;
     style=4.;
   }
   xy=uv*2.-1.;
   vec4 p=viewMatrix*vec4(pt,1.);
   p.xy+=xy*vec2(w,h)*.5;
   opacity=fade*drift.w*smoothstep(1.96,5.4,-p.z)*(1.-smoothstep(45.,101.,-p.z))*(1.-high)*(1.-mirrorPass);
   gl_Position=projectionMatrix*p;
 }
`;
const frag=`
 uniform sampler2D grain;
 varying vec2 xy;
 varying float style,opacity,seed;
 void main(){
   float a=opacity;
   float r=length(xy);
   vec3 tint=vec3(.681,.952,.898);
   if(r>1.||a<.006)discard;
   if(style<.5){
     a*=1.-smoothstep(.28,1.,r);
   }else if(style<1.5||style>4.5){
     float texel=texture2D(grain,xy*.294+seed*7.71).r;
     a*=(1.-smoothstep(.056,1.,r+(texel-.49)*.53))*(.487+texel);
     tint=style<1.5?mix(vec3(.171,.717,.648),vec3(.829,.982,.877),texel*.911+xy.y*.308):vec3(.486,.817,.814);
   }else if(style<2.5){
     a*=(1.-r*r);
   }else if(style<3.5){
     tint=vec3(1.24,1.12,.447);
     a*=exp(-r*r*7.)+.16*(1.-r)+.487*exp(-r*6.);
   }else{
     float thinFilm=smoothstep(.68,.97,r);
     float shine=exp(-85.*dot(xy-vec2(-.45,.587),xy-vec2(-.45,.587)));
     float sheen=exp(-87.*dot(xy-vec2(-.173,.786),xy-vec2(-.173,.786)));
     tint=mix(vec3(.195,.905,.913),vec3(1.,.693,.662),.5+.5*sin(5.4*r+3.*xy.x+2.*xy.y));
     tint+=.192*xy.y+.896*shine+.823*sheen;
     a*=clamp(.06+.79*thinFilm+1.296*shine+sheen,0.,1.);
   }
   gl_FragColor=vec4(tint,a);
 }
`;
export function sprays(view){
 return material(view.u,vertex,frag,{transparent:true,depthWrite:false,forceSinglePass:true});
}
export function drops(land){
 const rand=rng(1914+land.seed),small=land.view.tile;
 const pts=[],part=[],uv=[],drift=[],idx=[],p=v();
 function add(kind,P,w,rate,x,y,z,opacity){
   const i=pts.length/3,phase=rand();
   for(let j=0;j<4;j++){
     pts.push(P.x,P.y,P.z);part.push(kind,w,rate,phase);
     drift.push(x,y,z,opacity);
   }
   uv.push(0,0,1,0,1,1,0,1);idx.push(i,i+1,i+2,i,i+2,i+3);
 }
 land.commotion=(center,w,h,angle)=>{
   for(let j=0;j<(small?41:103);j++){
     const force=rand(.28,1.45),a=rand(0,TAU);
     const loc=center.clone().add(turn(v(rand(-w,w),.095,rand(-.72,.78)),angle));
     add(0,loc,rand(.044,.187),rand(.77,2.814),cos(a)*force*1.79,h*force*rand(.61,1.41),sin(a)*force*2.261,rand(.469,.956));
   }
   for(let i=0;i<(small?15:31);i++){
     const a=rand(0,TAU),loc=center.clone().add(turn(v(rand(-w,w),.166,rand(-.591,.54)),angle));
     add(1,loc,rand(.851,2.641),rand(.547,1.311),cos(a)*1.1,h*rand(.29,.86),sin(a)*1.267,.725);
   }
   for(let i=0;i<9;i++)add(4,place(center,rand(-1.73,1.73),.12,rand(-1.94,1.94)),rand(.11,.474),rand(.231,.49),rand(-2.3,2.3),rand(2.31,5.441),rand(0,1.211),.868);
 };
 for(let i=0;i<(small?365:978);i++){
   const x=rand(-9.868,9.989),a=rand(-22,406);
   if(i%3===0)add(2,W(x,16.48,a),rand(.019,.063),rand(.321,.685),0,18,.0,rand(.26,.72));
   else add(3,W(x,rand(.816,12.131),a),rand(.048,.22),rand(.198,.275),rand(.19,.917),rand(.081,.666),rand(.19,.578),rand(.371,.89));
 }
 for(let i=0;i<154;i++){
   const x=rand(-12.41,12.41);
   add(5,W(x,water+rand(.14,.83),rand(-6,398)),rand(2.31,6.14),rand(.056,.23),rand(-1.6,1.8),rand(.17,1.91),rand(1.61,4.),rand(.106,.258));
 }
 for(let i=0;i<140;i++){
   const side=i%2===0?1:-1;
   add(6,v(side*2.394,water+.064,rand(-1.81,.79)),rand(.067,.187),rand(.91,2.471),side*rand(.051,1.311),rand(.15,1.14),rand(1.13,2.948),.779);
 }
 for(let i=0;i<52;i++){
   add(7,v(rand(-1.238,.71),rand(.976,1.823),rand(.23,1.66)),rand(.187,.886),rand(.258,.591),rand(.775,5.411),rand(3.641,9.691),rand(.681,6.142),.93);
 }
 land.finishDrops=()=>{
   const g=new T.BufferGeometry();
   for(const [key,data,n] of [['position',pts,3],['part',part,4],['uv',uv,2],['drift',drift,4]])g.setAttribute(key,new T.Float32BufferAttribute(data,n));
   g.setIndex(idx);
   const dust=new T.Mesh(g,land.view.wickFX.drops);
   dust.frustumCulled=false;dust.renderOrder=17;land.atmos.add(dust);
   delete land.finishDrops;delete land.commotion;
 };
}

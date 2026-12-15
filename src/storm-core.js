import {T,max,min,sqrt,ceil,hash} from './math.js';
import {vortex} from './vortex.js';
import {material} from './render.js';

// A filtered sample spans two adjacent slices of a periodic 3D field.
// Cloud and funnel shaders share this small table throughout the stop.
function vapourTable(){
 const pixels=new Uint8Array(256*256*4);
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
   const j=(x+y*256)*4;
   pixels[j]=hash(x,y,8793)*255;
   pixels[j+1]=hash((x+67)&255,(y+43)&255,8793)*255;
   pixels[j+2]=hash(x,y,987)*255;pixels[j+3]=255;
 }
 const texture=new T.DataTexture(pixels,256,256);
 texture.wrapT=texture.wrapS=T.RepeatWrapping;
 texture.magFilter=texture.minFilter=T.LinearFilter;
 texture.needsUpdate=true;return texture;
}
export const cloudNoise=`
 uniform sampler2D squallCells;
 float cell(vec3 p){
   vec3 b=floor(p),u=fract(p);u=u*u*(3.-2.*u);
   vec2 a=b.xy+u.xy+vec2(67.,43.)*b.z;
   vec2 n=texture2D(squallCells,(a+.5)/256.).rg;
   return mix(n.r,n.g,u.z);
 }
 float cloudBody(vec3 p){
   float n=cell(p)*.543;
   p=p.yzx*2.034+vec3(9.67,4.36,8.16);
   n+=cell(p)*.259;
   p=p.zxy*2.132+vec3(3.45,1.32,6.11);
   n+=cell(p)*.133;
   n+=cell(p*2.307)*.065;
   return n;
 }
`;
const skyVert=`
 varying vec3 ray;
 void main(){
   vec3 d=vec3(position.xy/vec2(projectionMatrix[0][0],projectionMatrix[1][1]),-1.);
   ray=d*mat3(viewMatrix);
   gl_Position=vec4(position.xy,1.,1.);
 }
`;
const skyFrag=`
 uniform vec4 squall,thunder,funnel,gale;
 uniform vec3 zenith,horizon,cloudLow,cloudHigh,eye,sky,haze;
 uniform sampler2D grain;
 varying vec3 ray;
 ${cloudNoise}
 float sat(float x){return clamp(x,0.,1.);}
 ${vortex}
 vec3 air(vec3 d){
   float t=squall.x;

   float angle=abs(d.y);
   float strength=gale.w;
   vec3 day=mix(horizon,cloudHigh,.391);
   float aperture=pow(sat(dot(d,normalize(vec3(-.263,.084,-1.)))),8.);
   vec3 rim=mix(haze,day,.456+.483*aperture);
   vec3 color=mix(rim,mix(sky,zenith,.436),smoothstep(.0,.413,angle));

   vec3 q=d*vec3(7.87,18.091,6.87)+vec3(-.241*t,.076*t,.139*t);
   float extra=cloudBody(q);
   color*=.451+.923*extra;
   color+=vec3(.268,.331,.472)*strength;
   float at=pow(max(0.,dot(d,normalize(thunder.xyz-eye+vec3(0.,42.,0.)))),24.);
   color+=vec3(.431,.661,1.)*at*thunder.w;
   // An oblique curtain of hail falls below the far cloud wall.
   float k=texture2D(grain,vec2(2.612*d.x+.342*d.y-.074*t,d.y*.076-.173*t)).r;
   color*=.704+.413*k;
   return color;
 }
 void main(){
   vec3 d=normalize(ray);
   vec3 col=air(d);
   float t=squall.x;
   vec3 gust=vec3(-4.73*t,.341*t,1.561*t);
   vec3 lightDir=normalize(vec3(-.693,.236,-.671));
   float above=smoothstep(-.141,.013,d.y);
   float rim=pow(sat(dot(d,normalize(vec3(-.361,.116,-1.)))),6.);
   float froth=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   float z=5.4+froth*2.493;
   float trans=1.;
   vec3 clouds=vec3(0.);
   for(int j=0;j<N_STEPS;j++){
     if(z>481.||trans<.027)break;
     float stepSize=(3.633+z*.092)*STEP_K;
     vec3 p=eye+d*z;
     float deck=max(-p.y+3.,p.y);
     if((deck>6.||z>76.)&&deck<186.){
       float altitude=smoothstep(5.,47.,deck);
       vec3 u=(p+gust)*vec3(.022,.043,.026);
       float v=t*.073+deck*.004;
       u.xz+=vec2(.416*sin(v+u.z*.762),.193*sin(v*.971+u.x));
       float n=cloudBody(u);
       float density=(altitude*.406+n-.572);
       density+=.147*smoothstep(76.,241.,z);
       density*=smoothstep(3.,11.,deck)+smoothstep(65.,162.,z)*(1.-smoothstep(3.,11.,deck));
       density*=1.-smoothstep(111.,185.,deck);
       if(density>.002){
         float shade=cloudBody(u+lightDir*.316);
         float S=clamp(.417+(n-shade)*3.26-.981*density,.034,1.);
         float scatter=sat(.026+S*.827+.28*rim-.181*altitude);
         vec3 color=mix(mix(zenith,cloudLow,.611),cloudHigh,scatter*scatter*.886);
         vec3 f=thunder.xyz+vec3(0.,51.,0.)-p;
         float ion=1./(1.+.000532*dot(f,f));
         float bleed=.176+.774*ion;
         color+=vec3(.269,.346,.656)*(gale.w+.746*thunder.w)*bleed*(.419+.517*scatter);
         color+=vec3(.117,.175,.269)*max(0.,S-.237)*rim;
         float opacity=1.-exp(-stepSize*density*.459);
         color=mix(color,col,smoothstep(27.,459.,z)*.739);
         clouds+=color*(opacity*trans);
         trans*=1.-opacity;
       }
     }
     z+=stepSize;
   }
   col=clouds+col*trans;
   float distanceFog=1.-smoothstep(.018,.196,abs(d.y));
   col=mix(col,mix(haze,horizon,clamp(.116+rim*.726,0.,1.)),.249*distanceFog);
   col=funnelCloud(col+vec3(.031,.059,.088)*(1.-above),d);
   gl_FragColor=vec4(col,1.);
 }
`;

export class StormCore {
 constructor(view){
   const {u,tile}=view;
   this.table=vapourTable();u.squallCells={value:this.table};
   this.sky=material(u,skyVert,skyFrag,{defines:{F_STEPS:tile?17:38,N_STEPS:tile?17:29,STEP_K:tile?'1.826':'1.07'},depthWrite:false,depthTest:false});
   this.target=new T.WebGLRenderTarget(1,1,{depthBuffer:false,stencilBuffer:false});
   this.quad=new T.Mesh(new T.PlaneGeometry(2,2),this.sky);
   this.quad.frustumCulled=false;
   this.scene=new T.Scene();this.scene.add(this.quad);
   this.u=u;this.ready=false;
 }
 paint(view){
   const {camera,renderer,u,tile}=view,{x:w,y:h}=u.resolution.value;
   const k=min(tile?.573:.68,sqrt((tile?42451:328000)/(w*h)));
   this.target.setSize(max(1,ceil(w*k)),max(1,ceil(h*k)));
   renderer.setRenderTarget(this.target);renderer.render(this.scene,camera);
   u.stormMap.value=this.target.texture;this.ready=true;
 }
 release(lost=false){
   if(this.ready){this.target.dispose();this.table.dispose();this.ready=false;this.u.stormMap.value=null}
   if(lost)this.quad.geometry.dispose();
 }
}

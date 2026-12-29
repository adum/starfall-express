import {T,v} from '../math.js';
import {river,breadth,waterline} from './valley.js';

// Station numbers of steep, constricted reaches. Keep the boulders and
// standing waves still while the ribbons of bubbles travel downstream.
export const flotilla=[[172,0xffb415],[192,0xd53719],[375,0xffc12a],[408,0xb82d19],[474,0x2379ac]];
export const rapids=[-28,74,154,237,278,361,425,553];
const vs=`
 attribute vec2 stream;
 varying vec3 P,shadowUV;
 varying vec2 flow;
 varying vec4 projected;
 uniform mat4 shadowMatrix,reflectionMatrix;
 void main(){
   P=position;
   flow=stream;
   shadowUV=(shadowMatrix*vec4(P,1.)).xyz;
   projected=reflectionMatrix*vec4(P,1.);
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`;
const fs=`
 varying vec3 P,shadowUV;
 varying vec2 flow;
 varying vec4 projected;
 uniform sampler2D reflection;
 uniform float useMirror;
 uniform vec4 wakes[${flotilla.length}];
 // Each bow pushes water to either side. Break the two trails up into
 // bubbles as they recede. The boat and its wake share one heading.
 vec2 boatWater(vec2 p,float swell){
   vec2 result=vec2(0.);
   for(int i=0;i<${flotilla.length};i++){
     vec2 d=p-wakes[i].xy;
     if(dot(d,d)>196.)continue;
     vec2 axis=wakes[i].zw;
     float w=abs(dot(d,vec2(-axis.y,axis.x))),u=-dot(d,axis);
     float bow=smoothstep(-2.88,-.94,u);
     float ridge=abs(w-.58-.68*bow-.297*max(0.,u)+swell*.58);
     float plume=1.-smoothstep(1.1,11.8,u);
     float spray=1.-smoothstep(.076,.49+.27*(1.-plume),ridge);
     float trailing=.47*max(0.,1.-w*.291)*smoothstep(.61,3.94,u);
     result.x+=plume*(spray+trailing)*smoothstep(-3.,-2.32,u);
     result.y+=1.-smoothstep(.81,2.,length(vec2(w,u*.49)));
   }
   return result;
 }
 float patchOfFoam(float u){
   float gap=1000.;
   ${rapids.map(t=>'gap=min(gap,abs(u-('+t+'.)));').join('\n   ')}
   return gap;
 }
 void main(){
   float time=now-36.*floor((now+6.)/36.);
   float bank=abs(flow.x);
   vec2 p=vec2(flow.x*10.,flow.y);
   vec4 bar=texture2D(grain,p*vec2(.068,.0163));
   float reach=patchOfFoam(p.y+3.16*bar.r+2.7*bank+1.17*bar.a);
   float riffle=1.-smoothstep(1.46,10.65,reach);
   // The current is fastest down the middle. In the slack water the
   // texture curls back around the stationary downstream eddies.
   float eddy=smoothstep(.49,1.,bank)*.88;
   vec2 field=p+(.59+1.22*eddy)*(bar.ra-.5);
   vec2 current=field+vec2(.06,2.876)*time;
   vec4 deepWave=texture2D(grain,current*vec2(.058,.032));
   vec4 a=texture2D(grain,current*vec2(.165,.082)+.144*deepWave.ra);
   vec4 b=texture2D(grain,field*vec2(.257,.403)+.117*a.ar+vec2(-.034,time*.625));
   vec4 c=texture2D(grain,(current+.654*b.ra)*vec2(.61,.526)+vec2(.017,time*.079));
   vec2 bend=mix(a.ra,bar.ar,eddy)+.612*b.ga+.526*c.rg-1.069;
   bend*=.31+.15*eddy+.29*riffle;
   vec3 n=normalize(vec3(bend.x,1.,bend.y));
   vec3 E=normalize(cameraPosition-P);
   float sunlight=shadow(shadowUV,lightDir.y,P);
   float fresnel=pow(1.-sat(dot(E,n)),2.86);
   vec3 reflected=mix(haze,sky,.33);
   if(useMirror>.5){
     vec2 uv=projected.xy/projected.w+bend*vec2(.158,.347);
     reflected=texture2D(reflection,clamp(uv,.002,.998)).rgb;
   }
   vec3 body=mix(deep,shallows,.258+.325*bar.a+.35*deepWave.r+.29*eddy);
   body*=.574+.47*sunlight;
   body+=vec3(.013,.064,.042)*(deepWave.g+b.r-.93);
   vec3 color=mix(body,reflected,(.124+.57*fresnel)*(.73+.27*useMirror));
   float glare=pow(max(0.,dot(reflect(-E,n),lightDir)),104.);
   color+=sun*sunlight*(glare*.77+.293*smoothstep(.74,.899,.61*b.g+.39*c.g));
   float comb=.42*a.a+.23*bar.g+.35*b.g;
   float white=smoothstep(.629,.819,comb+.248*riffle+.165*eddy+.18*(c.r-.5));
   float bubbles=smoothstep(.59,.809,.56*a.g+.26*deepWave.a+.18*c.g);
   float chop=.66*riffle*smoothstep(.46,.74,bar.g*.26+.49*b.r+.25*c.a);
   float froth=sat(white*.79+bubbles*(.093+.42*riffle+.63*eddy)+chop);
   vec2 boat=boatWater(P.xz,b.a-.5);
   color*=1.-.47*boat.y;
   froth=sat(froth+boat.x*(.318+.741*c.a));
   color=mix(color,foam*(.61+.35*sunlight),froth);
   gl_FragColor=vec4(fogged(color,P),1.);
 }
`;
export const colorado={vs,fs};

export function channel(land){
 const positions=[],flow=[],index=[];
 for(let t=-235;t<=951;t++){
   const k=positions.length/3;
   for(const i of [-1,1]){
     const x=river(t)+i*1.64*breadth(t);
     positions.push(x,waterline,-t);
     flow.push(i*1.64,t);
   }
   if(k)index.push(k-2,k-1,k,k,k-1,k+1);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('stream',new T.Float32BufferAttribute(flow,2));
 g.setIndex(index);
 land.ground.add(new T.Mesh(g,land.view.canyonFX.colorado));

 // Pan the rushing water past the observation car as the track changes
 // banks. The sources coincide with the standing waves in the shader.
 const sources=rapids.map(t=>v(river(t),waterline,-t));
 land.updaters.push(state=>{
   const f=land.route.frame(state.s+7),levels=[0,0];
   for(const source of sources){
     const d=source.clone().sub(f.p);
     const power=.32/(1+d.lengthSq()/1470);
     const side=.91*d.normalize().dot(f.r);
     levels[0]+=power*(1-side);
     levels[1]+=power*(1+side);
   }
   state.whitewater=levels;
 });
}

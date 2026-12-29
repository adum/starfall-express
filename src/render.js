import {T,v,cross,dir,axisY,place,min,max,lerp,clamp,cos,sin,PI,rng} from './math.js';
import {atmosphere} from './weather.js';
import {valeLight} from './voxel-light.js';
import {emberLight,emberWater,fireCount,perFire} from './embers-light.js';
import {greenhouseV,greenhouseF} from './moon-glass.js';
import {exhaustV,exhaustF} from './moon-exhaust.js';
import {level as junctionLevel} from './junction/map.js';
import {gateV,gateF} from './junction/terminal/portals.js';
import {glassV,glassF,depthsF} from './junction/glass.js';
import {atlasV,atlasF} from './junction/terminal/atlas.js';
import {deckV,deckF,footV,footF} from './junction/terminal/paving.js';
import {filmV,filmF} from './junction/photograph/film.js';
import {threadV,threadF} from './junction/terminal/comet.js';
import {dyes} from './junction/palette.js';
import cliff from './canyon/cliff.webp';
import fissures from './canyon/fissures.webp';
import talus from './canyon/talus.webp';
import {canyonLight,canyonSun} from './canyon/light.js';
import {dishLight} from './petri/light.js';
import {nightLight,nightWater} from './lanterns/light.js';
import {whaleLight,switchLight} from './skywhale/light.js';
import {arcadeLight} from './arcade/light.js';
import {mountainLight,alpineSun,lakeLayer} from './mountain/light.js';
import {engineLight} from './magitech/light.js';
import {inkLight} from './library/light.js';
import {poolsV,poolsF} from './library/pools.js';
import {bindingsV,bindingsF,roseV,roseF,carpetV,carpetF,crystalV,crystalF} from './library/print.js';
import {fireV,fireF,smokeV,smokeF} from './oilfield/combustion.js';
import {basinLight,derrickSun} from './oilfield/light.js';
import {caveLight,caveLit,blackwater} from './caverns/light.js';
import {jungleLight,lagoon} from './jungle/light.js';
import {junctionLight,junctionSun} from './junction/light.js';
import {lunarLight,lunarSun} from './moon-light.js';
import {solarLight} from './sun-light.js';
import {bursts} from './sun-cycle.js';
import {surfaceV,surfaceF,capV} from './sun-surface.js';
import {cloudV,cloudF} from './sun-clouds.js';
import {jetV,jetF} from './sun-jets.js';
import {sprayV,sprayF} from './sun-splash.js';
import {strandV,strandF} from './sun-strands.js';
import {stonework,castleLight,pathways} from './castle-light.js';
import {mawLight} from './maw-light.js';
import {rumbleLight} from './rumble-light.js';
import {pianoLight} from './piano-light.js';
import {reefLight,reefCurrent} from './reef-light.js';
import {squallLight} from './squall-light.js';
import {ionLight} from './lodestar-light.js';
import {worksLight} from './works-light.js';
import {Radiance} from './radiance.js';
import {sewerLight,wickInside} from './wick-light.js';
import {stationLight} from './meridian-light.js';
import {cliffLight} from './cape-light.js';
import {powderLight} from './powder-light.js';

const transform=`
 vec4 objectPoint() {
   vec4 p=vec4(position,1.);
   #ifdef USE_INSTANCING
     p=instanceMatrix*p;
   #endif
   return modelMatrix*p;
 }
`;
const vert=`
 ${dyes}
 attribute vec4 ink;
 uniform float biome;
 uniform float now;
 #ifdef USE_INSTANCING
   uniform vec4 soundings;
 #endif
 uniform mat4 shadowMatrix;
 #ifdef ROCK
   varying vec2 plot;
 #endif
 varying vec4 hue;
 varying vec3 P,N,shadowUV;
 ${transform}
 void main(){
   vec4 point=objectPoint();
   if(biome==26.&&ink.a==0.){
     float t=now+modelMatrix[3].x+modelMatrix[3].z;
     float k=smoothstep(.17,2.36,position.y);
     point.x+=k*(.27+.23*sin(t*6.-position.y*3.45));
     point.y+=k*.39*sin(t*9.1+position.x*4.7+position.z*2.);
     point.z+=k*.18*sin(5.43*t+2.41*position.y);
   }
   #ifdef ROCK
     plot=position.xz;
   #endif
   #ifdef USE_INSTANCING
     // On the windward verge only the flexible stems move. Root positions
     // are shared with the real cut at the foot of the cliff.
     if(biome==14.&&ink.a<.582&&ink.a>.497){
       float ft=soundings.x;
       float phase=.583*point.z+.967*point.x-6.463*ft;
       float gust=.273*sin(phase)+.173*sin(1.823*phase+.139*point.z);
       float flex=smoothstep(.019,.92,position.y);
       point.xz+=flex*vec2(.271+gust*.691,-.094-.32*gust);
       point.y-=flex*(.092+.17*gust);
     }
     ${reefCurrent}
   #endif
   P=point.xyz;
   N=normal;
   #ifdef USE_INSTANCING
     mat3 m=mat3(instanceMatrix);
     N=m*(N / vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])));
   #endif
   N=normalize(mat3(modelMatrix)*N);
   hue=ink;
   #ifdef TAILORED
     hue.rgb=tailor(hue.rgb);
   #endif
   shadowUV=(shadowMatrix*point).xyz;
   gl_Position=projectionMatrix*viewMatrix*point;
 }
`;
export const shadows=`
 uniform highp sampler2DShadow shadowTex,distantTex;
 uniform mat4 distantMatrix;
 uniform float pixel;
 float shadeFar(vec3 p,float nl){
   vec3 s=(distantMatrix*vec4(p,1.)).xyz;
   float k=max(abs(s.x-.5),abs(s.y-.5));
   if(k>.499||s.z<0.||s.z>1.)return 1.;
   s.z-=(biome==28.?.00079+.00094*(1.-nl):.00046+.00068*(1.-nl))*max(1.,pixel*1760.);
   float m=texture(distantTex,s);
   return mix(m,1.,.18+smoothstep(.38,.494,k)*.82);
 }
 float shadow(vec3 q,float nl,vec3 p){
   float square=max(abs(q.x-.5),abs(q.y-.5));
   float farLight=square>.366 && high<.975 ? shadeFar(p,nl) : 1.;
   if(square>=.499||q.z<0.||q.z>1.)return farLight;
   q.z-=(biome==28.?.000436+.00132*(1.-nl):.00018+.00084*(1.-nl))*max(1.,pixel*1940.);
   vec2 r=vec2(.74,.33)*pixel;
   float s=texture(shadowTex,q+vec3(r,0.));
   s+=texture(shadowTex,q-vec3(r,0.));
   s+=texture(shadowTex,q+vec3(r.y,-r.x,0.));
   s+=texture(shadowTex,q+vec3(-r.y,r.x,0.));
   return mix(s*.25,farLight,smoothstep(.37,.49,square));
 }
`;
const frag=`
 #define STORM_SCREEN
 ${atmosphere}
 ${sewerLight}
 ${caveLight}
 uniform vec4 hearths[${fireCount}];
 #ifdef ROCK
   uniform vec4 hems[${fireCount*perFire}];
 #endif
 ${shadows}
 #ifdef ROCK
   varying vec2 plot;
 #endif
 varying vec4 hue;
 varying vec3 P,N,shadowUV;
 void main(){
   if(mirrorPass>.5 && P.y<(biome==15.?.624:biome==29.?${junctionLevel}-.012:sea-.1))discard;
   vec3 E=normalize(cameraPosition-P),n=normalize(N);
   if(dot(n,E)<0.)n=-n;
   float raw=dot(n,lightDir),nl=max(0.,raw);
   float visibility=shadow(shadowUV,nl,P);
   vec3 base=hue.rgb;
   float fn=(hue.a*255.-128.)/127.;
   ${stonework}
   float gloss=max(fn,0.);
   float glow=max(-fn,0.);
   float back=pow(1.-sat(dot(n,E)),4.);
   #ifdef ROCK
     vec2 uv=(P.xz+P.y*vec2(.38,.28))*.029;
     vec4 patchNoise=texture2D(grain,uv);
     float variation=patchNoise.x*.58+patchNoise.y*.31+patchNoise.z*.11;
     base*=.90+.21*variation;
     ${pathways}
     if(biome==9.){
       float dune=sin(P.x*1.68+P.z*3.74+4.31*patchNoise.a);
       base*=1.+(.047+.046*(1.-n.y))*dune*(1.-smoothstep(14.,71.,length(cameraPosition-P)));
       base+=vec3(.069,.052,.031)*smoothstep(.81,.99,n.y);
     }
   #endif
   float bounce=.83+.18*n.y;
   vec3 diffuse=ambient*bounce+direct*(nl*.65+.112*smoothstep(-.04,.22,raw))*visibility;
   vec3 color=base*diffuse;
   // Sky rims, reflected sun in polished brass, and warm bounced light.
   vec3 refl=reflect(-E,n);
   float spec=max(0.,dot(refl,lightDir));
   color+=base*vec3(.13,.072,.042)*(1.-nl)*sat(-n.y+.12)*(1.-night*.6);
   color=mix(color,(haze*.48+.5*color+.04),.12*back);
   color+=gloss*(.18*sky*smoothstep(.03,.68,refl.y)+vec3(.14,.155,.165)*back);
   color+=gloss*(.21*pow(spec,12.)+.72*pow(spec,72.))*visibility*mix(direct,vec3(1.),.63);
   color=mix(color,base*(1.14+.25*night),glow);
   color+=.065*glow*vec3(1.,.67,.26);
   if(biome==5.){
     float glowFloor=exp(-max(0.,P.y-sea)*.096)*(.78+.28*sin(now+P.z*.053));
     color+=vec3(.986,.195,.016)*glowFloor*sat(.53-n.y*.8);
   }
   if(biome==11.){
     float ref=1.-smoothstep(8.,48.,length(P-eye));
     color+=base*vec3(.272,.126,.093)*ref*(1.-high)*(.491+.472*nl);
     color+=vec3(.074,.164,.154)*ref*back;
   }
   if(biome==12.&&high<.999){
     vec3 shine=cityShine(P,n,E,gloss,back);
     float wet=(1.-high)*(1.-smoothstep(36.,128.,length(eye-P)))*(1.-glow);
     color+=(shine*.683+base*vec3(.273,.184,.142)*max(.18,n.y+.41))*wet;
     float stains=texture2D(grain,P.xz*.477).g;
     color+=shine*wet*smoothstep(.41,.8,stains)*.356*max(0.,n.y);
   }
   ${powderLight}
   ${cliffLight}
   ${stationLight}
   ${wickInside}
   ${worksLight}
   ${ionLight}
   ${squallLight}
   ${valeLight}
   ${reefLight}
   ${pianoLight}
   ${rumbleLight}
   ${mawLight}
   ${castleLight}
   ${emberLight}
   ${solarLight}
   ${lunarLight}
   ${junctionLight}
   ${jungleLight}
   ${caveLit}
   ${basinLight}
   ${inkLight}
   ${engineLight}
   ${mountainLight}
   ${arcadeLight}
   ${whaleLight}
   ${nightLight}
   ${dishLight}
   ${canyonLight}
   #ifndef ROCK
     if(coma.w>0.){
       vec3 ray=coma.xyz-P;
       float intensity=coma.w/(1.+.000084*dot(ray,ray));
       vec3 sunward=normalize(ray);
       float scatter=.17*sat(dot(n,sunward))+.14*back;
       float halo=pow(sat(dot(refl,sunward)),6.);
       color+=cold*intensity*(scatter+.48*gloss*halo)*(1.-glow);
     }
   #endif
   if(tunnel>0.){
     float band=.5+.5*sin(passTime*3.29+3.72*refl.x+2.*refl.y);
     vec3 glowColor=mix(cold,vec3(.989,.231,.787),band);
     glowColor=mix(glowColor,vec3(1.,.64,.283),smoothstep(901.,977.,phase));
     color+=glowColor*tunnel*(.326*back+.22*gloss+.04)*(1.-glow);
   }
   #ifdef RAIL
     vec3 railLight=mix(cold,veilB,.466);
     color=mix(color,railLight*1.178+.116,space*glow*smoothstep(.19,.61,base.b-base.r)*.893);
     float d=length(eye-P);
     float fade=1.-smoothstep(mix(158.,99.,high),mix(323.,201.,high),d);
     ${switchLight}
     if(biome==41.){
       // The orbital rails build up from the cut only when the
       // locomotive reaches the last bend.
       float station=phase>816.?phase-1200.:phase;
       float reach=smoothstep(402.,448.,station);
       float foot=428.+222.*reach;
       fade*=1.-smoothstep(foot,foot+18.+61.*reach,-P.z)*(1.-high);
     }
     if(biome==39.)fade*=1.-smoothstep(426.,453.,-P.z)*(1.-smoothstep(21.978,24.216,lanterns.x))*(1.-high);
     if(biome==37.){
       fade*=1.-smoothstep(438.,474.,-P.z)*(1.-smoothstep(21.456,24.137,arcade.x))*(1.-high);
     }
     if(biome==36.){
       float local=phase>816.?phase-1200.:phase;
       float approach=smoothstep(58.,82.,P.z)*smoothstep(-19.,51.,local);
       float launch=smoothstep(110.5,119.,P.y)*(1.-smoothstep(365.,423.,local))*(1.-smoothstep(0.,50.,P.z));
       fade*=1.-max(launch,approach)*(1.-high);
     }
     if(fade<.006)discard;
     gl_FragColor=vec4(fogged(color,P),fade);
   #else
     gl_FragColor=vec4(fogged(color,P),1.);
   #endif
 }
`;
export const waterVert=`
 varying vec3 P,shade;
 varying vec4 reflected;
 uniform mat4 reflectionMatrix,shadowMatrix;
 void main(){
   vec4 p=modelMatrix*vec4(position,1.);
   P=p.xyz;
   reflected=reflectionMatrix*p;
   shade=(shadowMatrix*p).xyz;
   gl_Position=projectionMatrix*viewMatrix*p;
 }
`;
const waterFrag=`
 ${atmosphere}
 ${shadows}
 uniform sampler2D reflection;
 ${caveLight}
 uniform vec4 hearths[${fireCount}];
 uniform float useMirror;
 varying vec4 reflected;
 varying vec3 P,shade;
 void main(){
   vec2 p=P.xz;
   vec3 V=normalize(cameraPosition-P);
   float dist=length(cameraPosition-P);
   vec2 w=vec2(.002,.003)*now;
   vec4 n=texture2D(grain,p*vec2(.013,.041)+w);
   vec4 n2=texture2D(grain,p*vec2(.025,.09)-w*1.5+n.rr*.058);
   vec4 flecks=texture2D(grain,p*vec2(.13,.32)+w*3.+.056*n.rr);
   float rip=(n.r-.5)*.48+(n.g-.5)*.27+(n2.a-.5)*.43;
   vec2 offset=vec2(n2.a-.5,rip)*vec2(.018,.043)+vec2(.001,.009)*(flecks.x-.5);
   float fres=pow(1.-sat(V.y),2.);
   // Shoals and broken wind streaks are stationary in the world.
   float shoal=texture2D(grain,p*.0026).a*.86+n.r*.14;
   vec3 col=mix(deep,shallows,smoothstep(.23,.78,shoal)*.95+.04);
   if(biome==5.){
     vec2 shift=vec2(.0033,-.0014)*now;
     vec2 bias=texture2D(grain,p*.006-shift).ra-.5;
     vec2 base=p*.0091+.11*bias;
     vec4 c=texture2D(grain,base+shift+.029*n.ra);
     vec4 wave=texture2D(grain,base*1.76-shift*.25+c.ra*.18);
     float seam=abs(((c.g-.5)+.326*(wave.x-.5))*.644+.54*(wave.a-.5));
     float hot=1.-smoothstep(.026,.18,seam);
     vec3 coals=mix(vec3(.203,.045,.119),vec3(.947,.124,.019),clamp(1.458*(c.r-.166),0.,1.));
     coals=mix(coals,vec3(1.,.418,.043),hot);
     coals=mix(coals,vec3(1.15,.98,.29),smoothstep(.87,1.,hot)*smoothstep(.18,.779,wave.r));
     coals+=vec3(.203,.21,.09)*pow(1.-min(1.,seam),8.);
     gl_FragColor=vec4(fogged(coals,P),1.);return;
   }
   ${emberWater}
   ${blackwater}
   if(biome==31.)offset*=.29;
   if(biome==25.||biome==36.)offset*=.43;
   if(biome==7.)offset*=.032;
   if(biome==11.)offset*=.061;
   if(biome==12.)offset*=vec2(.584,.798);
   vec3 surface=mix(haze,sky,.35);
   if(useMirror>.5){
     vec2 uv=reflected.xy/reflected.w;
     surface=texture2D(reflection,clamp(uv+offset,.002,.998)).rgb;
   }
   float lit=shadow(shade,.8,P);
   col*=.69+.31*lit+.13*rip;
   ${lagoon}
   ${nightWater}
   col=mix(col,surface,(.22+.55*fres)*(.80+.2*useMirror));
   if(biome==0.){
     // Clear water over pale sand. Current swirls break the reflected
     // skyline, with moving caustics in the sunlit shallows.
     vec2 uv=p*vec2(.785,1.147)+1.344*(n2.ra-.532)+.467*vec2(.6,-.62)*now;
     float lace=sin(uv.x*2.373+uv.y*.933)+cos(uv.y*2.088+uv.x*.424)+.758*sin(uv.x*.824-uv.y*1.521+.604*now);
     float shoals=smoothstep(.244,.677,shoal+.114*(n.a-.4));
     vec3 salt=mix(deep,shallows,shoals*.822+.142);
     float flicker=(1.-smoothstep(.004,.169,abs(lace)))*(.39+.6*shoals);
     float near=1.-smoothstep(39.,144.,dist);
     salt+=vec3(.048,.102,.085)*flicker*near;
     salt+=vec3(.101,.119,.082)*max(0.,.647-abs(lace))*.442*near;
     salt*=.677+.323*lit+.13*rip;
     col=mix(salt,surface,(.153+.543*fres)*(.872+.128*useMirror));
     col+=vec3(.89,1.,1.)*smoothstep(.176,.287,rip+flecks.g*.18-.065)*smoothstep(.442,.764,n2.a)*near*lit;
   }
   float crest=smoothstep(.32,.41,rip+.11*(flecks.g-.5));
   float spr=smoothstep(.46,.50,(flecks.r-.53)*.43+(flecks.g-.50)*.6+(n2.g-.5)*.62);
   float glint=smoothstep(.095,.26,rip-.055)*smoothstep(.45,.59,n2.x)*.19+crest*.66+spr*.86;
   float toward=pow(sat(dot(normalize(-V.xz),normalize(sunDir.xz))),14.);
   glint*=1.-smoothstep(75.,175.,dist);
   vec3 hit=mix(foam,sun,.75*toward);
   col+=.44*toward*sun*(.17+max(0.,rip)*1.7);
   col=mix(col,hit,sat(glint+.12*toward)*lit);
   if(biome==2.)col+=vec3(.08,.21,.28)*smoothstep(.15,.3,rip);
   if(biome==6.){
     vec2 cell=p/12.;
     vec2 l=fract(cell)-.5;
     float ring=fract(12.7*length(l)-.833*now+4.*n.g*.081);
     col+=vec3(.266,.309,.062)*smoothstep(.90,.99,ring)*(1.-smoothstep(.05,.481,length(l)));
   }else if(biome==7.){
     vec2 tile=p*.109;
     float cell=mod(floor(tile.x)+floor(tile.y),2.);
     vec2 f=abs(fract(tile)-.5);
     float seam=smoothstep(.485,.497,max(f.x,f.y));
     vec3 enamel=mix(vec3(.074,.051,.144),vec3(.786,.641,.667),cell);
     enamel=mix(enamel,vec3(.94,.52,.139),seam);
     col=mix(enamel*(.634+.366*lit),surface,.337+.316*fres);
   }else if(biome==8.){
     vec4 f=texture2D(grain,p*.008+vec2(.007,-.005)*now+.109*n2.ar);
     col+=vec3(.168,.351,.396)*exp(-abs(.316*n.a+.684*f.a-.492)*43.);
   }else if(biome==10.){
     float swirl=abs(n.a+.42*n2.r-.781);
     col+=vec3(.22,.097,.023)+vec3(.31,.231,.056)*exp(-swirl*52.);
   }else if(biome==11.){
     col=mix(deep,surface,.565+.376*fres);
     float phase=.049*p.y-.41666667*now;
     float pulse=exp(-abs(fract(phase)-.5)*93.);
     col+=vec3(.12,.475,.432)*pulse*(.317+n.r);
   }
   if(biome==12.){
     vec2 d=p*1.14;
     vec2 q=floor(d),f=fract(d)-.5;
     float v=texture2D(grain,q/256.).b;
     float age=fract(v*69.5+now*(2.43+v*.571));
     float ripple=exp(-abs(length(f)-age*.48)*72.)*(1.-age);
     col=mix(deep,surface,.546+.336*fres);
     col+=vec3(.026,.146,.246)*(ripple+.48*spr+.342*glint);
     col+=vec3(.054,.013,.098)*sin(P.z*.25)*n.a;
   }
   gl_FragColor=vec4(fogged(col,P),1.);
 }
`;
const bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
function project(target,camera){
 target.copy(bias).multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse);
}
import {biomeAt} from './line.js';
export function material(uniforms,vertexShader,fragmentShader,params={}){
 return new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,side:T.DoubleSide,...params});
}
export class Renderer {
 constructor(canvas,gl,u,preview){
   const renderer=this.renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:false,powerPreference:preview?'low-power':'high-performance'});
   // All art shaders already emit display colors. Reuse those same programs
   // for offscreen views, which need no additional color transform either.
   renderer.outputColorSpace=T.LinearSRGBColorSpace;
   renderer.info.autoReset=false;
   renderer.sortObjects=true;
   this.u=u;this.preview=preview;
   this.scene=new T.Scene();
   this.solid=new T.Group();this.misc=new T.Group();
   this.scene.add(this.solid,this.misc);
   this.camera=new T.PerspectiveCamera(52,1,.26,2100);
   this.camera.layers.enable(1);
   this.mirrorCam=new T.PerspectiveCamera();
   this.tile=preview&&max(innerWidth,innerHeight)<660;
   const dim=preview?(this.tile?768:1024):min(innerWidth,innerHeight)<500?1536:2048;
   this.sunCam=new T.OrthographicCamera(-58,58,54,-54,.3,265);
   this.shadows=new T.WebGLRenderTarget(dim,dim,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
   let depth=new T.DepthTexture(dim,dim,T.UnsignedIntType);
   depth.compareFunction=T.LessEqualCompare;
   depth.minFilter=depth.magFilter=T.LinearFilter;
   this.shadows.depthTexture=depth;
   this.farDepth=new T.WebGLRenderTarget(dim,dim,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
   const distantTex=this.farDepth.depthTexture=new T.DepthTexture(dim,dim,T.UnsignedIntType);
   distantTex.compareFunction=T.LessEqualCompare;
   distantTex.minFilter=distantTex.magFilter=T.LinearFilter;
   u.distantTex.value=distantTex;
   this.depth=material({},`${transform}
     void main(){gl_Position=projectionMatrix*viewMatrix*objectPoint();}`,
    'void main(){gl_FragColor=vec4(1.);}',{colorWrite:false});
   u.shadowTex.value=depth;u.pixel.value=1/dim;
   this.surface=material(u,vert,frag);
   this.rail=material(u,vert,frag,{defines:{RAIL:1},transparent:true,forceSinglePass:true});
   this.terrain=material(u,vert,frag,{defines:{ROCK:1}});
   this.mirror=new T.WebGLRenderTarget(256,256,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
   u.reflection.value=this.mirror.texture;
   const plane=this.water=new T.Mesh(new T.PlaneGeometry(1350,1350),material(u,waterVert,waterFrag));
   this.openWater=plane.material;
   plane.rotation.x=-PI*.5;
   plane.renderOrder=2;
   this.misc.add(plane);
   this.scale=1;this.frame=0;
   this.localLinks=new Map();
   this.frustum=new T.Frustum();
   this.clip=new T.Matrix4();
 }
 // For a known opening destination the compiler can fold the unused
 // lighting branches. Then link the general
 // programs concurrently with the ride. No work runs on a separate clock.
 startLocal(world){
   if(!this.renderer.getContext().getExtension('KHR_parallel_shader_compile'))return;
   const refs=this.climateSet();
   for(const [m,full] of refs)m.defines=this.surfaceDefines(full,m,biomeAt(world));
   this.departure={refs,active:world,wait:null,change:null};
 }
 surfaceDefines(source,m,climate){
   const defs={...source.defines,ON_LAND:climate.toFixed(1)};
   if(m===this.horizon)defs.LAND_SKY=1;
   return defs;
 }
 climateSet(source=null,world=0){
   const out=new Map();
   for(let m of [this.surface,this.terrain,this.rail,this.horizon,this.openWater]){
     const defines=source?this.surfaceDefines(source.get(m),m,biomeAt(world)):{...m.defines};
     out.set(m,material(this.u,m.vertexShader,m.fragmentShader,{defines,transparent:m.transparent,forceSinglePass:m.forceSinglePass,depthWrite:m.depthWrite}));
   }
   return out;
 }
 linkSet(refs){
   return this.compileWeather([...refs.values()],[refs.get(this.surface)]);
 }
 linked({queue,status}){
   const gl=this.renderer.getContext();
   if(gl.isContextLost())return false;
   for(let i=queue.length-1;i>=0;--i){
     const program=queue[i];
     if(!gl.getProgramParameter(program.program,status))continue;
     program.getUniforms();program.getAttributes();
     queue.splice(i,1);
     break;
   }
   return !queue.length;
 }
 prepareVoyage(){
   const step=this.departure;
   if(!step&&!this.localLinks.size)return;
   // Keep a canceled destination alive until ANGLE has finished its
   // asynchronous links. A quick return can reuse the same programs.
   for(const [world,job] of this.localLinks){
     if(job===step?.change||!this.linked(job.link))continue;
     for(const m of job.refs.values())m.dispose();
     this.localLinks.delete(world);
   }
   if(!step||this.frame<3)return;
   if(!step.wait){
     step.wait=this.linkSet(step.refs);
     step.wait.queue.push(...this.compileWeather([],[this.tides]).queue);
   }else if(step.linkedAt===undefined){
     // ANGLE can finish linking the shared lighting program while
     // the driver is still preparing its first draw. Keep drawing
     // with the local shader during that last stretch on every stop.
     if(this.linked(step.wait))step.linkedAt=this.frame;
   }else if(this.frame-step.linkedAt>=48)this.sail();
 }
 // A very early trip through the picker need only wait for its destination.
 express(world){
   const step=this.departure;
   if(!step)return;
   step.change=null;
   if(step.active===world)return;
   if(!this.localLinks.has(world)){
     const refs=this.climateSet(step.refs,world);
     this.localLinks.set(world,{world,refs,link:this.linkSet(refs)});
   }
   step.change=this.localLinks.get(world);
 }
 applyClimate(refs){
   for(let [m,other] of refs){
     m.dispose();m.defines=other.defines;m.needsUpdate=true;
   }
 }
 selectClimate({world,age,space}){
   const step=this.departure;
   if(!step||!this.frame)return;
   // The high waterline on the reef hides space earlier on descent.
   // Keep the fast opening shader until an orbital sky is in view.
   if(age>24.58||space>0){this.sail();return}
   if(world===step.active)return;
   if(world!==step.change?.world){this.sail();return}
   this.applyClimate(step.change.refs);
   step.active=world;
 }
 sail(){
   if(!this.departure)return;
   const {refs}=this.departure;
   this.voyageMaterials=[...refs.values()];
   this.applyClimate(refs);this.departure=null;
 }
 // Detach GPU disposal hooks while their original context is lost. The CPU
 // meshes, textures and train remain available to upload on restoration.
 releaseGPU(){
   this.batches?.userData.picture?.release();
   this.batches?.userData.printed?.dispose();
   this.sail();
   for(const job of this.localLinks.values())for(const m of job.refs.values())m.dispose();
   this.localLinks.clear();
   for(let m of this.voyageMaterials||[])m.dispose();
   this.voyageMaterials=null;
   this.glow?.release(true);
   const buffers=new Set(),maps=new Set();
   const materials=new Set([this.depth,this.terrain,this.rail,this.surface,this.jelly,this.tides,this.cityFacade,this.cityScreen,this.cityRain,this.cityBeam,this.flakes,this.keeper]);
   materials.add(this.openWater);
   if(this.galeFX)for(const m of Object.values(this.galeFX))materials.add(m);
   this.stormCore?.release(true);this.stormLink=null;
   if(this.ionFX)for(const m of Object.values(this.ionFX))materials.add(m);
   if(this.sunFX)for(const m of Object.values(this.sunFX))materials.add(m);
   this.sunLink=null;
   if(this.moonFX)for(const m of Object.values(this.moonFX))materials.add(m);
   this.moonLink=null;
   if(this.junctionFX)for(const mat of Object.values(this.junctionFX))materials.add(mat);
   this.junctionLink=null;
   if(this.flowstone)materials.add(this.flowstone);
   if(this.waterfall)materials.add(this.waterfall);
   this.canyonLink=null;
   if(this.canyonFX)for(const m of Object.values(this.canyonFX))materials.add(m);
   this.dishLink=this.lanternLink=this.whaleLink=this.arcadeLink=this.mountainLink=null;
   if(this.dishFX)for(const m of Object.values(this.dishFX))materials.add(m);
   if(this.lanternFX)for(const m of Object.values(this.lanternFX))materials.add(m);
   if(this.whaleFX)for(const m of Object.values(this.whaleFX))materials.add(m);
   if(this.arcadeFX)for(const m of Object.values(this.arcadeFX))materials.add(m);
   this.cavernLink=this.oilLink=this.libraryLink=this.magitechLink=null;
   if(this.magitechFX)for(const m of Object.values(this.magitechFX))materials.add(m);
   if(this.libraryFX)for(const m of Object.values(this.libraryFX))materials.add(m);
   if(this.oilFX)for(const m of Object.values(this.oilFX))materials.add(m);
   this.ionLink=null;
   if(this.worksFX)for(const m of Object.values(this.worksFX))materials.add(m);
   this.worksLink=null;
   if(this.wickFX)for(const m of Object.values(this.wickFX))materials.add(m);
   this.wickLink=null;
   if(this.seaFX)for(const m of Object.values(this.seaFX))materials.add(m);
   if(this.stationFX)for(const m of Object.values(this.stationFX))materials.add(m);
   this.cityLink=this.snowLink=this.seaLink=this.stationLink=null;
   this.scene.traverse(node=>{
     if(node.isInstancedMesh)node.dispose();
     if(node.geometry)buffers.add(node.geometry);
     if(node.material)materials.add(node.material);
   });
   for(const geometry of buffers)geometry.dispose();
   for(const mat of materials){
     if(!mat)continue;
     for(const u of Object.values(mat.uniforms||{})){
       if(u?.value?.isTexture&&!u.value.isRenderTargetTexture&&!u.value.isDepthTexture)maps.add(u.value);
     }
     mat.dispose();
   }
   for(const map of maps)map.dispose();
   for(const target of [this.shadows,this.farDepth,this.mirror])target.dispose();
 }
 compileCanyon(programs){
   if(this.canyonLink)return;
   const surfaces={cliff,fissures,talus};
   if(!this.canyonFX){
     this.canyonFX={};
     // These three surfaces are only decoded on the approach to the
     // canyon. Keep the maps with the programs for return trips.
     this.canyonMaps={...this.u};
     this.pendingRocks=Object.keys(surfaces).length;
     for(const [key,src] of Object.entries(surfaces)){
       const image=new Image(),map=new T.Texture(image);
       map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
       const uniform=this.canyonMaps[key]={value:map};
       image.onload=()=>{map.needsUpdate=true;this.pendingRocks--};
       image.onerror=()=>{uniform.value=this.u.grain.value;this.pendingRocks--};
       image.src=src;
     }
   }
   for(const [name,{vs,fs,options}] of Object.entries(programs)){
     this.canyonFX[name]??=material(this.canyonMaps,atmosphere+vs,atmosphere+shadows+fs,{defines:{ON_LAND:'41.0'},...options});
   }
   const {rubble,...staticMeshes}=this.canyonFX;
   this.canyonLink=this.compileWeather(Object.values(staticMeshes),[rubble]);
   this.canyonLink.rocks=Object.keys(surfaces).map(key=>this.canyonMaps[key]);
 }
 compileDish(programs){
   if(this.dishLink)return;
   if(!this.glow)this.glow=new Radiance(this);
   const {down,blur,resolve}=this.glow;
   const fixed=[down,blur,resolve],instances=[];
   this.dishFX??={};
   for(const [name,{vs,fs,options,instanced}] of Object.entries(programs)){
     const m=this.dishFX[name]??=material(this.u,atmosphere+vs,atmosphere+fs,{defines:{ON_LAND:'40.0'},...options});
     (instanced?instances:fixed).push(m);
   }
   this.dishLink=this.compileWeather(fixed,instances);
 }
 compileLanterns(programs){
   if(this.lanternLink)return;
   if(!this.glow)this.glow=new Radiance(this);
   const {down,blur,resolve}=this.glow;
   if(!this.lanternFX){
     this.lanternFX={};
     for(const [name,{vs,fs,options}] of Object.entries(programs)){
       this.lanternFX[name]=material(this.u,atmosphere+vs,atmosphere+fs,{defines:{ON_LAND:'39.0'},...options});
     }
   }
   const {silk,...fixed}=this.lanternFX;
   this.lanternLink=this.compileWeather([down,blur,resolve,...Object.values(fixed)],[silk]);
 }
 compileWhale(programs){
   if(this.whaleLink)return;
   if(!this.glow)this.glow=new Radiance(this);
   const {down,blur,resolve}=this.glow;
   if(!this.whaleFX){
     this.whaleFX={};
     for(const [name,{vs,fs,uniforms,options}] of Object.entries(programs)){
       const lighting=name==='skin'?atmosphere+shadows:atmosphere;
       this.whaleFX[name]=material({...this.u,...uniforms},atmosphere+vs,lighting+fs,options);
     }
   }
   this.whaleLink=this.compileWeather([down,blur,resolve,...Object.values(this.whaleFX)]);
 }
 compileArcade(programs){
   if(this.arcadeLink)return;
   if(!this.glow)this.glow=new Radiance(this);
   const {down,blur,resolve}=this.glow;
   if(!this.arcadeFX){
     this.arcadeFX={};
     for(const [name,{vs,fs,uniforms,options}] of Object.entries(programs)){
       this.arcadeFX[name]=material({...this.u,...uniforms},vs,fs,options);
     }
   }
   const {vectors,...flat}=this.arcadeFX;
   this.arcadeLink=this.compileWeather([down,blur,resolve,...Object.values(flat)],[vectors]);
 }
 compileMountain(vs,fs){
   if(this.mountainLink)return;
   if(!this.waterfall)this.waterfall=material(this.u,vs,atmosphere+fs,{
     defines:{ON_LAND:'36.0'},transparent:true,depthWrite:false,forceSinglePass:true
   });
   this.mountainLink=this.compileWeather([this.waterfall]);
 }
 compileMagitech(programs){
   if(this.magitechLink)return;
   if(!this.glow)this.glow=new Radiance(this);
   const {down,blur,resolve}=this.glow;
   if(!this.magitechFX){
     this.magitechFX={};
     for(const [name,[vs,fs,options]] of Object.entries(programs))
       this.magitechFX[name]=material(this.u,vs,atmosphere+fs,{defines:{ON_LAND:'35.0'},...options});
   }
   this.magitechLink=this.compileWeather([down,blur,resolve,...Object.values(this.magitechFX)]);
 }
 compileLibrary(){
   if(this.libraryLink)return;
   if(!this.glow)this.glow=new Radiance(this);
   const {down,blur,resolve}=this.glow;
   if(!this.libraryFX)this.libraryFX={
     bindings:material(this.u,bindingsV,bindingsF,{defines:{ON_LAND:'34.0'}}),
     glass:material(this.u,roseV,roseF,{defines:{ON_LAND:'34.0'}}),
     crystal:material(this.u,crystalV,crystalF,{defines:{ON_LAND:'34.0'},transparent:true,depthWrite:false,forceSinglePass:true}),
     pools:material(this.u,poolsV,poolsF,{transparent:true,depthWrite:false,forceSinglePass:true}),
     carpet:material(this.u,carpetV,carpetF(shadows),{defines:{ON_LAND:'34.0'}})
   };
   const {bindings,glass,carpet,crystal,pools}=this.libraryFX;
   this.libraryLink=this.compileWeather([down,blur,resolve,carpet,pools],[bindings,glass,crystal]);
 }
 compileOilfield(){
   if(this.oilLink)return;
   if(!this.glow)this.glow=new Radiance(this);
   const {down,blur,resolve}=this.glow;
   if(!this.oilFX)this.oilFX={
     gas:material(this.u,fireV,fireF),
     plume:material(this.u,smokeV,smokeF,{transparent:true,depthWrite:false,forceSinglePass:true})
   };
   this.oilLink=this.compileWeather([down,blur,resolve,...Object.values(this.oilFX)]);
 }
 compileCaverns(){
   if(this.cavernLink)return;
   if(!this.glow)this.glow=new Radiance(this);
   // The caves use instanced terrain for the first time. Keep this
   // variant local, so switching to the general voyage lighting doesn't
   // synchronously link an extra terrain program halfway down the tracks.
   if(!this.flowstone)this.flowstone=material(this.u,vert,frag,{defines:{ROCK:1,ON_LAND:'32.0'}});
   const {down,blur,resolve}=this.glow;
   this.cavernLink=this.compileWeather([down,blur,resolve],[this.flowstone]);
 }
 compileJunction(){
   if(this.junctionLink)return;
   if(!this.glow)this.glow=new Radiance(this);
   const {down,blur,resolve}=this.glow;
   if(!this.junctionFX){
     const add={transparent:true,depthWrite:false,forceSinglePass:true,blending:T.AdditiveBlending};
     this.junctionFX={
       print:material({shot:{value:null},develop:{value:1}},filmV,filmF,{side:T.FrontSide}),
       traveler:material(this.u,vert,frag,{defines:{TAILORED:1,ON_LAND:'29.0'}}),
       foot:material(this.u,footV,footF,{transparent:true,forceSinglePass:true,depthWrite:false}),
       gate:material({...this.u,flow:{value:v()}},gateV,atmosphere+gateF),
       depths:material(this.u,glassV,atmosphere+depthsF,{side:T.BackSide}),
       pane:material(this.u,glassV,atmosphere+glassF,{transparent:true,depthWrite:false,side:T.FrontSide}),
       atlas:material(this.u,atlasV,atmosphere+atlasF,{side:T.FrontSide}),
       deck:material(this.u,deckV,atmosphere+shadows+deckF),
       thread:material({span:{value:new T.Vector2()}},threadV,threadF,add)
     };
   }
   // The bridge uses a fixed pane, but train windows use instances.
   // Prelink both paths and the instanced aquarium and foot shadows.
   const {print,gate,atlas,deck,thread,pane,traveler,foot,depths}=this.junctionFX;
   this.junctionLink=this.compileWeather([down,blur,resolve,print,gate,atlas,deck,thread,pane],
     [traveler,foot,depths,pane]);
 }
 compileMoon(){
   if(this.moonLink)return;
   if(!this.glow)this.glow=new Radiance(this);
   if(!this.moonFX){
     const clear={transparent:true,forceSinglePass:true,depthWrite:false};
     this.moonFX={
       glass:material(this.u,greenhouseV,greenhouseF,{...clear,side:T.FrontSide}),
       exhaust:material(this.u,exhaustV,exhaustF,{...clear,blending:T.AdditiveBlending})
     };
   }
   const {down,blur,resolve}=this.glow;
   this.moonLink=this.compileWeather([down,blur,resolve,...Object.values(this.moonFX)]);
 }
 compileSun(){
   if(this.sunLink)return;
   if(!this.glow)this.glow=new Radiance(this);
   if(!this.sunFX){
     const vectors=n=>({value:Array.from({length:n},()=>new T.Vector4())});
     const u={...this.u,flowMap:{value:null},boil:{value:new T.Vector4()},swell:{value:new T.Vector4()},
       spots:vectors(bursts.length),shock:vectors(bursts.length),ripple:{value:new T.Vector4()}};
     const plasma={transparent:true,forceSinglePass:true,depthWrite:false,blending:T.AdditiveBlending};
     this.sunFX={surface:material(u,surfaceV,surfaceF,{transparent:true,forceSinglePass:true}),
       cap:material(u,capV,surfaceF,{defines:{CAP:1},transparent:true,forceSinglePass:true}),
       cloud:material(u,cloudV,cloudF,plasma),
       jet:material(u,jetV,jetF,plasma),
       spray:material(u,sprayV,sprayF,plasma),
       strand:material(u,strandV,strandF,plasma)};
   }
   const {down,blur,heat}=this.glow;
   this.sunLink=this.compileWeather([down,blur,heat,...Object.values(this.sunFX)]);
 }
 compileFold(){
   if(!this.glow)this.glow=new Radiance(this);
   this.compileWeather([this.glow.lens]);
 }
 compileCity(){
   if(this.cityLink)return;
   if(!this.glow)this.glow=new Radiance(this);
   const {down,blur,resolve}=this.glow;
   const shaders=[down,blur,resolve,this.cityFacade,this.cityScreen,this.cityRain,this.cityBeam];
   this.cityLink=this.compileWeather(shaders);
 }
 compileStorm(){
   if(this.stormLink)return;
   if(!this.glow)this.glow=new Radiance(this);
   const {down,blur,resolve}=this.glow;
   this.stormLink=this.compileWeather([down,blur,resolve,...Object.values(this.galeFX)]);
 }
 compileDunes(){
   if(this.ionLink)return;
   if(!this.glow)this.glow=new Radiance(this);
   const {down,blur,resolve}=this.glow;
   const {spire,...fixed}=this.ionFX;
   this.ionLink=this.compileWeather([down,blur,resolve,...Object.values(fixed)],[spire]);
 }
 compileWorks(){
   if(this.worksLink)return;
   if(!this.glow)this.glow=new Radiance(this);
   const {down,blur,resolve}=this.glow;
   this.worksLink=this.compileWeather([down,blur,resolve,...Object.values(this.worksFX)]);
 }
 compileWick(){
   if(this.wickLink)return;
   if(!this.glow)this.glow=new Radiance(this);
   const {down,blur,resolve}=this.glow;
   this.wickLink=this.compileWeather([down,blur,resolve,...Object.values(this.wickFX)]);
 }
 compileStation(){
   if(this.stationLink)return;
   const {visitors,...fixed}=this.stationFX;
   this.stationLink=this.compileWeather(Object.values(fixed),[visitors]);
 }
 compileOcean(){
   if(!this.seaLink)this.seaLink=this.compileWeather(Object.values(this.seaFX));
 }
 compileWinter(){
   if(!this.snowLink)this.snowLink=this.compileWeather([this.flakes,this.keeper]);
 }
 compileWeather(shaders,instanced=[]){
   const sample=new T.Group(),g=new T.PlaneGeometry(1,1);
   // A material can need both programs. Link the variants used by
   // the actual scene before the first train or passenger appears.
   for(const mat of shaders)sample.add(new T.Mesh(g,mat));
   for(const mat of instanced)sample.add(new T.InstancedMesh(g,mat,1));
   // Submit the weather programs while the previous world is still running.
   // They will have time to link before their first uniforms are requested.
   const r=this.renderer,gl=r.getContext(),ext=gl.getExtension('KHR_parallel_shader_compile');
   const known=new Set(r.info.programs);
   r.compile(sample,this.camera,this.scene);
   for(const mesh of sample.children)if(mesh.isInstancedMesh)mesh.dispose();
   g.dispose();
   return {
     status:ext?.COMPLETION_STATUS_KHR,
     queue:ext?r.info.programs.filter(p=>!known.has(p)&&p.program):[]
   };
 }
 // Check completion from the existing frame loop, so hiding or resetting
 // the page also suspends polling. Context loss discards the whole queue.
 readyToLand(route){
   if(this.departure&&route.index!==this.departure.active){
     const q=this.departure.change;
     if(!q||q.world!==route.index||!this.linked(q.link))return false;
   }
   if(route.canyon&&this.pendingRocks)return false;
   if(route.station&&this.lettering!==2)return false;
   if(route.sewer&&this.canalType!==1)return false;
   const link=route.canyon?this.canyonLink:route.petri?this.dishLink:route.lanterns?this.lanternLink:route.skywhale?this.whaleLink:route.arcade?this.arcadeLink:route.mountain?this.mountainLink:route.magitech?this.magitechLink:route.library?this.libraryLink:route.oilfield?this.oilLink:route.caverns?this.cavernLink:route.junction?this.junctionLink:route.moon?this.moonLink:route.sun?this.sunLink:route.city?this.cityLink:route.blizzard?this.snowLink:route.atlantic?this.seaLink:route.station?this.stationLink:route.sewer?this.wickLink:route.works?this.worksLink:route.dunes?this.ionLink:route.squall?this.stormLink:null;
   if(!link)return true;
   // Upload one rock texture per frame while the train is still in the
   // preceding world. First sight of the rim otherwise builds all mipmaps.
   if(route.canyon&&link.rocks.length){
     this.renderer.initTexture(link.rocks.pop().value);
     return false;
   }
   if(route.sewer&&!route.printed){
     this.renderer.initTexture(this.wickFX.enamel.uniforms.enamelArt.value);
     route.printed=1;return false;
   }
   if(route.station&&route.printed!==2){
     const sheet=this.stationFX.paper.uniforms;
     this.renderer.initTexture((route.printed?sheet.posters:sheet.paper).value);
     route.printed=route.printed?2:1;
     return false;
   }
   const {queue,status}=link;
   if(!queue.length)return true;
   const gl=this.renderer.getContext();
   if(gl.isContextLost())return false;
   while(queue.length){
     const shader=queue[queue.length-1];
     if(!gl.getProgramParameter(shader.program,status))return false;
     queue.pop();
     // Collect input locations before the first large shadow map is submitted.
     // The driver would otherwise wait on that entire draw to read the log.
     if(route.station||route.atlantic||route.sewer||route.works||route.dunes||route.squall||route.caverns||route.oilfield||route.library||route.magitech||route.arcade||route.skywhale||route.lanterns||route.petri||route.canyon){
       shader.getUniforms();
       shader.getAttributes();
       return queue.length===0;
     }
   }
   return true;
 }
 releaseCity(){
   this.glow?.release();
   // Only keep the painted sheet in system memory between city visits.
   this.cityFacade?.uniforms.posters.value.dispose();
 }
 resize(w,h,dpr){
   this.w=w;this.h=h;
   let pixelCount=this.preview?920000:3250000;
   let px=min(dpr,this.preview?1.3:1.65,Math.sqrt(pixelCount/(w*h)))*this.scale;
   let width=max(1,Math.round(w*px)),height=max(1,Math.round(h*px));
   this.renderer.setSize(width,height,false);
   this.u.resolution.value.set(width,height);
   let scale=this.preview?.375:.48;
   this.mirror.setSize(max(64,Math.ceil(width*scale)),max(64,Math.ceil(height*scale)));
   this.mirrorFresh=false;
 }
 select(camera,limit,baking=false){
   let frustum=this.frustum.setFromProjectionMatrix(this.clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   const p=this.camera.position;
   if(this.batches?.visible){
     const pass=baking?'bake':camera===this.sunCam?'shadow':camera===this.mirrorCam?'mirror':'eye';
     if(pass==='shadow'&&this.batches.userData.casters)frustum=this.batches.userData.casters(frustum);
     for(let node of this.batches.children)if(node.select&&!(node.userData.mobile&&baking))node.select(frustum,p,limit,pass);
   }
 }
 // The station and headlands first come into view together with their
 // shadows. During the preceding flight send their immutable vertex data
 // in small batches. The depth target is unused until the landscape appears,
 // when bake() replaces it completely. No second copy of a mesh is kept.
 primeTerrain(land){
   const r=this.renderer;
   let job=land.upload;
   if(job===false)return;
   if(!job){
     const parts=new Set();
     const enqueue=o=>{if(o.geometry?.attributes.position)parts.add(o.geometry)};
     land.ground.traverse(enqueue);land.atmos.traverse(enqueue);
     job=land.upload={list:[...parts],scene:new T.Scene()};
   }
   const {scene,list}=job;
   const prior=r.getRenderTarget(),clear=r.autoClear;
   const staged=[];
   let budget=768*1024;
   try{
     // A single triangle makes Three bind all attributes, including the
     // index buffer. The actual draws still use the original mesh ranges.
     while(list.length&&budget>0&&staged.length<7){
       const g=list.pop(),m=new T.Mesh(g,this.depth);
       m.frustumCulled=false;scene.add(m);
       staged.push([g,g.drawRange.start,g.drawRange.count]);
       g.setDrawRange(0,3);
       budget-=g.index?.array.byteLength||0;
       for(const a of Object.values(g.attributes))budget-=a.array.byteLength;
     }
     r.autoClear=false;
     r.setRenderTarget(this.farDepth);r.render(scene,this.camera);
   }finally{
     for(const [g,start,count] of staged)g.setDrawRange(start,count);
     r.autoClear=clear;r.setRenderTarget(prior);scene.clear();
   }
   if(!list.length)land.upload=false;
 }
 // An orthographic bake covers the entire small planet. Only the near-field
 // shadow follows the train, so distant trees can cast shadows at little cost.
 bake(route,world){
   const light=route.canyon?new T.OrthographicCamera(-815,815,557,-557,.2,2200):new T.OrthographicCamera(-362,362,292,-292,.2,1140);
   light.layers.enable(1);
   const target=route.at(215);
   if(route.canyon)target.add(v(-99,21,-80));
   light.position.copy(target).addScaledVector((route.canyon?canyonSun(route.index):route.mountain?alpineSun(route.index):route.oilfield?derrickSun(route.index):route.junction?junctionSun(route.index):route.moon?lunarSun(route.index):route.station?v(-.8,.76,-.482):route.atlantic?v(-.794,.643,.342):route.castle?v(.36,.86,.72):v(.65,.84,.33)).normalize(),route.canyon?1080:539);
   light.lookAt(target);light.updateMatrixWorld();
   project(this.u.distantMatrix.value,light);
   const bakeScene=new T.Scene();
   const prev=world.parent;
   const hidden=[];
   world.traverse(obj=>{if(obj.userData.mobile&&obj.visible){hidden.push(obj);obj.visible=false}});
   bakeScene.add(world);bakeScene.overrideMaterial=this.depth;
   this.renderer.setRenderTarget(this.farDepth);
   this.select(light,3000,true);this.renderer.render(bakeScene,light);
   this.renderer.setRenderTarget(null);
   for(let item of hidden)item.visible=true;
   prev.add(world);bakeScene.clear();
   this.baked=route.index;this.mirrorFresh=false;
 }
 draw(route,state){
   let {camera,sunCam,u,renderer,scene,water,mirrorCam}=this;
   renderer.info.reset();
   if(this.baked!==route.index && this.batches?.visible)this.bake(route,this.batches.parent);
   // The rockets, gantries and excavators sit either side of the line.
   // Keep their moving shadows in the near map until we pass them.
   const width=route.skywhale?86:route.moon?95:58;
   if(sunCam.right!==width){
     sunCam.right=width;sunCam.left=-width;
     sunCam.top=route.skywhale?74:route.moon?73:54;sunCam.bottom=-sunCam.top;
     sunCam.updateProjectionMatrix();
   }
   const center=route.at(state.s+(route.moon?49:19));
   sunCam.position.copy(center).addScaledVector(u.lightDir.value,122);
   sunCam.lookAt(center);sunCam.updateMatrixWorld();
   // Snap the light's grid to texels to keep small details stable in motion.
   const snap=this.shadows.width, projected=v().project(sunCam).multiplyScalar(snap/2);
   const delta=projected.clone().round().sub(projected).multiplyScalar(2/snap);
   sunCam.projectionMatrix.elements[12]+=delta.x;sunCam.projectionMatrix.elements[13]+=delta.y;
   sunCam.updateMatrixWorld();
   project(u.shadowMatrix.value,sunCam);
   this.misc.visible=false;
   scene.overrideMaterial=this.depth;
   renderer.setRenderTarget(this.shadows);
   // Layer 1 keeps solid roofs and Oona's small facial features from
   // casting shadows on the moving characters.
   const under=route.arcade||route.magitech||route.library||route.caverns||route.piano||route.reef||route.works||route.sewer&&state.age> -1.577&&state.age<22.738;
   if(under||route.skywhale||route.canyon)sunCam.layers.disable(1);else sunCam.layers.enable(1);
   this.select(sunCam,under?86:route.moon?201:141);renderer.render(scene,sunCam);
   scene.overrideMaterial=null;this.misc.visible=true;
   const platform=this.batches?.userData.platform;
   water.material=route.dunes?this.ionFX.water:route.sewer?this.wickFX.water:this.openWater;
   const y=route.junction?junctionLevel:platform?.62:u.sea.value;
   water.position.set(camera.position.x,y,camera.position.z);
   const flooded=route.embers&&state.s> -80&&state.s<319;
   const inGorge=route.canyon&&!this.preview&&this.scale>.762&&state.high<.412;
   const reflect=inGorge||((this.hasSea!==false||flooded&&state.s>44) && u.biome.value!==5 && state.high<.91 && this.scale>.67)
    || (platform&&!this.preview&&this.scale>.757&&(route.junction?state.age>1.78&&state.age<20.17:state.age>-2.82&&state.age<23.75));
   u.useMirror.value=reflect?1:0;
   if(reflect&&(!this.mirrorFresh||this.frame%(this.preview?3:(inGorge||route.sewer||route.dunes||route.junction)&&this.scale>.87?1:2)===0)){
     let forward=camera.getWorldDirection(v());
     forward.y*=-1;
     mirrorCam.copy(camera);
     if(route.castle||route.junction)mirrorCam.layers.disable(1);
     if(route.mountain||inGorge)mirrorCam.layers.set(lakeLayer);
     mirrorCam.position.y=2*y-camera.position.y;
     mirrorCam.up.setFromMatrixColumn(camera.matrixWorld,1);mirrorCam.up.y*=-1;
     mirrorCam.lookAt(forward.add(mirrorCam.position));mirrorCam.updateMatrixWorld();
     project(u.reflectionMatrix.value,mirrorCam);
     u.mirrorPass.value=1;water.visible=false;if(platform)platform.visible=false;
     const gap=platform?.userData.gap;
     if(gap)for(const part of gap)part.visible=false;
     renderer.setRenderTarget(this.mirror);
     if(!route.mountain&&!inGorge)this.select(mirrorCam,platform?127:this.tile?195:270);
     renderer.render(scene,mirrorCam);
     if(gap)for(const part of gap)part.visible=true;
     u.mirrorPass.value=0;if(platform)platform.visible=true;
     this.mirrorFresh=true;
   }else if(!reflect)this.mirrorFresh=false;
   water.visible=(this.hasSea!==false||flooded)&&state.high<.98;
   if(route.junction)this.batches?.userData.picture?.expose(this,state);
   if(route.squall&&state.high<.999)this.stormCore.paint(this);
   const glow=(route.petri||route.lanterns||route.skywhale||route.arcade||route.magitech||route.library||route.oilfield||route.caverns||route.junction||route.moon||route.sun||route.maw||route.piano||route.city||route.sewer||route.works||route.dunes||route.squall)&&state.high<.982;
   if(this.folding&&!state.fold)this.glow.release();
   this.folding=state.fold>0;
   const page=route.laundry&&!this.folding&&this.batches?.userData.printed;
   const printed=page&&page.start(this,state);
   if(glow||this.folding){
     if(!this.glow)this.glow=new Radiance(this);
     this.glow.start(this,this.folding);
   }else{
     if(!printed)renderer.setRenderTarget(null);
   }
   this.select(camera,route.petri?670:route.lanterns?545:route.skywhale?1250:route.magitech?(this.tile?144:202):route.library?(this.tile?154:209):route.oilfield?(this.tile?468:578):route.caverns?(this.tile?148:194):route.junction?(this.tile?485:723):route.squall?(this.tile?270:365):route.works?(this.tile?218:310):route.sewer?((camera.position.z>24||camera.position.z< -273)?489:278):route.blizzard?212:route.station?(this.tile?423:534):this.tile?336:415);renderer.render(scene,camera);
   if(printed)page.finish(this);
   if(this.folding)this.glow.distort(this,route,state);
   else if(glow)this.glow.finish(this,state,route);
   this.frame++;
 }
}



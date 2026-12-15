import {T,v,PI,min,max,clamp,sin,sqrt} from './math.js';
import {material} from './render.js';
import {atmosphere} from './weather.js';
import {seaPhase} from './swell.js';

export const swellSurface=`
 // A horizontal displacement pinches the leading face as the swell
 // shoals. The wind sea has shorter, oblique crests riding over it.
 vec3 surface(float d,float s,float t,out vec2 lace){
    float off=smoothstep(98.,347.,d);
    float deep=1.-smoothstep(191.,499.,abs(d));
    float reef=smoothstep(4.8,22.,d)*(1.-smoothstep(30.,92.,d));
    float level=mix(.683,1.,smoothstep(-6.,8.,d));
    float phase=crestPhase(s,d,t);
    float runout=smoothstep(-22.,10.,d);
    float a=cos(phase),b=sin(phase);
    float roll=phase+.163*sin(d*.11+s*.13+t*.632);
    float wind=cos(.145*s-.197*d-2.41*t+.282*sin(.36*s+.14*d-.598*t));
    float trough=sin(.059*s+.317*d+2.438*t+.5*sin(.204*s+t*.617));
    float chop=cos(d*.384-s*.281+2.846*t);
    float crossSea=sin(.043*s+.081*d+1.233*t);
    float wedge=.755+.266*sin(s*.172+t*.84)+.184*cos(s*.317-t*.462);
    float amp=(3.264+1.83*reef+.553*wedge+.634*sin(s*.0725-d*.0341+.865*t))*(1.-off*.71)*runout;
    float height=amp*(.821*a+.194*cos(phase*2.)+.043*cos(phase*3.));
    height+=deep*(.991*wind+.818*trough+.392*chop+.217*sin(.553*s+.417*d+3.44*t))*level;
    height+=1.196*crossSea;
    float crest=smoothstep(.56,.999,a+.066*wind+.056*chop);
    float curl=crest*reef*wedge;
    float rip=sin(roll+.22*cos(roll));
    float lateral=amp*1.091*b+1.168*trough+.52*wind+.587*crossSea;
    height+=curl*1.567;
    // An overhanging lip tumbles into the shoal as the face steepens.
    lateral+=curl*(1.721-1.78*rip);
    lace.x=crest*(.276+.517*reef+.379*wedge);
    lace.y=clamp(.5+.077*height+.092*wind+.054*chop+.05*trough,0.,1.);
    return vec3(lateral,height,-.397*amp*b+deep*(.784*wind+.213*chop));
 }
`;
const oceanVS=`
 ${atmosphere}
 ${seaPhase}
 ${swellSurface}
 attribute vec2 offshore;
 varying vec3 P,N;
 varying vec4 water;
 void main(){
   float d=position.y,s=offshore.x;
   float t=soundings.x;
   vec2 crest,tmp;
   vec3 shift=surface(d,s,t,crest);
   vec3 R=surface(d+.19,s,t,tmp)-shift+vec3(-.19,0.,0.);
   vec3 F=surface(d,s+.19,t,tmp)-shift+vec3(.19*offshore.y,0.,-.19*sqrt(1.-offshore.y*offshore.y));
   N=normalize(cross(F,R));
   P=vec3(position.x,sea,position.z)+shift;
   water=vec4(d,s,crest);
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`;
const oceanFS=`
 ${atmosphere}
 ${seaPhase}
 varying vec3 P,N;
 varying vec4 water;
 void main(){
   vec3 ray=P-eye;
   float dist=length(ray);
   vec3 E=-ray/max(.01,dist);
   float d=water.x,s=water.y,crest=water.z,lip=water.w;
   float t=soundings.x;
   float close=1.-smoothstep(53.,277.,dist);
   float nightfall=smoothstep(.54,.88,night);
   vec2 uv=P.xz+vec2(-.926,.212)*(P.y-sea);
   // Follow the displaced crest, even where the upper lip has rolled over.
   vec2 skin=vec2(d+.671*(P.y-sea),s+.196*P.x-.179*P.y);
   vec2 salt=skin*vec2(.124,.122)+vec2(t*1.4173,.041*t);
   vec2 drift=vec2(-1.,.292)*t;
   vec4 gust=texture2D(grain,(uv+drift*2.06)*vec2(.027,.017));
   vec4 chop=texture2D(grain,(uv+drift*3.76)*vec2(.128,.219)+.147*gust.ra);
   vec4 rind=texture2D(grain,(uv+drift*1.528)*vec2(.227,.122)+.143*chop.gr);
   vec4 rough=texture2D(grain,uv*.512+drift*.381+gust.ar*.218);
   float wave=crestPhase(s,d,t);
   vec3 n=normalize(N);
   vec2 ripple=vec2(gust.a-.5,chop.g-.5)*.379+(chop.ra-.5)*.405;
   ripple+=(rough.ag-.5)*.288+(rind.gr-.5)*.348;
   n=normalize(n+vec3(ripple.x,0.,ripple.y)*(.415+.585*close));
   if(dot(n,E)<0.)n=-n;
   vec3 refl=reflect(-E,n);
   float fres=pow(1.-sat(dot(E,n)),3.22);
   float skyFace=smoothstep(-.21,.59,refl.y);
   float pearl=dot(n,normalize(vec3(-.717,.568,.382)));
   vec3 dark=deep*vec3(.507,.813,.966);
   vec3 seaGreen=mix(vec3(.017,.489,.511),vec3(.036,.323,.478),nightfall);
   vec3 waterTint=mix(dark,shallows*.779,sat(.25+.435*lip+.191*gust.a+.264*pearl));
   waterTint=mix(waterTint,seaGreen,smoothstep(.514,.97,lip)*.72);
   vec3 waterline=mix(vec3(.115,.333,.423),sky,.31);
   vec3 reflected=mix(waterline,horizon*.947,skyFace*.782);
   reflected=mix(reflected,cloudLow,smoothstep(.23,.98,refl.y)*.686);
   vec3 col=mix(waterTint,reflected,(.176+.579*fres)*(.766+.234*skyFace));
   // Light transmitted through thinning crests and reflected from white water.
   col+=vec3(.018,.192,.173)*smoothstep(.7,1.,lip)*(.68+max(0.,-pearl));
   float sunspot=pow(sat(dot(normalize(refl),sunDir)),96.);
   float axis=pow(max(0.,dot(normalize(-E.xz),normalize(sunDir.xz))),24.);
   float track=axis*smoothstep(.39,.811,rough.x+.413*(chop.y-.48)+.117*pearl);
   col+=mix(sun,cloudHigh,.344)*(sunspot*.537+track*.317)*(1.-nightfall*.55);
   float detail=dot(chop,vec4(.281,.267,.043,.409))*.616+.233*gust.a+.151*rind.g;
   float channels=abs((rind.a-.491)*.677+(chop.r-.541)*.382+.091*(gust.g-.5));
   float cells=1.-smoothstep(.016,.062,channels);
   float film=texture2D(grain,salt+chop.ra*.094).g;
   vec4 spindrift=texture2D(grain,salt*.36+.071*rind.ga);
   float spray=crest*.844+(detail-.51)*1.953+.346*(rind.r-.537)+.416*(rough.r-.46);
   spray+=.671*(spindrift.a-.496)+.431*(film-.5);
   float caps=smoothstep(.644,.894,spray);
   float edge=smoothstep(.321,.716,spray)*cells;
   float spume=max(caps,edge*.79);
   float shore=1.-smoothstep(9.1,30.2,d+6.*(gust.g-.5));
   float reef=1.-smoothstep(11.,29.,length((P.xz-lampRoom.xz)*vec2(.919,1.029))+7.*(gust.a-.519));
   float lace=smoothstep(.412,.889,.812*detail+.228*rough.g+.171*film);
   vec2 stack=vec2(s,d)+vec2(5.71*gust.r-2.18,5.9*gust.g-3.316);
   float edges=length((stack-vec2(98.,41.))*vec2(.109,.122));
   edges=min(edges,length((stack-vec2(138.,107.))*vec2(.048,.052)));
   edges=min(edges,length((stack-vec2(180.,84.))*vec2(.044,.049)));
   edges=min(edges,length((stack-vec2(507.,51.))*vec2(.041,.055)));
   float islands=1.-smoothstep(.614,1.729,edges);
   float waste=max(shore,max(reef,islands));
   float surge=(.612+.388*cos(wave-.731));
   float scum=waste*sat(cells*.53+lace*(.773+.713*surge)+surge*.19);
   scum=max(scum,islands*smoothstep(.298,.886,rough.r+.281*film+.221*surge));
   float trails=smoothstep(.477,.979,film+.21*rough.g)*smoothstep(.53,.696,detail+.196*lip);
   float bubbles=max(scum,max(spume,(trails*.421+cells*.083)*close));
   vec3 white=mix(vec3(.498,.726,.762),foam,.45*lip+.211+.29*skyFace+.13*chop.r);
   white*=mix(vec3(1.),vec3(.686,.819,1.),nightfall);
   col=mix(col,white,sat(bubbles));
   col+=vec3(.32,.369,.378)*pow(sat(.966*rind.g+.257*rough.b),9.)*max(spume*.58,scum*.718);
   vec2 toLight=lampRoom.xz-eye.xz;
   float axisL=dot(normalize(toLight),normalize(ray.xz));
   float streak=pow(max(0.,axisL),296.)*smoothstep(.264,.9,film+.216*rough.g+.126*chop.r);
   float nearLight=1.-smoothstep(75.,136.,length(lampRoom.xz-uv));
   float hit=spill(P);
   vec3 gold=vec3(1.,.619,.198);
   col+=gold*(streak*(.216+.784*soundings.w)*nearLight+hit*(.397+.614*film));
   float horizonFade=smoothstep(226.,614.,dist);
   col=fogged(col,P);
   float fringe=pow(sat(dot(-E,sunDir)),13.);
   vec3 afar=mix(horizon,cloudHigh,.317*fringe);
   col=mix(col,afar,horizonFade*.812*(1.-stratus));
   col*=1.-.179*smoothstep(239.,662.,dist)*(1.-stratus);
   gl_FragColor=vec4(col,1.);
 }
`;
export function oceanPaint(view){return material(view.u,oceanVS,oceanFS)}
export function* ocean(land){
 const {route,view}=land,small=view.tile;
 // Nonuniform sampling reserves the dense grid for the visible approach to the cliff.
 const far=[292,330,380,450,551,686,867,1091,1391,1801,2241];
 const step=small?1.246:.841;
 const band=(a,b,k)=>Array.from({length:Math.ceil((b-a)/k)},(_,j)=>a+j*k);
 const x=[...far.slice().reverse().map(q=>-q),-153,-79,-26,...band(-7,86,step),...band(86,157,step*1.82),...band(157,288,step*3.77),...far];
 const along=[-1931,-1371,-976,-689,-456,-310,-225,-161,-136,...band(-110,562,small?1.55:1.063),591,615,691,756,876,1018,1315,1572,2015];
 const n=x.length,m=along.length;
 // Contiguous strips repeat one identical row along each join. This keeps
 // the indices 16-bit, and allows GPU uploads to be scheduled independently.
 const sea=new T.Group();
 sea.name='Atlantic swell';
 const stride=min(100,Math.floor(65535/n)-1);
 for(let first=0;first<m-1;first+=stride){
   const rows=min(stride+1,m-first),verts=n*rows;
   const coords=new Float32Array(verts*3),keys=new Float32Array(verts*2);
   const tris=new Uint16Array((n-1)*(rows-1)*6);let k=0;
   for(let i=0;i<rows;i++){
     const s=along[first+i],center=clamp(s,-120,564);
     const {p,f}=route.frame(center);
     for(let j=0;j<n;j++){
       const id=n*i+j;
       coords[id*3]=p.x-x[j];coords[id*3+1]=x[j];coords[id*3+2]=p.z-(s-center);
       keys[id*2]=s;keys[id*2+1]=f.x;
       if(i&&j){
         tris[k++]=id-n-1;tris[k++]=id-1;tris[k++]=id;
         tris[k++]=id;tris[k++]=id-n;tris[k++]=id-n-1;
       }
     }
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.BufferAttribute(coords,3));
   geo.setAttribute('offshore',new T.BufferAttribute(keys,2));
   geo.setIndex(new T.BufferAttribute(tris,1));
   const band=new T.Mesh(geo,view.seaFX.ocean);
   band.frustumCulled=false;band.renderOrder=2;
   sea.add(band);yield;
 }
 land.atmos.add(sea);
 land.updaters.push(({high})=>{sea.visible=high<.983});
}

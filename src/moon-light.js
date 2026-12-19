import {v,floor} from './math.js';
import {circuit} from './line.js';

// A long, hard key light and a cool fill from Earth. Use the same sun
// direction for the distant bake, rolling shadow and the day on Earth.
export const lunarSun=i=>(floor(i/circuit)%2?v(-.92,.38,.402):v(.88,.57,.479)).normalize();

// The orbital sky and the first terrain seen through it share the same
// crater field. The landing view can dissolve without a bank of clouds.
export const moonFromSpace=`
 float orbitalPit(vec2 p){
   vec4 cell=texture2D(grain,(floor(p)+.5)/256.);
   vec2 offset=fract(p)-.5+.296*(cell.gb-.5);
   float size=.049+.245*cell.r;
   float r=length(offset)/size;
   float shade=dot(normalize(offset+.0001),vec2(.856,.517));
   float slope=smoothstep(.194,.951,r)*(1.-smoothstep(.95,1.4,r));
   return (.48*shade*slope-.157*(1.-smoothstep(.74,1.,r))+
          .231*(1.-smoothstep(.0,.184,abs(r-.99))))*(.376+.697*cell.a);
 }
 vec3 lunarApproach(vec3 d){
   vec2 p=d.xz*(1.27-.000895*(phase-768.));
   p+=vec2(.18,-.0011*phase);
   vec4 a=texture2D(grain,p*.72);
   vec4 b=texture2D(grain,p*2.831+.084*a.ra);
   vec4 c=texture2D(grain,p*12.1);
   float ray=.185*orbitalPit(p*31.)+.69*orbitalPit(5.76*p)+.365*orbitalPit(13.2*p);
   float land=.238+.396*a.a+.168*b.r+.093*c.g-.163*smoothstep(.546,.723,a.r)+ray;
   return vec3(.852,.871,.971)*land+.054*vec3(.176,.161,.27);
 }
`;

export const lunarSky=`
 uniform sampler2D earthMap;
 vec2 weatherBand(vec2 p,vec2 center,float spin){
   vec2 d=p-center;
   float a=spin*exp(-dot(d,d)*64.);
   return center+mat2(cos(a),sin(a),-sin(a),cos(a))*d;
 }
 float fronts(vec2 p){
   p.x+=.0024*lunar.x;
   p=weatherBand(p,vec2(-.45,.35),-4.9);
   p=weatherBand(p,vec2(.41,-.39),4.27);
   p=weatherBand(p,vec2(-.18,-.62),-3.74);
   p.y+=.046*sin(3.24*p.x+5.57*p.y);
   vec4 a=texture2D(grain,p*vec2(.37,.79));
   vec4 b=texture2D(grain,p*vec2(.839,1.346)+.153*a.ra);
   vec4 c=texture2D(grain,p*vec2(2.89,5.428)+.183*b.rg+.35*a.ar);
   vec4 e=texture2D(grain,p*vec2(9.85,15.86)+.256*c.ra);
   float bulk=.34*a.a+.198*b.r+.236*c.r+.149*e.r+.077*b.g;
   return smoothstep(.486,.651,bulk);
 }
 vec3 seleneSky(vec3 d){
   // A very faint slant of stars. There is no atmospheric horizon.
   float band=d.y-.26-.47*d.x;
   vec2 dust=d.xy+vec2(.016,.29)*d.z;
   vec4 field=texture2D(grain,dust*.53);
   vec4 silk=texture2D(grain,dust*1.82+.27*field.ra);
   float lane=exp(-17.*abs(band+.127*field.a-.043));
   vec3 bg=vec3(.006,.009,.034)+vec3(.012,.013,.022)*field.r;
   bg+=vec3(.065,.093,.194)*lane*pow(silk.r+.52*field.a,3.);
   bg+=vec3(.038,.042,.091)*exp(-4.68*abs(band))*field.g;
   vec3 east=normalize(cross(orbDir,vec3(0.,1.,0.)));
   vec3 up=cross(east,orbDir);
   float z=dot(d,orbDir);
   vec2 p=vec2(dot(d,east),dot(d,up))/(orbData.x*max(.1,z));
   float r=length(p);
   if(z<.5||r>1.79)return bg;
   vec3 n=vec3(p,sqrt(max(.0,1.-r*r)));
   vec3 lamp=normalize(vec3(dot(lightDir,east),dot(lightDir,up),-dot(lightDir,orbDir)));
   float nl=dot(lamp,n);
   float day=smoothstep(-.17,.17,nl);
   float arc=smoothstep(-.37,.54,nl);
   vec3 rim=vec3(.144,.501,1.)*(.093+.91*arc);
   bg+=rim*(.27*exp(-6.31*abs(r-1.))+.36*exp(-36.*abs(r-1.)));
   if(r>1.02)return bg;
   // Spin the orthographic sphere under its cloud deck.
   float a=orbData.y;
   vec3 q=n;
   q.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*p;
   q.yz=mat2(.976,-.218,.218,.976)*q.yz;
   vec2 coord=vec2(atan(q.x,q.z)*.159155,asin(clamp(q.y,-1.,1.))*.31831);
   coord+=vec2(.5+mix(.052,-.185,lunar.y)+.00028*lunar.x,.5);
   vec4 broad=texture2D(grain,coord*vec2(8.7,4.1));
   vec4 small=texture2D(grain,coord*vec2(26.,17.));
   vec2 uv=coord+.009*(broad.ra-.5)+.0053*(small.ra-.5);
   vec2 coast=texture2D(earthMap,uv).rg;
   float shelf=texture2D(earthMap,uv,2.98).r;
   vec3 ocean=mix(vec3(.018,.13,.531),vec3(.034,.62,.91),broad.r*.52+shelf*.89);
   float lat=abs(q.y);
   float desert=1.-smoothstep(.045,.278,abs(lat-.395+.17*(broad.a-.5)));
   desert*=.23+.77*smoothstep(.451,.55,uv.x);
   vec3 soil=mix(vec3(.057,.305,.252),vec3(.386,.537,.273),smoothstep(.276,.78,small.a));
   soil=mix(soil,vec3(.781,.625,.42),desert);
   vec3 earth=mix(ocean,soil,coast.r);
   float snow=smoothstep(.884,.998,lat+.119*(small.a-.38));
   earth=mix(earth,vec3(.872,.963,1.),snow);
   vec2 st=q.xy/(.56+max(.0,q.z)*.57);
   float cloud=fronts(st);
   earth*=.87+.13*small.g;
   float spec=pow(max(0.,dot(n,normalize(lamp+vec3(0.,0.,1.)))),49.);
   earth+=vec3(.737,.798,.8)*spec*(1.-coast.r)*.74;
   earth=mix(earth,vec3(.633,.816,.951)+.167*broad.g,cloud*.937);
   float city=coast.g*coast.r*smoothstep(.632,.95,small.b);
   vec3 dark=vec3(.003,.014,.062)+earth*vec3(.023,.051,.1)+city*vec3(1.,.658,.216)*(1.-cloud);
   earth=mix(dark,earth*(.39+.81*sqrt(max(0.,nl))),day);
   earth+=rim*(.107+.59*pow(r,4.));
   earth=mix(earth,vec3(.73,.932,1.),arc*.77*smoothstep(.931,1.,r));
   vec3 col=mix(earth,bg,smoothstep(.989,1.009,r));
   return col+rim*.53*exp(-122.*abs(1.-r));
 }
`;

export const lunarFog=`
   if(biome==28.&&high<.999){
     // Preserve the contrast of the crater silhouettes against black sky.
     float depth=.069*smoothstep(21.,88.,d)+.283*smoothstep(67.,367.,d);
     depth+=.303*smoothstep(301.,738.,d);
     amount=mix(amount,depth,1.-high);
     fog=mix(fog,vec3(.221,.249,.339),1.-high);
   }
`;

export const lunarLight=`
   if(biome==28.&&high<.999){
     float skyFill=.34+.66*sat(.27+.72*n.y);
     vec3 fill=ambient*(.53+.324*skyFill)+vec3(.102,.091,.121)*(1.-n.y);
     float glare=pow(sat(dot(refl,lightDir)),37.);
     float sunlight=visibility*pow(max(.0,nl),.769);
     float rim=pow(1.-sat(dot(E,n)),3.26);
     vec3 moonlit=base*(fill+direct*sunlight*1.098);
     #ifdef ROCK
       vec2 uv=P.xz*.043+P.y*vec2(.007,.024);
       vec4 bed=texture2D(grain,uv);
       vec4 grit=texture2D(grain,uv*6.27);
       float stones=.64*bed.r+.36*bed.a;
       float fleck=.451*grit.g+.389*grit.a+.16*grit.b;
       moonlit*=.692+.574*stones+.411*(fleck-.48);
       moonlit+=direct*.037*sunlight*smoothstep(.61,.86,grit.g);
     #else
       float stripe=exp(-16.*abs(refl.y+.12+.048*sin(6.4*refl.x+P.z*.554)));
       vec3 metal=vec3(.145,.279,.494)*smoothstep(-.09,.54,refl.y);
       metal+=vec3(.396,.419,.533)*smoothstep(.13,.648,-refl.y);
       moonlit+=gloss*(metal*.39+(.289*stripe+.264*rim)*vec3(.692,.853,1.)+
                direct*glare*visibility*.814);
       moonlit+=vec3(.341,.563,.817)*rim*.146;
       // Preserve panel lines on the brightest side of a white hull.
       moonlit-=.72*max(moonlit-vec3(.769),vec3(.0));
       moonlit=mix(moonlit,base*1.169+.049,glow);
     #endif
     vec3 toFire=engineLight.xyz-P;
     float power=engineLight.w/(1.+.012*dot(toFire,toFire));
     moonlit+=power*(.271+.76*max(.0,dot(n,normalize(toFire))))*
              (vec3(.164,.353,.697)+base*vec3(.42,.493,.576));
     color=mix(color,moonlit,1.-high);
   }
`;

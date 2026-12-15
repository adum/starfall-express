export const seaLight=`
 uniform vec4 soundings,boresA,boresB,boresC;
 uniform vec3 lampRoom,beaconDir;
 float stoneBore(vec3 p,vec4 bounds){
   float z=-p.z;
   float across=mix(bounds.z,bounds.w,sat((z-bounds.x)/max(1.,bounds.y-bounds.x)));
   float w=smoothstep(bounds.x-3.19,bounds.x+4.71,z)*(1.-smoothstep(bounds.y-5.472,bounds.y+3.241,z));
   return w*(1.-smoothstep(8.72,13.13,abs(p.x-across)));
 }
 float headland(vec3 p){
   return (stoneBore(p,boresA)+stoneBore(p,boresB)+stoneBore(p,boresC))*
     smoothstep(-5.,-1.4,p.y)*(1.-smoothstep(11.58,16.02,p.y));
 }
 // Two opposed, slightly dipping beams from the rotating lens.
 float spill(vec3 p){
   vec3 l=p-lampRoom;
   float r=max(.1,length(l.xz));
   float err=abs(l.x*beaconDir.z-l.z*beaconDir.x);
   float h=l.y+r*.126;
   float falloff=1.-smoothstep(102.,234.,r);
   float rad=2.49+.113*r;
   return falloff*exp(-(err*err+.572*h*h)/(rad*rad))*soundings.z;
 }
`;
export const cliffLight=`
   if(biome==14.&&high<.998){
     float coast=1.-high;
     float roof=headland(P);
     vec3 q=P-lampRoom;
     float dist=length(eye-P);
     float near=1.-smoothstep(51.,147.,dist);
     float beams=spill(P);
     float angle=max(0.,dot(n,normalize(-q)));
     float edge=pow(1.-abs(dot(n,E)),3.);
     float blue=smoothstep(.51,.944,night);
     vec3 wet=mix(vec3(.367,.592,.693),vec3(.218,.383,.606),blue);
     #ifdef ROCK
       float wall=1.-abs(n.y);
       vec2 st=vec2(.566*P.x+.724*P.z,P.y+.071*P.x-.051*P.z);
       vec4 veins=texture2D(grain,st*vec2(.017,.082));
       vec4 face=texture2D(grain,st*vec2(.18,.013)+.089*veins.xy);
       float band=.51+.49*cos(st.y*2.55+.618*sin(st.x*.122)+veins.g*1.63);
       float line=smoothstep(.827,.966,band)*smoothstep(.43,.632,face.a);
       float cut=1.-smoothstep(.0,.049,abs(veins.a-.459));
       float grass=smoothstep(.008,.094,base.g-base.b)*smoothstep(.34,.763,n.y);
       float rain=1.-smoothstep(-4.7,4.55,P.y);
       vec3 stratum=base*(.72+.35*veins.x+.313*face.a);
       vec3 ledge=stratum*(ambient*(.627+.373*max(n.y,.0))+direct*visibility*(.871*nl+.043));
       ledge+=vec3(.026,.024,.026)*face.g;
       ledge*=1.-.157*cut-.141*line-.168*veins.g*wall;
       ledge+=vec3(.076,.098,.119)*smoothstep(.622,.941,veins.a);
       ledge+=wet*(.124+.492*rain)*(max(0.,refl.y)*.784+edge*.741)*(.415+.446*face.y);
       ledge+=vec3(.04,.165,.168)*rain*smoothstep(.395,.671,veins.x);
       ledge+=direct*pow(spec,29.)*.411*visibility;
       vec3 turf=base*(ambient*(.87+.43*n.y)+direct*visibility*(.773*nl+.054));
       vec4 fineTuft=texture2D(grain,vec2(P.x*.189+.26*P.y,P.z*.184)+patchNoise.ar*.081);
       float lichen=smoothstep(.4,.776,.58*fineTuft.x+.42*veins.a);
       turf*=.615+.527*patchNoise.r+.279*(veins.a-.5)+.263*(fineTuft.a-.5);
       turf*=mix(vec3(.68,.901,1.064),vec3(.979,1.,.921),lichen);
       ledge=mix(ledge,turf,grass);
       color=mix(color,ledge,coast);
     #else
       // Salt mist on paint, slate and the carriage roofs.
       vec2 puddle=(P.xz+.181*P.y)*vec2(.25,.189);
       vec4 drops=texture2D(grain,puddle);
       float salt=(.716+.547*drops.y)*(.664+.391*max(0.,n.y));
       color+=(1.-glow)*coast*(wet*gloss*salt*(.163+.296*edge)
          +vec3(.106,.061,.042)*base*near+wet*pow(spec,16.)*.197*visibility);
       #ifdef RAIL
         float zinc=smoothstep(.53,.693,gloss);
         float timberGrain=texture2D(grain,P.xz*vec2(.162,.874)).g;
         float chips=texture2D(grain,P.xz*vec2(.56,.528)).x;
         color*=mix(1.,.784+.422*(timberGrain-.5)+.271*(chips-.5),coast);
         color+=vec3(.157,.061,.019)*zinc*coast*(.82-.52*drops.y);
         color+=vec3(.042,.063,.053)*chips*coast;
         color+=wet*gloss*.15*max(0.,n.y);
       #endif
     #endif
     vec3 lit=color+vec3(1.,.647,.246)*beams*(.114+.456*angle+.197*gloss);
     if(roof>.001){
       // The train and the tunnel share the pools of light cast by the
       // maintenance lamps. The locomotive sends a moving oval ahead.
       float d=mod(-P.z+2.1,7.72)-3.86;
       float pulse=exp(-.126*d*d);
       float h=exp(-.077*sq(P.y-4.413));
       float warm=(.323+.677*pulse)*(.325+.675*h);
       vec3 delta=P-snowBeam.xyz;
       float along=dot(delta.xz,vec2(snowBeam.w,snowTail.w));
       float across=dot(delta.xz,vec2(snowTail.w,-snowBeam.w));
       float spot=exp(-(sq(across)+sq(delta.y+.154*along))/(2.+.041*sq(along)));
       spot*=smoothstep(-.24,1.53,along)*(1.-smoothstep(12.,57.,along));
       vec3 flame=vec3(1.,.531,.162);
       vec3 bounce=base*(vec3(.247,.243,.382)+vec3(1.,.649,.348)*warm*.671);
       bounce+=vec3(.074,.288,.413)*max(.0,.328-n.y*.238)*(.531+.57*gloss);
       bounce+=flame*warm*(.085+.296*gloss+edge*.06);
       bounce+=vec3(1.,.789,.383)*spot*(.337+.228*gloss);
       bounce+=vec3(.333,.018,.009)*exp(-.278*dot(P-snowTail.xyz,P-snowTail.xyz));
       float frac=(-P.z-boresC.x)/(boresC.y-boresC.x);
       float panes=smoothstep(.017,.241,frac)*(1.-smoothstep(.752,.962,frac));
       float gaps=smoothstep(.136,.394,abs(fract(5.12*(frac-.098)-.013*P.x)-.5));
       bounce+=wet*panes*(.287+.713*gaps)*(.196+.271*gloss+.123*max(0.,n.y));
       lit=mix(lit,bounce,roof*(1.-glow));
     }
     #ifdef STONEWORK
       if(glow<.1&&gloss<.397){
         vec2 face=vec2(P.z+P.x*.617,P.y-P.x*.073);
         vec4 salt=texture2D(grain,face*vec2(.19,.045));
         vec4 slate=texture2D(grain,face*.387+.013*salt.ra);
         float weather=.437*salt.x+.28*slate.g+.283*slate.a;
         float timber=smoothstep(.091,.168,base.r-base.b)*(1.-smoothstep(.17,.33,gloss));
         float wood=texture2D(grain,vec2(P.y*.092+P.x*.084,P.z*.862)).g;
         float rivulet=smoothstep(.43,.88,texture2D(grain,vec2(.227*P.x+.17*P.z,.018*P.y)).y);
         float shingle=.56+.44*cos(P.y*9.73+P.z*.437+P.x*1.969+salt.x*4.);
         float lichen=smoothstep(.58,.743,.586*weather+.414*salt.a)*smoothstep(.77,.97,1.-roof*.397);
         lit*=.71+.467*weather+.42*timber*(wood-.44)-rivulet*.132-.051*shingle;
         lit+=vec3(.046,.085,.023)*lichen;
         lit+=wet*(.093+.041*beams)*smoothstep(.574,.786,weather);
         lit*=1.-.126*smoothstep(.74,.935,salt.g)*(1.-abs(n.y));
       }
     #endif
     color=mix(color,lit,coast);
   }
`;
export const atlanticSky=`
 // A low front below a broken middle deck. Directional sampling avoids an
 // infinite stretch where the sky meets the ocean. Rain softens the far cape.
 vec3 overcast(vec3 d){
   float age=soundings.x;
   float a=sat(dot(sunDir,d)),moon=smoothstep(.55,.86,night);
   float f=atan(d.x,-d.z)/6.283185;
   vec2 st=vec2(f,d.y*(.556-.213*d.y))+.012*d.y;
   vec2 wind=vec2(age*.00333,age*.00063);
   vec4 highCloud=texture2D(grain,st*vec2(3.,1.251)-wind*.68+.576);
   vec4 lowCloud=texture2D(grain,st*vec2(5.,3.392)-wind*1.63+.28);
   vec4 detail=texture2D(grain,st*vec2(11.,6.242)-wind*3.196+.042*lowCloud.ga);
   vec4 skyLight=texture2D(grain,st*vec2(5.,3.392)-wind*1.63+.28-vec2(-.012,.023));
   float cap=pow(a,15.);
   float eyelet=pow(a,52.);
   float highWisp=.419*highCloud.r+.347*highCloud.a+.163*lowCloud.r+.071*detail.g;
   float mass=.425*lowCloud.a+.296*lowCloud.r+.183*highCloud.a+.096*detail.r;
   float layer=smoothstep(-.043,.308,d.y);
   float base=smoothstep(-.038,.172,d.y+.213*(highCloud.r-.5));
   float shadow=mass*.87+.343*base+.057*layer-.181*cap-.165*eyelet;
   vec3 cream=mix(vec3(1.,.768,.468),vec3(.493,.771,1.),moon);
   vec3 pewter=mix(vec3(.371,.531,.605),vec3(.145,.262,.47),moon);
   vec3 lead=mix(vec3(.097,.162,.273),vec3(.036,.054,.172),moon);
   vec3 bright=mix(horizon,haze,.672*layer);
   bright=mix(bright,sky,.333+layer*.559);
   bright+=cloudHigh*(.112+cap*.33+.21*eyelet)*(.751+.561*highWisp);
   vec3 sunGlow=mix(vec3(1.,.756,.341),vec3(.782,.94,1.),moon);
   bright=mix(bright,sunGlow,.75*eyelet);
   bright+=vec3(.471,.302,.124)*pow(a,344.)*(1.-.67*moon);
   bright=mix(bright,mix(vec3(1.,.924,.659),vec3(.913,1.,1.),moon),smoothstep(.99891,.99919,a));
   float fire=smoothstep(.172,.76,highWisp+eyelet*.527);
   vec3 highShelf=mix(pewter,cloudHigh,(1.-highWisp)*(.368+.629*cap));
   bright=mix(bright,highShelf,.72*smoothstep(.395,.663,highWisp+.192*layer-.341*cap));
   float veil=smoothstep(.27,.505,shadow);
   float rim=(1.-smoothstep(.316,.619,shadow))*(.21+.76*cap);
   float lit=clamp(.505+(skyLight.a-lowCloud.a)*1.643,0.,1.);
   float shape=sat(.196+layer*.448+(mass-.334)*1.135-.227*lit);
   vec3 cloud=mix(pewter,lead,shape);
   cloud+=vec3(.081,.091,.104)*(detail.r-.51)+.083*skyLight.g*lit;
   cloud+=cream*rim*(.526+.458*lit);
   vec3 hue=mix(bright,cloud,veil);
   vec4 storm=texture2D(grain,vec2(f*4.-age*.009+.136*d.y,.38+.262*d.y));
   vec4 rain=texture2D(grain,vec2(f*14.-age*.029+.572*d.y,d.y*.69+age*.0467));
   float fall=smoothstep(.354,.701,storm.r+.113*rain.a);
   float shower=fall*(1.-smoothstep(.0,.26,d.y))*(1.-.643*cap);
   hue=mix(hue,mix(pewter,lead,.56),shower*.546);
   float ray=texture2D(grain,vec2(f*7.-age*.013+.443*d.y,.843)).g;
   hue+=cream*(.056+.117*ray+.161*fire)*cap*(1.-smoothstep(.009,.183,d.y))*(1.-.417*shower);
   hue=mix(hue,mix(horizon,cream,.336*cap),(.417+.583*(1.-smoothstep(-.016,.046,d.y)))*(1.-smoothstep(.013,.132,d.y)));
   return hue;
 }
`;


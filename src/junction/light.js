import {v,floor} from '../math.js';
import {circuit} from '../line.js';

export const junctionSun=i=>(floor(i/circuit)%2?v(.64,.681,.32):v(-.61,.792,.467)).normalize();

// The station is suspended over a planet. There is no ground plane or
// cloud bank to hide the rails on the underside of the transfer decks.
// Keep the point-star mask on the very same bearings on each visit.
export const moonlet='normalize(orbDir+vec3(-.276+.54*junction.y,.17,-.057))';
export const satellite='normalize(vec3(.081,.171,-1.))';
export const junctionSky=`
 vec2 whirl(vec2 p,vec2 eye,float spin,vec2 size){
   vec2 delta=(p-eye)/size;
   float k=spin*exp(-1.63*dot(delta,delta));
   return eye+size*(mat2(cos(k),sin(k),-sin(k),cos(k))*delta);
 }
 vec3 limb(vec3 skyColor, vec3 d){
   vec3 center=normalize(vec3(-.14,-1.,-.079));
   float height=dot(center,d);
   float rim=height-.203;
   float glow=exp(-18.*abs(rim));
   skyColor+=shallows*(.461*glow+.56*exp(-54.*abs(rim)));
   skyColor+=foam*.74*exp(-174.*abs(rim));
   if(rim<-.004)return skyColor;
   // Project the view ray onto the curved cloud deck. Shear the bands
   // into cyclones in latitude/longitude before adding the fine wisps.
   vec3 q=d*(height-sqrt(max(.0,height*height-.04121)))-center;
   vec2 p=vec2(atan(q.x,q.y)-.139,asin(clamp(q.z,-1.,1.))-.078)*16.4;
   p=mat2(.984,-.181,.181,.984)*p;
   p.x+=.00086*junction.x;
   vec4 low=texture2D(grain,p*.373);
   vec4 cirrus=texture2D(grain,1.33*p+.22*low.ra);
   vec2 coord=p+.051*(low.ra-.48)+.022*(cirrus.ar-.51);
   vec2 eye=vec2(-.246,-.471);
   float storm=length((coord-eye)*vec2(3.27,5.87));
   vec2 warp=whirl(coord,eye,6.9-junction.x*.009,vec2(.297,.175));
   warp=whirl(warp,vec2(.208,-.618),-5.2,vec2(.192,.117));
   warp=whirl(warp,vec2(-.06,-.289),2.92,vec2(.094,.081));
   vec4 cell=texture2D(grain,warp*vec2(.682,1.29));
   warp+=.031*(cell.ra-.5)+.008*(cirrus.ar-.5);
   vec4 cloud=texture2D(grain,warp*vec2(1.78,6.32)+.072*cell.ar);
   vec4 wisps=texture2D(grain,warp*vec2(3.9,12.81)+.039*cloud.ra);
   float t=warp.y+.016*cloud.r+.004*wisps.g;
   float span=max(fwidth(t),.0001);
   float bands=.42+.145*sin(43.*t)*(1.-smoothstep(.023,.091,span));
   bands+=(.072*cos(166.*t)+.047*sin(211.*t))*(1.-smoothstep(.0058,.024,span));
   float weather=bands+.472*(cloud.r-.5)+.592*(wisps.a-.5)+.228*(cell.a-.47);
   vec4 spray=texture2D(grain,p*vec2(2.95,5.21)+.091*cell.ra+.04*warp);
   weather+=.223*(spray.g-.5)+.159*(spray.r-.5);
   weather=mix(.482,weather,smoothstep(.003,.098,rim));
   weather+=.167*exp(-9.*abs(storm-.51))-.263*exp(-43.*storm*storm);
   vec3 surface=mix(deep,shallows,smoothstep(.091,.909,weather));
   surface=mix(surface,foam,.519*smoothstep(.603,.896,weather+.146*cell.a));
   float halfLight=smoothstep(-.91,.54,-d.x-.259*d.z-.47*height);
   vec3 nightSide=vec3(.017,.013,.111)+surface*.168;
   vec3 sea=mix(nightSide,surface,.17+.712*halfLight);
   sea+=shallows*(.369*glow+.105*cell.a)*(.544+.38*halfLight);
   sea+=foam*(.3*exp(-48.*rim)+.29*exp(-142.*rim));
   return mix(skyColor,sea,smoothstep(-.004,.009,rim));
 }
 vec3 switchyard(vec3 d){
   vec2 pos=d.xy/(.85+abs(d.z));
   vec4 broad=texture2D(grain,pos*.382+.178);
   vec4 noise=texture2D(grain,pos*1.18+.182*broad.ra);
   float sweep=d.y-.18-.533*d.x+.144*(noise.a-.53);
   float dust=exp(-6.26*abs(sweep))*(.132+.99*pow(noise.r,1.87));
   vec3 veil=mix(vec3(.294,.147,.586),vec3(.147,.419,.827),smoothstep(.285,.721,broad.a));
   vec3 col=mix(zenith,sky,.72*exp(-3.21*abs(d.y)));
   col+=veil*dust+.19*vec3(.944,.345,.585)*broad.a*broad.a;
   // A neighbouring spiral seen obliquely, with two luminous arms
   // broken into knots by a much finer field of dust and stars.
   vec2 q=vec2((d.x+.455-.763*junction.y),d.y-.243);
   q=mat2(.929,-.37,.37,.929)*q*2.37;
   vec2 uv=vec2(q.x,q.y*3.41);
   float r=length(uv);
   if(r<1.57&&d.z<0.){
     vec4 m=texture2D(grain,q*1.082+.033);
     vec4 grit=texture2D(grain,q*4.53+.178*m.ra);
     float turb=4.55*m.r+1.61*grit.a+.88*grit.g;
     float phase=atan(uv.y,uv.x)+2.73*log(.115+r);
     float arms=.5+.5*cos(phase*2.+turb);
     float lanes=.5+.5*cos(5.*phase+2.02*turb);
     float mist=exp(-2.74*r)*(.37+1.26*arms+.59*lanes)*(.28+1.34*grit.r);
     vec3 halo=mix(vec3(.992,.54,.384),vec3(.521,.472,1.0),smoothstep(.04,.69,r));
     float stars=smoothstep(.812,.972,grit.b);
     col+=halo*mist*(.497+stars*2.31)*(1.-smoothstep(.76,1.49,r));
     col+=vec3(1.,.897,.795)*(.862*exp(-12.9*r)+.485*exp(-15.1*length(q)));
   }
   col=planet(col,d,orbDir,orbData,planetA,planetB,1.,0.,now);
   col=planet(col,d,${moonlet},vec3(.035,.84,0.),sky,foam,.944,1.,now);
   col=planet(col,d,${satellite},vec3(.051,.237,0.),deep,cloudHigh,.96,1.,now);
   return limb(col,d);
 }
`;

export const junctionFog=`
   if(biome==29.&&high<1.){
     float range=max(0.,d-13.);
     float drop=1.-smoothstep(-56.,9.,p.y);
     float air=1.-exp(-range*(.00231+.0000032*range));
     air=mix(air,.851*air,smoothstep(17.,58.,p.y));
     amount=mix(amount,air+.11*drop*(1.-air),1.-high);
     vec3 mistColor=mix(haze,sky,.581*smoothstep(98.,487.,d));
     mistColor+=vec3(.043,.136,.16)*drop;
     fog=mix(fog,mistColor,1.-high);
   }
`;

// Split the fill between the blue planet below and two banks of coloured
// lights in the passenger hall. Polished panels catch moving reflections.
export const junctionLight=`
   if(biome==29.&&high<.999){
     float hall=smoothstep(75.,142.,-P.z)*(1.-smoothstep(285.,351.,-P.z));
     float foot=1.-smoothstep(.84,5.41,P.y);
     float falloff=hall*(1.-smoothstep(12.,47.,P.y));
     float rim=pow(1.-sat(dot(n,E)),2.48);
     vec3 key=direct*(.749*pow(nl,.76)+.081)*visibility;
     vec3 fill=ambient*(.619+.316*max(.0,n.y))+.118;
     fill+=vec3(.013,.092,.134)*max(0.,-n.y);
     vec3 left=vec3(.048,.71,.972),right=vec3(1.,.352,.218);
     vec3 side=mix(left,right,.5+.489*n.x);
     fill+=side*falloff*(.132+.158*foot);
     vec3 station=base*(key+fill);
     float lights=sin(.185*(P.z+refl.z*9.4));
     float ribbon=exp(-28.*abs(refl.y+.254+.091*lights));
     float ceiling=exp(-15.*abs(refl.y-.515+.063*lights));
     vec3 edge=mix(vec3(.29,.946,1.),vec3(1.,.622,.378),smoothstep(-.46,.48,refl.x));
     station+=rim*(.108+.183*gloss)*edge;
     station+=gloss*((.098+.22*ceiling+.276*ribbon)*edge+
        direct*visibility*(.48*pow(spec,42.)+.381*pow(spec,166.)));
     if(gloss>.997){
       // Split a moving highlight into spectral bands on polished gems.
       float tilt=dot(refl,vec3(.71,1.83,-.94));
       vec3 spectrum=.5+.5*cos(5.47*tilt+vec3(1.,3.6,5.2));
       float glint=pow(.5+.5*sin(11.8*tilt+1.18*refl.y),28.);
       station=mix(station,base,.276)+(.092+.211*rim)*spectrum;
       station+=glint*(.417+.411*spectrum)+.052*base;
     }
     station-=.728*max(station-.791,vec3(0.));
     station=mix(station,base*1.183+.042,glow);
     color=mix(color,station,1.-high);
   }
`;

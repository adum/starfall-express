import {v} from '../math.js';
import {circuit} from '../line.js';

// The lake reflects the big silhouettes below the snow line.
export const lakeLayer=2;

export function alpineSun(index){
 return Math.floor(index/circuit)%2?v(-.784,.542,-.57).normalize():v(.713,.89,.479).normalize();
}

export const mountainSky=`
 vec3 alpineSky(vec3 d){
   float above=smoothstep(16.,121.,altitude);
   float k=smoothstep(-.205,.489,d.y);
   float g=max(0.,dot(d,sunDir));
   vec3 c=mix(mix(haze,horizon,.48),sky,k);
   c=mix(c,zenith,smoothstep(.26,1.,d.y+.142*above));
   // Sunlit, wind-stretched cirrus above the nearer banks of cumulus.
   vec2 uv=d.xz/(.249+abs(.168+d.y));
   vec4 a=texture2D(grain,uv*vec2(.051,.134)+vec2(.00143*now,.216));
   vec4 b=texture2D(grain,uv*vec2(.171,.381)+.146*a.ra+vec2(.002*now,.19));
   float trail=smoothstep(.473,.764,a.r*.55+a.a*.19+b.r*.26);
   c=mix(c,cloudHigh,trail*(.53-.38*above)*smoothstep(.01,.213,d.y));
   c+=sun*(pow(g,14.)*.196+pow(g,107.)*.341+pow(g,1502.)*.48);
   c=mix(c,vec3(1.,.992,.831),smoothstep(.99816,.99852,g));
   return c;
 }
`;
export const mountainFog=`
 if(biome==36.&&high<.999){
   float h=smoothstep(3.,137.,p.y);
   float slope=max(0.,dot(vEye/max(.001,d),sunDir));
   float cover=1.-smoothstep(.41,1.,high);
   float water=smoothstep(64.,126.,altitude)*(1.-smoothstep(-19.,72.,p.y));
   float air=max(0.,d-21.);
   float loss=1.-exp(-air*(.00162+.0000064*air)*(1.27-.57*h));
   loss+=.32*water*(1.-loss);
   loss=mix(loss,1.,smoothstep(451.,781.,d));
   vec3 blue=mix(sky,haze,.715+.21*h);
   blue=mix(blue,horizon,.161+.431*pow(slope,6.));
   blue=mix(blue,cloudHigh,.26*water);
   fog=mix(fog,blue,cover);
   amount=mix(amount,loss,cover);
 }
`;
export const mountainLight=`
 if(biome==36.&&high<.999){
   float h=smoothstep(29.,105.,P.y);
   float facing=dot(n,normalize(vec3(-.536,.425,-.83)));
   float skyfill=max(0.,facing);
   #ifdef ROCK
     // Broken seams of stone under the snow and ledges of mountain turf.
     vec2 plane=vec2(P.x*.73+P.z*.562,P.y+.31*P.x-.39*P.z);
     vec4 strata=texture2D(grain,plane*vec2(.037,.197)+.182*patchNoise.ra);
     vec4 fleck=texture2D(grain,plane*.822+.155*strata.ra);
     float rock=1.-smoothstep(.431,.804,base.b);
     float seam=smoothstep(.32,.65,strata.g*.381+strata.a*.619);
     float stoneStep=smoothstep(.28,.713,fleck.r+.18*strata.r);
     float facet=.866+.149*seam+.124*stoneStep;
     base*=mix(.972+.06*stoneStep,facet,rock);
     float snow=smoothstep(.59,.9,base.b);
     base+=vec3(.093,.153,.171)*snow*pow(max(n.y,0.),2.);
     base+=.231*step(.96,fleck.b)*snow*pow(spec,3.);
   #endif
   float sunlit=nl*visibility;
   vec3 skylight=ambient*(.812+.172*n.y+.117*skyfill);
   vec3 warm=direct*(.68*sunlit+.096*visibility);
   vec3 edge=vec3(.126,.074,.011)*max(0.,-n.y)+vec3(.036,.071,.102)*back;
   vec3 pigment=base*(skylight+warm+edge);
   float even=smoothstep(.23,.6,night);
   pigment+=vec3(.071,.052,.052)*h*even;
   pigment+=gloss*(.147*sky*smoothstep(.021,.732,refl.y)+.117*back);
   pigment+=gloss*visibility*(.207*pow(spec,13.)+.681*pow(spec,57.))*direct;
   #ifdef ROCK
     // Preserve the ridges on sun-facing snow even at midday.
     vec3 hot=max(pigment-vec3(.739,.786,.842),0.);
     float white=smoothstep(.488,.813,base.b)*smoothstep(51.,108.,P.y);
     pigment-=white*hot*hot/(hot+vec3(.284,.258,.218));
   #endif
   pigment=mix(pigment,base*1.25+.072*sun,glow);
   color=mix(color,pigment,1.-smoothstep(.36,.981,high));
 }
`;

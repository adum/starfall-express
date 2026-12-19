import {solarCurve} from './sun-cycle.js';

// The visible limb drops below eye level as the railway climbs. Beyond
// the thin chromosphere the only sky light is the streaming corona.
export const solarSky=`
 ${solarCurve}
 vec3 coronaSky(vec3 d){
   float t=solar.x;
   vec2 az=normalize(d.xz+vec2(.0001));
   float slope=2.*curvature*dot(eye.xz-solarCenter,az);
   float y=max(1.,eye.y-solarFloor(eye.xz));
   float h=max(0.,d.y/max(length(d.xz),.001)+2.*sqrt(curvature*y)+slope);
   float x=az.x*.683-az.y*.257;
   vec2 p=vec2(x+.043*sin(6.1*x+2.3*h)+h*.14,h-.039*t);
   vec4 plume=texture2D(grain,p*vec2(.39,.21));
   vec4 twist=texture2D(grain,p*vec2(1.06,.43)+.13*plume.ra);
   vec2 path=vec2(x*2.6+sin(x*11.+h*4.)*.105+.17*twist.r+.36*plume.a,h*.31-.017*t);
   float fan=texture2D(grain,path).a;
   float thread=texture2D(grain,path*vec2(4.61,1.82)).r;
   float dust=(.31+.78*thread)*(.19+fan*1.42)*smoothstep(.17,.82,plume.r+.21*twist.a);
   vec3 glow=vec3(.022,.006,.022)+vec3(.34,.023,.019)*exp(-7.23*h);
   glow+=vec3(.65,.126,.035)*dust*exp(-5.23*h);
   glow+=vec3(1.,.221,.038)*exp(-19.2*h)*(.63+.7*fan);
   glow+=vec3(.96,.42,.097)*exp(-81.*h);
   glow+=vec3(.347,.092,.025)*solar.y*exp(-3.81*h);
   return glow;
 }
`;

export const solarLight=`
   if(biome==27.&&high<.999){
     // The key light comes from below. Bands of white heat travel over
     // the brasswork as the engine passes each active region.
     float heat=solar.y+.64*solar.z;
     float rim=pow(1.-sat(dot(E,n)),2.41);
     float furnace=smoothstep(-.32,.83,-n.y);
     float stripe=7.*refl.y+2.94*refl.x+.074*P.z-.92*solar.x;
     float band=pow(max(.0,.5+.5*sin(stripe)),6.);
     vec3 lower=vec3(1.,.341,.049)+heat*vec3(.06,.254,.128);
     vec3 c=base*(vec3(.286,.235,.318)+nl*visibility*vec3(.327,.281,.25));
     c+=lower*(.105+.829*base)*(.046+furnace*1.01+.073*heat);
     c+=vec3(1.,.551,.138)*rim*(.26+.207*heat);
     c+=gloss*(lower*(.18+.312*band)*smoothstep(-.14,.72,-refl.y)+
         vec3(1.,.89,.647)*(.342*rim+.77*pow(spec,47.)*visibility));
     c=mix(c,base*vec3(1.38,1.08,.68)+vec3(.017,.002,0.),glow);
     #ifdef RAIL
       c=mix(c*.68,vec3(1.,.594,.132)+vec3(0.,.36,.549)*base.g,sat(glow));
     #endif
     // Light catches the side of the train facing the rupturing dome.
     if(boilLight.w>0.){
       vec3 ray=boilLight.xyz-P;
       float strength=boilLight.w/(1.+.00153*dot(ray,ray));
       ray=normalize(ray);
       float glint=pow(sat(dot(refl,ray)),9.);
       c+=vec3(1.,.591,.162)*strength*((.26+base)*(.04+.87*sat(dot(ray,n)))+1.46*gloss*glint);
     }
     color=mix(color,c,1.-high);
   }
`;

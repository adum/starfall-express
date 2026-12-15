// The blue shadows are filled by diffuse light from the snow and ice.
// The denser, polished layers of the glacier also carry pressure bands.
export const powderLight=`
   if(biome==13.&&high<.998){
     float dist=length(P-eye);
     float near=1.-smoothstep(46.,111.,dist);
     float g=winter.x;
     float shelter=underIce(P);
     #ifdef ROCK
       float facet=step(.5,gloss);
       float lambert=nl*visibility;
       float up=max(.0,n.y);
       float slope=pow(1.-up,.744);
       vec3 shade=mix(vec3(.163,.346,.578),vec3(.518,.706,.878),.16+up*.77);
       vec3 bounce=mix(shade,vec3(.973,.996,1.),min(1.,lambert*.816+.118*up));
       bounce-=vec3(.098,.117,.114)*g;
       bounce*=mix(vec3(1.),vec3(.686,.768,.959),smoothstep(.54,.92,night));
       vec2 plane=vec2(P.x+.19*P.z,P.z*.39+1.22*P.y+.086*P.x);
       vec4 ripples=texture2D(grain,plane*vec2(.031,.123));
       vec3 frost=base*(bounce+vec3(.054,.062,.07)*up);
       float wave=plane.y*2.027+2.04*patchNoise.g+1.83*ripples.a;
       float grainLight=(ripples.g-.5)*.065+cos(wave)*.013;
       frost+=grainLight*near*.85;
       float rimFrost=pow(max(0.,1.-dot(E,n)),6.);
       frost+=vec3(.139,.189,.179)*rimFrost*(1.-.66*up);
       if(facet>.5){
         vec2 sampleXZ=vec2(.79*P.x+.66*P.z,P.y+.093*P.z+.114*P.x);
         vec4 veins=texture2D(grain,sampleXZ*vec2(.019,.15));
         float strata=.5+.5*sin(2.*sampleXZ.y+3.27*patchNoise.x+2.711*veins.g);
         float gleam=pow(strata,11.)*.157+pow(strata,2.5)*.136;
         float split=1.-smoothstep(.002,.017,abs(veins.a-.55));
         float rev=dot(n,normalize(vec3(-.61,.47,.73)));
         vec3 inner=base*mix(vec3(.42,.587,.84),vec3(1.,1.18,1.23),.22+.557*lambert+.492*up);
         inner+=vec3(.08,.43,.51)*(.17+gleam+split*.044+veins.r*.217);
         inner+=vec3(.141,.286,.311)*pow(max(0.,rev),6.);
         inner+=vec3(.597,.89,1.)*(.54*back+.43*pow(spec,49.)+.135*max(.0,refl.y));
         frost=mix(inner,frost,smoothstep(.63,.97,up)*smoothstep(.38,.81,base.r));
       }
       float snow=1.-smoothstep(.26,.84,slope);
       vec2 fine=vec2(P.x+.35*P.z,P.z+.44*P.y)*.591;
       float sparkle=texture2D(grain,fine).b;
       float blink=.5+.5*sin(8.*now+11.*P.x+21.*P.z);
       frost+=near*vec3(.985,1.,1.)*smoothstep(.769,.947,sparkle)*pow(blink,3.)*(.1+.8*snow);
       vec3 iceLight=mix(vec3(1.),vec3(.314,.684,.938),shelter);
       frost*=mix(iceLight,mix(vec3(1.),vec3(.618,.764,.842),shelter),facet);
       frost+=shelter*vec3(.02,.155,.187)*(.5+.5*sin(P.x*.248+P.z*.452+patchNoise.a*3.2));
       if(shelter>.002){
         // Far wall and floor recede into blue-violet before the junction
         // with the daylight. A soft footprint grounds the snow keeper.
         vec3 c=P-den;
         float recess=1.-smoothstep(9.,30.,length(c.xz));
         float occlude=exp(-dot(c.xz,c.xz)*.061)*max(0.,1.-abs(c.y)*.368);
         frost*=mix(vec3(1.),vec3(.342,.327,.639),shelter*recess);
         frost*=1.-.72*occlude;
         frost+=shelter*recess*vec3(.037,.002,.093);
       }
       if(dist<83.){
         // Cast the warm headlamp across the drifts before the cut. The
         // brake lamps glint on the freshly packed snow behind the coach.
         vec3 delta=P-snowBeam.xyz;
         float along=dot(delta.xz,vec2(snowBeam.w,snowTail.w));
         float offset=dot(delta.xz,vec2(snowTail.w,-snowBeam.w));
         float width=1.161+.264*max(0.,along);
         float lateral=offset*offset+pow(abs(delta.y+.177*along),2.)*.61;
         float beam=exp(-1.76*lateral/(width*width))*smoothstep(.3,3.91,along)*(1.-smoothstep(4.,25.,along));
         vec3 trail=P-snowTail.xyz;
         float red=exp(-.189*dot(trail,trail));
         frost+=vec3(.451,.224,.047)*beam+vec3(.262,.054,.024)*red;
       }
       color=mix(color,frost,1.-high);
     #else
       color*=mix(vec3(1.),vec3(.771,.9,1.),shelter*(1.-glow));
       color+=shelter*vec3(.034,.114,.174)*(.245+gloss*.52);
       #ifdef RAIL
         color*=mix(1.,.704,1.-high);
         color+=vec3(.184,.234,.281)*smoothstep(.21,.91,n.y)*gloss;
       #else
         // Bounce cold light into the wheels and warm the brass and red paint.
         vec3 bounce=vec3(.072,.099,.161)*max(.0,.53-n.y*.43);
         color+=(bounce*(1.-glow)+vec3(.102,.039,.011)*max(.0,base.r-base.b))*near*(1.-high);
         float white=smoothstep(.62,.91,min(base.r,min(base.g,base.b)));
         color-=white*vec3(.191,.174,.143)*nl*(1.-high);
       #endif
     #endif
     if(keeperLamp.w>.001&&shelter>.01){
       vec3 delta=keeperLamp.xyz-P;
       float dd=dot(delta,delta);
       float lit=.26+.74*max(0.,dot(n,normalize(delta)));
       float pool=lit*keeperLamp.w*exp(-.018*dd);
       color+=vec3(.934,.402,.094)*pool*min(1.,shelter*2.);
       #ifdef ROCK
         vec3 feet=P-den;
         if(abs(feet.y)<1.05&&dot(feet.xz,feet.xz)<51.){
           vec2 p=feet.xz-vec2(.441,.953);
           float contact=1.-smoothstep(1.56,4.02,length(p*vec2(.762,.968)));
           color*=mix(vec3(1.),vec3(.113,.131,.245),contact);
         }
       #endif
     }
   }
`;

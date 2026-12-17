// A common radiance for the empty water and the fog on distant geometry.
// Project the view ray across the light direction so the shafts converge
// on the same moving patch of surface, even when the camera banks.
export const reefWater=`
 vec3 reefScatter(vec3 ray){
   float up=smoothstep(-.19,.5,ray.y);
   vec3 water=mix(deep,haze,smoothstep(-.43,.08,ray.y));
   water=mix(water,sky,.91*up);
   vec3 side=normalize(vec3(-sunDir.z,0.,sunDir.x));
   float spread=dot(ray,side)/max(.17,dot(ray,cross(sunDir,side)));
   vec2 st=vec2(.081*spread+.00056*dot(eye,side),.0061*now);
   vec4 beam=texture2D(grain,st);
   vec4 fine=texture2D(grain,st*vec2(3.7,-1.3));
   float light=pow(sat(dot(ray,sunDir)),6.);
   float shafts=smoothstep(.427,.8,.47*beam.r+.37*beam.g+.16*fine.a);
   shafts+=.29*smoothstep(.57,.79,.66*fine.g+.34*beam.r);
   water+=mix(vec3(.22,.83,.9),sun,.31)*(.24+.61*up)*shafts*(.48+.52*light)*(1.-.43*night);
   return water+sun*pow(light,3.)*(.25-.08*night);
 }
 vec3 reefCeiling(vec3 ray){
   vec3 water=reefScatter(ray);
   // The surface is seen from below. Compress the ripples at grazing
   // angles, and let the blue deep water take over below the horizon.
   float top=smoothstep(.092,.49,ray.y);
   vec2 p=(eye.xz+ray.xz*max(3.,sea-eye.y)/max(.084,ray.y))*vec2(.011,.021);
   vec2 flow=vec2(.013,-.009)*now;
   vec4 a=texture2D(grain,p+flow);
   vec4 b=texture2D(grain,p*1.63-.85*flow+.146*a.ra);
   float wave=dot(vec4(a.ra,b.rg),vec4(.33,.22,.29,.16));
   float crest=smoothstep(.53,.74,wave);
   vec3 film=mix(horizon,zenith,smoothstep(.245,.62,wave));
   film+=.41*crest*sun+.093*b.g;
   water=mix(water,film,.56*top);
   water+=pow(sat(dot(ray,sunDir)),49.)*(.22+crest*.68)*sun;
   return mix(water,cloudHigh,.54*smoothstep(sea-12.,sea+4.,altitude));
 }
 vec3 reefSurface(vec3 ray){
   vec2 hit=eye.xz+ray.xz*((sea-altitude)/min(-.001,ray.y));
   vec2 st=hit*.023+vec2(.02,-.013)*now;
   vec4 a=texture2D(grain,st);
   vec4 b=texture2D(grain,st*1.76+.11*a.ra);
   float wave=.41*a.r+.37*b.a+.22*b.g;
   vec3 top=mix(horizon,shallows,smoothstep(.22,.8,wave));
   return top+foam*(.14+.64*smoothstep(.63,.742,wave));
 }
`;
export const reefFog=`
   if(biome==21.&&high<.999){
     float depth=1.-smoothstep(sea-8.,sea+8.,altitude);
     float fall=max(0.,d-13.);
     float loss=1.-exp(-fall*(.0052+.000069*fall));
     vec3 water=reefScatter(vEye/max(.01,d));
     float up=smoothstep(11.,54.,p.y);
     water=mix(water,sky,.09*up);
     if(p.y>sea-6.)water=reefCeiling(vEye/max(.01,d));
     // A longer path through water absorbs the reds first.
     light.r*=1.-.34*depth*smoothstep(26.,95.,d);
     amount=mix(amount,loss,depth);
     fog=mix(fog,water,depth);
     // A ray crossing the waterline sees the rippling interface first.
     // Let nearby carriages show through as they pierce it.
     if((p.y-sea)*(altitude-sea)<0.){
       float wet=smoothstep(.1,8.,abs(p.y-sea))*smoothstep(1.,10.,abs(altitude-sea));
       amount=mix(amount,1.,.83*wet);
       fog=mix(fog,altitude>sea?reefSurface(vEye/d):water,wet);
     }
     float wash=1.-smoothstep(.0,8.,abs(altitude-sea));
     amount=mix(amount,1.,wash*smoothstep(10.,62.,d)*.77);
     fog=mix(fog,cloudHigh,wash);
   }
`;
export const reefLight=`
   if(biome==21.&&high<.998){
     // Trace a refracted lattice down through the water. The same crests
     // travel over sand, reef, sleepers and the passing carriages.
     vec2 bed=P.xz-P.y*vec2(.36,.18);
     vec2 drift=vec2(.013,.021)*now;
     vec2 a=texture2D(grain,bed*.021+drift).ra;
     vec2 b=texture2D(grain,bed*.036-drift*.7+a*.063).ra;
     vec2 q=bed*1.93+4.69*a+3.43*b;
     float lens=sin(q.x+q.y*.33)+sin(q.y-q.x*.43+now*.47)+.8*cos(q.x*.67-q.y*.83);
     float edge=abs(lens);
     float lace=.39*exp(-edge*10.)+.22*exp(-edge*2.7);
     float nearField=1.-smoothstep(27.,68.,length(P-eye));
     float sunlight=(.5+.68*smoothstep(.33,.7,a.x))*visibility;
     float beams=lace*sunlight*nearField*(.19+.81*nl);
     vec3 lit=color*(.85+.23*sunlight)+vec3(.035,.325,.40)*back*(.41+gloss);
     float gleam=mix(.48,1.25,smoothstep(.29,.71,.68*a.r+.32*b.g));
     lit+=base*gleam*vec3(.014,.115,.124)*(.39+.61*nl)*visibility;
     lit+=vec3(.022,.088,.123)*(1.-nl)*(.63+.47*max(-n.y,0.));
     lit+=vec3(.71,1.,.92)*beams*(.4+.6*base.g)*(1.-.6*night);
     lit=mix(lit,base*1.35,glow);
     vec3 source=pearl.xyz-P;
     float range=length(source);
     float caress=exp(-range*.089)*(.58+.57*pearl.w);
     lit+=vec3(1.,.59,.283)*caress*(.21+.79*max(0.,dot(n,normalize(source))));
     // Only the great pearl uses finish byte 2. Thin bands of colour
     // shift with the viewing angle across its polished surface.
     if(abs(hue.a*255.-2.)<.24&&range<5.34){
       float viewAngle=sat(dot(n,E));
       float hueShift=viewAngle*7.32+n.y*1.42+.34*sin(now*1.73);
       vec3 opal=vec3(.686,.598,.722)+.223*cos(hueShift+vec3(.28,2.,4.14));
       float glint=sat(dot(n,normalize(E+vec3(-.59,.69,.26))));
       lit=opal*(.86+.237*n.y)+vec3(.38,.36,.467)*pow(viewAngle,2.);
       lit+=.324*pow(glint,11.)+.84*pow(glint,105.)+.68*back+.067*pearl.w;
       lit+=vec3(.24,.29,.34)*pow(sat(dot(n,normalize(E+vec3(.36,-.28,-.03)))),94.);
     }
     #ifdef ROCK
       float ripples=sin(P.z*5.+P.x*1.43+5.2*a.y+2.3*sin(.77*P.x+.46*P.z));
       lit*=1.+.064*ripples*nearField*max(n.y,0.);
     #endif
     color=mix(color,lit,1.-smoothstep(sea-6.,sea+5.,P.y));
   }
`;
// Finish byte 132 marks flexible fronds. Keep each blade fixed at its foot.
export const reefCurrent=`
     if(biome==21.&&abs(ink.a*255.-132.)<.25){
       float phase=point.x*.44+point.z*.36+now*1.56;
       float height=point.y-instanceMatrix[3].y;
       point.xz+=height*vec2(.085*sin(phase+.32*height),.055*cos(phase*.77));
     }
     if(biome==21.&&abs(ink.a*255.-170.)<.25){
       float flick=sin(now*12.6+instanceMatrix[3].z*1.43);
       point.xyz+=instanceMatrix[2].xyz*(.61*flick*max(0.,-position.x-.54));
     }
`;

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
   float shafts=smoothstep(.42,.81,.47*beam.r+.37*beam.g+.16*fine.a);
   water+=mix(vec3(.22,.83,.9),sun,.34)*(.21+.54*up)*shafts*(.46+.54*light)*(1.-.43*night);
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
     float loss=1.-exp(-fall*(.0084+.00018*fall));
     vec3 water=reefScatter(vEye/max(.01,d));
     float up=smoothstep(11.,33.,p.y);
     water=mix(water,sky,.11*up);
     if(p.y>sea-6.)water=reefCeiling(vEye/max(.01,d));
     // A longer path through water absorbs the reds first.
     light.r*=1.-.42*depth*smoothstep(18.,78.,d);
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
     lit+=vec3(.022,.088,.123)*(1.-nl)*(.63+.47*max(-n.y,0.));
     lit+=vec3(.71,1.,.92)*beams*(.4+.6*base.g)*(1.-.6*night);
     lit=mix(lit,base*1.35,glow);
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

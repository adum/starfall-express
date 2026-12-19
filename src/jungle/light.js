// Reflected sunlight pools in the moat and green light bounces up into the
// stonework. The three scales of grain stay registered to the masonry.
export const jungleSky=`
 vec3 monsoon(vec3 d){
   vec2 uv=d.xz/(max(0.,d.y)+.24)*.089;
   float cloud=texture2D(grain,uv+vec2(.008*now,0.)).r;
   float dust=texture2D(grain,uv*3.+.027*cloud).a;
   float l=clamp(.81*cloud+.19*dust,0.,1.);
   vec3 color=mix(horizon,sky,smoothstep(-.01,.42,d.y));
   color=mix(color,zenith,smoothstep(.27,1.,d.y));
   color=mix(color,cloudHigh,.7*smoothstep(.463,.651,l));
   float glow=max(0.,dot(d,sunDir));
   return color+sun*(.21*pow(glow,6.)+.43*pow(glow,63.)+.46*smoothstep(.997,.999,glow));
 }
`;
export const jungleFog=`
 if(biome==31.&&high<1.){
   float cloud=1.-smoothstep(-5.,16.,p.y);
   float lightwell=.5+.5*max(0.,dot(vEye/max(d,.01),sunDir));
   float arch=smoothstep(95.,147.,-p.z)*(1.-smoothstep(245.,294.,-p.z));
   vec3 tint=mix(mix(haze,vec3(.287,.542,.489),arch),horizon,smoothstep(85.,328.,d)*lightwell);
   float air=1.-exp(-max(0.,d-13.)*(.0043+.0023*cloud));
   amount=mix(amount,air+(1.-air)*smoothstep(195.,374.,d),1.-high);
   fog=mix(fog,tint,1.-high);
 }
`;
export const jungleLight=`
 if(biome==31.&&high<1.){
   vec3 light=color;
   vec3 nrm=abs(n);
   float range=length(eye-P);
   float sunlit=visibility*(.3+.7*nl);
   if(abs(fn-6.5/127.)<.006){
     // Worn courses of sandstone. Stagger the end joints, bevel both
     // shoulders, then let lichens colonise the wet seams and ledges.
     vec2 q=vec2(P.x+.73*P.z,P.y+.249*P.z-.13*P.x);
     vec4 rough=texture2D(grain,q*.061);
     vec4 spall=texture2D(grain,q*.321+rough.ra*.033);
     vec4 broad=texture2D(grain,q*.018);
     float noise=.36*(broad.a-.5)+.45*(rough.g-.5)+.27*(spall.r-.5);
     float axis=nrm.y>.82?P.z:P.y;
     vec2 grid=vec2(P.x+.962*P.z,axis)/vec2(2.35,1.115)+.042*(rough.ga-.5)+.021*spall.r;
     grid.x+=.5*mod(floor(grid.y),2.);
     float seed=texture2D(grain,(floor(grid)+.5)*.017).b;
     vec2 dist=abs(fract(grid+.5)-.5)*vec2(2.35,1.);
     float seam=min(dist.x,dist.y);
     float wear=.7+.6*spall.g;
     float footprint=min(.061,.00112*range);
     float mortar=smoothstep(.002,.055*wear+footprint,seam);
     float moss=smoothstep(.554,.768,broad.x*.64+rough.a*.28+spall.g*.23+.154*(1.-mortar)+.123*n.y);
     float lichen=smoothstep(.63,.785,rough.r*.37+spall.a*.38+spall.g*.32);
     float pigment=1.+noise+.19*(seed-.5);
     pigment*=mix(.57+.17*smoothstep(26.,109.,range),1.,mortar)+.156*exp(-abs(seam-.067)*63.);
     pigment*=.86+.166*smoothstep(-2.2,2.9,P.y);
     light=base*pigment;
     light=mix(light,light*vec3(.516,.766,.397),moss*.919);
     light+=vec3(.166,.186,.111)*lichen;
     light*=ambient*(.67+.23*n.y)+direct*(nl*.82+.168*smoothstep(-.12,.18,raw))*visibility;
     light+=vec3(.106,.091,.045)*sunlit*(.46+noise);
     light+=vec3(.047,.079,.064)*(1.-sunlit);
   }
   if(abs(fn-8./127.)<.003){
     vec2 q=vec2(P.x+.76*P.z,.16*P.y)+.013*sin(3.*P.xy);
     vec4 flutes=texture2D(grain,q*.217);
     vec4 bark=texture2D(grain,vec2(P.x+.48*P.z,P.y)*.124);
     float lichen=smoothstep(.54,.74,.31*flutes.g+.76*bark.r);
     light*=.546+.633*flutes.g+.29*bark.g;
     light=mix(light,light*vec3(.58,.94,.34),lichen);
   }
   float within=smoothstep(105.,148.,-P.z)*(1.-smoothstep(248.,288.,-P.z));
   vec4 screen=texture2D(grain,(P.xz-P.y*vec2(.734,.224))*.0312);
   float speck=smoothstep(.359,.693,.79*screen.a+.21*screen.g);
   float cover=within*(1.-smoothstep(10.,29.,P.y));
   vec3 filtered=light*mix(vec3(.34,.568,.643),vec3(1.39,1.22,.856),speck);
   light=mix(light,filtered,cover*.971);
   light=light*vec3(1.074,1.007,.927)+vec3(-.022,-.016,.015);
   color=mix(color,light,1.-high);
 }
`;
export const lagoon=`
 if(biome==31.){
   float rim=smoothstep(-.1,.17,rip)*n.a;
   float gleam=pow(sat(dot(normalize(-V.xz),normalize(sunDir.xz))),22.);
   vec3 pool=mix(deep,shallows,.17+.48*n.r+.26*n.a)*(.57+.48*lit);
   pool=mix(pool,surface,(.34+.55*fres)*(.683+.3*useMirror));
   pool*=vec3(.79,.98,1.081);
   pool+=sun*lit*(.024+.52*gleam)*rim;
   gl_FragColor=vec4(fogged(pool,P),1.);return;
 }
`;

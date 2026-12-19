// One light per live fire. At most seven overlap the stretch of track in
// view. The distant pinpricks have their own emissive cores and halos.
export const fireCount=7,perFire=5;
export const soot=1,cloth=126/127,hollow=125/127,flame=-128/127;

// Broken reflections on the flooded streets. At low render scales the
// fire streaks and ripples remain even when the mirror pass is off.
export const emberWater=`
   if(biome==26.){
     if(P.z> -150.||P.z< -279.||abs(P.x)>113.)discard;
     vec3 mirror=mix(haze,sky,.48);
     if(useMirror>.5){
       vec2 uv=reflected.xy/reflected.w+offset*vec2(.63,1.41);
       mirror=texture2D(reflection,clamp(uv,.002,.998)).rgb;
     }
     vec3 pool=mix(deep,mirror, .38+.45*fres);
     pool+=cloudHigh*(.046+.19*rip+.049*flecks.g);
     for(int k=0;k<${fireCount};k++){
       vec3 ray=hearths[k].xyz-P;
       float r2=dot(ray,ray);
       if(r2>784.)continue;
       vec3 L=normalize(ray*vec3(-1.,1.,-1.));
       float flash=sat(dot(L,normalize(V+vec3(.016*(n2.a-.5),.38*rip,.014*(n.g-.5)))));
       float strip=.24*pow(flash,27.)+1.43*pow(flash,239.);
       pool+=hearths[k].w*vec3(1.,.32,.075)*strip*(.44+flecks.g)/(1.+.032*r2);
     }
     gl_FragColor=vec4(fogged(pool,P),1.);
     return;
   }
`;

export const emberSky=`
 vec3 ashSky(vec3 d){
   // Diffuse sky glow leaking through wind-sheared layers of smoke.
   vec2 uv=vec2(d.x/(1.+abs(d.z)),d.y*.89);
   uv+=eye.xy*vec2(.00034,.00006);
   vec2 drift=vec2(-now*.0017*ashes.x,0.);
   vec4 bank=texture2D(grain,uv*vec2(.58,.85)+drift);
   vec4 curl=texture2D(grain,uv*vec2(1.28,2.36)+bank.ar*.147+drift*2.7);
   vec4 wisp=texture2D(grain,uv*vec2(2.39,5.47)+curl.ar*.15+drift*4.);
   float smoke=dot(bank.ra,vec2(.4,.21))+.242*curl.a+.101*wisp.r+.047*wisp.g;
   float y=d.y+(smoke-.5)*.37;
   float gap=smoothstep(.28,.71,smoke);
   vec3 col=mix(horizon,sky,smoothstep(.011,.413,y));
   col=mix(col,zenith,smoothstep(.21,.67,y));
   col=mix(col,haze,1.-smoothstep(-.13,.032,d.y));
   col=mix(col,cloudLow,gap*(.16+.61*smoothstep(.02,.22,d.y)));
   float burn=exp(-abs(d.y-.042)*10.);
   float band=.53+.35*cos(d.x*11.+.9)+.12*sin(d.x*21.);
   col=mix(col,planetA,burn*band*(1.-.67*gap));
   // The red glow over the rooftops gives way to a cold, open sky
   // above the water and a veil of moving smoke among the trees.
   col=mix(col,vec3(.18,.065,.034),ashes.z*exp(-abs(d.y-.071)*5.)*(.96-gap*.78));
   col=mix(col,vec3(.043,.17,.211),ashes.y*(.63-.33*gap));
   return mix(col,sky,.49*ashes.w*gap);
 }
`;

export const emberFog=`
   if(biome==26.&&high<.999){
     float r=max(0.,d-14.);
     float y=vEye.y/max(.01,d);
     float close=1.-smoothstep(1.,29.,p.y);
     float drift=.5+.5*sin(.044*p.x-.022*p.z-.094*now*ashes.x);
     float veil=1.-exp(-r*(.00174+.000016*r+(.00184+.0081*ashes.w)*close*drift));
     vec3 c=mix(haze,horizon,.74*smoothstep(84.,308.,d));
     c=mix(c,sky,smoothstep(.023,.46,y));
     c=mix(c,planetA,.29*drift*exp(-abs(y-.032)*11.));
     c=mix(c,vec3(.255,.109,.071),ashes.z*drift*.53);
     c=mix(c,vec3(.075,.165,.211),ashes.y*.71);
     amount=mix(amount,mix(veil,1.,smoothstep(228.,353.,d)),1.-high);
     fog=mix(fog,c,1.-high);
   }
`;

export const emberLight=`
   if(biome==26.&&high<.999){
     // A fully black lining remains unlit even if the hood turns into
     // the fire. Only the turned-back lip and the folds pick up light.
     float tag=floor(fn*127.+.5);
     bool lining=tag==125. && base.r==0.;
     bool cloak=tag==126.;
     bool charred=tag==127.;
     bool coals=tag< -127.;
     float rim=pow(1.-sat(dot(E,n)),2.7);
     vec3 dusk=base*(ambient*(.54+.28*n.y)+direct*nl*visibility*.47);
     dusk+=rim*sky*.24;
     if(cloak)dusk=base*ambient*(.45+.27*n.y)+rim*horizon*.122;
     if(!(cloak||charred)){
       // Keep the brasswork and the soft light from the carriages.
       dusk+=gloss*(.088*rim+.23*pow(spec,58.)*visibility)*cloudHigh;
       dusk=mix(dusk,base*vec3(.82,.54,.38),glow);
     }
     float ash=1.;
     #ifdef ROCK
       vec4 grit=texture2D(grain,P.xz*.068);
       ash=.41+.51*grit.r+.3*grit.g+.21*grit.b;
       dusk*=ash;
     #endif
     #ifdef RAIL
       dusk+=cloudHigh*.16*gloss;
       dusk*=1.-.86*glow;
     #endif
     float heat=0.;
     for(int k=0;k<${fireCount};k++){
       vec3 ray=hearths[k].xyz-P;
       float r2=dot(ray,ray);
       if(r2<484.){
         vec3 L=ray*inversesqrt(max(.001,r2));
         float fall=hearths[k].w*(1.-smoothstep(92.,484.,r2))/(1.+.082*r2);
         float lambert=sat(dot(n,L));
         float lobe=lambert*.88+.12;
         if(cloak)lobe=.023+lambert*(.35+.86*rim);
         #ifdef ROCK
           vec3 copy=ray-2.*vec3(0.,ray.y,0.);
           float reflection=sat(dot(normalize(copy),-E));
           lobe=.315+1.06*lambert+1.43*pow(reflection,38.)*smoothstep(.41,.74,grit.r);
           // Project each hem away from its own moving light. The umbra
           // widens with distance, then dissolves into the ambient night.
           float shade=0.;
           for(int j=0;j<${perFire};j++){
             vec4 hem=hems[k*${perFire}+j];
             float along=dot(-ray.xz,hem.xy);
             float crosswise=abs(dot(ray.xz,vec2(hem.y,-hem.x)));
             float reach=max(0.,along-hem.z);
             float blur=.18+.21*reach;
             float width=hem.w+.19*reach;
             float umbra=1.-smoothstep(width-blur,width+blur,crosswise);
             shade=max(shade,umbra*smoothstep(hem.z-.57,hem.z+.12,along));
           }
           lobe*=1.-shade*.976;
           dusk*=1.-.45*shade*(1.-smoothstep(21.,99.,r2));
         #endif
         heat+=fall*lobe;
       }
     }
     vec3 firelight=mix(vec3(.83,.151,.036),vec3(1.29,.632,.195),sat(heat));
     dusk+=firelight*heat*ash*(.24+base*1.4);
     if(lining)dusk=vec3(.002,.002,.004);
     if(coals)dusk=base*(1.03+.14*base.g);
     color=mix(color,dusk,1.-high);
   }
`;

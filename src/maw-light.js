export const mawSky=`
 vec3 passSky(vec3 d){
   float y=d.y;
   vec3 col=mix(cloudLow,horizon,smoothstep(-.25,.009,y));
   col=mix(col,sky,smoothstep(-.01,.329,y));
   col=mix(col,zenith,smoothstep(.17,.64,y));
   vec2 uv=d.xy/(1.+abs(d.z));
   vec2 field=uv*196.;
   float pick=texture2D(grain,(floor(field)+.5)/256.).b;
   vec2 center=.2+.6*fract(pick*vec2(11.3,43.1));
   float star=1.-smoothstep(.005,.187,length(fract(field)-center));
   col+=star*smoothstep(.893,.99,pick)*smoothstep(.057,.387,y)*vec3(.63,.86,1.);
   // Thin clouds of ice drift in front of the moon. Earthshine
   // keeps its shadowed side just visible above the pass.
   vec2 air=vec2(uv.x*.267+now*.00087,uv.y*.345);
   vec4 veil=texture2D(grain,air*vec2(1.74,.65));
   float ridge=.39+.095*sin(uv.x*12.-.53)+.211*(veil.r-.5);
   float band=y-ridge;
   col+=planetA*(.06+.25*veil.g)*exp(-abs(band)*mix(26.,4.,step(0.,band)))*smoothstep(.1,.36,y);
   col+=planetB*.16*exp(-abs(band-.12)*11.);
   vec3 right=normalize(cross(orbDir,vec3(0.,1.,0.)));
   vec2 p=vec2(dot(d,right),dot(d,cross(right,orbDir)))/orbData.x;
   float r=length(p);
   if(dot(d,orbDir)>0.){
     float a=abs(1.-r);
     col+=planetA*(.134*exp(-a*1.98)+.095*exp(-a*7.9));
     if(r<1.008){
       vec3 n=vec3(p,sqrt(max(0.,1.-r*r)));
       float facing=dot(n,normalize(vec3(-.82,.46,-.33)));
       vec4 sea=texture2D(grain,n.xy*.231+n.z*.066);
       float craters=texture2D(grain,n.xy*.747-n.z*.18).g;
       float m=.905+.125*(craters-.4)+.21*smoothstep(.22,.78,sea.g+.725*(sea.r-.5));
       vec3 moon=mix(sky,cloudHigh,.37+.11*sea.g)+planetA*(.11+.16*pow(1.-n.z,2.));
       vec3 glow=mix(planetA,sun,.665+.334*smoothstep(.01,.28,facing));
       moon=mix(moon,glow*m,smoothstep(-.025,.04,facing+.077*(sea.g-.404)));
       col=mix(col,moon,1.-smoothstep(.994,1.006,r));
     }
     col+=sun*(.046+.326*smoothstep(-.27,.31,-p.x+.47*p.y))*exp(-a*46.);
   }
   vec2 w=uv*vec2(.25,1.23)+vec2(now*.00112,0.);
   vec4 cloud=texture2D(grain,w);
   float cirrus=.71*cloud.a+.29*texture2D(grain,w*2.67).r;
   float wisps=.73*smoothstep(.51,.78,cirrus)*(1.-smoothstep(.12,.395,y));
   return mix(col,mix(sky,horizon,.23+.47*cloud.x),wisps);
 }
`;

// maw.xy anchors the steel reflections and impact light to the bridge.
// z is the short tooth strike, w is the glow inside the open throat.
export const mawLight=`
   if(biome==24.&&high<.999){
     vec3 q=P-vec3(maw.x,2.16,maw.y);
     float wet=1.-high;
     float rim=pow(1.-sat(dot(E,n)),2.1);
     float moon=sat(n.y*.76-n.x*.46-n.z*.45+.25);
     float deck=(1.-smoothstep(3.,14.,length(q.xy)))*(1.-smoothstep(50.,95.,abs(q.z)));
     color+=wet*(1.-glow)*(vec3(.19,.41,.72)*rim*(.12+.63*moon+.19*gloss)+base*.139*deck);
     if(abs(fn-.992126)<.001){
       // Three long stripes of the sky reflected in the moving steel.
       float h=refl.y-.096*refl.x+.046*sin(3.*refl.z)+.017*cos(P.z*.294);
       vec3 metal=base*(.414+.419*smoothstep(-.5,.39,h));
       metal+=vec3(.51,.63,.74)*(.655*exp(-abs(h-.46)*5.)+.59*exp(-abs(h-.619)*49.)+.41*exp(-abs(h+.48)*14.));
       metal+=vec3(1.,.43,.17)*.53*exp(-abs(h+.117)*22.);
       color=mix(color,metal+.137*rim,.93*wet);
     }
     float throat=exp(-.00166*dot(q+vec3(21.,0.,0.),q+vec3(21.,0.,0.)));
     color+=vec3(1.,.262,.027)*maw.w*throat*(.079+.33*sat(-sign(q.y)*n.y))*(1.-glow);
     vec3 contact=abs(q)-vec3(0.,4.23,8.);
     float flash=maw.z*(.26*exp(-.00119*dot(q,q))+.74*exp(-.007*dot(contact,contact)));
     color+=vec3(1.,.48,.13)*flash*(.371+.457*gloss+.39*rim);
   }
`;
export const mawFog=`
   if(biome==24.&&high<.999){
     float r=max(0.,d-69.);
     float veil=1.-exp(-r*(.00142+.000008*r));
     float cloud=1.-smoothstep(-92.,-20.,p.y);
     float angle=vEye.y/max(.001,d);
     vec3 veilColor=mix(haze,horizon,.654*smoothstep(209.,659.,d));
     veilColor=mix(veilColor,cloudHigh,smoothstep(.04,.47,angle));
     veilColor=mix(veilColor,cloudLow,cloud*(.76+.24*smoothstep(119.,203.,d)));
     amount=mix(amount,1.-(1.-veil)*(1.-cloud),1.-high);
     fog=mix(fog,veilColor,1.-high);
   }
`;

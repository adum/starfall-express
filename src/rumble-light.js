// Keep both armies saturated in the violet bounce light. A narrow rim
// separates overlapping figures without outlining each distant face.
export const rumbleLight=`
   if(biome==23.&&high<.999){
     float key=pow(sat(dot(n,normalize(vec3(-.57,.45,-.81)))),2.);
     vec3 edge=mix(vec3(.53,.78,1.),vec3(1.,.57,.42),smoothstep(-.52,.71,n.x));
     vec3 fill=base*(vec3(.12,.087,.062)+key*vec3(.31,.22,.39))+
       (.115+.29*gloss+.17*key)*back*edge;
     color+=fill*(1.-glow)*(1.-high);
   }
`;
export const rumbleFog=`
   if(biome==23.&&high<.999){
     float r=max(d-17.,0.);
     float rise=smoothstep(-3.,39.,p.y);
     float amountLocal=1.-exp(-r*(.0042+.000033*r)*(1.-.21*rise));
     float altitudeBlend=smoothstep(-.1,.46,vEye.y/max(d,.001));
     vec3 dust=mix(cloudLow,haze,.38+.46*rise);
     dust=mix(dust,horizon,smoothstep(82.,260.,d)*(.25+.47*altitudeBlend));
     amount=mix(amount,mix(amountLocal,1.,smoothstep(218.,362.,d)),1.-high);
     fog=mix(fog,dust,1.-high);
   }
`;
export const rumbleSky=`
 vec3 riftSky(vec3 d){
   float y=d.y;
   vec3 col=mix(horizon,cloudHigh,smoothstep(.025,.23,y));
   col=mix(col,sky,smoothstep(.14,.49,y));
   col=mix(col,zenith,smoothstep(.33,.79,y));
   vec2 uv=d.xy/(1.+abs(d.z));
   vec4 crest=texture2D(grain,uv*vec2(.11,.41)+vec2(now*.00039,0.));
   float hazeBand=.5+.5*sin(13.*uv.x+2.57*crest.a+2.);
   col+=.22*exp(-18.*abs(y-.17-.11*hazeBand))*crest.r*sun;
   vec2 cell=uv*114.;
   float k=texture2D(grain,(floor(cell)+.5)/256.).b;
   vec2 c=.24+.52*fract(k*vec2(17.19,49.61));
   float star=1.-smoothstep(.016,.155,length(fract(cell)-c));
   col+=vec3(.92,.967,1.)*star*smoothstep(.81,.998,k)*smoothstep(.22,.45,y);
   col=planet(col,d,orbDir,orbData,planetA,planetB,.941,0.,now);
   col=planet(col,d,normalize(vec3(.09,.266,-1.)),vec3(.077,-.39,0.),zenith,cloudHigh,.91,1.,now);
   col=planet(col,d,normalize(vec3(.224,.343,-1.)),vec3(.031,.23,0.),planetA,sun,.97,1.,now);
   float flare=pow(sat(dot(d,sunDir)),19.);
   return col+vec3(.19,.126,.096)*flare;
 }
`;

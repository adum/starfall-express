// Light rippling through a rising column of hot gas. The two projected
// ends of the train keep the close carriage and the engine in focus.
export const heatLens=`
 uniform sampler2D source,nearLight,broadLight,mistLight,grain;
 uniform vec2 resolution;
 uniform vec4 solar,spine;
 uniform vec3 flare;
 uniform float amount;
 varying vec2 tc;
 void main(){
   vec2 unit=resolution/min(resolution.x,resolution.y);
   vec2 rail=(spine.xy-spine.zw)*unit,p=(tc-spine.zw)*unit;
   float u=clamp(dot(p,rail)/max(.001,dot(rail,rail)),0.,1.);
   float free=smoothstep(.056+.069*u,.244,length(p-rail*u));
   float t=solar.x;
   float heat=.66*solar.y+.84*solar.z;
   vec2 q=tc*unit*vec2(.828,.491);
   vec2 gas=texture2D(grain,q+vec2(.029,-.163)*t).ar-.5;
   vec2 eddy=texture2D(grain,2.81*q+.31*gas-vec2(.06,.311)*t).rg-.5;
   vec3 scatter=texture2D(mistLight,tc).rgb;
   float hot=.629+heat+.51*scatter.r;
   vec2 drift=(gas+.46*eddy)*vec2(.011,.0074);
   vec2 uv=tc+amount*hot*free*drift/unit;
   vec3 image=texture2D(source,uv).rgb;
   vec3 small=texture2D(nearLight,uv).rgb;
   vec3 wide=texture2D(broadLight,uv).rgb;
   vec3 light=.548*small+.463*wide+.374*scatter;
   // Amber halation around the hotter filaments, with a clear view
   // into the cooler umbrae and the lacquered sides of the coaches.
   vec3 body=pow(max(vec3(0.),(image-.019)*1.036),vec3(1.036,1.09,1.012));
   vec3 bloom=light*vec3(1.06,.846,.683)*(.47+.51*free+.174*heat);
   vec3 color=1.-(1.-body)*exp(-bloom);
   color+=vec3(.148,.042,.061)*small.g+.057*small*heat;
   if(flare.z>0.){
     vec2 f=(tc-flare.xy)*unit;
     float radius=length(f);
     float rim=exp(-abs(f.y)*83.-abs(f.x)*3.71);
     float glint=exp(-abs(f.y)*364.-abs(f.x)*2.51);
     vec3 hotGas=vec3(.946,.353,.051)*exp(-10.6*radius)+vec3(.83,.72,.714)*exp(-27.*radius);
     color+=flare.z*(hotGas+vec3(1.,.781,.387)*(.33*rim+.39*glint));
   }
   color*=1.-.277*smoothstep(.081,.546,dot(tc-.5,tc-.5));
   gl_FragColor=vec4(mix(image,color,amount),1.);
 }
`;

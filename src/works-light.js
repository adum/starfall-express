// The time of a blow and the amount of metal in a stream also drive
// the four nearest pools of firelight on passengers, steel and machinery.
export const worksLight=`
 if(biome==17.&&high<.999){
   float inside=smoothstep(-3.,10.,-P.z)*(1.-smoothstep(330.,346.,-P.z));
   vec3 lit=base*vec3(.421,.541,.664)*(.72+.177*n.y);
   float slat=abs(fract((P.z+P.y*.555-P.x*.432)/21.)-.5);
   float shaft=.46+.54*smoothstep(.111,.386,slat);
   vec3 rim=vec3(.255,.592,.73);
   float toplight=max(0.,dot(n,normalize(vec3(.57,.91,-.55))));
   lit+=rim*(.066+.336*base)*(.327+.673*shaft)*toplight;
   lit+=rim*(gloss*.171+.224*back)*(.3+.7*toplight);
   lit+=rim*gloss*(.191+shaft*.29)*smoothstep(.42,.91,refl.y);
   float fleck=pow(sat(dot(refl,normalize(vec3(-.68,.435,-.576)))),28.);
   lit+=vec3(.6,.887,1.)*fleck*gloss;
   // Hot reflected bars in brushed brass. Pavement and underside catch
   // the bounce from the casting channels even between two work bays.
   vec3 lamp=vec3(1.,.338,.054);
   float grate=exp(-.129*max(0.,P.y+3.))*(.759+.23*sin(P.z*.305+mill.x));
   float relit=.595-.438*n.y;
   float lower=smoothstep(.26,.92,-refl.y);
   lit+=lamp*(base*.62+.068)*grate*relit;
   lit+=lamp*gloss*(.385*lower+.297*back)*grate;
   vec3 radiant=vec3(0.);
   for(int j=0;j<4;j++){
     vec3 l=kilns[j].xyz-P;
     float d2=dot(l,l);
     float a=kilns[j].w*.683/(1.+.0219*d2);
     l*=inversesqrt(max(.02,d2));
     float hot=dot(l,n);
     float glint=max(0.,dot(l,refl));
     float flare=pow(glint,9.)*.384+pow(glint,32.)*.62;
     radiant+=a*(vec3(1.,.307,.039)*(base*.724+.064)*(.226+.929*sat(hot+.06))
        +vec3(1.,.566,.168)*gloss*flare+.156*lamp*back);
   }
   float hand=1.-smoothstep(6.,35.,length(P-eye));
   lit+=hand*(base*vec3(.266,.232,.201)+.037*gloss);
   lit+=gloss*vec3(.049,.042,.036);
   vec3 fire=mix(color*(.868+.039*shaft),lit,inside*(1.-glow))+radiant*(1.-glow);
   fire+=glow*.041*base;
   color=mix(color,fire,1.-high);
 }
`;
export const worksFog=`
 if(biome==17.&&high<.998){
   float inside=smoothstep(2.,52.,-eye.z)*(1.-smoothstep(295.,348.,-eye.z));
   float height=smoothstep(-8.,24.,p.y);
   float smoke=pow(1.-height,1.6);
   vec3 smog=mix(vec3(.392,.202,.171),vec3(.102,.194,.259),height);
   smog+=vec3(.228,.094,.018)*smoke*(.5+.46*cos(p.z*.128));
   float stack=1.-exp(-max(0.,d-15.)*(.0042+.000027*d));
   vec3 city=mix(haze,horizon,.47*smoothstep(55.,304.,d));
   float castFog=1.-exp(-max(0.,d-16.)*(.00532+.000048*d));
   float loss=mix(stack,castFog,inside);
   vec3 f=mix(city,smog,inside);
   float door=smoothstep(263.,344.,-eye.z);
   f=mix(f,city,smoothstep(339.,374.,-p.z)*(.442+.558*door));
   fog=mix(fog,f,1.-high);
   amount=mix(amount,loss+smoothstep(208.,396.,d)*(1.-loss),1.-high);
 }
`;

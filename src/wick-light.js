// These functions share metres with the brickwork, gas brackets and drains.
// Street grates project oblique blue-white bars all the way down to the water.
export const sewerLight=`
 vec3 wickShade(vec3 base,vec3 p,vec3 n,vec3 E,float gloss,float glow,float wall){
   vec3 ray=reflect(-E,n);
   float z=-p.z,side=abs(p.x),y=p.y;
   float big=smoothstep(107.91,108.11,z)*(1.-smoothstep(191.94,192.21,z));
   float pond=smoothstep(191.9,192.14,z)*(1.-smoothstep(287.96,288.1,z));
   float halfSpan=16.8+10.6*big+2.8*pond;
   float roof=23.6+14.2*big+4.8*pond;
   float edge=side/halfSpan,up=smoothstep(-1.,roof,y);
   float freq=mod(z+6.,12.)-6.;
   float b=mod(z+12.,24.)-12.;
   float warm=exp(-.067*b*b);
   float lightY=4.74;
   float rim=pow(1.-sat(dot(E,n)),3.);
   vec3 amber=vec3(1.,.491,.143);
   vec3 blue=vec3(.218,.724,.888);
   vec3 jade=vec3(.079,.939,.741);
   vec3 lightPos=vec3(sign(p.x)*(halfSpan-3.71)-p.x,lightY-y,b);
   float lampDist=dot(lightPos,lightPos);
   vec3 L=normalize(lightPos);
   float lit=max(0.,dot(n,L)),spec=sat(dot(ray,L));
   float repeat=1./(1.+.065*lampDist);
   vec3 warmPool=amber*repeat*(.442+1.663*lit);
   float floorLine=exp(-.163*max(0.,y+1.));
   float waterLight=1.-smoothstep(1.,10.,y);
   float caustic=.63+.37*sin(.629*p.x+.887*z+2.*sin(z*.679-canal.x*1.23)+1.224*cos(p.x*.43+canal.x));
   float swill=.74*waterLight*max(.1,.59-.548*n.y)*(.76+.66*caustic);
   float u=p.x+.329*y;
   float j=mod(z-.145*y+18.,48.)-24.;
   float grille=exp(-.028*u*u-.038*j*j);
   float grating=.32+.68*smoothstep(-.28,.22,cos(4.187*u));
   float slot=grille*grating;
   vec3 ceiling=normalize(vec3(-.329,1.,-.145));
   float diffuse=sat(dot(n,ceiling));
   float spark=sat(dot(ray,ceiling));
   float above=sat(dot(n,normalize(vec3(.343,.61,.768))));
   vec3 baseLight=mix(vec3(.249,.318,.431),vec3(.126,.203,.281),up);
   baseLight*=.521+.525*above;
   baseLight+=vec3(.18,.13,.07)*pow(above,2.41);
   baseLight+=vec3(.028,.087,.112)*sat(n.x+.29*n.y);
   baseLight*=.709+.267*smoothstep(-.48,.741,n.y*.741+n.z*.413);
   baseLight+=blue*(.083+.15*rim+.079*diffuse);
   baseLight+=vec3(.838,.483,.245)*(.084+.151*warm)*(.43+above);
   baseLight+=jade*swill*.481;
   baseLight+=blue*grille*(.278+.297*diffuse)+vec3(.73,.915,.933)*slot*(.281+.376*diffuse);
   baseLight+=amber*(.128+.092*warm)*smoothstep(.61,1.,edge);
   // Light spilling from the engine room, and cyan from the round drains.
   float outfall=exp(-.089*sq(abs(b)-9.)-.065*sq(y-3.817))*smoothstep(.38,1.,edge);
   baseLight+=jade*outfall*.678;
   baseLight+=vec3(.394,.217,.129)*big*(.299+above);
   float ivy=pond*smoothstep(9.,16.,side);
   baseLight*=1.-ivy*vec3(.354,.133,.02);
   baseLight+=ivy*(jade*.169+blue*.309*exp(-.057*sq(y-1.613)));
   float wheel=big*smoothstep(6.,15.,abs(p.x))*exp(-.009*sq(y-8.467));
   baseLight+=wheel*vec3(.613,.281,.072)*sat(dot(n,vec3(-.6,.471,.681)));
   // Footlights by the Baron’s pool and on the passing paddle boat.
   vec3 pick=p-vec3(-8.31,5.214,-235.31);
   float portrait=exp(-.014*dot(pick,pick));
   vec3 key=normalize(vec3(.527,.685,.51));
   baseLight+=vec3(.977,.782,.381)*portrait*(.028+1.096*sat(dot(n,key)));
   baseLight+=vec3(.171,.271,.423)*portrait*sat(dot(n,vec3(-.736,.312,-.563)));
   baseLight+=vec3(.099,.348,.419)*rim*portrait;
   vec3 cabin=p-vec3(barge.x,2.672,barge.y);
   float onboard=exp(-.035*dot(cabin,cabin));
   baseLight+=vec3(1.,.719,.403)*onboard*(.239+1.16*sat(dot(n,key)));
   float town=smoothstep(285.,292.,z)*(1.-smoothstep(359.,367.,z));
   float hot=town*exp(-.035*sq(side-12.34)-.031*sq(y-3.75));
   baseLight+=vec3(.883,.439,.177)*hot*(.371+above);
   float lanterns=exp(-.0017*sq(z-383.)-.0043*sq(y-10.227));
   baseLight+=vec3(.831,.472,.216)*lanterns*(.317+above);
   vec3 coating=baseLight+warmPool;
   // Shallow pools of darkness beneath the ribs and cornices.
   float joint=exp(-.077*b*b)*smoothstep(.71,.94,edge)*smoothstep(5.,12.,y);
   coating*=1.-.4*joint;
   vec3 painted=base*coating;
   float raft=smoothstep(2.68,4.31,side)*(1.-smoothstep(8.373,10.11,side));
   if(base.r>.88&&base.g>.562&&base.b<.39&&y<1.455)painted+=base*vec3(.661,.478,.238)*raft;
   painted+=gloss*vec3(.058,.107,.139)*smoothstep(.1,.965,ray.y);
   painted+=gloss*(.13+.49*grille)*blue*rim;
   painted+=gloss*amber*repeat*(pow(spec,12.)*.577+pow(spec,62.)*1.216);
   painted+=gloss*(.442+.331*grille)*blue*pow(spark,28.);
   float glimmer=pow(sat(abs(dot(ray,normalize(vec3(.17,.61,.71))))),19.);
   painted+=gloss*(vec3(.247,.306,.332)*glimmer+vec3(.214,.121,.041)*pow(sat(ray.x),24.));
   painted+=amber*repeat*.082+jade*waterLight*(.049+.066*caustic)*rim;
   // Warm, moving headlight with a small ruby pool beneath the rear glass.
   vec3 delta=p-snowBeam.xyz;
   float along=dot(delta.xz,vec2(snowBeam.w,snowTail.w));
   float across=dot(delta.xz,vec2(snowTail.w,-snowBeam.w));
   float spot=exp(-(sq(across)+sq(delta.y+.117*along))/(2.71+.044*sq(along)));
   spot*=smoothstep(-.63,1.782,along)*(1.-smoothstep(13.,44.,along));
   painted+=vec3(1.,.719,.322)*spot*(.469+.167*gloss);
   vec3 brake=p-snowTail.xyz;
   float back=exp(-.053*dot(brake,brake));
   painted+=vec3(.245,.033,.019)*back;
   // A softly lit car interior, including the traveller's face. Preserve the
   // value separation between the lampblack structure and bare copper.
   vec3 lead=p-snowBeam.xyz,tail=snowTail.xyz-snowBeam.xyz;
   float q=sat(dot(lead,tail)/max(.02,dot(tail,tail)));
   vec3 axle=lead-q*tail;
   float coach=(1.-smoothstep(2.446,4.336,length(axle)))*(1.-wall);
   painted+=base*vec3(.311,.187,.091)*coach;
   painted+=vec3(.041,.018,.007)*coach*gloss;
   painted+=gloss*pow(sat(dot(ray,key)),27.)*vec3(.761,.518,.313)*(.36+.43*portrait);
   painted+=gloss*pow(sat(dot(ray,normalize(vec3(-.47,.74,.16)))),18.)*vec3(.057,.318,.378);
   painted+=vec3(.042,.113,.132)*rim*(1.-wall);
   painted=mix(painted,base*vec3(1.371,1.248,1.159)+vec3(.038,.019,.003),glow);
   vec3 highlights=max(vec3(.0),painted-.622);
   painted-=highlights*highlights/(.379+highlights);
   return painted;
 }
`;
export const wickInside=`
   if(biome==16.&&high<.999){
      float vault=smoothstep(-33.,-17.,-P.z)*(1.-smoothstep(401.,419.,-P.z));
      float limit=1.-smoothstep(23.3,26.,P.y-14.2*step(108.,-P.z)*step(-192.,P.z)-4.8*step(192.,-P.z)*step(-288.,P.z));
      if(vault>.0&&limit>.0){
        vec3 liner=wickShade(base,P,n,E,gloss,glow,0.);
        float contact=smoothstep(-1.535,-.341,canal.x)*(1.-smoothstep(21.302,22.686,canal.x));
        float reach=1.-smoothstep(26.,47.,distance(P,vec3(2.61,3.415,-canal.y-17.703)));
        float hold=(1.-glow)*reach*contact*(1.-visibility);
        liner*=1.-vec3(.274,.234,.19)*hold;
        color=mix(color,liner,vault*limit*(1.-high));
      }
   }
`;
export const sewerFog=`
   if(biome==16.&&high<.998){
     float start=-cameraPosition.z;
     float vault=smoothstep(-65.,-19.,start)*(1.-smoothstep(399.,426.,start))*(1.-high);
     float m=-p.z;
     float room=smoothstep(70.,137.,m)*(1.-smoothstep(151.,218.,m));
     float pool=smoothstep(183.,239.,m)*(1.-smoothstep(260.,304.,m));
     float roof=smoothstep(.0,24.,p.y);
     float wet=1.-smoothstep(-.7,5.,p.y);
     vec3 air=mix(vec3(.042,.195,.236),vec3(.056,.106,.181),roof);
     air+=vec3(.175,.062,.024)*room;
     air+=vec3(.006,.047,.019)*pool+vec3(.009,.073,.057)*wet;
     float f=max(0.,d-13.);
     float damp=1.-exp(-f*(.0058+.000061*f+.0043*wet));
     damp=mix(damp,1.,smoothstep(134.,215.,d));
     float drop=1.-smoothstep(402.,516.,m);
     amount=mix(amount,damp,vault*drop);
     fog=mix(fog,air,vault*drop);
     if(vault>.005&&mirrorPass<.5){
       // Integrate the two closest street openings along the viewing ray.
       // Occlusion automatically follows the silhouettes of the train and bridge.
       float d0=start-.145*cameraPosition.y;
       float dz=-vEye.z-.145*vEye.y;
       if(dz>.1){
         vec2 z=vec2(0.,48.)+mod(6.-d0,48.);
         vec2 t=z/dz;
         vec2 h=cameraPosition.y+t*vEye.y;
         vec2 x=cameraPosition.x+t*vEye.x+.329*h;
         vec2 bars=.324+.676*smoothstep(vec2(-.64),vec2(.43),cos(x*4.187));
         vec2 cut=smoothstep(vec2(1.),vec2(12.),z)*(1.-smoothstep(vec2(48.),vec2(95.),z));
         cut*=smoothstep(vec2(-4.),vec2(5.),dz-z)*smoothstep(vec2(-4.),vec2(17.),h);
         cut*=(1.-smoothstep(vec2(23.),vec2(36.),h))*step(vec2(-1.),d0+z)*step(d0+z,vec2(405.));
         float rays=dot(cut*bars,exp(-.043*x*x));
         light+=vec3(.353,.743,.917)*rays*.382*vault;
         fog+=vec3(.15,.284,.305)*rays*.654*vault;
       }
     }
   }
`;

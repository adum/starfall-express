// The clocks, train and architecture share the same amber pools of light.
// Reflections on enamel and steel follow the glass buttresses overhead.
export const stationLight=`
 if(biome==15.&&high<.996){
   float s=-P.z;
   float hall=smoothstep(-35.,-18.,s)*(1.-smoothstep(406.,426.,s));
   float day=1.-smoothstep(.43,.86,night);
   float h=smoothstep(.32,19.,P.y);
   float d=distance(eye,P);
   vec3 flame=vec3(1.,.555,.194),lime=vec3(.327,.83,.839);
   float rim=pow(1.-sat(dot(E,n)),3.);
   float side=abs(P.x);
   float b=mod(s+15.,18.)-9.;
   float radial=exp(-.041*b*b);
   float lights=(.243+.757*radial)*(.42+.58*smoothstep(.0,5.7,P.y));
   float edge=smoothstep(2.1,9.,side)*(1.-smoothstep(16.,28.,side));
   vec3 bounce=mix(vec3(.247,.221,.291),vec3(.365,.334,.352),day);
   vec3 house=mix(vec3(.364,.393,.56),vec3(.64,.685,.727),day);
   vec3 fromRoof=mix(bounce,house,.34+.66*max(n.y,0.));
   fromRoof+=lime*.105*smoothstep(.082,.714,h);
   vec3 warm=flame*(.12+.14*edge+.177*(1.-day))*lights;
   vec3 sunlit=direct*(.136+.863*nl)*visibility*(.479+day*.372);
   vec3 coat=base*(fromRoof+warm+sunlit);
   coat+=vec3(.043,.025,.018)*(.38+.62*h);
   float window=smoothstep(.39,.78,refl.y);
   float strip=.613+.387*cos(23.74*refl.x-.12*s);
   float edgeLight=pow(sat((refl.y+.267)*.878),11.);
   coat+=gloss*(vec3(.156,.18,.23)*window*strip+warm*(.426+.558*rim)+rim*.198);
   coat+=gloss*direct*visibility*(.36*pow(spec,12.)+.817*pow(spec,74.));
   coat+=gloss*vec3(.274,.227,.161)*edgeLight*(.32+.687*day);
   // Bands of skylight broken by the vent and paired longitudinal girders.
   float line=P.x+1.052*P.y;
   float light=smoothstep(.19,.86,.5+.5*cos(.371*line+.193*s));
   coat+=direct*visibility*base*light*.123*day;
   vec3 delta=P-snowBeam.xyz;
   float along=dot(delta.xz,vec2(snowBeam.w,snowTail.w));
   float across=dot(delta.xz,vec2(snowTail.w,-snowBeam.w));
   float spot=exp(-(sq(across)+sq(delta.y+.116*along))/(2.+.039*sq(along)));
   spot*=smoothstep(-.17,1.448,along)*(1.-smoothstep(9.,39.,along));
   coat+=vec3(1.,.736,.329)*spot*(.337+.189*gloss);
   coat+=vec3(.363,.024,.013)*exp(-.252*dot(P-snowTail.xyz,P-snowTail.xyz));
   coat=mix(coat,base*vec3(1.38,1.3,1.12)+vec3(.063,.039,.016),glow);
   // Leaves of oxidized iron have a cool edge, copper picks up the warm
   // lanterns below. Keep faces and the passenger car easy to read.
   float teal=smoothstep(.021,.182,base.g-base.r);
   float upper=smoothstep(6.,17.,P.y);
   coat+=teal*upper*vec3(.0,.062,.078)*(.427+nl*.591);
   coat=mix(coat,coat*vec3(.775,.928,1.03),upper*.659);
   // A shadow band below each high-level platform at the edge of the nave.
   float shade=smoothstep(38.,62.,side)*(1.-smoothstep(17.,49.,P.y));
   coat*=1.-.363*shade*(1.-.716*glow);
   coat*=1.-.133*smoothstep(39.,88.,P.y)*(1.-glow);
   float lampEdge=smoothstep(3.5,10.,side)*(1.-smoothstep(16.,26.,side));
   float cylinders=exp(-.134*sq(mod(s+31.073,18.)-9.));
   float gas=lampEdge*cylinders*exp(-.091*sq(P.y-4.9));
   coat+=vec3(.227,.116,.046)*gas*(1.-day*.467)*(1.-glow);
   coat+=base*rim*vec3(.247,.14,.073)*visibility*(1.-upper);
   color=mix(color,coat,hall*(1.-high));
 }
`;
export const stationFog=`
   if(biome==15.&&high<.998){
     float day=1.-smoothstep(.41,.89,night);
     float sunward=pow(sat(dot(normalize(vEye),sunDir)),5.);
     float outside=smoothstep(382.,459.,-cameraPosition.z)+1.-smoothstep(-105.,-33.,-cameraPosition.z);
     float vault=smoothstep(12.6,100.,p.y);
     float mist=1.-exp(-max(0.,d-16.)*mix(.00293+.00000921*d,.00128+.00000431*d,vault));
     vec3 vapor=mix(vec3(.43,.239,.261),vec3(.728,.545,.39),day);
     float cloud=smoothstep(.41,13.6,p.y);
     vapor=mix(vapor,mix(vec3(.343,.29,.38),vec3(.633,.668,.687),day),cloud*(.314+.649*smoothstep(24.,207.,d)));
     vapor=mix(vapor,mix(vec3(.154,.234,.336),vec3(.642,.762,.809),day),vault*.724);
     vapor+=vec3(.346,.211,.091)*sunward;
     float blank=1.-high;
     // Integrate the next three angled shafts of sunlight on this actual
     // view ray. The roof openings run in the light's coordinate system so
     // nearer girders, the train, passengers and smoke all break up the view.
     vec2 q0=vec2(cameraPosition.x+1.0526*cameraPosition.y,-cameraPosition.z-.6342*cameraPosition.y);
     vec2 dq=vec2(vEye.x+1.0526*vEye.y,-vEye.z-.6342*vEye.y);
     if(dq.y>1.&&mirrorPass<.5&&q0.y> -102.&&q0.y<407.){
       vec3 dz=vec3(0.,36.,72.)+mod(20.5-q0.y,36.);
       vec3 h=dz/dq.y;
       vec3 x=q0.x+h*dq.x;
       vec3 y=cameraPosition.y+h*vEye.y;
       vec3 sheets=exp(-.021*((x-3.)*(x-3.)))+.44*exp(-.123*((x+11.)*(x+11.)));
       vec3 bars=vec3(.18)+.82*smoothstep(vec3(.033),vec3(.716),.5+.5*cos(1.3*x+.616));
       vec3 cuts=smoothstep(vec3(1.),vec3(11.),dz)*(1.-smoothstep(vec3(34.),vec3(76.),dz));
       cuts*=smoothstep(vec3(-3.),vec3(8.),dq.y-dz)*smoothstep(vec3(-2.),vec3(23.),y);
       cuts*=(1.-smoothstep(vec3(22.),vec3(35.),y))*smoothstep(vec3(-22.),vec3(-6.),q0.y+dz);
       cuts*=1.-smoothstep(vec3(363.),vec3(405.),q0.y+dz);
       float rays=dot(cuts*bars,sheets);
       // Slanting ladders of sunlight under the monitor and above the
       // concourse. Intersect the ray with the open bays, then the light
       // with the object in view, so the moving ships cut into each beam.
       vec3 z2=vec3(0.,72.,144.)+mod(27.84-q0.y,72.);
       vec3 h2=z2/dq.y;
       vec3 w=q0.x+h2*dq.x;
       vec3 tall=cameraPosition.y+h2*vEye.y;
       vec3 c1=w-17.083,c2=w+26.137;
       vec3 sheet=exp(-.00485*c1*c1)+.78*exp(-.00932*c2*c2);
       vec3 fins=.337+.663*smoothstep(vec3(.02),vec3(.873),.5+.5*cos(.9651*w));
       vec3 penumbra=smoothstep(vec3(4.),vec3(36.),z2)*(1.-smoothstep(vec3(117.),vec3(152.),z2));
       penumbra*=smoothstep(vec3(-.417),vec3(4.),dq.y-z2)*smoothstep(vec3(5.),vec3(40.),tall);
       penumbra*=(1.-smoothstep(vec3(74.),vec3(124.),tall))*(1.-smoothstep(vec3(338.),vec3(398.),q0.y+z2));
       penumbra*=smoothstep(vec3(-12.),vec3(6.),q0.y+z2);
       float skyglass=dot(penumbra*sheet,fins);
       light+=mix(vec3(.068,.13,.191),vec3(.378,.29,.157),day)*skyglass*blank;
       light+=mix(vec3(.083,.041,.017),vec3(.219,.161,.084),day)*rays*blank;
     }
     fog=mix(fog,mix(vapor,horizon,.811*outside),blank);
     amount=mix(amount,mix(mist,1.,smoothstep(292.+26.*vault,505.,d)),blank);
   }
`;


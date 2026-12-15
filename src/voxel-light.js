// Ink alpha zero is reserved for the river & cascades. Small quantized
// patches of reflected sky move over a fixed grid on the wetted faces.
export const valeLight=`
   if(biome==20.&&high<.998){
     float z=-P.z;
     float geode=smoothstep(98.,115.,z)*(1.-smoothstep(157.,174.,z));
     float shade=1.-high;
     vec3 bounce=vec3(.021,.096,.143)*exp(-.103*abs(P.y+9.));
     vec3 day=color+base*bounce+vec3(.041,.017,.009)*back*nl;
     float freq=.287*z+.148*P.x;
     vec3 facet=mix(vec3(.09,.923,1.),vec3(.738,.151,1.),.5+.5*cos(freq));
     vec3 pool=facet*(.35+.19*sin(.49*P.x-.21*z+.8*now));
     vec3 cave=base*(vec3(.284,.332,.623)+pool+.11*nl+.11*n.y);
     cave+=pool*(.055+gloss*.133+back*.141);
     cave+=vec3(.022,.104,.21)*max(0.,-n.y);
     cave=mix(cave,base*1.32+vec3(.024,.03,.04),glow);
     // Indirect cyan and violet pools, with reflected amber from the
     // lanterns at the edge of the cut.
     float lampX=mix(19.,38.,.5-.5*cos(.437*(z-110.)));
     vec3 delta=vec3(P.x-lampX,P.y-8.,mod(z-110.+3.595,7.19)-3.595);
     cave+=(vec3(1.,.338,.051)*(.28+.45*gloss))/(1.+.09*dot(delta,delta));
     cave+=facet*.061*pow(max(0.,cos(.412*z+P.x*.213+now*2.62)),4.);
     day=mix(day,cave,geode);
     if(hue.a<.001){
       if(base.r<.02){
         vec2 cell=floor(P.xz*vec2(1.0,2.667));
         float ripple=texture2D(grain, (cell+floor(vec2(now*1.7,now*3.5)))/256.).b;
         float bar=texture2D(grain, (floor(cell*vec2(.32,.51))-floor(vec2(0.,now*1.65)))/256.).b;
         float sparkle=step(.926,ripple)*step(.66,bar);
         float sheen=smoothstep(.24,.89,bar);
         float shallow=texture2D(grain,P.xz*.009).r;
         vec3 lake=mix(deep,shallows,smoothstep(.242,.76,shallow)+.093*sheen);
         lake+=vec3(.041,.06,.067)*(.38*ripple+sheen-.68);
         vec3 tint=mix(sky,horizon,smoothstep(.19,.961,back));
         day=mix(lake,tint,.205*back+.07*bar)*(.68+.37*visibility);
         day=mix(day,vec3(.057,.171,.35)+pool*(.264+.215*bar),geode);
         day+=sparkle*vec3(.375,.403,.482)*(.49+.43*visibility);
       }else{
         vec2 cell=floor(vec2(-P.z*2.,P.y*2.25));
         cell.y+=floor(now*(25.+12.*base.g));
         float a=texture2D(grain,vec2(cell.x,floor(cell.y*.129))/256.).b;
         float b=texture2D(grain,(floor(cell*vec2(.5,.031))+16.)/256.).b;
         float edge=1.-smoothstep(0.,3.,abs(P.y-sea));
         float white=smoothstep(.38,.974,a*.47+b*.36+.42*edge+.25*base.b);
         day=mix(vec3(.068,.763,.975),vec3(.867,1.,1.),white);
         day+=vec3(.057,.084,.106)*sin(floor(P.z*2.21));
         day*=.81+.171*visibility+.062*n.y;
       }
     }
     color=mix(color,day,shade);
   }
`;
export const valeFog=`
   if(biome==20.&&high<.998){
     float crystal=smoothstep(98.,113.,-p.z)*(1.-smoothstep(157.,172.,-p.z));
     float shroud=smoothstep(99.,120.,-eye.z)*(1.-smoothstep(150.,169.,-eye.z));
     float fall=max(0.,d-17.);
     float ridge=1.-exp(-fall*(.0037+.0000138*fall));
     ridge=mix(ridge,1.,smoothstep(215.,431.,d));
     vec3 blue=mix(haze,horizon,.174*smoothstep(66.,313.,d));
     blue=mix(blue,sky,.18*smoothstep(12.,84.,p.y));
     float depth=mix(ridge,1.-exp(-max(d-9.,0.)*.0164),crystal);
     vec3 cavern=vec3(.19,.117,.416)+shroud*vec3(.124,.16,.28);
     blue=mix(blue,cavern,crystal);
     blue+=vec3(.116,.188,.171)*shroud*(1.-crystal);
     amount=mix(amount,depth,1.-high);
     fog=mix(fog,blue,1.-high);
   }
`;

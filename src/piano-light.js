// Stage light catches the return on the lacquer, then fades to a
// rose-coloured haze beyond the last row of boxes.
export const pianoLight=`
   if(biome==22.&&high<.999){
     vec3 rose=vec3(1.,.293,.179);
     vec3 aqua=vec3(.184,.727,1.);
     vec3 edge=mix(aqua,rose,.5+.47*sin(.051*P.z+.027*P.x));
     float soft=pow(sat(dot(n,normalize(vec3(-.27,.4,-1.)))),2.);
     float streak=dot(refl,normalize(vec3(-.35,.61,.22)));
     float stripe=1.-smoothstep(.024,.19,abs(streak-.26));
     float beat=exp(-5.*fract(now/.6));
     float key=exp(-.083*abs(P.y))*(.074+.032*beat);
     float foot=exp(-.0035*pow(abs(P.z+223.),2.));
     vec3 fill=base*(vec3(.078,.073,.077)+edge*(.17*soft+.26*back)+key*vec3(1.,.671,.473));
     fill+=base*vec3(.084,.049,.028)*foot;
     fill+=gloss*(.173*stripe*stripe*mix(edge,vec3(1.),.54)+.34*edge*back);
     fill+=(.069+.14*soft)*back*vec3(.963,.632,.414);
     color+=fill*(1.-glow)*(1.-high);
   }
`;
export const pianoFog=`
   if(biome==22.&&high<.999){
     float r=max(d-15.,0.);
     float h=vEye.y/max(.001,d);
     float fall=1.-exp(-r*(.0046+.000057*r));
     vec3 wings=mix(haze,sky,smoothstep(.0,.46,h));
     wings=mix(wings,cloudLow,1.-smoothstep(-.5,-.023,h));
     fog=mix(fog,wings,1.-high);
     amount=mix(amount,fall,1.-high);
   }
`;

// A small crescent shines through a veil of pleated aurora. The star
// positions live on the sky dome so they follow the turns of the camera.
export const pianoSky=`
 vec3 palaceSky(vec3 d){
   vec2 uv=d.xy/(.6+abs(d.z));
   float y=d.y+.04*sin(d.x*5.+now*.17);
   vec3 col=mix(horizon,sky,smoothstep(-.06,.38,y));
   col=mix(col,zenith,smoothstep(.24,.82,y));
   col=mix(cloudLow,col,smoothstep(-.33,.028,d.y));
   float arc=.293+.149*sin(4.45*d.x+.73+now*.096);
   vec2 q=vec2(uv.x*.277+now*.0015,y*.29);
   vec4 vapor=texture2D(grain,q);
   float plume=exp(-abs(y-arc-.21*(vapor.r-.46))*6.);
   float pleat=texture2D(grain,vec2(uv.x*.872+now*.012,y*.04)).g;
   col+=mix(cloudHigh,planetB,.54)*plume*(vapor.a*.39+pleat*.33)*smoothstep(.04,.28,d.y);
   vec2 tile=uv*vec2(92.,97.);
   float pick=texture2D(grain,(floor(tile)+.5)/256.).b;
   vec2 center=.17+.66*fract(vec2(46.71,12.363)*pick);
   float dist=length(fract(tile)-center);
   col+=vec3(1.,.841,.586)*smoothstep(.815,.993,pick)*
     (1.-smoothstep(.025,.152,dist))*(.81+.38*sin(76.*pick+2.*now));
   float r=length(d-orbDir)/orbData.x;
   float moon=1.-smoothstep(.992,1.006,r);
   vec3 other=normalize(orbDir+vec3(.074,.043,0.));
   float shade=smoothstep(.913,.932,length(d-other)/orbData.x);
   col+=planetB*.49*exp(-2.4*abs(r-1.));
   col=mix(col,mix(planetA,sun,.22+.78*shade),moon);
   return col+sun*.5*exp(-67.*abs(r-1.));
 }
`;

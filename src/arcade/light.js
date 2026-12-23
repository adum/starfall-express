// All the inks lie in the same colour space as the rolling stock.
// Fully lit paint is reserved for display pixels and the light pipes.
export const arcadeLight=`
 if(biome==37.&&high<.999){
   // Assemble the distant cabinet bank in rows of pixels, while the
   // rails and the train stay intact through the orbital transition.
   #ifndef RAIL
     if(arcade.x< -3.21&&(P.z<96.||P.y< -21.||abs(P.x)>43.)){
       vec3 cell=floor(P*.46);
       float tick=fract(sin(dot(cell,vec3(11.37,83.09,45.113)))*635.493);
       if(arcade.x< -4.284+.713*tick+.00246*(P.y+55.))discard;
     }
   #endif
   float game=smoothstep(-1.2,.46,arcade.x);
   float field=smoothstep(5.82,8.13,arcade.x)*(1.-smoothstep(12.48,15.98,arcade.x));
   float flight=smoothstep(13.14,16.1,arcade.x);
   vec3 cool=mix(vec3(.095,.407,1.),vec3(.04,1.,.926),flight);
   vec3 warm=mix(vec3(1.,.112,.401),vec3(1.,.39,.075),field);
   vec3 rim=mix(warm,cool,smoothstep(-.9,.72,n.x));
   float top=max(n.y,0.);
   float light=max(0.,dot(n,normalize(vec3(-.64,.25,.73))));
   vec3 room=vec3(.457,.422,.677)+.236*top+light*vec3(.29,.18,.34);
   vec3 key=vec3(1.,.763,.506)*(.22+.63*nl)*(.565+.435*visibility);
   vec3 highlight=.6*rim*pow(sat(abs(refl.x)*.82+max(.0,refl.y)*.51),14.);
   highlight+=vec3(1.,.731,.578)*(.38*pow(spec,7.)+1.348*pow(spec,55.));
   vec3 body=base*(room+key+rim*.215);
   body+=gloss*(highlight+back*.276*rim)+back*.098*rim;
   float railLight=exp(-.51*abs(P.y+.2));
   body+=.089*railLight*cool;
   body+=field*vec3(.132,.083,.034)*(.32+top)*(.467+gloss);
   body+=game*arcade.w*.192*(.23+back)*cool;
   vec3 ink=mix(body,base,glow);
   color=mix(color,ink,1.-smoothstep(.36,1.,high));
 }
`;
export const arcadeFog=`
 if(biome==37.&&high<.999){
   float start=1.-smoothstep(-1.37,.46,arcade.x);
   float field=smoothstep(5.98,8.,arcade.x)*(1.-smoothstep(12.74,15.41,arcade.x));
   float spaceRun=smoothstep(13.38,16.,arcade.x);
   vec3 veil=mix(vec3(.047,.024,.157),vec3(.13,.06,.179),start);
   veil=mix(veil,vec3(.45,.39,.713),field);
   veil=mix(veil,vec3(.041,.023,.146),spaceRun);
   float scale=mix(1.,.492,start);
   // Keep the distant clockwork clear. The rails still recede into
   // the horizon behind it as the orbital ramp comes into view.
   float reach=d;
   #ifndef RAIL
     float theatre=smoothstep(17.,18.639,arcade.x);
     scale*=1.-.642*theatre;
     reach*=1.-.405*theatre;
   #endif
   float ray=max(0.,d*scale-38.);
   float f=1.-exp(-ray*(.00412+.000058*ray));
   float edge=smoothstep(142.,251.,reach);
   float k=1.-smoothstep(.42,.999,high);
   amount=mix(amount,mix(f,1.,edge),k);
   fog=mix(fog,veil,k);
 }
`;
export const arcadeSky=`
 float gameNoise(vec2 cell){
   vec3 p=fract(vec3(cell.xyx)*vec3(.1031,.103,.0973));
   p+=dot(p,p.yzx+33.33);
   return fract((p.x+p.y)*p.z);
 }
 // Scrolling layers of pixel peaks. The farther folds move less, and
 // every slope has a distinct, stepped band of reflected sky colour.
 float ridge(float u){
   return abs(fract(u+.5)-.5)*2.;
 }
 vec3 foothills(vec3 c,vec2 uv,float dusk){
   vec2 st=floor(vec2(uv.x,tan(clamp(uv.y,-1.32,1.32)))*171.)/171.;
   float dither=mod(dot(floor(st*171.+.05),vec2(1.)),2.);
   float x=st.x+arcade.y*.00215;
   float tooth=ridge(3.5*x+.2+.223*sin(10.08*x));
   float h=.139-.171*tooth-.076*ridge(1.486*x-.1)-.026*ridge(13.*x)+.028*sin(6.53*x);
   float v=st.y;
   vec3 sunlit=mix(vec3(.612,.803,1.),vec3(.931,.58,.775),dusk);
   if(v<h){
     float shadow=step(.5,fract(3.5*x+.2+.223*sin(10.08*x)))*.115;
     shadow+=.042*step(.13,h-v);
     c=sunlit-vec3(.84,.67,.381)*shadow;
     if(h>.003&&v>h-.052+.026*ridge(26.*x)+dither*.006)
       c=mix(c,vec3(1.,.956,.91),.724);
   }
   float y=st.x+arcade.y*.003427;
   float hill=-.086+.052*cos(y*14.2)+.032*cos(y*32.)+.019*ridge(17.*y);
   if(v<hill){
     float h2=hill-v;
     c=mix(vec3(.447,.704,.857),vec3(.734,.389,.717),dusk);
     c+=.15*smoothstep(.04,.216,h2);
     if(h2<.018+dither*.008)c+=vec3(.167,.157,.083);
   }
   float z=st.x+arcade.y*.005134;
   float near=-.19+.061*cos(z*9.)-.038*cos(z*21.)+.012*ridge(z*33.);
   if(v<near){
     c=mix(vec3(.281,.585,.764),vec3(.56,.28,.643),dusk);
     if(near-v<.049)c+=.054;
     c=mix(c,vec3(.819,.896,1.),smoothstep(.08,.537,near-v)*.827);
   }
   return c;
 }
 // A second, much lower plane through the same world. Looking down
 // through a gap in the platforms reveals a little tiled archipelago.
 vec3 shoals(vec3 d,float dusk){
   vec3 p=cameraPosition+d*((-86.-cameraPosition.y)/d.y);
   vec2 cell=floor(vec2(-p.z,p.x)*.936);
   vec2 pos=cell*vec2(.00521,.00496)+vec2(.264,.15)+dusk*.483;
   vec4 noise=textureLod(grain,pos,0.);
   float h=noise.r-.032;
   vec3 water=mix(vec3(.168,.456,.79),vec3(.348,.242,.659),dusk);
   water+=.045*floor(4.*noise.a);
   if(h>.486)water+=vec3(.031,.079,.043);
   if(h>.525)water+=vec3(.063,.083,.041);
   if(h>.574)water+=vec3(.134,.065,.045);
   if(h>.592){
     water=mix(vec3(.949,.881,.658),vec3(.968,.643,.521),dusk);
     if(h>.638)water=mix(vec3(.487,.789,.517),vec3(.672,.465,.528),dusk);
     if(h>.706||h>.669&&noise.g>.63)water-=vec3(.161,.13,.052);
   }else{
     float g=gameNoise(floor(cell*vec2(.315,1.)));
     float crest=step(.969,g)*smoothstep(-.08,.721,sin(arcade.x*3.6+g*481.));
     if(h>.581)crest=max(crest,.46+.224*sin(arcade.x*3.62+cell.y*.45));
     water=mix(water,mix(vec3(.942,.985,1.),vec3(1.,.709,.632),dusk),.618*crest);
   }
   return water;
 }
 vec3 gameSky(vec3 d){
   // Work on a fixed pixel lattice on the inside of the globe. No
   // texture seams as the camera swings from side view to pursuit.
   float field=smoothstep(6.52,7.969,arcade.x)*(1.-smoothstep(12.66,15.74,arcade.x));
   float away=smoothstep(12.5,16.02,arcade.x);
   vec2 q=vec2(atan(d.x,-d.z),asin(clamp(d.y,-1.,1.)));
   vec2 uv=floor(q*257.)/257.;
   float v=uv.y;
   vec3 dark=mix(vec3(.012,.008,.058),sky,1.-smoothstep(-.015,.72,abs(v)));
   float band=abs(v-.141+.117*sin(uv.x*3.)-.093*sin(uv.x*6.5));
   float mist=texture2D(grain,uv*vec2(.59,.926)).a;
   float neb=floor(7.*(1.-smoothstep(.0,.35,band))*(.33+.98*mist))/7.;
   dark+=away*neb*mix(vec3(.39,.037,.296),vec3(.048,.17,.323),.5+.5*sin(uv.x*5.5));
   float star=gameNoise(floor(q*192.));
   dark+=step(.9972,star)*mix(vec3(1.,.66,.34),vec3(.331,.743,1.),fract(star*1016.))*(.636+.33*sin(arcade.x*2.45+star*42106.));
   vec3 horizonTint=mix(vec3(1.,.84,.502),vec3(1.,.615,.534),arcade.z);
   vec3 day=mix(horizonTint,mix(vec3(.255,.703,.99),vec3(.926,.33,.581),arcade.z),smoothstep(-.17,.19,v));
   day=mix(day,mix(vec3(.19,.292,.768),vec3(.274,.141,.594),arcade.z),smoothstep(.164,.62,v));
   day=floor(31.*day+.5)/31.;
   if(field>.0){
     day=foothills(day,uv,arcade.z);
     if(d.y<-.413)day=mix(day,shoals(d,arcade.z),.694*smoothstep(.413,.885,-d.y));
   }
   float dusk=1.-abs(2.*field-1.);
   vec3 horizonLight=mix(vec3(.545,.134,.623),vec3(.062,.036,.293),smoothstep(-.15,.42,v));
   return mix(mix(dark,day,field),horizonLight,dusk*.837);
 }
`;

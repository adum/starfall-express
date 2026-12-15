// Near surfaces take a cold, directional light from the active lightning
// channel. The air and cloud tops retain a much softer, longer afterglow.
export const squallFog=`
 if(biome==19.&&high<.999){
   float k=1.-high,below=1.-smoothstep(-43.,-1.,p.y);
   float dist=max(0.,d-9.);
   float spray=1.-exp(-dist*(.00197+.00151*squall.y+.000021*dist));
   float above=smoothstep(5.,93.,p.y);
   vec3 air=mix(haze,horizon,.332*smoothstep(106.,369.,d)+.212*below);
   air=mix(air,cloudLow,above*.887);
   vec3 strike=thunder.xyz-p;
   float local=1./(1.+dot(strike,strike)*.00028);
   air+=vec3(.25,.364,.555)*gale.w*(.517+.483*local);
   #ifdef STORM_SCREEN
   vec3 deck=texture2D(stormMap,gl_FragCoord.xy/stormViewport).rgb;
   air=mix(air,deck,smoothstep(49.,217.,d)*.917+.083*below);
   // Objects on the far side of the funnel are swallowed by the same
   // column as the sky. Keep its near bank and the bridge unobscured.
   if(funnel.w>0.&&d>52.){
     vec2 dir=vEye.xz;
     float along=dot(funnel.xz-eye.xz,dir)/max(1.,dot(dir,dir));
     vec3 turn=eye+vEye*along-funnel.xyz;
     float u=sat((turn.y+27.)/72.);
     vec2 axis=vec2(6.67*sin(.054*turn.y+.47*squall.x+.644),3.773*cos(.92*squall.x-.068*turn.y))*(1.-.366*u);
     float radius=5.4+6.47*u+7.125*u*u+16.4*u*u*u;
     float off=length(turn.xz-axis+turn.y*vec2(.112,.031));
     float v=funnel.w*smoothstep(.05,.22,along)*(1.-smoothstep(.87,1.07,along));
     v*=1.-smoothstep(.91,1.727,off/(radius+2.));
     air=mix(air,deck,v);spray=mix(spray,1.,v);
   }
   #endif
   fog=mix(fog,air,k);
   spray=mix(spray,1.,below*(.28+.72*smoothstep(10.,78.,d)));
   amount=mix(amount,mix(spray,1.,smoothstep(128.,266.,d)),k);
 }
`;
export const squallLight=`
 if(biome==19.&&high<.997){
   vec3 L=thunder.xyz+vec3(0.,16.,0.)-P;
   vec3 B=normalize(L);
   float strike=thunder.w/(1.+dot(L,L)*.00023);
   float side=sat(dot(n,B));
   float lightning=pow(sat(dot(refl,B)),37.);
   float roof=sat(n.y*.86+.14);
   float r=length(eye-P);
   float close=1.-smoothstep(22.,72.,r);
   float nearTrain=close*(1.-high);
   float flood=.26+.74*roof;
   vec3 cool=vec3(.46,.754,1.);
   vec3 flash=vec3(.724,.771,1.);
   vec3 skyTint=mix(cloudLow,horizon,.212+.611*sat(.52+.836*refl.y));
   float strip=pow(1.-sat(abs(refl.y+.094+.056*refl.x)),5.);
   vec2 uv=(P.xz+n.xz*P.y*.773)*vec2(.16,.29);
   vec4 rill=texture2D(grain,uv+vec2(.096*squall.x,-.067*squall.x));
   float drops=.47+.53*smoothstep(.266,.846,rill.g);
   vec3 shine=skyTint*(.168+.147*strip)*(.397+.603*drops);
   vec3 wet=cool*(.127*back+.058*roof*close)*(.437+.563*gloss);
   wet+=shine*(.151+gloss*.781)*(roof+.736*back);
   wet+=vec3(.813,.405,.123)*.044*gloss*nearTrain;
   color*=1.-.167*(1.-high)*squall.y*(1.-glow);
   color+=(1.-high)*wet*(1.-.71*glow)*squall.y;
   color+=.192*base*nearTrain*vec3(1.,.742,.477);
   float gold=smoothstep(.17,.58,base.r-base.b)*smoothstep(.31,.69,base.g);
   color+=gold*gloss*vec3(.235,.104,.011)*(1.-high);
   color=mix(color,color*vec3(1.04,.84,.673),glow*smoothstep(.15,.62,base.r-base.b));
   color+=(1.-high)*(flash*strike*(.124*base+.337*side*base+.188*back+.614*lightning*gloss)+cool*(.118+.139*side)*gale.w*flood);
   color+=nearTrain*gloss*vec3(1.,.418,.071)*gale.z*.334;
 }
`;

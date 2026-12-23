// Project stars onto the sky with a stereographic chart so that there
// is no visible seam passing through the moon when the railway turns.
export const nightSky=`
 vec3 pinholes(vec2 p,float t,float threshold){
   vec4 key=texelFetch(grain,ivec2(mod(floor(p),256.)),0);
   vec2 f=fract(p)-.5+.62*(key.ag-.5);
   float width=max(.015,fwidth(p.x));
   float core=1.-smoothstep(.02,.051+width,length(f));
   float rays=exp(-23.*min(abs(f.x),abs(f.y))-10.*length(f));
   float pulse=.77+.226*sin(2.6*t+key.g*100.);
   return mix(vec3(.64,.87,1.),vec3(1.,.8,.42),key.g)
     *smoothstep(threshold,1.,key.b)*(core*.835+rays*1.12)*pulse;
 }
 vec3 silkSky(vec3 d){
   float h=max(0.,d.y),t=lanterns.x;
   vec2 chart=d.xz/(1.+h);
   vec4 gauze=texture2D(grain,chart*.24+vec2(.00089*t,.043));
   vec4 scarf=texture2D(grain,chart*.64+.043*gauze.aa+.023);
   float nebula=.64*gauze.r+.28*scarf.a+.08*scarf.g;
   vec3 col=mix(horizon,sky,smoothstep(-.053,.238,h));
   col=mix(col,zenith,smoothstep(.128,.534,h));
   col+=mix(vec3(.008,.186,.333),vec3(.212,.108,.309),scarf.r)
     *smoothstep(.32,.798,nebula)*smoothstep(.05,.425,h);
   vec2 cloud=chart*vec2(.19,.71)+vec2(.00193*t,.087);
   vec4 mist=texture2D(grain,cloud);
   float silk=.66*mist.a+.34*texture2D(grain,cloud*2.41+mist.rr*.096).r;
   col=mix(col,mix(cloudHigh,cloudLow,smoothstep(.096,.35,h)),
     smoothstep(.48,.795,silk)*.62*smoothstep(-.02,.116,h));
   vec3 east=normalize(vec3(-sunDir.z,0.,sunDir.x));
   float size=mix(.111,.13,lanterns.z);
   vec2 uv=vec2(dot(d,east),dot(d,cross(east,sunDir)))/size;
   float r=length(d-sunDir)/size;
   float sm=.009+.55*fwidth(r);
   float disc=1.-smoothstep(1.-sm,1.+sm,r);
   vec3 stars=pinholes(chart*84.,t,.786)+.52*pinholes(chart*186.,-t,.801);
   col+=stars*smoothstep(.095,.297,h)*(1.-disc);
   float cut=length(uv-vec2(.319,.272));
   float limb=smoothstep(.969-sm,.969+sm,cut);
   col+=sun*(.144*exp(-1.11*r)+.123*exp(-3.6*abs(r-1.)));
   if(r<1.4){
     vec4 maria=texture2D(grain,uv*.071+.33);
     float mark=maria.a*.75+.25*texture2D(grain,uv*.268+.016*maria.rr).g;
     vec3 ash=col*.676+vec3(.038,.046,.13)+.084*mark;
     vec3 gold=sun*(1.053-.139*smoothstep(.397,.748,mark))+.149*pow(min(r,1.),6.);
     col=mix(col,mix(ash,gold,limb),disc);
     col+=sun*.14*exp(-21.*abs(r-1.))*(.35+.65*limb);
   }
   return col;
 }
`;

export const nightFog=`
 if(biome==39.&&high<.999){
   float span=max(0.,d-18.);
   float low=1.-smoothstep(.0,43.,p.y);
   float deep=1.-exp(-(.00187+.00116*low)*span-.0000068*span*span);
   float loss=mix(deep,1.,smoothstep(281.,524.,d));
   vec3 air=mix(haze,horizon,.29*low+.217*smoothstep(124.,471.,d));
   float moon=pow(sat(dot(vEye/max(d,.001),sunDir)),17.);
   air+=sun*moon*.105;
   amount=mix(loss,amount,high);
   fog=mix(air,fog,high);
 }
`;

export const nightLight=`
 if(biome==39.&&high<.997){
   float lamp=1.-high;
   vec3 hem=vec3(.892,.352,.123);
   float reflected=(.59+.41*sin(.26*P.z+.133*P.x))*(1.-smoothstep(2.,19.,P.y));
   color+=base*(hem*(.053+.107*reflected)+.034)*lamp*(1.-glow);
   color+=vec3(.125,.196,.321)*back*lamp;
   if(gloss>.45&&base.r>.79&&base.g>base.b*1.58){
     float roof=smoothstep(-.084,.168,refl.y);
     float sheen=1.-smoothstep(.0,.314,abs(refl.y-.109));
     vec3 city=mix(vec3(.369,.121,.023),vec3(1.16,.643,.153),roof);
     city+=vec3(1.,.82,.356)*(.704*sheen+.34*pow(sat(refl.y),8.));
     color=mix(color,city*base.r,.644*gloss*lamp);
   }
   float gleam=smoothstep(.85,.998,dot(refl,sunDir));
   color+=gloss*(gleam*sun*.526+hem*pow(sat(-refl.y),3.)*.36)*lamp;
   #ifdef ROCK
     vec2 st=P.xz*vec2(.114,.024);
     vec4 sand=texture2D(grain,st*.26);
     float wind=.5+.5*cos(15.*(P.x*.721+P.z*.57)+sand.r*57.);
     color+=vec3(.061,.052,.084)*wind*(1.-smoothstep(17.,56.,length(P-eye)));
   #endif
   #ifndef ROCK
     float d2=dot(P-eye,P-eye);
     if(abs(fn+1.5/127.)<.006&&abs(n.y)<.31){
       vec2 wall=vec2(dot(P.xz,normalize(vec2(n.z,-n.x))),P.y);
       float age=texture2D(grain,wall*.0091).r-.47;
       color*=.97+.208*age+.059*texture2D(grain,wall*.132).g;
       vec2 brick=wall*vec2(.392,.812);
       brick.x+=.5*mod(floor(brick.y),2.);
       vec2 seam=abs(fract(brick)-.5);
       float joint=smoothstep(.465,.498,max(seam.x,seam.y));
       color*=1.-.124*joint*(1.-smoothstep(500.,2993.,d2));
       color*=.767+.233*smoothstep(sea,sea+7.,P.y);
       if(fn< -1.5/127.){
         vec2 tile=abs(fract(wall*.437)-.5);
         float star=min(max(tile.x,tile.y),(tile.x+tile.y)*.7071);
         float edge=1.-smoothstep(.012,.035,abs(star-.32));
         color=mix(color,color*vec3(.53,.73,.88),.41*(1.-smoothstep(.27,.37,star)));
         color+=edge*vec3(.131,.074,.028)*(1.-smoothstep(3060.,9166.,d2));
       }
     }
     if(d2<4700.){
       vec3 spill=vec3(0.);
       for(int i=0;i<6;i++){
         vec3 r=fanous[i].xyz-P;
         float power=max(.0,1.-dot(r,r)*.00563);
         spill+=hem*fanous[i].w*power*power*(.155+.845*sat(dot(n,normalize(r))))/(.95+.066*dot(r,r));
       }
       color+=spill*(.163+.752*base)*lamp*(1.-glow)*(1.-smoothstep(2400.,4700.,d2));
     }
   #endif
 }
`;

export const nightWater=`
 if(biome==39.){
   // The lamp reflections break into vertical strokes on the canals.
   vec2 uv=reflected.xy/reflected.w;
   vec2 waves=offset*vec2(.23,.56);
   if(useMirror>.5){
     vec3 city=texture2D(reflection,clamp(uv+waves,.002,.998)).rgb;
     city+=texture2D(reflection,clamp(uv+waves*1.81,.002,.998)).rgb*.55;
     city+=texture2D(reflection,clamp(uv+waves*.34,.002,.998)).rgb*.55;
     col=mix(col,city/2.1,.426+.524*fres);
   }
   float road=pow(sat(dot(normalize(-V.xz),normalize(sunDir.xz))),104.);
   float sparkle=smoothstep(.172,.297,rip+.118*flecks.a);
   col+=sun*road*(.113+.61*sparkle)+vec3(.062,.421,.488)*sparkle*.348;
   col+=vec3(.029,.106,.102)*n.a;
   gl_FragColor=vec4(fogged(col,P),1.);return;
 }
`;

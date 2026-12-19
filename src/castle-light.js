// The same rolling cloud shadows travel across the roofs and the meadows.
export const castleSky=`
 vec3 summerSky(vec3 d){
   float elev=max(d.y,0.);
   vec3 blue=mix(horizon,sky,smoothstep(-.115,.232,d.y));
   blue=mix(blue,zenith,smoothstep(.11,.77,elev));
   float sunward=max(dot(sunDir,d),0.);
   blue=mix(blue,sun,.246*pow(sunward,9.));
   vec2 sheet=(d.xz+vec2(.036,.021))/(.11+elev);
   vec2 uv=sheet*vec2(.074,.049)+vec2(now*.00179,-now*.00031);
   vec4 curl=texture2D(grain,uv);
   vec4 fleece=texture2D(grain,uv*3.85+curl.ra*.097);
   float cloud=.668*curl.r+.117*curl.a+.157*fleece.r+.058*fleece.g;
   float edge=smoothstep(.502,.643,cloud);
   vec3 banks=mix(cloudHigh,cloudLow,.78*smoothstep(.555,.787,cloud));
   float light=1.-smoothstep(.51,.588,cloud);
   banks+=sun*(light*.167+.14*pow(sunward,19.));
   blue=mix(blue,banks,smoothstep(.054,.19,elev)*edge);
   blue+=sun*(.19*pow(sunward,53.)+.41*pow(sunward,468.));
   return mix(blue,vec3(1.,.988,.833),smoothstep(.99833,.99854,sunward));
 }
`;

// A reserved finish on the stone supplies the mortar courses. Use the
// nearest vertical projection, even on the many-sided drum towers.
export const masonry=115/127;
// Hooves and cart wheels have worn tracks into the pasture. The roads
// fan out from the five crossings rather than following the rail line.
export const pathways=`
 if(biome==25.){
   float x=plot.x,z=plot.y;
   float faded=1.-smoothstep(82.,218.,length(eye-P));
   float bend=smoothstep(26.,126.,z);
   float mainRoad=abs(x+9.*sin(.036*z)*bend);
   float flank=abs(abs(x)-34.5-.022*x-8.*bend*sin(.063*z+.046*x));
   float outer=abs(abs(x)-79.+.013*x+13.*bend*sin(.046*z));
   float lane=min(mainRoad*.665,min(flank,outer));
   float road=1.-smoothstep(2.47,6.77,lane+3.*(variation-.5));
   road*=smoothstep(20.,28.,z)*(1.-smoothstep(100.,171.,z));
   float wheel=1.-smoothstep(.19,.793,abs(lane-1.66+.32*(patchNoise.y-.5)));
   float ford=abs(z-155.-7.5*sin(x*.053));
   float ride=(1.-smoothstep(3.,9.4,ford+4.15*(variation-.5)))*smoothstep(46.,99.,-x)*(1.-smoothstep(147.,198.,-x));
   vec3 earth=vec3(.682,.491,.276)*(.737+.582*variation-.155*wheel*road);
   base=mix(base,earth, (.52+.34*variation)*max(road,ride));
   base*=1.+faded*(.461*(patchNoise.a-.537)+.172*(patchNoise.g-.5));
 }
`;
export const stonework=`
 if(biome==25.&&abs(fn-.905512)<.001){
   fn=.043;
   vec2 face=abs(n.x)>abs(n.z)?P.zy:P.xy;
   vec2 tile=face*vec2(.648,1.467)+vec2(.13,.08);
   tile.x+=floor(tile.y)*.5;
   vec2 edge=abs(fract(tile)-.5);
   float dist=length(cameraPosition-P);
   float coursing=1.-smoothstep(75.,229.,dist);
   vec2 line=smoothstep(vec2(.439,.381),vec2(.498),edge);
   float block=texture2D(grain,(floor(tile)+.5)/256.).b;
   float stain=texture2D(grain,face*.026).r;
   float gap=max(line.x,line.y);
   float surface=(.19*(block-.59)-gap*.16)*coursing;
   base*=1.+surface+.236*(stain-.51);
   base*=.744+.256*smoothstep(-10.,5.,P.y);
 }
`;
export const castleLight=`
 if(biome==25.&&high<.998){
   float drift=texture2D(grain,P.xz*.00293+vec2(.0027*now,-.00174*now)).r;
   float overcast=smoothstep(.521,.719,drift);
   float rim=pow(1.-sat(dot(E,n)),2.);
   float warm=sat(.54-.476*n.x+.38*n.y);
   color+=vec3(.987,.632,.34)*rim*(1.-glow)*(.047+.117*warm);
   color*=1.-overcast*(.125+.141*smoothstep(62.,147.,length(P-eye)))*(1.-glow);
   color+=base*(.035+.078*night)*smoothstep(.3,1.,n.y);
 }
`;
export const castleFog=`
 if(biome==25.&&high<.997){
   float dist=max(0.,d-23.);
   float bank=1.-exp(-dist*(.000782+.00000341*dist));
   float level=smoothstep(-6.,74.,p.y);
   bank*=1.-.379*level;
   float gold=pow(sat(dot(vEye/max(d,.001),sunDir)),8.);
   vec3 summer=mix(haze,horizon,.66*smoothstep(165.,764.,d));
   summer=mix(summer,sun,.224*gold);
   fog=mix(fog,summer,1.-high);
   amount=mix(amount,mix(bank,1.,smoothstep(311.,755.,d)),1.-high);
 }
`;

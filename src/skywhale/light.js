// The sea below the flying islands. The two decks of cloud move at
// different speeds, even on a phone with the nearby wisps turned down.
export const whaleSky=`
 // Valleys and the bright rims of impact basins in the moonlight sky.
 float basinRelief(vec2 p,vec2 center,float size){
   vec2 local=p-center;
   float r=length(local)/size;
   return -.118*(1.-smoothstep(.54,.89,r))+.121*exp(-abs(r-.899)*12.)-.12*local.y*(1.-smoothstep(.46,1.,r));
 }
 vec3 silverMoon(vec2 uv,float r){
   vec4 dust=texture2D(grain,.065*uv+.812);
   vec4 swale=texture2D(grain,.223*uv+dust.a*.034);
   vec4 pits=texture2D(grain,uv*.691+.05*swale.g);
   float maria=.71*dust.r+.21*swale.a+.08*pits.g;
   float hue=.877-.158*smoothstep(.434,.561,maria)+.068*dust.a+.068*swale.g+.053*pits.r;
   hue+=basinRelief(uv,vec2(.44,.309),.174)+basinRelief(uv,vec2(.31,.578),.069);
   hue+=basinRelief(uv,vec2(-.41,-.184),.243)+basinRelief(uv,vec2(-.63,.147),.073);
   hue+=basinRelief(uv,vec2(.057,-.45),.096)-.047*uv.x-.062*r;
   return mix(vec3(.966,.934,.854)*hue,vec3(1.,.949,.831),smoothstep(.91,1.,r));
 }
 vec3 cloudSea(vec3 d){
   float t=whale.x,moon=whale.z,h=max(0.,d.y);
   float sunDist=length(sunDir-d);
   float rad=mix(.053,.089,moon);
   vec3 right=normalize(vec3(-sunDir.z,0.,sunDir.x));
   vec2 uv=vec2(dot(d,right),dot(d,cross(right,sunDir)));
   vec3 peach=mix(horizon,cloudHigh,.231);
   vec3 col=mix(peach,sky,smoothstep(-.032,.296-.066*moon,h));
   col=mix(col,zenith,smoothstep(.161,.786,h));
   col+=sun*(.36-.174*moon)*exp(-sunDist*3.81);
   vec3 disc=vec3(1.,1.,.921);
   if(moon>.5&&d.y>.0){
     vec2 paper=d.xz/(1.13+h);
     vec4 q=texture2D(grain,paper*.31+.214);
     vec2 P=paper*171.;
     float key=texture2D(grain,(floor(P)+.5)/256.).b;
     float star=(1.-smoothstep(.0,max(.215,fwidth(P.x)),length(fract(P)-.5)))*smoothstep(.094,.102,sunDist);
     col+=vec3(.741,.924,1.)*star*smoothstep(.91,.99,key)*smoothstep(.11,.33,h)*(.88+.119*sin(t*3.42+key*300.));
     col+=vec3(.073,.078,.256)*smoothstep(.3,.69,q.a)*smoothstep(.04,.49,h);
     vec2 skyBand=normalize(d.xz+vec2(.0001));
     vec4 trail=texture2D(grain,skyBand*.128+.0053*t);
     float ray=texture2D(grain,skyBand*.652+.006*t+.028*h).r;
     float y=h-(.281+.154*(trail.r-.5)+.115*sin(4.*skyBand.y+4.*skyBand.x+.22*t));
     float curtain=exp(-6.7*abs(y))*smoothstep(-.036,.033,y)*(.356+ray)*(.227+.42*trail.g);
     col+=mix(vec3(.067,.78,.659),vec3(.559,.165,.691),smoothstep(.02,.169,y))*curtain;
     if(sunDist<rad+.004)disc=silverMoon(uv/rad,sunDist/rad);
   }
   float rim=exp(-abs(sunDist-rad)*23.);
   col+=mix(sun,vec3(.53,.796,1.),moon)*rim*(.29+.158*moon);
   col=mix(col,disc,1.-smoothstep(rad-.0009,rad+.0013,sunDist));
   vec2 wind=vec2(.012,.003)*t;
   vec2 u=(eye.xz*.00037+d.xz/(.15+h)*.075+wind*.14)*vec2(.47,.98);
   vec4 silk=texture2D(grain,u);
   float wisp=silk.r*.74+texture2D(grain,u*2.8+silk.a*.014).r*.26;
   col=mix(col,cloudHigh,smoothstep(.476,.86,wisp)*.54*smoothstep(.024,.22,h));
   if(d.y<.012){
     float depth=smoothstep(-.008,.42,-d.y);
     vec2 v=(eye.xz+d.xz*(sea-eye.y)/min(-.005,d.y))*.00083;
     vec4 tidal=texture2D(grain,v+wind*.12);
     vec4 fleck=texture2D(grain,v*4.6+tidal.a*.07-wind*.07);
     float pattern=tidal.r+.26*(fleck.r-.5)+.12*(tidal.a-.5);
     vec3 seaInk=mix(deep,shallows,sat(.42+.97*(tidal.a-.37)+.34*fleck.g));
     float path=pow(max(0.,dot(normalize(d.xz+vec2(.0001)),normalize(sunDir.xz))),31.);
     vec4 ripple=texture2D(grain,v*vec2(38.6,9.73)+wind*.93);
     float sparkle=smoothstep(.61,.857,ripple.r*.57+fleck.r*.29+ripple.g*.22);
     seaInk+=ripple.a*.038+vec3(.21,.48,.47)*sparkle*.27;
     seaInk+=path*sun*(.143+.41*smoothstep(.465,.86,ripple.r)+sparkle*.492);
     vec3 foam=mix(cloudLow,cloudHigh,smoothstep(.46,.72,pattern));
     seaInk=mix(seaInk,foam,smoothstep(.477,.576,pattern));
     col=mix(col,mix(haze,seaInk,.25+.75*depth),smoothstep(.0,.17,-d.y));
   }
   return col;
 }
`;

export const whaleFog=`
 if(biome==38.&&high<.999){
   float dist=max(0.,d-119.);
   float air=1.-exp(-.00059*dist-.0000064*dist*dist);
   air=mix(air,1.,smoothstep(462.,828.,d));
   float low=1.-smoothstep(-194.,-49.,p.y);
   air=1.-(1.-air)*(1.-.86*low);
   vec3 tint=mix(haze,cloudHigh,.42*low+.12*smoothstep(275.,665.,d));
   tint=mix(tint,sun,.36*pow(max(0.,dot(normalize(vEye),sunDir)),9.));
   amount=mix(air,amount,high);
   fog=mix(tint,fog,high);
 }
`;

export const whaleLight=`
 if(biome==38.){
   float down=sat(-n.y+.173);
   color+=base*vec3(.084,.143,.19)*down*(1.-high);
   color+=mix(vec3(.141,.18,.201),vec3(.071,.117,.216),whale.z)*back*(1.-high);
   color+=base*vec3(.25,.117,.051)*whale.z*(1.-smoothstep(3.,18.,abs(P.x)))*(1.-high);
 }
`;

// The orbital rails hand off to the moving sleepers at the brass shoes.
// Retract the airborne section after the rear coach has rolled aboard.
export const switchLight=`
 if(biome==38.){
   float local=-P.z-whale.y;
   float stern=smoothstep(-48.,-46.58,local);
   float bow=1.-smoothstep(46.58,48.,local);
   float gap=local<0.?1.-stern:1.-bow;
   float front=smoothstep(18.46,19.94,whale.x);
   float backRail=1.-smoothstep(1.,3.37,whale.x);
   float reach=local<0.?backRail:front;
   float edge=mix(49.,420.,reach);
   float track=reach*(1.-smoothstep(edge-36.,edge,abs(local)));
   fade*=mix(gap*track,1.,smoothstep(.61,.93,high));
   color+=vec3(.13,.5,.51)*(1.-high)*smoothstep(.14,.94,glow);
 }
`;

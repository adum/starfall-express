import {v,floor} from '../math.js';
import {circuit} from '../line.js';

// Keep the long shadows on the same side as the disc on both visits.
export const derrickSun=i=>v(floor(i/circuit)%2?.71:-.71,.49,-.796).normalize();

export const basinSky=`
 vec3 redrockSky(vec3 d){
   float h=max(d.y,0.);
   float r=length(d-sunDir);
   float t=now;
   vec2 uv=vec2(atan(d.x,-d.z),d.y);
   vec3 color=mix(horizon,sky,smoothstep(-.068,.585,h));
   color=mix(color,zenith,smoothstep(.328,1.,h));
   float evening=smoothstep(.39,.66,night);
   float veil=exp(-pow(abs(h-.165)*5.,2.));
   color=mix(color,vec3(.99,.318,.184),(.447+.159*evening)*veil);
   color+=vec3(.34,.208,.063)*exp(-r*2.12);
   color+=vec3(.25,.277,.111)*exp(-r*r*11.7);
   // Pull the cirrus into long uneven streaks in the westerly wind.
   vec2 x=uv*vec2(.103,.402)+vec2(-t*.000729,.413);
   vec4 bank=texture2D(grain,x);
   vec4 wisp=texture2D(grain,x*vec2(3.24,1.95)+bank.rg*.042);
   vec4 cloud=texture2D(grain,x*vec2(4.8,8.25)+.052*bank.ba-.003*t);
   float bands=.457*bank.r+.243*bank.a+.17*wisp.a+.13*cloud.r;
   float skirt=smoothstep(.492,.707,bands);
   float shoal=smoothstep(.581,.726,bands+.077*wisp.r);
   float rim=skirt*(1.-shoal);
   vec3 purple=mix(cloudLow,vec3(.275,.214,.355),smoothstep(.03,.487,h));
   vec3 lining=mix(cloudHigh,sun,.763*exp(-2.58*r));
   float cover=smoothstep(.027,.198,h)*(.713+.287*smoothstep(.229,.6,h));
   color=mix(color,purple,shoal*cover*.741);
   color=mix(color,lining,cover*(.523*rim+.086*cloud.r));
   // A dusty solar disc seen through the thin lower cloud bands.
   float radius=.138;
   vec3 disk=mix(vec3(1.,.642,.134),vec3(1.,1.,.81),smoothstep(-.151,.033,d.y-sunDir.y));
   float cut=1.-smoothstep(radius-.0017,radius+.0017,r);
   color=mix(color,disk,cut*(1.-.247*shoal));
   color+=vec3(.126,.072,.028)*exp(-abs(r-radius)*46.);
   // The last two ridges are too far away for individual rock meshes.
   for(int i=0;i<2;i++){
     float k=float(i);
     float a=uv.x*.216+k*.87;
     float highland=texture2D(grain,vec2(a,.63)).a;
     float edge=texture2D(grain,vec2(4.3*a,.15)).g;
     float top=.018+.096*highland+.023*edge+.047*smoothstep(.59,.69,highland)-k*.064;
     vec3 col=mix(haze,vec3(.352,.221,.336),.189+.352*k)+vec3(.258,.185,.072)*exp(-3.8*r);
     color=mix(color,col,.869*(1.-smoothstep(top-.0022,top+.0022,d.y)));
   }
   return color;
 }
`;

export const basinFog=`
 if(biome==33.&&high<.999){
   float fogH=smoothstep(2.,36.,p.y);
   float glare=pow(sat(dot(normalize(vEye),sunDir)),7.);
   float far=smoothstep(172.,506.,d);
   vec3 dust=mix(haze,vec3(.609,.372,.443),fogH*.662);
   dust=mix(dust,horizon,.219*far+.137*(1.-fogH));
   dust+=vec3(.247,.134,.025)*glare;
   float rate=(.00237+.0000063*d)*(.978-.258*fogH);
   float amber=1.-exp(-max(0.,d-7.)*rate);
   float k=1.-smoothstep(.25,.97,high);
   amount=mix(amount,mix(amber,1.,smoothstep(323.,570.,d)),k);
   fog=mix(fog,dust,k);
 }
`;

export const basinLight=`
 if(biome==33.&&high<.997){
   vec3 tex=base;
   float fres=1.-sat(dot(n,E));
   vec3 rim=vec3(1.,.543,.223);
   vec3 bounced=vec3(.296,.147,.067)*(1.-n.y);
   float facing=sat(dot(n,normalize(vec3(.55,.429,.91))));
   vec3 fill=ambient*(.508+.248*n.y)+.289*vec3(.86,.702,.63)*facing;
   float light=(.091*smoothstep(-.044,.237,raw)+1.028*nl)*visibility;
   float distanceToEye=length(cameraPosition-P);
   #ifdef ROCK
     vec2 sand=(P.xz+vec2(1.46*P.y,.522*P.y))*.047;
     vec4 drift=texture2D(grain,sand*.115);
     vec4 salt=texture2D(grain,sand*.85+drift.ba*.024);
     vec4 pock=texture2D(grain,sand*3.29+salt.ga*.036);
     float wind=sin(P.x*3.11+P.z*5.134+drift.a*11.+salt.r*5.1);
     float detail=1.-smoothstep(17.,88.,distanceToEye);
     float ridge=.264*(drift.g-.5)+.218*(salt.r-.5)+detail*(.031*wind+.26*(pock.r-.5));
     float mesa=smoothstep(1.,6.,P.y);
     float veins=sin(P.y*4.719+P.x*.061+3.91*salt.a+4.271*drift.a);
     tex*=.966+ridge+mesa*.043*veins;
     tex+=.036*(1.-mesa)*smoothstep(.55,.75,pock.g)*detail;
     fill+=vec3(.093,.035,.008);
   #else
     // Worn paint and rubbed steel. Perspective filtering softens the
     // flecks on the far side of a beam as the train draws away.
     vec2 uv=vec2(.296*P.x+.194*P.z,.247*P.y-.178*P.z);
     vec4 fleck=texture2D(grain,uv);
     float wear=.119*fleck.r+.081*fleck.g-.097;
     tex*=1.+wear*(1.-glow);
   #endif
   vec3 paint=tex*(fill+bounced*.381+direct*light);
   paint+=rim*pow(fres,2.72)*(.088+.409*gloss)*(.24+.76*visibility);
   paint+=gloss*(.146*sky*smoothstep(.06,.543,refl.y)+.105*back);
   paint+=gloss*(.307*pow(spec,18.)+1.13*pow(spec,91.))*visibility*sun;
   if(gloss>.965&&base.r<.16&&base.g<.15){
     // The dark crude reflects the copper sky, with a thin oil film
     // on horizontal surfaces and harder glints on the spray.
     vec4 oil=texture2D(grain,P.xz*.083+vec2(.02*now,.0));
     float rainbow=smoothstep(.674,.968,n.y);
     float ring=.5+.5*sin(13.*oil.a+fres*17.+oil.g*4.);
     vec3 skin=mix(vec3(.038,.032,.078),vec3(.18,.12,.203),ring);
     vec3 tint=.5+.5*cos(vec3(.3,2.4,4.2)+fres*10.+oil.r*11.);
     paint=mix(base*.75,skin,.17+.69*rainbow);
     paint+=rainbow*tint*.148*smoothstep(.22,.76,oil.a);
     paint+=mix(vec3(.073,.042,.092),horizon,.592)*pow(fres,3.)*.834;
     float bright=pow(sat(dot(refl,normalize(vec3(-.51,.437,.692)))),23.);
     paint+=bright*vec3(.318,.372,.561)+.432*sky*pow(max(0.,refl.y),4.);
     paint+=.139*pow(fres,2.)*vec3(.294,.595,.867);
     paint+=sun*(.279*pow(spec,9.)+1.298*pow(spec,91.))*(1.-.771*rainbow);
   }
   paint=mix(paint,base*1.19+.067*rim,glow);
   color=mix(color,paint,1.-smoothstep(.23,.947,high));
 }
`;

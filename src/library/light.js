import {rgb,smooth,windowed,abs,sin} from '../math.js';
import {lamps as lampCount} from '../caverns/light.js';

// Cover the first visible frame of the towers, then clear the domes
// before the train dives between the two rows of giant dictionaries.
export const libraryCloud=age=>windowed(-4.329,-3.786,-3.566,-2.94,age);

// Along the brass rail of every gallery, pools of candlelight alternate
// with bays of blue glass. Keep the ten nearest practical lights on the
// moving figures and train. Distant shelves have their own baked falloff.
export function lightRoom(land,state){
 const {lamps,lampTint,folio}=land.view.u;
 const {age,s,wave}=state;
 folio.value.set(age,windowed(0,.38,1.17,2.63,wave),s,land.afterHours);
 const nearby=[];
 for(const light of land.candles){
   const d=abs(s+6-light.s);
   if(d<43){
     light.rank=d/light.power;
     nearby.push(light);
   }
 }
 nearby.sort((a,b)=>a.rank-b.rank);
 const end=nearby[lamps.value.length]?.rank??48;
 for(let i=0;i<lamps.value.length;i++){
   const target=lamps.value[i],tint=lampTint.value[i],l=nearby[i];
   if(!l){target.set(0,0,0,1);tint.set(0,0,0);continue}
   const level=smooth(43,32,abs(s+6-l.s))*smooth(end,end-6,l.rank);
   target.set(l.p.x,l.p.y,l.p.z,1/(l.range*l.range));
   tint.copy(l.c).multiplyScalar(level*l.power*(1+.042*sin(age*4.2+l.s)+.091*folio.value.y));
 }
}
export function candle(land,s,p,c,range=10,power=1){
 land.candles.push({s,p,c:rgb(c),range,power});
}

export const inkSky=`
 vec3 librarySky(vec3 d){
   vec3 c=mix(horizon,sky,smoothstep(-.22,.31,d.y));
   c=mix(c,zenith,smoothstep(.21,.83,d.y));
   c=mix(c,zenith,smoothstep(.2,.73,-d.y));
   vec2 q=d.xz/(.35+abs(d.y));
   vec4 grainA=texture2D(grain,q*.046+vec2(0.,now*.0013));
   vec4 grainB=texture2D(grain,q*.13-grainA.rb*.012);
   float ribbon=1.-smoothstep(.0,.194,abs(d.y-.237+.196*sin(d.x*3.+grainA.r)));
   c+=ribbon*vec3(.23,.166,.256)*grainB.g;
   c+=mix(vec3(.024,.004,.117),vec3(.221,.111,.025),grainB.b)*grainA.g;
   return c;
 }
`;
export const inkFog=`
 if(biome==34.&&high<.999){
   float z=-p.z;
   float atlas=smoothstep(142.,169.,z)*(1.-smoothstep(234.,270.,z));
   float garden=smoothstep(240.,277.,z)*(1.-smoothstep(315.,351.,z));
   float indoor=smoothstep(-39.,-6.,-eye.z)*(1.-smoothstep(395.,436.,-eye.z));
   vec3 amber=mix(vec3(.362,.161,.153),vec3(.57,.277,.141),smoothstep(58.,110.,z));
   vec3 air=mix(amber,vec3(.082,.186,.452),atlas);
   air=mix(air,vec3(.215,.415,.402),garden);
   air=mix(air,vec3(.178,.105,.258),smoothstep(5.,38.,p.y));
   air=mix(air,vec3(.126,.074,.174),smoothstep(43.,130.,d));
   air=mix(mix(haze,sky,.55*smoothstep(15.,88.,p.y)),air,indoor);
   float path=max(0.,d-10.);
   float misty=1.-exp(-path*(.004+.000062*path)*mix(.455,1.,indoor));
   float k=1.-smoothstep(.23,1.,high);
   amount=mix(amount,mix(misty,1.,smoothstep(124.,193.,d)),k);
   fog=mix(fog,air,k);
 }
`;

// The high ambient component is reflected from the illustrated ceiling.
// Glossy leather and gold catch a narrow second reflection from the aisle.
export const inkLight=`
 if(biome==34.&&high<.999){
   float z=-P.z;
   float atlas=smoothstep(141.,170.,z)*(1.-smoothstep(237.,263.,z));
   float leaves=smoothstep(238.,260.,z)*(1.-smoothstep(310.,356.,z));
   float shade=.47+.53*visibility;
   vec3 dome=mix(vec3(.46,.345,.449),vec3(.24,.401,.618),atlas);
   dome=mix(dome,vec3(.376,.488,.447),leaves);
   vec3 key=mix(vec3(.87,.685,.426),vec3(.385,.57,.95),atlas);
   dome=mix(dome,dome*vec3(.624,.881,1.322),folio.w);
   key=mix(key,key*vec3(.716,.805,1.28),folio.w);
   vec3 shine=dome*(.84+.22*n.y)+key*(.25+.534*nl)*shade;
   vec3 lacquer=vec3(.0);
   for(int i=0;i<${lampCount};i++){
     vec3 light=lamps[i].xyz-P;
     float r2=dot(light,light);
     float falloff=max(0.,1.-r2*lamps[i].w);
     vec3 L=light*inversesqrt(.001+r2);
     vec3 beam=lampTint[i]*falloff*falloff;
     shine+=beam*(.206+.708*max(dot(n,L),0.));
     lacquer+=beam*(.163+.816*pow(max(dot(refl,L),0.),24.));
   }
   shine+=.078*folio.y*vec3(1.,.76,.4);
   lacquer+=key*(.124*pow(spec,7.)+.864*pow(spec,57.))*shade;
   lacquer+=vec3(.28,.212,.147)*smoothstep(.41,.95,refl.y)+vec3(.35,.27,.32)*back;
   vec3 pigment=base*shine+gloss*lacquer+back*dome*.133;
   vec3 lit=mix(pigment,base*1.25+.051*vec3(1.,.78,.34),glow);
   color=mix(color,lit,1.-smoothstep(.12,1.,high));
 }
`;

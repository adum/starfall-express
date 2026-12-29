import {v,rng,sin,cos} from '../math.js';
import {circuit} from '../line.js';

export const evening=i=>Math.floor(i/circuit)%2===1;
export const canyonSun=i=>(evening(i)?v(.32,.395,.954):v(.29,.635,.962)).normalize();

// Patchy fair-weather cumulus, well above the rim on the far side of
// the canyon. The eight vapour plates are shared with the other skies.
export function banks(index){
 const random=rng(109+index*4473),list=[];
 for(const [angle,y,size] of [[-1.62,396,469],[-1.32,363,453],[-.875,430,295],
     [-.59,264,487],[-.23,352,301],[.046,291,575],[.32,286,437],[.84,348,512]]){
   for(let i=0;i<3;i++){
     const a=angle+random(-.192,.158),d=random(1152,1474);
     const p=v(sin(a)*d,y+random(-67,58),-cos(a)*d);
     list.push([p,size*random(.557,1.081),random(.09,.38),random.int(0,7)]);
   }
 }
 return list.sort((a,b)=>b[0].lengthSq()-a[0].lengthSq());
}

// Use the same veiling colour on the far rim and at the base of the sky.
// A second, shallower layer of cool air pools in the tributary canyons.
export const canyonFog=`
 if(biome==41.&&high<.999){
   float depth=max(d-10.,0.);
   float gorge=1.-smoothstep(-21.,115.,p.y);
   float tail=smoothstep(625.,1630.,d);
   float afternoon=smoothstep(.08,.32,night);
   float wash=1.-exp(-depth*mix(.00108,.00117,afternoon)*(.75+.395*gorge));
   float warm=pow(max(0.,dot(vEye/max(d,.01),sunDir)),5.);
   vec3 veil=mix(haze,horizon,.13+.32*warm+.19*tail);
   veil+=mix(vec3(-.072,-.054,.004),vec3(-.041,-.082,.026),afternoon)*gorge;
   float k=1.-smoothstep(.15,.963,high);
   amount=mix(amount,mix(wash,1.,tail),k);
   fog=mix(fog,veil,k);
 }
`;
export const canyonSky=`
 vec3 desertAir(vec3 ray){
   float late=smoothstep(.08,.32,night);
   float mid=smoothstep(.005,.363,ray.y);
   vec3 air=mix(mix(haze,horizon,.45+.43*late),sky,mid);
   air=mix(air,zenith,smoothstep(.275,.926,ray.y));
   float glare=max(0.,dot(ray,sunDir));
   air+=sun*(.16*pow(glare,5.)+.19*pow(glare,53.)+.66*pow(glare,876.));
   vec2 plane=ray.xz/(.085+max(-.06,ray.y));
   vec2 uv=plane*vec2(.092,.049)+vec2(.00043*now,.96);
   vec4 a=texture2D(grain,uv);
   vec4 b=texture2D(grain,uv*2.95+.132*a.ar);
   vec4 c=texture2D(grain,uv*vec2(6.,13.)+.129*b.ra);
   float wisps=smoothstep(.49,.73,.56*a.r+.29*b.a+.15*c.r);
   float sunlit=smoothstep(.25,.72,.38*a.g+.32*b.r+.3*c.a);
   vec3 wisp=mix(cloudLow,cloudHigh,.49+.44*sunlit);
   air=mix(air,wisp,wisps*(.49+.14*late)*smoothstep(.025,.21,ray.y));
   return mix(air,vec3(1.,.993,.89),smoothstep(.99988,.999935,glare));
 }
`;

// The locomotive and moving wildlife share the reflected warmth of the
// gorge, with cool sky fill in the shadow of each cutting.
export const canyonLight=`
 if(biome==41.&&high<.99){
   float late=smoothstep(.08,.32,night);
   vec3 fill=ambient*(.74+.17*n.y)+vec3(.138,.055,.023)*(1.-n.y);
   vec3 key=direct*(nl*.83+.16*smoothstep(-.082,.21,raw))*visibility;
   vec3 paint=base*(fill+key);
   paint+=gloss*(.185*sky*smoothstep(.02,.81,refl.y)+.11*back);
   paint+=gloss*direct*(.155*pow(spec,12.)+.8*pow(spec,84.))*visibility;
   paint+=back*mix(vec3(.051,.042,.041),vec3(.107,.066,.035),late);
   paint=mix(paint,base*1.21+.074*sun,glow);
   color=mix(color,paint,1.-smoothstep(.09,.85,high));
 }
`;

import {dropX,dropZ,splash} from './line.js';

// The distant laboratory is deliberately well outside the focal plane.
// Soft columns of light and translucent disks stay on the optical axis as
// the train changes direction. All specimens closer to the eye are meshes.
export const stageSky=`
 vec3 labSky(vec3 d){
   vec3 c=mix(haze,sky,smoothstep(-.05,.41,d.y));
   c=mix(c,zenith,smoothstep(.31,.82,d.y));
   c*=.57+.48*smoothstep(-.32,.1,d.y);
   vec2 q=vec2(atan(d.x,-d.z),asin(clamp(d.y,-1.,1.)));
   vec4 soft=texture2D(grain,q*vec2(.43,.063));
   c+=mix(vec3(.012,.067,.12),vec3(.097,.012,.119),culture.z)*soft.a;
   float window=exp(-4.*abs(d.y-.24));
   c+=horizon*.29*window;
   // Fluorescent work lights and the soft reflections in bottles.
   for(int j=0;j<3;j++){
     float k=float(j);
     vec2 st=q*(2. + 3.*k)+vec2(.35*k,2.143*k)-.00093*eye.zy;
     vec2 cell=floor(st);
     vec4 h=texture2D(grain,(cell+34.*k+.5)/256.);
     vec2 f=fract(st)-.5+(h.ra-.5)*.5;
     float r=length(f);
     float sz=.059+.157*h.a;
     float iris=(1.-smoothstep(sz*.48,sz*1.29,r))+.31*exp(-29.*abs(r-.868*sz));
     c+=mix(foam,shallows,h.g)*iris*(.025+.232*h.a)*smoothstep(.38,.8,h.b)*(.33+window);
   }
   vec2 lamp=abs(q-vec2(-.731,.473));
   c+=sun*.29*(1.-smoothstep(.045,.199,lamp.y))*(1.-smoothstep(.366,.526,lamp.x));
   return c;
 }
`;

export const dishFog=`
 if(biome==40.&&high<.999){
   float span=max(0.,d-15.);
   float inside=1.-smoothstep(21.,50.,eye.y);
   float attenuation=mix(.0026,.0098,inside);
   float loss=1.-exp(-span*(attenuation+.000012*span));
   vec3 mist=mix(haze,sky,.47*smoothstep(-13.,45.,p.y));
   mist+=horizon*.17*smoothstep(40.,170.,d);
   amount=mix(loss,amount,high);
   fog=mix(mist,fog,high);
 }
`;

export const dishLight=`
 if(biome==40.&&high<.99){
   vec3 fill=mix(vec3(.08,.57,.72),vec3(.46,.19,.86),culture.z);
   float bounce=.7+.3*sin(.139*P.x+P.z*.1+culture.x);
   vec3 rim=back*(sun*.16+.19*fill);
   vec3 gleam=gloss*(.76*fill+.38*sun)*pow(max(0.,refl.y),8.);
   color+=(base*fill*(.18-.15*n.y)*bounce+rim+gleam)*(1.-glow)*(1.-high);
 }
`;

// A wave travels forward over the slide. Cells in different rows
// answer in sequence, even if the visitor scrubs back to this instant.
export const optics=`
 float flashAt(vec3 p){
   float t=culture.w;
   float apart=length(vec2(p.x-eye.x,eye.z-p.z-12.+18.*t));
   float x=apart-48.*t;
   float hail=smoothstep(0.,.29,t)*(1.-smoothstep(1.96,3.12,t))*exp(-.0042*x*x);
   float u=culture.x-${splash};
   float q=length(p.xz-vec2(${dropX}.,${dropZ}.))-u*53.;
   float impact=smoothstep(.0,.34,u)*(1.-smoothstep(1.31,2.96,u))*exp(-.0059*q*q);
   return max(hail,impact*.72);
 }
 float aperture(vec3 p){
   float d=distance(eye,p);
   return (1.-smoothstep(156.,279.,d))*(1.-high)*(1.-stratus);
 }
 vec3 attenuate(vec3 c,vec3 p){
   float d=max(0.,distance(eye,p)-15.);
   float k=1.-smoothstep(16.,57.,eye.y);
   float depth=exp(-d*(.0022+.0065*k+.000014*d));
   return mix(haze,c,depth);
 }
`;

// The colour of a chamber is carried past the windows of the train.
export const engineLight=`
 if(biome==35.&&high<.999){
   float z=-P.z;
   float zone=.5+.5*cos(z*.031-.21+3.14159*dynamo.z);
   vec3 rim=mix(vec3(.89,.217,.516),vec3(.084,.882,1.),zone);
   float band=pow(.5+.5*cos(z*.393+.04*P.x),4.);
   float wake=1.-smoothstep(0.,31.,abs(dynamo.y+8.-z));
   float lamp=.5+.5*cos(.196*z-.72);
   vec3 ambientLight=mix(vec3(.49,.473,.643),vec3(.345,.569,.714),zone);
   vec3 reflected=rim*(.064+.194*max(0.,n.y)+.28*band);
   vec3 key=vec3(1.,.727,.411)*(.243+.602*nl)*(.526+.474*visibility);
   float fill=max(0.,dot(n,normalize(vec3(-.684,.23,.94))));
   vec3 sheen=.107*rim*pow(abs(refl.y),6.)+.184*rim*pow(abs(refl.x),12.);
   sheen+=vec3(1.,.786,.497)*(.267*pow(spec,6.)+1.193*pow(spec,51.));
   float tube=pow(sat(.86*abs(refl.x)+.51*abs(refl.y)),19.);
   sheen+=rim*tube*.366*(band+.42);
   vec3 light=ambientLight*(.87+.26*n.y)+reflected+key+fill*vec3(.23,.172,.174);
   light+=vec3(.233,.177,.113)*lamp+rim*(dynamo.w+.16)*wake*.268;
   vec3 pigment=base*light+gloss*sheen+rim*back*.106;
   vec3 fire=base*(1.23+.21*band+.097*lamp)+.081*base.brg;
   float wall=smoothstep(13.,15.,abs(P.x))*smoothstep(-18.,-3.,z)*(1.-smoothstep(414.,433.,z));
   float quiet=max(wall,.584*smoothstep(16.,19.,P.y));
   pigment*=1.-.392*quiet;
   fire*=1.-.221*quiet;
   color=mix(color,mix(pigment,fire,glow),1.-smoothstep(.21,1.,high));
 }
`;
export const engineFog=`
 if(biome==35.&&high<.999){
   float inside=smoothstep(-43.,-9.,-eye.z)*(1.-smoothstep(391.,446.,-eye.z));
   float z=-p.z;
   vec3 air=mix(vec3(.169,.081,.287),vec3(.021,.177,.244),.5+.5*cos(.031*z+3.14159*dynamo.z));
   air=mix(air,vec3(.081,.048,.157),smoothstep(30.,131.,d));
   float len=max(0.,d-12.);
   float a=1.-exp(-len*(.005+.000081*len)*mix(.565,1.,inside));
   float k=1.-smoothstep(.23,1.,high);
   amount=mix(amount,mix(a,1.,smoothstep(113.,171.,d)),k);
   fog=mix(fog,mix(mix(haze,sky,.47*smoothstep(0.,60.,p.y)),air,inside),k);
 }
`;
export const engineSky=`
 vec3 engineSky(vec3 d){
   vec3 c=mix(zenith,horizon,1.-smoothstep(.018,.76,abs(d.y)));
   vec2 tc=d.xz/(.33+abs(d.y));
   vec4 m=texture2D(grain,tc*.121+vec2(.003*now,.1));
   vec4 m2=texture2D(grain,tc*.28+m.r*.372);
   float rays=pow(sat(.5+.5*sin(d.x*42.+d.z*26.+9.*m.b)),7.);
   float band=abs(d.y-.154*sin(d.x*1.5+1.)-.216*m.r);
   c=mix(c,sky,.419*m2.g);
   c+=mix(vec3(.77,.185,.116),vec3(.013,.762,.91),.52+.458*d.x)*m2.r*(1.-smoothstep(.0,.346,band))*(.51+.356*rays);
   return c;
 }
`;

// Glass is built as a single outward-facing surface. A separate draw
// keeps the passengers and the far wall of the car opaque behind it.
// Ink carries the tint and the depth of colour at normal incidence.
export const glassV=`
 varying vec3 local;
 attribute vec4 ink;
 varying vec4 enamel;
 varying vec3 P,N;
 void main(){
   vec4 p=vec4(position,1.);
   local=position;
   vec3 n=normal;
   #ifdef USE_INSTANCING
     p=instanceMatrix*p;
     mat3 m=mat3(instanceMatrix);
     n=m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])));
   #endif
   P=(modelMatrix*p).xyz;
   N=normalize(mat3(modelMatrix)*n);
   enamel=ink;
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`;

export const glassF=`
 varying vec3 local;
 varying vec3 P,N;
 varying vec4 enamel;
 void main(){
   vec3 view=normalize(cameraPosition-P);
   vec3 n=normalize(N);
   float ndv=sat(dot(n,view));
   float rim=pow(1.-ndv,2.76);
   vec3 ref=reflect(-view,n);
   float sheen=pow(sat(dot(ref,lightDir)),104.);
   float band=ref.y+.272*ref.x+.064*cos(.134*P.z+ref.x*2.14);
   float bars=exp(-40.*abs(band-.431))+.28*exp(-64.*abs(band-.594));
   float lamps=pow(.5+.5*cos(.49*P.z+.52*P.x+18.36*ref.x),.4);
   float quay=exp(-14.*abs(ref.y+.37+.13*ref.x));
   float world=1.-smoothstep(.88,1.04,length(ref-orbDir)/max(.001,orbData.x));
   vec3 tint=enamel.rgb;
   vec3 col=mix(tint,vec3(.08,.139,.436),.32*smoothstep(-.4,.53,ref.y));
   col+=vec3(.47,.36,.18)*world;
   col+=vec3(.376,.712,.934)*rim+vec3(.59,.814,1.)*bars;
   col+=mix(vec3(.077,.686,.91),vec3(1.,.648,.267),lamps)*quay;
   col+=vec3(1.07,1.04,.964)*sheen;
   float alpha=max(.04,enamel.a*2.-1.)+.521*rim+.431*bars+.18*world+.212*quay+.66*sheen;
   // Negative finish selects the very thin, iridescent insect wing.
   if(enamel.a<.49){
     vec3 film=.5+.5*cos(.291*local.x+.473*local.z+ndv*9.1+vec3(0.,2.22,4.09));
     col=mix(tint*.677+film*.46,vec3(.971,.987,1.),.38*rim)+.321*bars+.541*sheen;
     alpha=.326+.433*rim+.144*bars+.277*sheen;
   }
   gl_FragColor=vec4(fogged(col,P),sat(alpha)*(1.-high));
 }
`;

// Light refracts across the far side of the aquarium. Writing this wall
// into the opaque pass leaves the shoals free to cross one another and
// prevents the lamps on the far quay from shining through the water.
export const depthsF=`
 varying vec3 local,P;
 void main(){
   vec3 p=local;
   float t=junction.x;
   float h=sat(.119*(p.y-3.21));
   vec3 col=mix(vec3(.037,.041,.209),vec3(.016,.414,.742),h);
   vec3 w=p*vec3(1.16,1.33,1.125);
   w+=.57*sin(w.zxy*1.1-t*.847)+.42*cos(w.yzx*1.45+t*.762);
   float r=sin(w.x+w.y)+sin(w.z-.42*w.y+.74*t)+.589*sin(1.64*w.y-w.z);
   float facet=exp(-5.97*abs(r));
   float shaft=.5+.5*cos(.742*p.x-1.107*p.z-.215*p.y+.32*t);
   col+=vec3(.02,.269,.313)*h*(.34+facet+shaft*shaft);
   col=mix(col,vec3(.112,.813,.91),.479*smoothstep(.6,1.,h));
   gl_FragColor=vec4(fogged(col,P),1.);
 }
`;

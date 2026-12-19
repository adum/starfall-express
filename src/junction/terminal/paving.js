// A faint contact shadow under moving feet keeps the bright reflections
// off the soles, including where the roof already shades the platform.
export const footV=`
 varying vec2 uvLocal;
 void main(){
   uvLocal=position.xz;
   vec4 p=vec4(position,1.);
   #ifdef USE_INSTANCING
     p=instanceMatrix*p;
   #endif
   gl_Position=projectionMatrix*viewMatrix*modelMatrix*p;
 }
`;
export const footF=`
 varying vec2 uvLocal;
 void main(){
   float r=dot(uvLocal,uvLocal);
   float a=.205*exp(-4.2*r)+.341*exp(-11.7*r);
   gl_FragColor=vec4(.033,.041,.101,a*(1.-smoothstep(.661,1.,r)));
 }
`;

export const deckV=`
 uniform mat4 reflectionMatrix,shadowMatrix;
 varying vec3 P,S;
 varying vec4 R;
 void main(){
   vec4 p=modelMatrix*vec4(position,1.);
   gl_Position=projectionMatrix*viewMatrix*p;
   P=p.xyz;S=(shadowMatrix*p).xyz;R=reflectionMatrix*p;
 }
`;

// Porcelain tiles in two sizes, separated by the darker inspection covers.
// The inlaid route changes colour at the transfer between the two bays.
export const deckF=`
 uniform sampler2D reflection;
 uniform float useMirror;
 varying vec3 P,S;
 varying vec4 R;
 float stripe(float pos,float width){
   float aa=max(.002,.618*fwidth(pos));
   return 1.-smoothstep(width-aa,width+aa,abs(pos));
 }
 vec3 deckMirror(float gloss,vec2 ripple){
   vec3 color=vec3(.211,.297,.508)+.12*sin(P.z*.307+P.x*.768);
   if(useMirror>.5){
     vec2 uv=R.xy/R.w;
     vec2 pix=vec2(.0039,.0082)*(1.2-gloss);
     uv=clamp(uv+ripple*pix*.48,.007,.993);
     vec3 image=texture2D(reflection,uv).rgb*.36;
     image+=texture2D(reflection,uv+pix*vec2(.31,.77)).rgb*.16;
     image+=texture2D(reflection,uv+pix*vec2(-.38,.73)).rgb*.16;
     image+=texture2D(reflection,uv+pix*vec2(.68,-.23)).rgb*.16;
     image+=texture2D(reflection,uv+pix*vec2(-.65,-.44)).rgb*.16;
     color=mix(color,image,smoothstep(1.8,3.,junction.x)*(1.-smoothstep(19.25,20.14,junction.x)));
   }
   return color;
 }
 void main(){
   float d=distance(P,eye);
   float detail=1.-smoothstep(15.,49.,d);
   vec3 e=normalize(eye-P);
   float fres=pow(1.-sat(e.y),3.13);
   float x=abs(P.x),z=-P.z;
   vec2 ends=abs(vec2(x-10.71,z-216.))-vec2(6.57,108.)+3.34;
   float outer=3.34-length(max(ends,0.))-min(max(ends.x,ends.y),.0);
   float pit=abs(x-10.71);
   vec2 uv=vec2(x/2.14,z/2.63);
   vec2 cell=abs(fract(uv)-.5);
   float edge=max(max(cell.x,cell.y),.535*(cell.x+cell.y));
   float width=.56*length(fwidth(uv));
   float gap=smoothstep(.488-width,.496+width,edge)*min(1.,.02/max(.0001,width));
   vec4 polish=texture2D(grain,vec2(x,z)*.413);
   vec4 stone=texture2D(grain,vec2(x,z)*.063+.033*polish.ra);
   float panel=.5+.5*cos(dot(floor(uv),vec2(.931,1.42)));
   vec3 tile=mix(vec3(.399,.481,.624),vec3(.601,.665,.756),.328+.227*panel+.27*stone.r);
   tile*=1.+detail*(.076*(polish.g-.5)-.321*gap+.064*stripe(edge-.479,.004)*min(1.,.028/max(.0001,width)));
   float seam=abs(fract(z/18.)-.5);
   float cover=stripe(pit,.639);
   float brass=stripe(pit-.652,.049);
   tile=mix(tile,vec3(.187,.249,.371),cover);
   tile=mix(tile,vec3(.997,.563,.174),brass);
   tile*=1.-.274*stripe(seam-.46,.0018);
   float shade=shadow(S,.754,P);
   vec3 color=tile*(vec3(.42,.519,.728)+shade*.582*direct);
   vec3 sheen=deckMirror(fres,polish.ga-.5);
   float gloss=(.248+.419*fres)*(.971+.062*stone.r-.48*cover);
   color=mix(color,sheen,gloss);
   vec3 track=P.x<0.?mix(vec3(.147,.914,1.),vec3(.772,.491,1.),step(172.,z)):
                    mix(vec3(1.,.344,.615),vec3(1.,.823,.235),step(259.,z));
   // Pairs of inset directional arrows, advancing in time with the beat.
   float pulse=fract((z+.75*(P.x>0.?-1.:1.)*pit)/4.5+.416667*junction.x);
   float chevron=(1.-smoothstep(.026,.041,abs(pulse-.5)))*stripe(pit,.4);
   float guide=chevron*.8+stripe(pit-.473,.043);
   color=mix(color,track,guide*(1.-smoothstep(34.,69.,d)));
   color+=track*.097*exp(-2.06*pit);
   // Tactile ceramic and a continuous bright safety stripe along both
   // edges. Soften small ridges long before they turn into moire.
   float hashMark=abs(fract((z-.68*outer)*1.66)-.5);
   float teeth=smoothstep(.142,.214,hashMark)*detail;
   vec3 curb=mix(vec3(.061,.103,.211),vec3(.384,.463,.616),.31*shade+.23);
   vec3 caution=mix(vec3(.994,.56,.072),vec3(.997,.881,.337),.47+.346*teeth);
   curb=mix(curb,caution,stripe(outer-.624,.172));
   curb=mix(curb,vec3(.537,.873,1.),stripe(outer-.184,.061));
   curb+=vec3(.036,.084,.095)*stripe(outer-.816,.024);
   color=mix(color,curb,1.-smoothstep(.91,.94,outer));
   color+=vec3(.141,.104,.034)*exp(-2.*abs(outer-1.));
   gl_FragColor=vec4(fogged(color,P),1.);
 }
`;

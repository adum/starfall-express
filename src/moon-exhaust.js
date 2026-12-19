// A strip through the centre of an exhaust column. Rotate it about the
// bell axis, so it still follows the vehicle when it banks on approach.
export const exhaustV=`
 varying vec2 plume;
 varying float seed;
 void main(){
   vec3 origin=modelMatrix[3].xyz;
   vec3 longitudinal=modelMatrix[1].xyz;
   vec3 lateral=normalize(cross(cameraPosition-origin,longitudinal));
   vec3 pt=origin+longitudinal*position.y+length(modelMatrix[0].xyz)*lateral*position.x;
   gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);
   seed=origin.x*.093;
   plume=vec2(uv.x*2.-1.,1.-uv.y);
 }
`;
export const exhaustF=`
 uniform sampler2D grain;
 uniform vec2 lunar;
 uniform float high;
 varying vec2 plume;
 varying float seed;
 void main(){
   float y=plume.y, t=lunar.x;
   vec2 st=vec2(plume.x*.329+seed,.389*y-1.44*t);
   vec4 noise=texture2D(grain,st);
   vec4 hot=texture2D(grain,st*vec2(2.34,1.47)+.174*noise.ar);
   float shear=noise.r*.47+noise.a*.26+hot.g*.27;
   float radius=abs(plume.x+(.063+y*.17)*(noise.a-.52));
   float cells=.946+.12*cos(31.2*y+.14*t);
   float edge=(.281+.274*smoothstep(.01,.53,y)+.45*(shear-.45))*cells;
   float x=radius/max(.13,edge);
   float core=.96*exp(-x*x*2.27)+.67*exp(-x*x*8.92);
   float mantle=.54*exp(-x*x*1.13);
   float lobe=(core+mantle)*(1.-smoothstep(.264,1.,y+.73*(.39-shear)));
   vec3 base=mix(vec3(.107,.37,1.18),vec3(.77,.208,.035),smoothstep(.11,.776,y));
   vec3 col=base*lobe+.52*exp(-5.28*radius)*vec3(.19,.43,.69);
   col+=vec3(1.,.863,.71)*lobe*lobe*(.875-.6*y);
   col*=1.-smoothstep(.732,1.,y);
   gl_FragColor=vec4(col,(1.-smoothstep(.76,1.,radius))*(1.-high));
 }
`;

import {atmosphere} from '../weather.js';


// Binding co-ordinates belong to the book, not the shelf. The same
// tooling wraps a leaning volume and turns through 90° on a flat pile.
export const bindingsV=`
 attribute vec4 ink;
 attribute vec3 tool;
 varying vec4 dye;
 varying vec3 P,foil,light;
 void main(){
   vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);
   P=p.xyz;
   dye=ink;
   foil=tool;
   float t=position.x*.247;
   float level=.79+.21*cos(position.y*.55)+.095*cos(t*4.);
   float shade=clamp(1.-abs(t)*.38,.58,1.);
   float lobe=.5+.5*dot(normalize((instanceMatrix*vec4(normal,0.)).xyz),vec3(.36,.66,.53));
   light=mix(vec3(.48,.33,.38),vec3(1.08,.91,.78),lobe)*level;
   light+=vec3(.38,.189,.025)*(1.-shade);
   gl_Position=projectionMatrix*viewMatrix*p;
 }
`;
export const bindingsF=`
 ${atmosphere}
 varying vec4 dye;
 varying vec3 P,foil,light;
 float lineAt(float p,float h,float aa){
   return 1.-smoothstep(h-aa,h+aa,abs(p));
 }
 void main(){
   vec2 q=foil.xy;
   float x=q.x*2.-1.,y=q.y;
   float style=foil.z;
   float emblem=fract(style*5.73);
   float v=fract(style*8.25);
   float edge=1.-x*x;
   float dy=clamp(fwidth(y)*.64,.006,.089);
   float dx=clamp(fwidth(x)*.44,.012,.56);
   float valid=1.-smoothstep(.32,.76,dx);
   float foot=min(y,1.-y);
   float raised=lineAt(foot-.081,.022,dy);
   raised+=lineAt(foot-.145,.009,dy)*step(.39,emblem);
   float label=lineAt(y-.643,.127,dy)*lineAt(x,.872,dx);
   float small=lineAt(abs(y-.653)-.096,.009,dy);
   float title=lineAt(abs(y-.662)-.029,.010,dy);
   title*=lineAt(x,.32+.352*emblem,dx);
   float seal=abs(x)*.053+abs(y-.345);
   float sigil=mix(lineAt(seal-.038,.011,dy),lineAt(x,.179,dx)*lineAt(y-.342,.08,dy),step(.5,v));
   float script=raised+label*(title+small*.83)+sigil*step(.32,emblem);
   vec3 leather=dye.rgb*(1.-.39*label*step(.21,v));
   vec3 color=mix(leather,vec3(.994,.793,.353),valid*sat(script)*(.84+.16*v));
   float rim=.413+.724*sqrt(max(0.,edge));
   float worn=exp(-16.*(x+.51)*(x+.51))*.138;
   color=color*rim+worn*vec3(.88,.63,.49);
   if(style<0.)color=style< -1.5?dye.rgb*.47:vec3(.88,.72,.483)*(.8+.2*edge);
   color*=.652+.348*smoothstep(-.016,.148,foot);
   float atlas=smoothstep(139.,170.,-P.z)*(1.-smoothstep(233.,260.,-P.z));
   color*=light*(1.+folio.w*vec3(-.166,.056,.274))+atlas*vec3(-.174,.04,.253)+.073*folio.y;
   gl_FragColor=vec4(fogged(color,P),1.);
 }
`;

// Glass is cut as a rosette of pointed petals, set with little pieces
// of coloured glass and a beaded outer border. Real mullions cast the
// heavy outlines. The lead between the small panes is drawn here.
export const roseV=`
 varying vec2 st;
 varying vec3 P;
 varying float seed;
 void main(){
   vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);
   P=p.xyz;st=position.xy;
   seed=instanceMatrix[3].z*.029+instanceMatrix[3].x*.047;
   gl_Position=projectionMatrix*viewMatrix*p;
 }
`;
export const roseF=`
 ${atmosphere}
 varying vec2 st;
 varying vec3 P;
 varying float seed;
 void main(){
   float a=atan(st.y,st.x);
   float r=length(st);
   vec2 p=vec2(r*cos(mod(a+.261799,.523599)-.261799)-.535,
               r*sin(mod(a+.261799,.523599)-.261799));
   float leaf=length(p*vec2(2.84,7.08));
   float scallop=.545+.08*cos(12.*a);
   float metric=min(abs(leaf-1.)*.113,abs(leaf-.76)*.142);
   metric=min(metric,abs(r-scallop));
   metric=min(metric,abs(r-.864));
   metric=min(metric,min(abs(r-.963),abs(r-.227)));
   metric=min(metric,abs(p.y)*step(1.,leaf)+.5*step(leaf,1.));
   vec3 hue=mix(vec3(.071,.313,.64),vec3(.062,.974,.99),.61+.39*sin(floor((a+.262)*1.91)*7.4+seed));
   vec3 warm=mix(vec3(1.,.216,.289),vec3(.979,.683,.236),.5+.5*cos(12.*a+seed));
   if(-P.z>235.&&-P.z<342.)hue=mix(hue,vec3(.484,1.,.329),.52);
   if(-P.z>59.&&-P.z<152.)hue=mix(hue,warm,.758);
   vec3 c=mix(hue,warm,step(leaf,.79)*step(r,scallop));
   if(leaf<1.&&leaf>.785)c=vec3(1.,.835,.421);
   if(r>.862)c=mix(hue,warm,.5+.5*cos(48.*a));
   if(r<.221)c=mix(warm,vec3(1.,.978,.679),smoothstep(.06,.2,.22-r));
   vec4 textureA=texture2D(grain,st*.235+seed);
   c=mix(c,c.bgr*.776+vec3(.034,.192,.168),folio.w*.828);
   c*=.887+.431*textureA.r+.184*textureA.g;
   c+=.276*(1.-r)+.106*folio.y;
   float aa=clamp(fwidth(r),.001,.053);
   c=mix(vec3(.13,.074,.141),c,smoothstep(.004-aa,.011+aa,metric));
   gl_FragColor=vec4(fogged(c,P),1.);
 }
`;

export const carpetV=`
 varying vec2 st;
 varying vec3 P,shadowUV;
 uniform mat4 shadowMatrix;
 void main(){
   vec4 p=modelMatrix*vec4(position,1.);
   P=p.xyz;st=uv;
   shadowUV=(shadowMatrix*p).xyz;
   gl_Position=projectionMatrix*viewMatrix*p;
 }
`;
export const carpetF=shadows=>`
 ${atmosphere}
 ${shadows}
 varying vec2 st;
 varying vec3 P,shadowUV;
 void main(){
   float s=st.y;
   float x=abs(st.x);
   float atlas=smoothstep(152.,165.,s)*(1.-smoothstep(238.,260.,s));
   vec2 tile=vec2(st.x*.781+s*.261,s*.52-st.x*.591);
   vec2 grid=abs(fract(tile)-.5);
   float gap=smoothstep(.473,.498,max(grid.x,grid.y));
   float cell=fract(dot(floor(tile),vec2(.5)));
   vec4 sampleA=texture2D(grain,st*vec2(.113,.037));
   vec3 c=mix(vec3(.317,.139,.128),vec3(.546,.267,.174),cell*1.22+.39*sampleA.r);
   c=mix(c,vec3(.12,.191,.274)+cell*.198,atlas);
   c*=1.-.495*gap;
   float shine=pow(1.-sat(normalize(eye-P).y),2.);
   c+=shine*sampleA.g*.175*vec3(1.,.683,.415);
   if(x<4.33){
     float u=abs(x-3.847);
     vec2 p=vec2(x-3.847,mod(s,.956)-.478);
     float edge=abs(p.x)+abs(p.y);
     float inlay=1.-smoothstep(.015,.048,abs(edge-.342));
     inlay+=1.-smoothstep(.028,.047,abs(u-.417));
     inlay+=1.-smoothstep(.013,.032,abs(u-.352));
     inlay+=1.-smoothstep(.027,.064,abs(edge-.103));
     inlay+=.47*(1.-smoothstep(.026,.059,abs(x-2.403-.079*cos(s*5.3))));
     float damask=.5+.5*cos(x*8.+sin(s*6.2))*sin(s*5.8);
     c=mix(vec3(.554,.054,.115),vec3(.074,.153,.405),atlas)*(.77+.196*damask+.275*sampleA.g);
     c=mix(c,vec3(.932,.601,.192),sat(inlay)*.91);
   }
   c*=.635+.365*smoothstep(2.13,3.09,x);
   c*=1.-.47*smoothstep(6.,18.,x);
   c*=.57+.43*shadow(shadowUV,.77,P);
   gl_FragColor=vec4(fogged(c,P),1.);
 }
`;

// The pinched glass of the sand timer has a thin
// rim and a pair of soft reflections from the skylight.
export const crystalV=`
 varying vec3 P,N;
 void main(){
   mat4 m=modelMatrix*instanceMatrix;
   vec4 p=m*vec4(position,1.);
   P=p.xyz;
   N=mat3(m)*normal;
   gl_Position=projectionMatrix*viewMatrix*p;
 }
`;
export const crystalF=`
 ${atmosphere}
 varying vec3 P,N;
 void main(){
   vec3 n=normalize(N),E=normalize(eye-P);
   float rim=pow(1.-abs(dot(n,E)),2.24);
   vec3 ref=reflect(-E,n);
   float window=pow(abs(dot(ref,normalize(vec3(.667,.477,.477)))),42.);
   window+=pow(abs(dot(ref,normalize(vec3(-.64,.42,.703)))),54.);
   vec3 rgb=vec3(.253,.683,.899)+.354*rim+window;
   gl_FragColor=vec4(fogged(rgb,P),.067+.533*rim+.523*window);
 }
`;

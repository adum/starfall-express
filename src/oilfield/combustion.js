// The flame envelope consists of a twisted core and several freely
// moving tongues. The same wind drives the dark plume above the flame.
const flow=`
 uniform float now,high;
 uniform vec4 oil;
 attribute vec4 packet;
 varying vec2 q;
 varying vec3 loc;
 varying vec3 paint;
 float surge(float seed,float t){
   return 1.+.079*sin(seed*7.+t*6.17)+.044*sin(seed+12.16*t)
     +.113*sin(seed*6.+t*2.77)+oil.y*.681;
 }
 float wind(float seed,float t){
   return .53+.107*sin(seed*3.81+t*1.34)+.066*sin(t*3.75+seed);
 }
`;
export const fireV=flow+`
 void main(){
   float a=uv.x*6.283185,h=uv.y;
   float H=packet.x,seed=packet.y,stream=packet.z;
   float outer=step(.1,stream);
   float t=oil.x;
   float pulse=surge(seed,t-.245*h);
   float flow=t*8.76-15.681*h;
   float phase=seed+stream*2.39996;
   float strand=.471+.443*(.5+.5*sin(phase+3.168*t));
   float y=h*mix(1.,strand,outer);
   // A small blue core expands downstream of the tip. Outer jets
   // shed eddies that continue along the wind even as they cool.
   float curl=flow*.863+seed*5.41;
   float r=.039+.145*sin(3.14159*pow(h,.85));
   r*=(1.-smoothstep(.524,1.,h))*(1.-.624*outer);
   r*=.91+.188*sin(a*3.+curl)+.21*sin(2.*a+phase+flow*.615)+.104*sin(5.*a+phase+1.13*flow);
   float angle=phase+.817*h+.542*sin(flow*.482+seed);
   float reach=outer*y*(.337+.129*sin(curl*.713+phase));
   float lean=packet.w*wind(seed,t-.28*h);
   vec2 dx=vec2(lean*y*y+.056*y,-.134*y*y);
   dx+=vec2(.078*sin(flow*.446+seed)+.021*sin(curl+phase),.067*cos(curl*.376))*y;
   dx+=reach*vec2(cos(angle),sin(angle))+r*vec2(cos(a),sin(a));
   vec3 p=position+H*vec3(dx.x*(.42+.58*pulse),y*pulse,dx.y);
   loc=p;
   q=vec2(uv.x,h);
   paint=vec3(seed,stream,y);
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }
`;
export const fireF=`
 uniform sampler2D grain;
 uniform float now,high;
 uniform vec4 oil;
 uniform vec3 haze;
 varying vec2 q;
 varying vec3 loc,paint;
 void main(){
   float a=q.x*6.283185,h=q.y;
   // Advect flecks through the core slightly faster than the envelope.
   vec2 st=vec2(.098*cos(a)+.054*sin(a),.397*h-.413*oil.x+.078*sin(a))+paint.x+.72*paint.y;
   vec4 eddy=texture2D(grain,.44*st);
   vec4 n=texture2D(grain,st+.125*eddy.ar);
   vec4 m=texture2D(grain,st*2.682+.117*n.ra);
   float w=.534*n.a+.284*m.g+.182*eddy.r;
   float outside=step(.1,paint.y);
   float charred=.125*outside;
   float soot=.091*sin(a*3.+oil.x*2.)+.608*h+.344*paint.z+.971*(w-.513)+charred;
   float tear=smoothstep(.37,.93,h)*.159*(m.a-.29);
   if(soot+tear>.929)discard;
   vec3 c=mix(vec3(1.,1.,.915),vec3(1.,.816,.039),smoothstep(.145,.49,soot));
   c=mix(c,vec3(1.,.32,.01),smoothstep(.41,.688,soot));
   c=mix(c,vec3(.831,.077,.014),smoothstep(.601,.949,soot));
   c=mix(vec3(.205,.594,1.),c,smoothstep(.0,.146,h+.122*(w-.51)));
   float d=length(loc-cameraPosition);
   float air=.624*smoothstep(53.,409.,d);
   gl_FragColor=vec4(mix(c,haze,air),1.);
 }
`;

export const smokeV=flow+`
 void main(){
   float seed=packet.y,sz=packet.x,seq=packet.z;
   float speed=.246+.021*sin(seed*4.11);
   float t=fract(seq+speed*oil.x+seed);
   float w=sin(51.43*seq+seed*1.246);
   float u=cos(22.71*seq+seed*5.121);
   float k=.287+.932*t;
   float launch=oil.x-t/speed-.166;
   float beat=surge(seed,launch);
   float y=.56*beat+.062*w+2.373*t-.226*t*t;
   float x=(.34*wind(seed,launch)+.051)*(.422+.578*beat);
   vec3 p=position+sz*vec3((x+1.82*t+1.12*t*t+w*k*.27)*packet.w,
      y+sin(t*15.+seed)*t*.107,-.07-.81*t+u*k*.348);
   vec4 pt=viewMatrix*vec4(p,1.);
   float a=2.*w+t*1.4,s=sin(a),c=cos(a);
   pt.xy+=mat2(c,s,-s,c)*uv*sz*k*(.98+.226*u);
   float alpha=smoothstep(.003,.134,t)*(1.-smoothstep(.387,1.,t));
   q=uv;loc=p;
   paint=vec3(t,seq,alpha);
   gl_Position=projectionMatrix*pt;
 }
`;
export const smokeF=`
 uniform sampler2D grain;
 uniform vec3 haze;
 uniform float now,high;
 varying vec2 q;
 varying vec3 loc,paint;
 void main(){
   float t=paint.x;
   vec2 uv=q*.128+vec2(.68*paint.y,.867*paint.y-.012*now);
   vec4 n=texture2D(grain,uv);
   vec4 m=texture2D(grain,uv*2.327+n.rg*.061);
   float f=n.a*.643+m.r*.251+m.g*.106;
   float edge=length(q)+.749*(f-.494);
   float a=(1.-smoothstep(.286,.956,edge))*paint.z;
   float d=length(loc-cameraPosition);
   vec3 dark=mix(vec3(.146,.101,.131),vec3(.473,.302,.325),t);
   vec3 c=dark*(.644+.65*f)+vec3(.142,.078,.031)*(.51-.47*q.x+.49*q.y);
   c+=vec3(.729,.153,.009)*pow(1.-t,16.);
   c=mix(c,haze,.751*smoothstep(41.,338.,d));
   gl_FragColor=vec4(c,a*.371*(1.-smoothstep(195.,407.,d))*(1.-smoothstep(.45,.95,high)));
 }
`;

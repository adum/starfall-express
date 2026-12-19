// Each end of a service looks into its own landscape. The aperture
// occludes the parts of a car that have yet to arrive (or already left).
// Projecting the eye vector into its local frame gives the view parallax.
export const gateV=`
 attribute vec4 ink;
 varying vec3 P,ray,paint;
 varying vec2 hole;
 varying float route;
 void main(){
   hole=position.xy;
   route=floor(ink.w*255.+.5)-128.;
   paint=ink.rgb;
   P=(modelMatrix*vec4(position,1.)).xyz;
   ray=(P-cameraPosition)*mat3(modelMatrix);
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`;

export const gateF=`
 varying vec3 P,ray,paint;
 varying vec2 hole;
 varying float route;
 uniform vec3 flow;
 float disc(vec2 delta,float r){
   float d=length(delta);
   float aa=max(.002,fwidth(d)*.67);
   return 1.-smoothstep(r-aa,r+aa,d);
 }
 float slope(vec2 p,float f){
   vec4 a=texture2D(grain,vec2(p.x*.146,f*.37));
   vec4 b=texture2D(grain,vec2(p.x*.633,f*.19));
   return (a.g-.37)*.618+(b.a-.54)*.332+(a.r-.481)*.573;
 }
 // Paired rows of floating fungal caps or amber gas bladders.
 float forest(vec2 p,float seed){
   vec2 cell=floor(p*vec2(3.54,.0));
   float h=texture2D(grain,cell*.017+seed).r;
   vec2 q=vec2(fract(p.x*3.54)-.5,p.y+.619-.622*h);
   float stem=1.-smoothstep(.031,.081,abs(q.x-.044*sin(p.y*11.8)));
   float canopy=disc(q*vec2(.94,3.71),.489);
   return max(stem*step(q.y,0.),canopy);
 }
 vec3 windowView(vec2 p,float id){
   float tide=1.-step(1.5,id),vespa=step(1.5,id)-step(2.5,id);
   float bloom=step(2.5,id)-step(3.5,id),cliff=step(3.5,id)-step(4.5,id);
   float kite=step(5.5,id);
   float dawn=kite*step(.01,route);
   vec3 top=mix(vec3(.17,.091,.537),paint*.546,tide);
   top=mix(top,vec3(.072,.469,.84),kite-dawn);
   vec3 low=mix(paint+vec3(.07,.09,.01),vec3(1.,.541,.188),vespa+dawn);
   low=mix(low,vec3(.592,.918,1.),kite-dawn);
   low=mix(low,vec3(.981,.408,.834),bloom);
   vec4 w=texture2D(grain,p*vec2(.174,.371)+.23+vec2(.008*now,0.));
   vec4 clouds=texture2D(grain,p*vec2(.273,.698)+.147*w.ar);
   float wisps=.477*w.r+.76*clouds.a+.14*clouds.g;
   vec3 col=mix(low,top,smoothstep(-.064,1.2,p.y+.173*wisps));
   col+=max(.0,wisps-.593)*vec3(.761,.67,.41);
   vec2 light=p-vec2(.219*sign(route),.237);
   float halo=exp(-3.67*length(light));
   col=mix(col,vec3(1.,.988,.713),.871*disc(light,.293)+.36*halo);
   col+=vec3(.994,.62,.17)*.49*halo;
   if(cliff>.5)col=mix(col,vec3(.555,.986,1.),.813*disc(p+vec2(.284,-.33),.127));
   float base=.12+slope(p,1.07+id)*.591;
   float valley=-.39+.327*abs(p.x);
   if(cliff>.5){
     // Upright crystal spires over the violet mountains.
     vec2 q=vec2(p.x*6.71,p.y);
     float h=texture2D(grain,vec2(.073*floor(q.x),.17)).g;
     valley+=1.1*h-.66*abs(fract(q.x)-.41);
   }else{
     valley+=slope(p*1.56,id+4.81)*.67;
   }
   float farSide=1.-smoothstep(-.034,.018,p.y+.047-base);
   float close=1.-smoothstep(-.031,.019,p.y+.052-valley);
   if(bloom+vespa>.5)close=max(close,forest(p,.273+id));
   if(tide>.5){
     float shafts=pow(.5+.5*cos(32.*p.x+3.11*p.y+7.*w.g+junction.x),5.);
     col+=vec3(.026,.462,.526)*(shafts*.52+.11)*(.7+p.y);
     for(int j=0;j<5;j++){
       float k=float(j);
       vec2 q=p-vec2(-.793+.356*k,.219*sin(k*3.914+now*.71));
       col=mix(col,vec3(.16,1.,1.),.778*disc(q,.071+.093*abs(cos(k))));
     }
   }
   col=mix(col,low*.731+top*.196,.826*farSide);
   col=mix(col,vec3(.093,.029,.192)+paint*.237,close*.91);
   if(kite>.5){
     float stream=abs(p.y+.171+.327*sin(2.47*p.x+.75));
     col+=vec3(.662,.532,.28)*exp(-15.*stream);
   }
   return col;
 }
 void main(){
   float id=abs(route),r=length(hole),t=junction.x;
   float opening=id>5.5?(route>.0?flow.x:flow.y):(id>1.5&&id<2.5?flow.z:0.);
   float a=atan(hole.y,hole.x);
   float roll=2.442*t+id;
   float delta=1.-r;
   float refraction=smoothstep(.443,.992,r)*.139;
   vec2 parallax=normalize(ray).xy;
   vec2 p=hole*(1.+refraction)+parallax*.322;
   p+=vec2(cos(a+.61),sin(a+.61))*opening*.119*sin(21.*delta-6.*t);
   vec3 color=windowView(p,id);
   if(id<5.5){
     // Beyond the throat the rails dwindle towards a second horizon.
     // Their near width and height meet the world-space running face.
     float suspended=step(1.5,id)-step(2.5,id);
     float lip=mix(id<1.5?-.354:-.299,.301,suspended);
     float width=mix(.184,.088,suspended);
     float horizon=-.043-.146*parallax.y;
     float progress=(hole.y-lip)/(horizon-lip);
     float k=sat(progress);
     float x=abs(hole.x+k*(.54*parallax.x-.13*sin(k*4.))-k*.077);
     float aa=max(.002,.74*fwidth(x));
     float near=(1.-k)*width;
     float bed=1.-smoothstep(near-aa,near+aa,x);
     float d=abs(x-near*.567);
     float rail=1.-smoothstep(.001,.014+aa,d);
     vec3 line=mix(vec3(.08,.076,.191),paint,.144+.779*rail);
     float fade=step(.0,progress)*(1.-smoothstep(.36,1.,k));
     color=mix(color,line,bed*fade);
   }
   // The threshold has a thin white core and two circulations of light.
   float spiral=cos(6.*a+19.*delta+roll);
   float eddy=cos(3.*a-25.*delta-roll);
   float falloff=exp(-9.31*abs(delta-.024));
   float rim=exp(-69.*abs(delta-.032))+.57*exp(-81.*abs(delta-.115));
   float dust=texture2D(grain,vec2(a*.816+delta*.812,delta-.814*t)).g;
   vec3 charge=mix(paint,vec3(1.),.213+.42*opening);
   color=mix(color,paint*.33,falloff*.512);
   color+=charge*(rim+.89*falloff*(.419+.55*dust+.253*spiral+.235*eddy));
   color+=charge*opening*(.273+.371*falloff+.194*spiral*falloff);
   gl_FragColor=vec4(fogged(color,P),1.);
 }
`;

import {T,v,place,lerp,cos,sin,clamp,max,round,blend} from './math.js';
import {Shape} from './shape.js';
import {atmosphere} from './weather.js';
import {material} from './render.js';
import {makeSigns} from './signs.js';

const facadeV=`
 attribute vec4 ink;
 attribute vec4 layoutInfo;
 varying vec3 P,N,dye;
 varying vec2 st;
 flat varying vec4 panel;
 void main(){
   P=position;N=normal;dye=ink.rgb;st=uv;panel=layoutInfo;
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`;
const facadeF=`
 ${atmosphere}
 uniform sampler2D posters;
 varying vec3 P,N,dye;
 varying vec2 st;
 flat varying vec4 panel;
 float hash21(vec2 p){
   vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
   q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
 }
 float band(float d,float r,float aa){return 1.-smoothstep(max(0.,r-aa),r+aa,d);}
 // The Civic Vision lens follows passing trains. The lids close independently
 // of the electronic roll bar moving down the sign.
 vec3 watch(vec3 col,vec2 uv){
   vec2 q=(uv-vec2(.5,.406))*vec2(1.55,1.23);
   float shut=smoothstep(.969,.999,cos(now*1.244+panel.w));
   float h=max(.0,1.-sq(q.x/.586))*(.254-.245*shut);
   float lid=abs(q.y)-h;
   float mask=1.-smoothstep(.0,.008,lid);
   if(abs(q.x)<.592){
     vec2 p=q-vec2(.177*sin(now*1.34+panel.w),.047*cos(now*.876));
     float r=length(p);
     vec3 sclera=vec3(.992,.16,.225)+.10*q.y;
     vec3 iris=vec3(.095,.018,.122);
     float ring=band(abs(r-.212),.009,.006)+band(abs(r-.147),.019,.008);
     iris+=ring*vec3(.09,1.,.91);
     iris+=vec3(.227,.929,.998)*band(r,.092,.008);
     iris+=vec3(1.)*band(length(p-vec2(.074,-.093)),.029,.006);
     iris+=vec3(.48,.048,.067)*band(abs(r-.179),.012,.006)*step(.38,fract(4.8*atan(p.x,p.y)+now*.36));
     col=mix(col,mix(iris,sclera,smoothstep(.238,.248,r)),mask);
     col+=vec3(1.,.7,.54)*exp(-abs(lid)*146.);
   }
   return col;
 }
 vec3 screen(vec2 uv,float id,float dist){
   if(id==7.)uv.x=fract(uv.x*1.29+now*.161+panel.w);
   float scan=fract(now*.36+.417*panel.w);
   float line=abs(uv.y-scan);
   float drift=exp(-line*44.);
   uv.x+=.003*drift*sin(uv.y*735.);
   vec2 slot=vec2(mod(id,4.),floor(id*.25));
   vec2 st=(slot+.008+clamp(uv,0.,1.)*.984)*.25;
   vec3 texel=texture2D(posters,st).rgb;
   if(id==0.)texel=watch(texel,uv);
   float scanlines=1.-smoothstep(.28,.7,fwidth(uv.y)*112.);
   float glitch=.5+.5*sin(61.*now+12.*panel.w);
   float pulse=1.-.32*glitch*smoothstep(.986,.997,cos(panel.w+1.33*now));
   texel*=pulse*(1.+.094*drift+.113*sin(uv.y*704.)*scanlines);
   texel+=.13*drift*dye;
   return texel*(1.06+.027*cos(7.*now+panel.w));
 }
 vec3 windows(vec2 uv,float style,float dist){
   vec2 id=floor(uv),p=fract(uv),d=abs(p-.5);
   vec2 aa=clamp(fwidth(uv)*.58,.001,1.2);
   float seed=panel.w;
   float floorId=hash21(vec2(id.y,seed));
   float colId=hash21(vec2(id.x,seed+1.));
   float cell=hash21(id+vec2(seed,3.*seed));
   float warm=hash21(floor(id*vec2(.35,.75))+seed);
   vec3 glass=vec3(.022,.037,.093)+dye*.025;
   glass*=.76+.49*floorId+.29*colId;
   float glassV=band(d.y,.303,aa.y);
   float glassH=band(d.x,.39,aa.x);
   float activeRoom=smoothstep(.63,.765,cell*.656+.25*floorId+.286*warm);
   float blinds=(.77+.23*smoothstep(.37,.401,fract(p.y*5.)))*(1.-smoothstep(.06,.18,aa.y));
   if(style<.5){
     glassV=band(d.y,.364,aa.y);
     glass+=vec3(.012,.036,.051)*glassH*glassV;
   }else if(style<1.5){
     glassH=band(d.x,.325,aa.x);
     glassV=band(abs(p.y-.38),.18,aa.y);
     glass+=vec3(.031,.016,.036)*band(d.y,.28,aa.y);
     glass*=.58+.46*smoothstep(.08,.61,p.y);
     activeRoom*=step(.2,colId);
   }else if(style<2.5){
     glassH=band(d.x,.455,aa.x);
     glassV=band(abs(p.y-.64),.136,aa.y);
     activeRoom=.37*activeRoom+.56*smoothstep(.52,.72,floorId);
     glass+=vec3(.02,.018,.028)*smoothstep(.2,.9,p.y);
   }else if(style<3.5){
     // Lift shafts, gratings and metal panels in the shadow of the next tier.
     glass+=.025*(.5+.5*sin(p.y*69.))*(1.-smoothstep(.01,.22,aa.y));
     glass*=.65+.46*cell;
     glassH=band(d.x,.26,aa.x);
     glassV=band(d.y,.068,aa.y);
     activeRoom=step(.825,cell)*.84;
   }else{
     glassV=band(d.y,.424,aa.y);
     glassH=band(d.x,.268,aa.x);
     activeRoom*=.86*step(.27,colId);
     glass*=.61+1.01*band(d.x,.356,aa.x);
   }
   float edge=band(.5-d.x,.009,aa.x)*.41+band(.5-d.y,.016,aa.y)*.37;
   glass*=1.-edge;
   vec3 glow=mix(dye,vec3(1.,.626,.27),smoothstep(.736,.91,warm));
   glow=mix(glow,vec3(.55,.832,1.),.38*floorId);
   vec3 light=glow*activeRoom*(.26+.41*cell*cell+.19*blinds);
   float building=smoothstep(0.,.51,min(st.x,1.-st.x));
   vec3 col=glass+light*glassV*glassH;
   col+=dye*.084*pow(1.-building,3.);
   col+=dye*.074*glassV*(.11+glassH)*activeRoom;
   float wetness=texture2D(grain,vec2((P.x+P.z)*.084,P.y*.0033+now*.014)).g;
   float viewEdge=pow(1.-sat(abs(dot(normalize(cameraPosition-P),N))),2.);
   col+=vec3(.012,.056,.099)*(.44+wetness)*(viewEdge+.28);
   return col;
 }
 void main(){
   if(mirrorPass>.5&&P.y<sea-.05)discard;
   float dist=length(cameraPosition-P);
   float style=panel.z;
   vec3 col;
   if(style>=10.){
     col=screen(st,style-10.,dist);
   }else{
     col=windows(st*panel.xy,style,dist);
     float low=exp(-abs(P.y+4.)*.078);
     float line=sin(.061*P.z-.016*P.x);
     col+=mix(vec3(.027,.119,.179),vec3(.155,.021,.088),.5+.5*line)*low;
     col*=mix(.84,1.18,abs(N.z));
   }
   gl_FragColor=vec4(fogged(col,P),1.);
 }
`;

export function cityMaterial(view){
 if(!view.cityFacade){
   const mat=material({...view.u,posters:{value:makeSigns(view.tile?192:view.preview?256:384)}},facadeV,facadeF);
   view.cityFacade=mat;
 }
 return view.cityFacade;
}

// Local XY coordinates on each face keep a coherent window grid even on
// octagonal office towers. All the faces in a block share one draw call.
export class Faces extends Shape{
 constructor(){super();this.uv=[];this.panels=[]}
 wall(a,b,h,color,style,nx,ny,seed){
   this.quad(a,b,place(b,0,h,0),place(a,0,h,0),color);
   this.uv.push(0,1,1,1,1,0,0,0);
   for(let j=0;j<4;j++)this.panels.push(nx,ny,style,seed);
 }
 side(p,w,h,angle,color,style,seed){
   const x=cos(angle)*w*.5,z=-sin(angle)*w*.5;
   const a=place(p,-x,-h*.5,-z),b=place(p,x,-h*.5,z);
   const m=1.46+.32*cos(seed),n=2.47+.34*sin(seed);
   this.wall(a,b,h,color,style,max(1,round(w/m)),max(1,round(h/n)),seed);
 }
 geometry(){
   let g=super.geometry();
   g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
   g.setAttribute('layoutInfo',new T.Float32BufferAttribute(this.panels,4));
   return g;
 }
}

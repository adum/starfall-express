import {T,v,cos,sin,clamp,mix,smooth,windowed} from '../math.js';
import {Prints,printMaterial} from '../illustrations.js';

export const midnight=`
 vec3 rooftopSky(vec3 d){
   vec2 uv=vec2(atan(d.x,-d.z)*.273,d.y*.549);
   float pools=texture2D(grain,uv*.637).r;
   float streak=texture2D(grain,uv*vec2(.48,2.25)+.067*pools).a;
   float spread=(pools-.497)*.104+(streak-.52)*.071;
   float y=d.y+spread;
   vec3 blue=mix(sky,zenith,smoothstep(.086,.61,y));
   vec3 dusk=mix(horizon,haze,smoothstep(-.092,.08,y));
   return mix(dusk,blue,smoothstep(-.029,.236,y))+vec3(.039,.036,.02)*(streak-.45);
 }
`;
const vert=`
 attribute vec3 dye;
 varying vec2 tex;
 varying vec3 tint;
 varying vec3 point;
 void main(){
   tex=uv;
   tint=dye;
   point=position;
   gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
 }
`;
const frag=`
 uniform sampler2D art,grain;
 uniform vec3 haze,horizon,sky,zenith;
 uniform float high;
 ${midnight}
 varying vec3 point,tint;
 varying vec2 tex;
 void main(){
   vec4 stroke=texture2D(art,tex);
   if(stroke.a<.36)discard;
   float d=length(point-cameraPosition);
   float y=point.y;
   vec3 ink=stroke.rgb/stroke.a;
   float brightness=abs(tint.x);
   vec3 paper=ink*brightness;
   float atmospheric=smoothstep(12.,212.,d);
   if(tint.x<0.)atmospheric=0.;
   vec3 air=mix(haze,horizon,.42*(1.-smoothstep(-9.,32.,y)));
   paper=mix(paper,air,.89*atmospheric);
   // Let the sky and the distant rooftops share the same wash of
   // colour. Dissolve into orbit after the city has faded to mist.
   vec3 ray=(point-cameraPosition)/d;
   float outer=tint.x<0.?0.:max(smoothstep(47.,93.,abs(point.x)),smoothstep(141.,221.,d));
   float fade=max(outer,smoothstep(.035,.78,high));
   if(fade>0.)paper=mix(paper,rooftopSky(ray),fade);
   if(high>.14){
     float screen=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
     if(screen<smoothstep(.14,.713,high))discard;
   }
   gl_FragColor=vec4(paper,1.);
 }
`;

// Use positive distance down the line when blocking the illustrations.
// The origin of a joint is given as a pair of fractions from its top left.
export class Stage extends Prints{
 constructor(atlas,land){
   super(atlas,printMaterial(atlas,land.view.u,vert,frag),land.atmos,2304);
   this.targets=[];this.land=land;
 }
 start(state){
   this.count=0;this.hits=0;
   this.state=state;
   this.wave=windowed(0,.274,1.32,2.74,state.wave);
   this.t=state.age;this.s=state.s;
 }
 mark(x,y,d,r){
   let target=this.targets[this.hits];
   if(!target){
     const node=new T.Object3D();
     this.land.atmos.add(node);target={node};this.targets.push(target);
   }
   target.node.position.set(x,y,-d);target.radius=r;this.hits++;
 }
 end(){
   this.finish();
   if(this.t<24.38)this.land.view.keeperTarget=this.targets.slice(0,this.hits);
 }
 card(key,x,y,d,w,h=w*this.frames[key].h/this.frames[key].w,a=0,value=1,px=.5,py=.5,flip=false){
   const u=cos(a),z=sin(a);
   const dx=u*w,dy=z*w,X=-z*h,Y=u*h;
   const ax=x-px*dx+py*X,ay=y-px*dy+py*Y;
   this.quad(key,v(ax,ay,-d),v(ax+dx,ay+dy,-d),v(ax+dx-X,ay+dy-Y,-d),v(ax-X,ay-Y,-d),value,flip?1:0,0,flip?0:1);
 }
 link(key,x,y,X,Y,d,width,light=1,extra=0){
   this.card(key,(x+X)*.5,(y+Y)*.5,d,width,Math.hypot(x-X,y-Y)+extra,Math.atan2(X-x,y-Y),light);
 }
 star(x,y,d,size,a,expression=0,light=1){
   const b=this.t*3.6+d+x*.19;
   this.card('star'+expression,x,y,d,size,size,a,light);
   if(size>1.09&&expression===0){
     const w=size*(.106+.133*Math.abs(sin(b)));
     this.card('glint',x+size*.479,y+size*.263,d-.04,w,w,-a,light);
   }
 }
}

export function heavens(stage){
 const {t,s,wave}=stage;
 const w=stage.land.view.camera.aspect;
 const offset=clamp(w*.52,.57,1);
 const x=(128-173*smooth(3.43,8.43,t)+111*smooth(9.01,13.34,t)-189*smooth(13.78,20.873,t))*offset;
 const y=119+11*sin(.26*t)+wave*4-74*smooth(-.491,-2.132,t);
 for(let i=0;i<178;i++){
   const u=sin(i*5.476)*824;
   const h=(.5+.5*sin(3.74*i))*373+45;
   const size=(1.91+2.05*(i%5))*(1+.3*sin(i+t*2.16));
   stage.card('glint',u,h,s+776,size,size,sin(i)*.41,-.97);
 }
 for(let i=0;i<4;i++){
   const a=i*1.57+t*.222;
   const u=167*sin(a),h=141+56*cos(a*3);
   const size=13+4*sin(t*1.73+i);
   stage.star(u,h,s+605,size,a,0,-.978);
 }
 stage.card(wave>.128?'awake':'moon',x,y,s+391,114,114,-.12+.091*sin(.461*t),-1);
 stage.mark(x,y,s+391,47);
 for(let i=0;i<13;i++){
   const depth=318-i*5;
   const u=258*cos(i*2.395)+t*1.97-18;
   const r=(depth+20)/411;
   const w=77+38*sin(7*i),h=11+63*(.5+.5*sin(2*i));
   const near=smooth(69*r+w*.632,39*r,Math.abs(u-x*r));
   const lower=mix(h,Math.min(h,(y-35)*r-w*.071),near);
   stage.card('cloud',u,lower,s+depth,w,w*.237,.017*cos(i),-.756-.132*sin(i*5.11),.5,.5,i%2);
 }
}

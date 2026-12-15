import {T,v,place,axisX,axisZ,PI,TAU,sin,cos,turn,max} from './math.js';
import {Shape} from './shape.js';
import {atmosphere} from './weather.js';
import {material} from './render.js';
import {W,iron,coal,teal,green,brass,gold,cream,copper,glass,red,oak,sides,lantern} from './wick-iron.js';

import {printSheet} from './foundry-type.js';
import sheet from './wick-type.webp';
export function enamel(view){
 view.canalType=0;
 return material({...view.u,enamelArt:{value:printSheet(sheet,view,'canalType')}},
 `varying vec3 P; varying vec2 st;
 void main(){
   vec4 p=modelMatrix*vec4(position,1.);P=p.xyz;st=uv;
   gl_Position=projectionMatrix*viewMatrix*p;
 }`,
 `${atmosphere}
 varying vec3 P;varying vec2 st;
 uniform sampler2D enamelArt;
 void main(){
   if(mirrorPass>.5&&P.y<sea)discard;
   vec3 ink=texture2D(enamelArt,st).rgb;
   float glint=.085*pow(sat(sin(P.y*.71+P.x*.18+.06*P.z+.04*eye.z)),11.);
   gl_FragColor=vec4(fogged(ink*vec3(1.154,1.077,.942)+glint*vec3(1.,.636,.249),P),1.);
 }`);
}
export function board(land,index,p,width,height=width/8,yaw=0,parent=land.ground){
 const surface=new T.PlaneGeometry(width,height),a=surface.attributes.uv;
 // The lettering is printed once, in two columns of eleven enamels.
 for(let j=0;j<a.count;j++){
   a.setX(j,.5*(a.getX(j)+(index>=11?1:0)));
   a.setY(j,1-(index%11+.02+.96*(1-a.getY(j)))/11);
 }
 const sign=new T.Mesh(surface,land.view.wickFX.enamel);
 sign.rotation.y=yaw;sign.position.copy(p);parent.add(sign);
 const b=new Shape(),w=max(.032,height*.072);
 b.block(v(0,0,-w*1.6),width+.134*height,height*1.143,w*2.75,green,.6);
 for(let s of sides){
   b.block(v(0,s*height*.528,-.27*w),width+.157*height,w,w*1.14,brass,.764);
   b.block(v(s*(.5*width+.04*height),0,-.27*w),w,height*1.087,w*1.14,brass,.752);
 }
 const frame=b.mesh(land.view.surface,parent);
 frame.position.copy(p);frame.rotation.y=yaw;
 return sign;
}
export function* timetables(land){
 for(let [j,d,y,w,h,pin] of [[0,-21.82,15.951,23.07,3.05,22.7],[1,105.997,14.821,16.914,2.282,22.44],[2,189.156,17.151,17.476,2.397,27.941],[3,286.19,15.496,17.523,2.422,22.583]]){
   board(land,j,W(0,y,d),w,h);
   const b=new Shape();
   for(let s of sides){
     let x=w*.372*s;
     b.rod(W(x,y+h*.371,d+.419),W(x,pin,d+2.04),.079,iron,7,.647);
     for(let t=.0;t<1.;t+=.167)b.orb(W(x,y+h*.371+t*(pin-y-h*.371),d+.419+1.622*t),.11,.139,.11,copper,7,4,.576);
     b.rod(W(w*.485*s,y,d+.274),W(w*.556*s,y,d+.274),.112,green,7,.57);
     lantern(land,W(w*.557*s,y+.956,d+.263),.947);
   }
   b.mesh(land.view.surface,land.ground);
   yield;
 }
}

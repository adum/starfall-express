import {T,v,place,dir,axisX,axisY,axisZ,PI,TAU,sin,cos,pow,smooth,windowed,tint,blend,abs,max,min,mix} from './math.js';
import {Shape} from './shape.js';
import {Block,black,panel,steel,silver,hot,gold,volt,mint,lilac,stop} from './blocks.js';
import {atmosphere} from './weather.js';
import {material} from './render.js';

const pearl=0x9cefff,opal=0x61bffe,navy=0x0e1041,ink=0x130c36,
  rose=0xff2a79,sapphire=0x2442c7,ice=0xd3ffff,pool=0x19efec;
const signs=[-1,1];
const projectedV=`
 attribute vec4 ink;
 varying vec4 dye;
 varying vec3 P,N,local;
 void main(){
   local=position;dye=ink;
   vec4 p=modelMatrix*vec4(position,1.);
   P=p.xyz;N=normalize(mat3(modelMatrix)*normal);
   gl_Position=projectionMatrix*viewMatrix*p;
 }
`;
const projectedF=`
 ${atmosphere}
 varying vec3 P,N,local;
 varying vec4 dye;
 void main(){
   vec3 n=normalize(N),V=normalize(cameraPosition-P);
   if(dot(n,V)<0.)n=-n;
   float rim=1.-sat(dot(V,n));
   float key=.44+.76*sat(dot(n,vec3(.401,.69,.61)));
   float light=sat(1.-dye.a*2.);
   vec3 c=dye.rgb*mix(key,1.18,light);
   c+=rim*rim*vec3(.12,.61,.92)*.61;
   c=mix(c,vec3(.156,.135,.78),.14*(1.-light));
   float scan=fract((P.y+.633*now)*4.831);
   float gaps=1.-smoothstep(.19,.41,fwidth(P.y)*4.8);
   float signal=fract(P.y*.059+.257*now);
   c+=vec3(.024,.172,.271)*exp(-signal*22.);
   float line=1.-smoothstep(.071,.256,scan);
   float drop=line*gaps;
   float a=mix(.906,.713,smoothstep(-1.,1.,-local.y))-.31*drop;
   c*=1.-.283*drop;
   gl_FragColor=vec4(fogged(c,P),a);
 }
`;
function head(){
 const b=new Shape();
 // Sections from the faceted chin to the crown.
 const outline=[
  [-.91,.136,.141,.354],[-.829,.326,.291,.212],[-.689,.46,.434,.106],[-.48,.59,.533,.056],
  [-.267,.673,.608,.032],[-.093,.725,.687,.004],[.145,.733,.684,.0],[.429,.713,.694,-.033],
  [.611,.621,.58,-.064],[.812,.42,.45,-.092],[.918,.132,.213,-.116]
 ];
 const section=([h,w,d,m])=>Array.from({length:24},(_,i)=>{
   const a=i*TAU/24;
   return v(w*sin(a),h,m+d*cos(a));
 });
 const rings=outline.map(section);
 for(let j=1;j<rings.length;j++)b.band(rings[j-1],rings[j],j<2?opal:pearl,.37);
 b.cap(rings[0],opal);b.cap(rings.at(-1),pearl);
 const nose=v(0,-.335,.816),tip=v(0,-.428,.63);
 for(let k of signs){
   const low=v(k*.11,-.35,.592),top=v(k*.043,.041,.691);
   b.tri(top,nose,low,k<0?0x52a6fb:0xa4faff,.53);
   b.tri(top,v(0,.039,.688),nose,pearl,.53);
   b.tri(nose,low,tip,sapphire,.54);
   b.tri(v(0,-.524,.623),v(k*.072,-.496,.618),v(k*.202,-.562,.541),0x9946b9);
   b.tri(v(0,-.524,.623),v(0,-.567,.649),v(k*.202,-.562,.541),0xff4291);
   b.tri(v(0,-.622,.594),v(k*.202,-.562,.541),v(0,-.571,.636),0x614aca);
 }
 // A smooth dark visor wraps around the upper face. Cyan eyes open
 // independently in front of the crystal, with an illuminated temple seam.
 for(let k of signs){
   const curve=(t,y)=>v(k*.769*sin(t),y,.734*cos(t));
   for(let j=0;j<15;j++){
     const a=1.61*j/15,d=1.61*(j+1)/15;
     let y=t=>-.175+.186*t*t;
     b.quad(curve(a,y(a)),curve(d,y(d)),curve(d,.196),curve(a,.196),ink,.87);
     b.bar(curve(a,y(a)),curve(d,y(d)),.017,.016,pool,-.66);
     if(j<9)b.bar(curve(a,.232),curve(d,.232),.023,.035,navy,.74);
   }
   for(let j=0;j<3;j++){
     const t=.31+.056*j;
     b.bar(v(k*(.415+.045*j),-.18,.573-.039*j),v(k*(.444+.029*j),-.368,.479-.023*j),.018,.014,j===2?rose:0x263c8b,-.41);
   }
   // Side shields break into translucent violet lamellae like a pageboy cut.
   for(let j=0;j<8;j++){
     const a=1.08+j*.276,u=sin(a),w=cos(a),x=k*u;
     const h=-.86+sin(3.94*a)*.12,angle=k*a;
     let A=v(x*.619,.652,w*.633-.036),B=v(x*.822,.215,w*.826-.063),C=v(x*.917,h,w*.917-.083);
     let edge=v(k*w*.141,0,-u*.141);
     b.bar(A,B,.282,.138,j%2?sapphire:navy,.43);
     b.quad(B.clone().sub(edge),B.clone().add(edge),C.clone().add(edge),C.clone().sub(edge),j%2?sapphire:navy,.62,null,0x773bcd);
     b.bar(C.clone().add(edge),C.clone().sub(edge),.039,.026,rose,-.74);
   }
   // Large intercom rings above the dangling fibres.
   const axle=x=>v(x*k,-.03,-.04);
   b.rod(axle(.683),axle(.927),.419,navy,20,.68);
   b.rod(axle(.947),axle(.968),.339,0x493bb1,20,.52);
   b.hoop(axle(.973),axisX,.32,.054,rose,24,6,-.97);
   b.hoop(axle(.998),axisX,.201,.02,ice,20,5,-.83);
   b.orb(axle(.995),.055,.135,.135,rose,12,6,-.88);
   for(let j=0;j<4;j++){
     const z=.139-.126*j;
     b.rod(v(.911*k,-.392,z),v(1.027*k,-1.525+.24*j,z),.016,j%2?pool:rose,5,-.7);
   }
 }
 b.orb(v(0,.416,-.123),.789,.588,.821,navy,22,10,.37,false);
 b.hoop(v(0,.603,-.1),axisY,.744,.054,sapphire,26,5,.67);
 b.hoop(v(0,.657,-.1),axisY,.75,.016,rose,26,5,-1);
 // Segmented crown and the city's circular seal.
 for(let j=-4;j<=4;j++){
   const a=j*.222;
   const p=v(.788*sin(a),.289,.782*cos(a)-.03);
   const q=v(.584*sin(a),.773,.586*cos(a)+.008);
   b.bar(p,q,.167,.128,j%2?sapphire:navy,.54);
 }
 b.rod(v(0,.462,.638),v(0,.462,.822),.155,navy,12,.73);
 b.hoop(v(0,.462,.829),axisZ,.138,.026,rose,18,5,-.957);
 b.orb(v(0,.462,.839),.072,.072,.033,ice,10,6,-.95);
 return b;
}
function halo(){
 let b=new Shape();
 const center=v(0,.246,-.72);
 b.hoop(center,axisZ,1.289,.024,rose,84,5,-.981);
 b.hoop(center,axisZ,1.377,.007,ice,84,4,-.841);
 for(let j=0;j<48;j++){
   let a=TAU*j/48;
   if(cos(a)<-.31)continue;
   const p=d=>place(center,sin(a)*d,cos(a)*d,0);
   b.bar(p(1.322),p(1.354+(j%4===0?.124:0.)),.02,.027,j%4?pool:rose,-.86,axisZ);
 }
 return b;
}
function iris(side){
 const b=new Shape();
 b.orb(v(0,0,0),.17,.057,.041,ice,14,7,-.979);
 b.rod(v(0,0,.034),v(0,0,.056),.053,0x1681ba,12,-.42);
 b.orb(v(0,0,.071),.028,.039,.012,navy,9,5,.473);
 b.bar(v(side*.096,.034,.01),v(side*.242,.073,-.018),.021,.029,pool,-.88);
 return b;
}
export function oracle(land){
 const {view,route}=land;
 const p=route.at(247);p.x-=16.22;p.y=8.069;
 const shell=new Block(land,true);
 const deck=place(p,0,-10.19,0);
 shell.b.block(place(deck,-6,-1,0),17,1.36,9.15,black,.54);
 shell.b.cyl(deck,6.237,1.46,panel,22,.48);
 shell.b.cyl(place(deck,0,.57,0),6.34,.269,rose,22,-.91);
 shell.b.cyl(place(deck,0,.943,0),5.64,.387,black,22,.35);
 shell.b.cyl(place(deck,0,1.166,0),4.427,.124,pool,22,-.84);
 shell.place();
 const mat=view.cityScreen??=material(view.u,projectedV,projectedF,{transparent:true,depthWrite:true,forceSinglePass:true});
 const put=(shape,group,order)=>{
   let m=shape.mesh(mat,group);
   m.renderOrder=order;return m;
 };
 const root=new T.Group();root.position.copy(p);root.scale.setScalar(5.411);
 land.atmos.add(root);
 const stand=new Shape();
 stand.cyl(v(0,-1.178,0),.317,1.04,sapphire,12,.74,.399);
 for(let j=0;j<5;j++)stand.hoop(v(0,-1.468+j*.128,0),axisY,.819-j*.111,.024,j%2?rose:pool,24,5,-.816);
 put(stand,root,16);
 const crown=put(halo(),root,16),face=put(head(),root,17);
 const pupils=signs.map(k=>{
   const m=put(iris(k),face,18);
   m.position.set(.326*k,.018,.683);m.rotation.y=k*.417;
   return m;
 });
 land.updaters.push(state=>{
   const {s,t,wave}=state;
   root.visible=s>60&&s<279;
   if(!root.visible)return;
   root.rotation.y=.097+1.46*smooth(181,259,s);
   const greet=windowed(.16,.68,1.64,2.24,wave);
   face.position.y=.044*sin(t*2.6);
   crown.position.y=.046*sin(t*2.6-.615);crown.rotation.z=.123*sin(t*.852);
   face.rotation.x=.118+.056*cos(t*2.14)+.116*greet*sin(wave*6.28);
   face.rotation.z=.045*sin(t*1.51)-.086*greet;
   const lid=smooth(.969,.9999,cos(t*1.747));
   pupils[0].scale.y=max(.047,1.-lid-greet);
   pupils[1].scale.y=max(.047,1.-lid);
 });
}

import {T,v,axisX,axisY,axisZ,dir,cross,lerp,place,turn,sin,cos,sqrt,TAU,PI,min,max,abs,floor,ceil,clamp,mix,smooth,windowed,rng,hash,tint,blend,mod} from './math.js';
import {Shape} from './shape.js';
import {order,plinth,rise,pier,ribStep,roofPoint,vaultAt,bay,edge,end,aisle,span,clockZ,overpass,world,loc,archAt,black,deep,iron,green,leaf,sea,gold,gilt,bronze,brass,copper,rust,red,wine,terra,brick,clay,sand,honey,cream,chalk,soot,stone,slate,navy,blue,sky,cyan,light,shine,lemon,fire} from './meridian-base.js';
import {atmosphere} from './weather.js';
import {material} from './render.js';
import {arch,girder,trainBow,ironPillar,wheelArch,endTruss} from './steel.js';

export function roofPaint(view){
 return material(view.u,`
 varying vec3 P;
 varying vec3 U;
 attribute vec3 pane;
 void main(){
   vec4 w=modelMatrix*vec4(position,1.);
   P=w.xyz;U=pane;
   gl_Position=projectionMatrix*viewMatrix*w;
 }
 `,`
 ${atmosphere}
 varying vec3 P;
 varying vec3 U;
 float seam(float a,float w){
   float aa=clamp(fwidth(a),.0004,.38)*.623;
   float d=abs(fract(a+.5)-.5);
   return 1.-smoothstep(w-aa,w+aa,d);
 }
 void main(){
   vec2 uv=U.xy;
   vec3 d=normalize(P-eye);
   float farField=smoothstep(131.,373.,distance(P,eye));
   float day=1.-smoothstep(.41,.9,night);
   float side=U.z;
   float a=dot(d,sunDir);
   float flare=pow(sat(a*.72+.28),9.);
   float cloud=texture2D(grain,P.xz*.0048+now*.00139).x;
   float stain=texture2D(grain,floor(uv)/256.).b;
   float mood=.16+.84*day;
   float height=smoothstep(48.,131.,P.y);
   vec3 blue=mix(vec3(.065,.209,.295),vec3(.568,.844,.885),day);
   vec3 ivory=mix(vec3(.36,.483,.564),vec3(1.11,1.034,.847),day);
   float shine=clamp((.314+.356*cloud+.46*flare-.153*d.x-.143*height),.0,1.);
   vec3 color=mix(blue,ivory,shine);
   color+=vec3(1.,.736,.361)*flare*(.45+.622*day);
   color*=.832+.224*stain+.123*cloud;
   color+=vec3(.29,.102,.033)*(.744+.256*stain)*pow(1.-height,3.)*(1.-day);
   float lead=seam(uv.x,.017)+seam(uv.y,.014);
   float joist=seam(uv.x/4.,.011)+seam(uv.y/6.,.01);
   float panel=abs(fract((uv.x+.001)/8.)-.5);
   float trim=smoothstep(.313,.388,panel);
   float lozenge=abs(fract(uv.y*.5)-.5)+.56*abs(fract(uv.x*.5)-.5);
   vec3 jewel=mix(vec3(.072,.443,.43),vec3(.99,.589,.152),smoothstep(.266,.285,lozenge));
   jewel=mix(jewel,vec3(.968,.338,.131),1.-smoothstep(.133,.153,lozenge));
   jewel=mix(jewel,vec3(.22,.569,.579),smoothstep(.333,.352,lozenge));
   float frill=1.-smoothstep(.014,.033,abs(lozenge-.302));
   jewel*=.875+.25*stain;
   jewel=mix(jewel,vec3(.161,.228,.201),frill);
   color=mix(color,jewel*(.592+.461*day)+flare*.32,trim*(.869-.238*farField));
   float helix=seam((uv.x+uv.y)*.5,.009)+seam((uv.x-uv.y)*.5,.009);
   color=mix(color,vec3(.165,.231,.225),sat(helix)*.242*(1.-farField));
   color=mix(color,vec3(.217,.274,.258),sat(lead)*.674*(1.-farField));
   color=mix(color,vec3(.124,.19,.179),sat(joist)*(.951-.437*farField));
   gl_FragColor=vec4(fogged(color,P),1.);
 }
 `);
}
function glazing(land){
 const g=new T.BufferGeometry(),pos=[],uv=[],idx=[];
 function pane(a,b,c,d,l,r,j,k,side){
   const n=pos.length/3;
   for(let p of [a,b,c,d])pos.push(p.x,p.y,p.z);
   uv.push(l,j,side,r,j,side,r,k,side,l,k,side);
   idx.push(n,n+1,n+2,n+2,n+3,n);
 }
 for(let s of [0,-1,1]){
   const n=s?24:64;
   const point=(i,z)=>{let a=PI*i/n;return roofPoint(s?v(s*(45+13.78*cos(a)),13.763+10.14*sin(a),-z):arch(a,.381,-z))};
   for(let i=0;i<n;i++)pane(point(i,edge),point(i+1,edge),point(i+1,end),point(i,end),i*2,(i+1)*2,0,216,abs(s));
   if(s){
     const x=s*58.62*order;
     pane(world(x,1,edge),world(x,rise,edge),world(x,rise,end),world(x,1,end),0,32,0,288,2);
   }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('pane',new T.Float32BufferAttribute(uv,3));g.setIndex(idx);
 const roof=new T.Mesh(g,land.view.stationFX.roof);
 roof.renderOrder=1;land.atmos.add(roof);
}

function aisleBow(){
 const b=new Shape();
 for(let i=0;i<14;i++){
   const A=a=>v(45+13.49*cos(PI*a/14),13.793+9.657*sin(PI*a/14));
   girder(b,A(i),A(i+1),.68,1.033,leaf,iron,axisZ,brass);
   if(i%2===0)b.bar(A(i),v(45+12*cos(PI*i/14),13.28),.109,.105,brass,.48);
 }
 endTruss(b,31.5,13.26,0,27,1.366,9,true);
 return b;
}
function stationWall(){
 let b=new Shape();
 b.block(v(0,7.21),2.326,15.74,1.35,brick);
 for(let i=0;i<9;i++)b.block(v(0,1.2+i*1.56),2.544,.261,1.68,sand);
 b.block(v(0,13.6),18,1.17,1.5,clay);
 b.block(v(0,1.82),18,4.79,1.68,terra);
 b.block(v(0,4.27),18,.45,1.91,honey);
 for(let i=0;i<3;i++){
   let x=6*i-6;
   b.block(v(x-3,8.299),1.2,9.17,1.24,brick);
   b.block(v(x,12.32),6,1.636,1.31,brick);
   wheelArch(b,x,9.714,0,2.448,.576,sand,10,2.266,1.305);
   for(let j=-1;j<=1;j++)b.block(v(x+1.168*j,7.29),.188,6.21,.527,iron);
   b.block(v(x,9.693),4.876,.257,.72,green);
   for(let k=-2;k<=2;k++)b.bar(v(x,9.68),v(x+2.25*sin(k*.48),9.722+2.154*cos(k*.48)),.15,.341,green);
   b.block(v(x-3,9.432),1.38,.533,1.39,cream);
   b.block(v(x,11.817),.623,.916,1.497,honey);
   b.block(v(x,2.136,.863),4.266,2.38,.134,brick);
 }
 return b;
}
function upperGallery(){
 const b=new Shape();
 endTruss(b,0,11.926,0,18,2.272,6);
 b.block(v(-.36,12.876,-9),.31,.322,18,brass,.48);
 b.block(v(-.33,10.816,-9),.379,.227,18,brass,.38);
 // Side braces curl above the parallel tracks.
 for(let j=0;j<2;j++){
   let x=0,y=6.27,z=0,sign=j?1:-1,z0=j?-18:0;
   const t=a=>v(x,y+4.44*sin(a),z0+sign*(4.714-4.714*cos(a)));
   for(let k=0;k<9;k++){
     const p=t(k*PI/18),q=t((k+1)*PI/18);
     b.bar(p,q,.421,.331,green,.311);
     if(k>2&&k<9)b.bar(p,v(0,10.816,z0),.145,.188,leaf,.39);
   }
 }
 return b;
}

function crown(coarse=false){
 const b=new Shape();
 if(coarse){
   b.cyl(v(0,2.291),.811,1.226,brass,8,.44,.239);
   b.cyl(v(0,1.014),.162,1.419,brass,6,.51);
   b.hoop(v(0,.098),axisY,2.359,.169,gold,16,4);
   for(let j=0;j<8;j++){
     const a=j*PI/4,u=cos(a)*2.326,r=sin(a)*2.326;
     b.bar(v(0,2.511),v(u,.15,r),.109,.099,bronze,.47);
     b.bar(v(),v(u,.147,r),.155,.145,brass,.45);
     b.cyl(v(u,.808,r),.273,.928,shine,5,-1,.246);
   }
   b.orb(v(0,-.36),.731,.851,.731,lemon,7,4,-.91);
   return b;
 }
 b.cyl(v(0,2.72),.389,.617,gold,10,.582,.209);
 b.cyl(v(0,2.184),.725,.609,green,12,.44,.375);
 b.cyl(v(0,1.786),.774,.238,brass,12,.57);
 b.cyl(v(0,1.014),.122,1.369,brass,8,.583,.192);
 b.hoop(v(0,.026),axisY,2.354,.139,brass,24,6);
 b.hoop(v(0,.28),axisY,2.32,.074,gold,24,5);
 b.hoop(v(0,1.814),axisY,1.159,.091,gold,16,5);
 for(let j=0;j<8;j++){
   let a=TAU*j/8,x=cos(a),z=sin(a);
   const pt=(r,y)=>v(r*x,y,r*z);
   b.rod(pt(.25,.275),pt(2.332,.14),.081,gold,5,.48,.103);
   b.rod(pt(.474,2.582),pt(2.319,.14),.047,bronze,4,.48);
   b.cyl(pt(2.325,.328),.126,.45,green,8,.614,.296);
   b.orb(pt(2.325,.816),.28,.46,.28,shine,8,4,-1);
   b.cyl(pt(2.325,1.299),.218,.178,brass,6,.57,.047);
   b.cyl(pt(2.325,-.292),.026,.435,gilt,5,.607,.103);
 }
 b.cyl(v(0,.255),.687,.502,green,12,.585,.238);
 b.orb(v(0,-.361),.72,.826,.72,lemon,12,6,-.871);
 b.cyl(v(0,-1.16),.133,.486,brass,8,.44,.469);
 b.orb(v(0,-1.473),.129,.176,.129,gold,6,4,.618);
 return b;
}
function ridge(){
 const b=new Shape();
 for(const s of [-1,1]){
   b.block(v(4.34*s,38.937,-9),.374,2.713,18,green,.47);
   b.block(v(4.46*s,39.553,-9),.666,.172,18,bronze,.47);
   b.bar(v(4.82*s,40.198,-9),v(0,41.64,-9),18,.425,leaf,.349);
   for(let j=0;j<6;j++)b.block(v(4.61*s,39,-.18-3*j),.277,2.41,.25,brass,.43);
 }
 b.block(v(0,41.644,-9),.619,.51,18,gold,.444);
 return b;
}
// A ring of planted columns stands on a high stone podium. The original
// platform colonnade below it supports only the mail gallery and steam mains.
function foundation(){
 const b=new Shape();
 b.block(v(0,7.193),10.88,16.928,10.88,brick);
 for(let s of [-1,1]){
   b.block(v(s*5.48,8.211),.219,10.747,7.211,terra);
   b.block(v(0,8.211,s*5.48),7.211,10.747,.219,terra);
   for(let t of [-1,1])b.block(v(s*4.451,7.927,t*4.451),2.927,14.398,2.927,sand);
 }
 for(let [y,x,h,c] of [[1.19,12.731,2.82,sand],[2.698,12.617,.423,cream],[12.757,12.16,.496,honey],[14.227,13.296,1.852,deep],[15.31,13.487,.312,gold],[15.672,13.408,.345,leaf]])b.block(v(0,y),x,h,x,c,.34);
 return b;
}
function upperPlate(){
 let b=new Shape();
 endTruss(b,0,56.179,0,ribStep,6.834,8);
 for(let s of [-1,1]){
   b.block(v(0,56.22+s*3.467,-18),3.417,.634,36,iron,.4);
   b.block(v(0,56.22+s*3.21,-18),3.513,.162,36,brass,.446);
 }
 for(let k=0;k<12;k++){
   b.block(v(0,52.434,-1.5-k*3),.88,.436,.442,shine,-.885);
   b.block(v(0,60.606,-1.5-k*3),.234,1.961,.181,leaf,.36);
 }
 b.block(v(0,61.525,-18),.358,.314,36,gold,.41);
 for(let k of [0,1]){
   const point=i=>v(0,42+10.69*sin(i*PI/20),-36*k-(1-2*k)*10.217*(1-cos(i*PI/20)));
   for(let j=0;j<10;j++){
     b.bar(point(j),point(j+1),1.327,1.409,green,.36,axisX);
     if(j>3)b.bar(v(0,52.819,-36*k),point(j),.348,.447,leaf,.427,axisX);
   }
 }
 return b;
}
function festoons(land,b,x,y,scale,d){
 const q=world(x,y,d);
 land.put('gaselier',crown,q,scale);
 land.put('far gaselier',()=>crown(true),q,scale);
 land.sconces(place(q,0,-.36*scale,0),light,7.878*scale,.91,.14);
 for(let j=0;j<8;j++)land.sconces(place(q,scale*2.34*cos(j*PI/4),scale*.798,scale*2.34*sin(j*PI/4)),light,scale*2.843,.568,.05);
 const top=vaultAt(x,.231),low=y+2.874*scale;
 b.rod(world(x,low,d),world(x,top,d),.092*scale,deep,6,.468);
 b.rod(world(x,low,d),world(x,low+4.2*scale,d),.133*scale,brass,6,.492,.046*scale);
 for(let h=low+7.2*scale;h<top-1.342;h+=21.278){
   b.cyl(world(x,h,d),.239*scale,1.6*scale,brass,6,.549,.128*scale);
   b.cyl(world(x,h+.851*scale,d),.228*scale,.213*scale,light,6,-.722);
 }
}
export function* trainShed(land){
 glazing(land);
 yield;
 const b=new Shape(),beam=v(order,order,2.345);
 for(let i=0;i<=24;i++){
   const d=edge+bay*i,foot=world(0,plinth,d);
   if(!(i%2)){
     land.put('iron rib',trainBow,foot,beam);
     land.put('distant rib',()=>trainBow(true),foot,beam);
   }
   if(i===0)yield;
   if(i<24)land.put('vent',ridge,foot,v(order,order,1));
   for(const side of [-1,1]){
     const a=side<0?PI:0;
     land.put('pillar',ironPillar,world(aisle*side,0,d));
     if(i<24){
       land.put('gallery',upperGallery,world(aisle*side,0,d));
       land.put('wall',stationWall,world(58.188*order*side,0,d+bay*.5),v(1,rise/13.779,order),-side*PI/2);
     }
     if(i%2)continue;
     land.put('sister rib',aisleBow,foot,beam,a);
     land.put('buttress',foundation,world(pier*side,0,d));
     land.put('great column',ironPillar,world(pier*side,plinth,d),order);
     if(i<24)land.put('top plate',upperPlate,world(pier*side,0,d));
     if(i>0&&i<24){
       if(i!==12&&i!==16)festoons(land,b,side*21.651,24.648,1.545,d);
       if(i%4===0)festoons(land,b,side*65.872,48.693,2.582,d);
     }
   }
   if(i%8===0)yield;
 }
 for(let j=1;j<32;j++){
   const a=PI*j/32,pt=h=>roofPoint(arch(a,h,-edge));
   b.bar(pt(.089),roofPoint(arch(a,.089,-end)),.678,.888,iron,.442);
   if(j%4===0)b.bar(pt(-.171),roofPoint(arch(a,-.171,-end)),.276,.347,brass,.511);
 }
 for(const s of [-1,1]){
   for(let i=1;i<10;i++)b.block(roofPoint(world(s*(45+13.49*cos(PI*i/10)),13.76+9.791*sin(PI*i/10),192)),.786,1.163,432,iron);
 }
 b.mesh(land.view.surface,land.ground);
 yield;
}

import {T,v,sin,cos,PI,place,mix} from './math.js';
import {material} from './render.js';
import {atmosphere} from './weather.js';
import {Shape} from './shape.js';
import {paint} from './stock.js';

const paneVert=`
 attribute vec4 ink;
 varying vec3 P,N;
 varying vec2 st;
 varying float visor;
 void main(){
   vec4 p=modelMatrix*vec4(position,1.);
   P=p.xyz;N=normalize(mat3(modelMatrix)*normal);
   st=ink.xy;
   visor=ink.z;
   gl_Position=projectionMatrix*viewMatrix*p;
 }
`;
const paneFrag=`
 ${atmosphere}
 varying vec3 P,N;
 varying vec2 st;
 varying float visor;
 uniform float contact,spread;
 float glintLine(float d,float width){
    float w=max(.001,fwidth(d)*.612);
    return 1.-smoothstep(width-w,width+w,abs(d));
 }
 void main(){
   vec3 V=normalize(cameraPosition-P),n=normalize(N);
   if(dot(n,V)<0.)n=-n;
   float rim=pow(1.-sat(dot(n,V)),2.64);
   vec3 r=reflect(-V,n);
   vec3 skyCol=gradientSky(r);
   vec3 ice=vec3(.48,.957,1.);
   // A wide horizon highlight with a softer streak either side of it.
   float refl=.067*st.y+r.y+.049*r.z-.071*r.x;
   float soft=exp(-12.*abs(refl-.48))+.32*exp(-11.*abs(refl+.42));
   float band=1.-smoothstep(.0,.054,abs(r.y+.047));
   float d=r.y+.09*r.x-.034*st.y+.046*st.x;
   float strip=glintLine(d-.65,.023)+glintLine(d-.718,.009)*1.38+.57*glintLine(d+.365,.015);
   float sh=st.x-st.y*.27+.2*r.x;
   float shine=(glintLine(sh-.59,.038)*.69+glintLine(sh-.675,.012))*.421;
   float h=pow(sat(dot(r,lightDir)),115.);
   float edge=min(min(st.x,st.y),min(1.-st.x,1.-st.y));
   float line=glintLine(edge-.026,.006)*(.24+.405*contact);
   float gasket=glintLine(min(st.x,1.-st.x)-.041,.007)*contact*.47;
   float joint=exp(-max(.0,edge)*28.);
   vec3 col=mix(vec3(.036,.512,.788),skyCol,.315*(1.-space));
   col=mix(col,ice,rim*.73+.127*contact);
   col+=ice*(gasket+.231*soft);
   col+=vec3(.65,.89,.97)*(.342*strip+shine+.55*h+.308*band+.51*line);
   col+=joint*vec3(.051,.21,.26)+ice*.115*contact;
   float alpha=.106+.474*rim+.124*band+.192*strip+.52*h+shine*.49+line*.492+.077*joint;
   alpha+=.071*contact+.032*visor+.098*soft+.196*gasket;
   if(biome==26.)col=mix(.24*col+.09*vec3(.54,.26,.19),col,high);
   if(biome==27.){
     vec2 uv=r.xz*.143+P.xz*.012+vec2(0.,solar.x*.015);
     float hot=texture2D(grain,uv).r;
     float loop=exp(-18.*abs(r.y+.117+.249*sin(4.2*r.x+3.1*hot+.14*solar.x)));
     vec3 gold=mix(vec3(.073,.031,.091),vec3(.846,.334,.061),smoothstep(-.61,.29,-r.y));
     gold+=vec3(1.,.799,.396)*(.34*strip+.45*rim+.29*loop+.29*band+.11*hot+.057*solar.y);
     vec3 ray=boilLight.xyz-P;
     float reflection=pow(sat(dot(r,normalize(ray))),8.);
     gold+=vec3(1.,.694,.251)*reflection*boilLight.w*3.1/(1.+.0015*dot(ray,ray));
     col=mix(col,gold,1.-high);
     alpha+=.081*(1.-high);
   }
   if(biome==12.&&high<.99){
     col+=cityShine(P,n,normalize(cameraPosition-P),.78,rim)*.733*(1.-high);
     vec2 bead=vec2(st.x*45.,st.y*27.);
     bead.y-=now*.91;
     vec2 pin=fract(bead)-.5;
     float wet=texture2D(grain,(floor(bead)+.5)/256.).b;
     float drops=(1.-smoothstep(.066,.146,length(pin)))*smoothstep(.52,.9,wet);
     col+=drops*vec3(.41,.73,.87);
     alpha+=drops*.196*(1.-high);
   }
   if(biome==13.&&high<.995){
     vec2 grid=st*vec2(1.12,2.7);
     vec4 lattice=texture2D(grain,grid*.237);
     float ice=(.02+.116*lattice.r+.051*lattice.g)*(.71+.3*winter.x);
     float frost=1.-smoothstep(.002,ice,edge);
     frost*=sat(1.-high*1.32)*(.62+.48*lattice.a);
     col=mix(col,vec3(.72,.909,.992)+.119*lattice.g,frost);
     alpha+=.525*frost;
   }
   if(coma.w>0.){
     vec3 ray=coma.xyz-P;
     float lamp=coma.w/(1.+.000071*dot(ray,ray));
     float fleck=pow(sat(dot(r,normalize(ray))),9.);
     float stream=dot(r,normalize(ray+vec3(79.,-17.,-61.)));
     float tail=pow(sat(stream),4.)*(.56+.37*sin(r.y*29.+passTime*6.));
     col+=lamp*(cold*(1.14*fleck+.32*rim)+hot*.84*tail);
     alpha+=lamp*(.234*fleck+.131*tail);
   }
   if(tunnel>0.){
     float ray=2.1*passTime+1.4*r.x+6.9*r.y+1.61*r.z+1.09*st.x;
     float lace=pow(.5+.5*cos(2.*ray),8.);
     vec3 glow=mix(cold,vec3(1.,.13,.733),.5+.5*sin(ray));
     glow=mix(glow,vec3(1.,.626,.19),smoothstep(899.,972.,phase));
     col=mix(col,glow*(.684+.63*lace)+.29*col,tunnel*.88);
     alpha+=tunnel*(.093+.296*lace)*(.52+.48*rim);
   }
   alpha*=(.449+.551*max(visor,spread))*(1.-.366*visor*contact);
   gl_FragColor=vec4(col,min(alpha,.857));
 }
`;
export function glazing(view,contact,spread){
 return material({...view.u,contact,spread},paneVert,paneFrag,{
   transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true
 });
}
// Surface coordinates travel with a piece of glass. Their dimensions never
// change, even when the windows are parked inside one another.
export function uv(u,w,face=0){
 return (Math.round(u*255)<<16)|(Math.round(w*255)<<8)|(face?255:0);
}
export function glassRoof(b,W,Y,H,base,length){
 const skin=[],norm=[];
 skin.push(v(-W,base),v(-W,H));norm.push(v(-1),v(-1));
 for(let i=1;i<24;i++){
   const a=PI*i/24;
   skin.push(v(-cos(a)*W,H+sin(a)*(Y-H)));
   norm.push(v(-cos(a)*(Y-H),sin(a)*W).normalize());
 }
 skin.push(v(W,H),v(W,base));norm.push(v(1),v(1));
 for(let i=0;i<skin.length;i++){
   const start=b.count,q=skin[i],n=norm[i];
   const f=i===0?0:i===skin.length-1?1:.26+.48*(i-1)/24;
   b.vert(place(q,0,0,-length),n,uv(0,f));
   b.vert(q,n,uv(1,f));
   if(i)b.idx.push(start-2,start-1,start,start,start-1,start+1);
 }
}
// Unmoving end windows close the pressure vessels beside each gangway.
// The two outermost ends of the train use the large folding screens instead.
export function transoms(kit,bay,plan){
 const g=new Shape();
 for(const front of [true,false]){
   if(!front&&bay.hatch)continue;
   const z=front?bay.head-.092:bay.end+.093;
   const w=front?bay.w:plan.outer,t=front?bay.crown:plan.top;
   const hip=front?bay.shoulder:plan.hip,base=bay.bottom-.016;
   if(!front){
     hoop(kit.fixed,w,t,hip,base,z,.069,.057,navy,.569);
     hoop(kit.fixed,w+.01,t+.01,hip+.01,base,z+.031,.039,.05,bronze,.655);
   }
   for(let i=0;i<=24;++i){
     const a=PI*i/24,x=-w*cos(a),y=hip+(t-hip)*sin(a),u=.5*(1-cos(a));
     const n=v(0,0,front?-1:1),d=g.vert(v(x,base,z),n,uv(u,0));
     g.vert(v(x,y,z),n,uv(u,1));
     if(i)g.idx.push(d-2,d-1,d,d,d-1,d+1);
   }
 }
 kit.glass.add(kit.root,g);
}
export const gap=.061;
export function panelPlan(bay){
 const {n,head,end,crown,shoulder,w}=bay;
 const overlap=.139, step=(end-head-overlap)/n;
 const length=step+overlap;
 return {n,head,end,length,step,park:.181,
   outer:w+(n-1)*gap,top:crown+(n-1)*gap,
   radius:crown-shoulder,hip:shoulder+(n-1)*gap};
}
// An extruded U channel. The lower shoulders take the carriage wheels and
// the two parallel seals in the arch overlap the following pane.
export function hoop(b,w,y,h,bottom,z,depth,t,c,finish=.52){
 let path=[v(-w,bottom,z),v(-w,h,z)],norm=[v(-1),v(-1)];
 for(let i=1;i<24;i++){
   let a=PI*i/24;
   path.push(v(-w*cos(a),h+(y-h)*sin(a),z));
   norm.push(v(-cos(a)*(y-h),w*sin(a)).normalize());
 }
 path.push(v(w,h,z),v(w,bottom,z));norm.push(v(1),v(1));
 let a=[],b0=[],d=[],e=[];
 for(let i=0;i<path.length;i++){
   let p=path[i],n=norm[i];
   a.push(place(p,0,0,-depth*.5).addScaledVector(n,-t*.5));
   b0.push(place(p,0,0,depth*.5).addScaledVector(n,-t*.5));
   d.push(place(p,0,0,depth*.5).addScaledVector(n,t*.5));
   e.push(place(p,0,0,-depth*.5).addScaledVector(n,t*.5));
 }
 b.band(a,b0,c,finish,false,norm,norm);
 b.band(d,e,c,finish,false,norm,norm);
 b.band(b0,d,c,finish,false); b.band(e,a,c,finish,false);
}
const {navy,ink,cherry,red,gold,sun,steel,bronze}=paint;
export function railBed(b,bay,plan){
 const {w,n,head,end,crown,shoulder,bottom:y}=bay;
 const {outer:W,length:L}=plan;
 const center=(head+end)/2,len=end-head;
 b.block(v(0,y-.12,center),W*2+.005,.204,len,navy,.45);
 for(let k of [-1,1]){
   b.block(v(k*(W-.19),y-.201,center),.463,.122,len-.036,cherry,.41);
   b.block(v(k*W,y-.211,center),.096,.054,len-.061,gold,.72);
   b.block(v(k*(W+.04),y-.043,center),.112,.145,len+.012,ink,.63);
   b.block(v(k*(W+.053),y+.015,center),.142,.051,len+.092,gold,.8);
   b.rod(v(k*(W+.024),y+.113,head-.037),v(k*(W+.024),y+.113,end+.077),.052,steel,8,.58);
   for(let i=0;i<6;i++){
     const z=mix(head+.131,end-.131,i/5);
     b.block(v(k*(W-.083),y-.086,z),.336,.31,.136,cherry,.52);
     b.rod(v(k*(W+.074),y-.088,z),v(k*(W+.118),y-.088,z),.082,gold,9,.62);
   }
 }
 hoop(b,w,crown,shoulder,y,head,.258,.104,navy);
 hoop(b,w+.012,crown+.012,shoulder+.012,y,head-.09,.078,.111,gold,.75);
 hoop(b,w+.023,crown+.023,shoulder+.023,y,head+.083,.064,.075,cherry,.63);
}
export function rib(b,bay,j,plan){
 const {n,bottom:y}=bay,{length:L,outer:W}=plan;
 const w=bay.w+gap*j,h=bay.shoulder+gap*j,t=bay.crown+gap*j;
 const end=j===n-1;
 // A dark flexible gasket on the underside contacts the preceding pane.
 // At the end of a stroke it sits just behind that pane's enamel rib.
 if(j>0)hoop(b,w-gap*.5,t-gap*.5,h-gap*.5,y+.082,-L+.046,.047,.067,0x234c57,.177);
 if(end){
   hoop(b,w,t,h,y,-.053,.209,.092,navy);
   hoop(b,w+.015,t+.015,h+.015,y,-.064,.086,.099,red,.51);
   hoop(b,w+.021,t+.021,h+.021,y,.036,.054,.118,gold,.76);
   hoop(b,w+.027,t+.027,h+.027,y,-.153,.04,.081,sun,.71);
 }else{
   hoop(b,w,t,h,y,-.023,.084,.041,navy,.61);
   hoop(b,w+.009,t+.009,h+.009,y,.003,.038,.039,gold,.71);
 }
 for(let side of [-1,1]){
   b.block(v(side*w,y+.086,-L*.5),.051,.189,L,navy,.48);
   b.block(v(side*w,y+.181,-L*.5),.054,.031,L,gold,.71);
   b.block(v(side*(W+w)*.5,y+.241,-.014),W-w+.112,.352,end?.265:.115,cherry,.49);
   b.rod(v(side*(W-.029),y+.166,-.061),v(side*(W+.119),y+.166,-.061),end?.151:.105,navy,12,.63);
   b.rod(v(side*(W+.118),y+.166,-.061),v(side*(W+.153),y+.166,-.061),end?.106:.074,gold,10,.8);
   if(end){
     b.block(v(side*(W+.012),h-.39,-.097),.126,.707,.249,navy,.37);
     b.block(v(side*(W+.069),h-.396,-.097),.062,.44,.152,bronze,.48);
     b.block(v(side*(W+.102),h-.395,-.097),.023,.34,.092,0x92e2f1,-.731);
   }
 }
}


import {T,v,axisX,axisZ,axisY,place,dir,lerp,turn,rng,tint,sin,cos,abs,PI,TAU,mix,smooth,min,max} from './math.js';
import {Shape} from './shape.js';
import {model,section,iron,marine,brass,glow,crimson,red,honey,bronze,chalk,black,paint,foil} from './wright.js';
import {material} from './render.js';
import {atmosphere} from './weather.js';

// Carp windsocks, fastened at the mouth. Travel and bend lag further
// behind the change in wind as you move from the tow line to the tail.
const kiteV=`
 uniform vec4 squall;
 attribute vec4 ink;
 varying vec3 P,N;
 varying vec4 hue;
 void main(){
   float x=position.x;
   float t=squall.x*7.661-modelMatrix[3].z;
   float h=smoothstep(.23,6.272,x);
   float lean=sin(t-2.19*x)+.367*cos(t*1.684-2.361*x);
   vec3 q=position;
   float wind=clamp(squall.z,.16,1.38);
   q.y+=h*(.233*lean+.356*sin(t*.762-1.181*x)+1.192*(wind-.82));
   q.z+=h*(.684*lean+.437*sin(t*1.241-1.288*x));
   q.x-=h*(.156*sin(t*.42-x*.911)+.71*(1.-wind));
   P=(modelMatrix*vec4(q,1.)).xyz;
   N=mat3(modelMatrix)*normal;hue=ink;
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`;
const kiteF=`
 #define STORM_SCREEN
 ${atmosphere}
 varying vec3 P,N;
 varying vec4 hue;
 void main(){
   vec3 n=normalize(N);
   vec3 color=hue.rgb*(.85+.34*n.y+.177*n.x);
   color+=hue.rgb*.321*gale.w;
   gl_FragColor=vec4(fogged(color,P),1.);
 }
`;
export const silk=u=>material(u,kiteV,kiteF);

function windsock(style){
 const b=new Shape(),c=style?crimson:marine,edge=style?red:0x29cdd7;
 const loop=(x,r)=>Array.from({length:12},(_,i)=>v(x,r*sin(-i*PI/6),r*cos(-i*PI/6)));
 let a=loop(.46,.444);
 for(let p of a)b.rod(v(),p,.012,chalk,4,.467);
 b.hoop(v(.47,0,0),axisX,.438,.046,brass,16,5,.772);
 for(let [x,r,col] of [[.569,.468,chalk],[.754,.472,edge],[1.726,.459,c],[1.854,.463,brass],
                         [2.19,.459,chalk],[2.911,.397,edge],[3.241,.359,chalk],[3.94,.314,edge],
                         [4.228,.316,chalk],[4.847,.289,c]]){
   let w=loop(x,r);b.band(a,w,col,.34);a=w;
 }
 for(let k of [-1,1]){
   let p=v(1.097,.064,.457*k);
   b.orb(p,.29,.29,.067,chalk,10,6,.528);
   b.orb(place(p,-.031,.017,.049*k),.211,.199,.067,black,10,6,.36);
   b.orb(place(p,-.081,.077,.111*k),.083,.075,.025,chalk,7,5,.5);
   b.tri(v(1.936,-.08,.316*k),v(2.267,.144,.366*k),v(2.932,-.274,.829*k),c,.46);
   b.quad(v(4.812,.258*k),v(4.812,0),v(5.532,0),v(6.714,.749*k),edge,.337);
   b.tri(v(5.761,.181*k),v(6.714,.749*k),v(6.312,.219*k),brass,.53);
 }
 return b;
}
function mast(){
 const b=new Shape();
 b.rod(v(0,-.69),v(0,5.352),.193,bronze,7,.733,.104);
 for(let j of [.5,.881,3.99,5.28])section(b,0,j,0,.111,.213,brass,8,.791);
 section(b,0,4.191,0,.68,.236,glow,8,-.968,.272);
 section(b,0,4.968,0,.267,.379,marine,8,.617,.107);
 b.orb(v(0,5.481),.149,.21,.149,foil,8,5,.812);
 return b;
}
function vane(land,p,scale,k){
 const g=land.model('stormSock'+k,()=>windsock(k));
 const flag=new T.Mesh(g,land.fx.silk);
 flag.position.copy(p);
 flag.scale.setScalar(scale);
 const q=land.route.atZ(p.z);
 flag.rotation.y=-.19;land.atmos.add(flag);
 land.updaters.push(({age:t,s})=>{
   flag.visible=q.s-s<172&&s-q.s<56;
   if(!flag.visible)return;
   flag.rotation.y=-.218+.111*sin(t*3.344+p.x)+.217*cos(2.032*t);
   flag.rotation.z=.068*sin(4.422*t+p.z)+.086*sin(1.294*t+p.x);
 });
}

export function* rigging(land){
 const islands=land.isles;
 const ranges=[[-28,20],[20,59],[59,106],[106,135],[135,186],[270,290],[290,342],[342,378],[378,442],[442,480],
               [-27,22],[22,99],[99,138],[138,176],[176,211],[211,251],[251,299],[299,352],[352,392],[392,432],[432,472],[472,512]];
 const posts=new Set();
 for(const site of islands){
   site.s=site.node?.s??site.s??Math.round(land.route.atZ(site.p.z).s);
   site.side=site.p.x<land.route.atZ(site.p.z).x?-1:1;
   if(site.type==='mill'&&!site.far){
     vane(land,place(site.p,0,15.854*min(1.782,.092*site.radius),0),.109*site.radius,site.s%2);
   }
 }
 const joins=[];
 for(let i=0;i<ranges.length;i++){
   const [start,end]=ranges[i],side=i<10?-1:1;
   const at=s=>islands.find(q=>q.s===s&&q.side===side);
   let A=at(start),B=at(end);
   if(!A||!B)continue;
   // Do not take cables across the line or across a separate rock.
   const D=B.p.clone().sub(A.p);D.y=0;D.normalize();
   let a=A.p.clone().addScaledVector(D,.796*A.radius);
   let b=B.p.clone().addScaledVector(D,-.813*B.radius);
   const distance=a.distanceTo(b);
   if(distance<8||distance>73)continue;
   let clear=true;
   for(let f=0;f<=1;f+=.092){
     const q=lerp(a,b,f);
     if(land.clear(q.x,q.z)<12.7||islands.some(j=>j!==A&&j!==B&&Math.hypot(q.x-j.p.x,q.z-j.p.z)<j.radius*.976))clear=false;
   }
   if(!clear)continue;
   for(let [q,island] of [[a,A],[b,B]]){
     model(land,'tether',mast,q,1,0,158,50);
     if(island.type==='town'&&!posts.has(island)){
       posts.add(island);
       vane(land,place(q,0,5.35,0),.84+.114*(i%3),1-i%2);
     }
   }
   a.y+=4.031;b.y+=4.029;
   const c=new Shape(),lit=[],count=2*Math.round(max(4,distance/5.314));
   const pos=(f,h=1)=>place(lerp(a,b,f),1.77*sin(f*PI),-.218*distance*h*f*(1-f)*4,0);
   for(let j=0;j<count;j++){
     let q=pos(j/count),next=pos((j+1)/count);
     c.rod(q,next,.054,black,5,.57,.058,false,false);
     if(!j)continue;
     if(j%2===0){
       let p=place(q,0,-.58,0);
       c.rod(q,p,.057,honey,4,.611);
       c.cyl(p,.242,.657,i%2?0xff7615:glow,7,-.943,.291);
       section(c,p.x,p.y+.329,p.z,.168,.345,bronze,6,.638,.17);
       section(c,p.x,p.y-.496,p.z,.163,.14,brass,6,.748,.271);
       lit.push(p);
     }else{
       const l=lerp(q,next,.43);
       c.tri(q,l,place(lerp(q,l,.5),.467,-1.036,.027),i%2?crimson:marine,.296);
     }
   }
   model(land,'cable'+i,()=>c,v(),1,0,192,0);
   joins.push({p:lerp(a,b,.5),lit});
   if(i%3===0)yield;
 }
 land.flurries.push(({age:t},lights)=>{
   let eye=land.view.u.eye.value;
   for(const {p,lit} of joins){
     let fade=smooth(109,41,eye.distanceTo(p));
     if(!fade)continue;
     for(let q of lit)lights.add(q,3.26,4.117,0xff760f,fade*(.827+.083*sin(t*2.731+q.z)),.286);
   }
 });
}

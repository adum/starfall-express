import {T,v,axisY,PI,TAU,clamp,smooth,windowed,min,max,sin,cos,dir,cross,place,mix,lerp,floor,rng,fract} from './math.js';
import {Shape} from './shape.js';
import {mount} from './wright.js';
import {atmosphere} from './weather.js';
import {material} from './render.js';
import {induction,localTime} from './dune-line.js';

const midnight=0x0b102e,voidBlue=0x142547,blue=0x1a4fb7,ocean=0x1092ab,opal=0x2ff6db,teal=0x00e8f7;
const gold=0xffa835,amber=0xfa6921,milk=0xfffeed,frost=0x93ffff,pink=0xef6bff;
const signs=[-1,1];
function line(b,path,w,c,f=.733){
 for(let j=1;j<path.length;j++)b.rod(path[j-1],path[j],w,c,5,f,w*.968,true,false);
}
// The tuning forks terminate in spirals that listen for coronal discharges.
function thorax(){
 const b=new Shape();
 b.orb(v(0,0,.04),.268,.27,.551,voidBlue,13,8,.72);
 for(let i=0;i<7;i++){
   const r=.221-.018*i,p=v(0,-.066-i*i*.006,.402+i*.139);
   b.orb(p,r,r*.86,.184,i%2?gold:midnight,8,5,.69);
   b.orb(place(p,0,r*.831,.016),.755*r,.33*r,.097,i%2?blue:opal,7,4,-.726);
 }
 b.orb(v(0,-.37,1.344),.164,.136,.278,opal,10,6,-.968);
 b.orb(v(0,.093,-.453),.316,.303,.337,midnight,12,8,.54);
 b.orb(v(0,.24,-.503),.182,.179,.208,gold,8,6,.632);
 for(let k of signs){
   const p=v(.226*k,.152,-.61);
   b.orb(p,.158,.184,.146,teal,9,6,-.77);
   b.orb(place(p,.033*k,.016,-.084),.117,.13,.1,midnight,9,5,.67);
   b.orb(place(p,.059*k,.075,-.151),.056,.056,.043,milk,6,4,-.99);
   const list=[place(p,0,.142,0),v(.339*k,.572,-.781),v(.525*k,.704,-.886)];
   for(let j=0;j<=19;j++){
     const a=j*.402,r=.204*(1-j*.034);
     list.push(v(k*(.52+sin(a)*r),.933-cos(a)*r,-.967-j*.0033));
   }
   line(b,list,.029,gold);
   b.orb(list.at(-1),.061,.068,.064,opal,7,5,-.943);
   for(let j=0;j<3;j++){
     const a=v(k*.18,-.096,.264*j-.267);
     line(b,[a,place(a,k*.229,-.271,.217*j-.085),place(a,k*.174,-.49,.203*j+.286)],.029,gold,.49);
   }
   let q=v(k*.059,.051,-.761);
   b.rod(q,place(q,.032*k,-.278,-.334),.047,gold,6,.575,.01);
 }
 b.orb(v(0,.211,-.027),.167,.112,.347,amber,8,6,.626);
 b.orb(v(0,.296,-.027),.091,.042,.269,milk,8,6,-.788);
 return b;
}

function wing(k){
 const b=new Shape();
 const at=(x,z,h=0)=>v(k*x,.081*x-.069*z+h,z);
 const jewel=(x,z,r)=>{
   for(const [radius,c,f,h] of [[1.216,gold,.281,.033],[1,midnight,.368,.043],[.702,blue,-.475,.057],[.42,opal,-.976,.07],[.218,milk,-.969,.085]]){
     for(let hand of signs)b.orb(at(x,z,hand*h),r*radius,.037*radius,r*radius,c,13,4,f);
   }
 };
 const panel=(pts,palette,C,R)=>{
   const foot=at(...C),outside=pts.map(p=>at(...p));
   for(let j=1;j<outside.length;j++){
     const a=outside[j-1],d=outside[j];
     let last=lerp(foot,a,.1),prev=lerp(foot,d,.1);
     b.tri(foot,last,prev,midnight);
     for(let m=0;m<5;m++){
       let s=[.368,.717,.821,.941,1][m];
       let q=lerp(foot,a,s),r=lerp(foot,d,s);
       const dye=palette[m][j%palette[m].length];
       b.quad(last,q,r,prev,dye,[.6,-.52,-.91,.362,-.558][m],axisY);
       last=q;prev=r;
     }
     if(j%2===1)line(b,[place(foot,0,.018,0),place(d,0,.019,0)],.018,midnight);
     if(j%2===0)b.orb(place(lerp(foot,a,.893),0,.018,0),.043,.032,.055,milk,5,4,-.791);
   }
   line(b,[foot,...outside,foot],.022,R,.712);
 };
 panel([[.109,-.617],[.504,-.884],[1.367,-1.169],[2.448,-1.344],[2.395,-.909],[2.305,-.42],[2.012,-.016],[1.603,.356],[1.261,.482],[.779,.299],[.176,.224]],
   [[midnight,voidBlue],[ocean,teal,opal,teal],[opal,frost],[midnight],[teal,blue]], [.184,-.081],gold);
 panel([[.542,.135],[1.224,.194],[1.847,.203],[1.79,.772],[1.517,1.063],[1.277,1.337],[1.29,1.722],[1.368,2.146],[.98,1.886],[.83,1.342],[.474,.986],[.19,.589]],
   [[midnight],[blue,ocean],[teal],[midnight],[opal,teal]], [.139,.178],gold);
 jewel(1.692,-.548,.229);jewel(1.123,.831,.162);
 line(b,[at(.162,-.241,.045),at(1.101,-.672,.045),at(2.414,-1.312,.045)],.043,voidBlue);
 return b;
}

const veilVert=`
 attribute vec4 ink;
 varying vec4 hue;
 varying vec3 P;
 varying vec2 q;
 void main(){
   vec4 a=modelMatrix*vec4(position,1.);
   P=a.xyz;q=position.xz;hue=ink;
   gl_Position=projectionMatrix*viewMatrix*a;
 }
`;
const veilFrag=`
 ${atmosphere}
 varying vec4 hue;
 varying vec3 P;
 varying vec2 q;
 void main(){
   vec3 c=hue.rgb;
   float fn=(hue.a*255.-128.)/127.;
   float glow=max(0.,-fn);
   float x=.5+.5*cos(4.11*length(q)+1.13*q.y-6.857*flux.x);
   float stun=smoothstep(13.89,14.1,flux.x)*(1.-smoothstep(14.932,15.271,flux.x));
   float power=1.-stun*(1.-ping.z);
   float flash=smoothstep(13.817,13.919,flux.x)*(1.-smoothstep(13.923,14.13,flux.x));
   vec3 film=.5+.5*cos(vec3(.614,2.074,4.012)+2.118*q.y+4.331*flux.x);
   vec3 color=c*(.689+power*glow*(.619+.421*x)+.436*max(.0,fn));
   color+=film*glow*power*(.35+.241*ping.z);
   color+=vec3(.406,.84,.939)*flash;
   color*=.466+.534*power;
   gl_FragColor=vec4(fogged(color,P),1.);
 }
`;
// At the edges of the groves, scores of little receivers tune in together.
// Their orbits tighten at high induction. Each row of a paired wing rotates
// about its own hinge, so even the smallest ones can fold in mid flight.
const swarmVert=`
 attribute vec4 ink;
 attribute vec4 cycle;
 uniform vec4 flux,ping;
 uniform vec3 eye,echoCenter;
 varying vec3 P,color;
 void main(){
   float t=flux.x;
   float u=mod(t+cycle.x,9.732);
   float gain=.118+.636*smoothstep(.44,1.512,u)*(1.-smoothstep(1.963,4.667,u))
     +.881*smoothstep(3.997,5.58,u)*(1.-smoothstep(7.692,9.725,u));
   float response=ping.z*(1.-smoothstep(18.,65.,length(position-eye)));
   float f=clamp(gain+response,0.,1.);
   float beat=t*cycle.z+cycle.w;
   float r=cycle.y*(3.777-3.327*f)+.753;
   float lockdown=smoothstep(13.9,14.254,t)*(1.-smoothstep(14.882,15.41,t));
   lockdown*=1.-smoothstep(15.,45.,length(position-echoCenter));
   lockdown*=1.-response;
   float h=.711+r*.391+.603*sin(beat*2.)-4.519*lockdown;
   float rot=.384+.753*sin(15.61*beat);
   float a=position.z+.931*beat;
   float b=a-.65*sin(2.*beat);
   float X=normal.x*cos(rot);
   float Y=normal.y+abs(normal.x)*sin(rot);
   P=position+vec3(cos(a)*r,h,sin(a)*r)
     +vec3(X*cos(b)+normal.z*sin(b),Y,-X*sin(b)+normal.z*cos(b));
   color=(ink.rgb*(.71+.64*f)+vec3(.268,.351,.147)*response)*(1.-.711*lockdown);
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`;
const swarmFrag=`
 ${atmosphere}
 varying vec3 P,color;
 void main(){gl_FragColor=vec4(fogged(color,P),1.);}
`;

export function radio(u){
 return {membrane:material(u,veilVert,veilFrag),swarm:material(u,swarmVert,swarmFrag)};
}

function flock(land){
 const b=new Shape(),cycle=[],r=rng(land.seed+90902),nectar=[];
 for(const tree of land.groves){
   if(!tree.veins.length)continue;
   for(let i=0;i<(land.view.tile?7:14);i++){
     const tip=r.pick(tree.tips),scale=r(.463,1.123);
     const p=place(tip.p,0,1.62*tip.size,0);
     const K=tree.birth,J=r(.913,1.587),speed=r(1.517,2.732),F=r(0,TAU);
     nectar.push({p,K,J,speed,F});
     const add=(x,y,z,c)=>{
       b.vert(p,v(x,y,z).multiplyScalar(scale),c);
       cycle.push(K,J,speed,F);
     };
     let m=b.count;
     add(-.132,0,0,midnight);add(.132,0,0,midnight);
     add(0,.019,-.46,gold);add(0,0,.541,opal);
     b.idx.push(m,m+1,m+2,m,m+1,m+3);
     for(let k of signs){
       let j=b.count;
       add(0,0,.044,voidBlue);add(.987*k,.041,-.548,frost);add(.821*k,0,.115,teal);
       add(.466*k,0,.852,opal);add(.186*k,0,.42,ocean);
       add(.632*k,.026,-.418,blue);add(.694*k,0,.282,midnight);add(.245*k,.019,-.337,voidBlue);
       b.idx.push(j,j+1,j+2,j,j+2,j+6,j,j+6,j+3,j,j+3,j+4,j+5,j+1,j+7,j,j+1,j+7);
       for(let l of [-1,1]){
         let o=b.count;
         add(k*.58,l*.055,-.261,gold);add(k*.821,l*.055,-.268,gold);add(k*.678,l*.067,-.041,midnight);
         b.idx.push(o,o+1,o+2);
       }
     }
   }
 }
 const mesh=b.mesh(land.fx.swarm,land.atmos);
 mesh.geometry.setAttribute('cycle',new T.Float32BufferAttribute(cycle,4));
 mesh.frustumCulled=false;
 // A short streamer is drawn between the stigma and the receiver at
 // closest approach. This uses the very same orbit as the wing shader.
 land.ambient.push(({age:t},lights)=>{
   const eye=land.view.camera.position;
   const {z:reply}=land.view.u.ping.value;
   for(let i=0;i<nectar.length;i++){
     const {p,K,J,speed,F}=nectar[i],d=p.distanceTo(eye);
     if(d>(land.view.tile?38:55))continue;
     const u=localTime(t,K),f=clamp(induction(u)+reply*(1-smooth(18,65,d)));
     const b=t*speed+F,clock=fract(.297*b),q=windowed(.035,.097,.211,.381,clock);
     if(f<.64||q<.019||t>13.77&&t<15.29)continue;
     const R=J*(3.777-3.327*f)+.753,a=p.z+.931*b;
     const B=place(p,R*cos(a),.711+R*.391+.603*sin(b*2),R*sin(a));
     let strength=q*smooth(.64,.935,f)*smooth(54,26,d);
     const bead=lerp(p,B,smooth(.055,.31,clock));
     land.ribbon.bolt(p,B,i*120+floor(t*19.3),.085,pink,.94*strength,.27,7);
     lights.add(bead,1.443,1.3,opal,1.17*strength,.37);
     lights.add(B,2.639,1.188,teal,.697*strength,.426);
   }
 });
}

function receiver(land){
 const {view}=land;
 const root=mount(land.ground);
 root.visible=false;
 const body=new T.Mesh(land.model('thorax',thorax),view.surface);
 root.add(body);
 const sails=signs.map(k=>{
   const m=new T.Mesh(land.model('luna'+k,()=>wing(k)),land.fx.membrane);
   root.add(m);return m;
 });
 return {root,body,sails,origin:v(),eyes:signs.map(()=>v())};
}
const ease=(a,b,t)=>{const k=clamp((t-a)/(b-a));return k*k*k*(10+k*(-15+6*k))};
export function path(points,t){
 let j=0;
 while(j<points.length-2&&points[j+1][0]<t)j++;
 const A=points[max(0,j-1)],B=points[j],C=points[j+1],D=points[min(points.length-1,j+2)];
 const dur=C[0]-B[0],u=clamp((t-B[0])/dur);
 return B.slice(1).map((b,i)=>{
   i+=1;
   const r=(C[i]-A[i])*dur/(C[0]-A[0]),s=(D[i]-B[i])*dur/(D[0]-B[0]);
   return mix(b,C[i],u*u*(3-2*u))+u*(1-u)*((1-u)*r-u*s);
 });
}

// The advance scout traces the frequency before it noses down to drink.
// The second pair cross the hunting ground together. When struck, their
// wings clamp shut and they drop, then catch the next carrier wave.
const visits=[
 {size:.873,tree:'orchard',motion:[
   [2.581,-13,20,48,-1.1],[3.863,-8.6,12,24,-.516],[4.679,-5.6,9.23,7,-.688],
   [5.522,-5.706,5.841,-.786,.187],[6.336,-4.739,4.849,-3.368,.759],
   [7.151,-6.401,6.76,.947,.063],[7.76,-4.669,8.944,6.893,-1.12],
   [8.742,.911,15.218,12.23,-1.41],[9.929,31,49,26,-2.289]
 ]},
 {size:.609,tree:'spire',motion:[
   [4.38,-22,17.812,35,.862],[5.51,-12.1,12.52,17,-.841],[6.471,-5.782,8.183,3.885,-1.43],
   [7.416,2.432,8.21,3.2,-1.34],[8.119,6.61,9.862,4.423,-.673],[9.694,6,22,57,.464]
 ]},
 {size:.939,hunted:true,tree:'nest',motion:[
   [10.161,-8.8,21,48,-.677],[11.442,-9.6,11.764,19,-.88],
   [12.68,-6.241,7.72,1,.134],[13.447,-5.419,5.972,-2.351,.463],
   [14.121,-6.248,6.74,-1.016,.125],[14.86,-6.768,6.519,-1.892,-.484],
   [15.562,-5.386,5.4,-1.613,.255],[16.469,-5.748,7.186,5.77,-.952],
   [17.19,-4.867,10.962,10.752,.387],[18.343,-19,31,48,1.686]
 ]},
 {size:.674,hunted:true,tree:'feast',motion:[
   [10.883,-24,21,56,-.932],[11.923,-14,12.911,25,-.578],[13.218,-7.651,9.116,4.573,-.541],
   [14.213,-5.712,7.513,5,-1.236],[15.023,-4.261,6.949,6.632,-.619],
   [15.97,-6.749,10.352,6.132,-.85],[16.731,-1.925,9.921,11.514,-.684],
   [18.193,21.432,29.07,39.61,-1.648]
 ]},
 {size:.79,tree:'signal',motion:[
   [18.891,-6.428,34,34,-.521],[19.776,-4.694,14.541,18.261,-.934],
   [20.49,-5.336,6.926,4.647,-.788],[21.243,-6.155,5.718,-1.864,-.136],
   [21.97,-4.653,8.82,1.232,-.924],[22.824,1.784,14.254,13.922,-1.201],
   [23.977,38.641,31.341,46.653,-1.807]
 ]}
];
export function* receivers(land){
 const {route,view,ribbon}=land,{ping}=view.u,eye=view.camera.position;
 const cast=[receiver(land),receiver(land)],beacon=view.u.remitter.value;
 // The brass compass on the observation car doubles as a transmitter.
 land.updateTrain=stock=>{
   const tail=stock.groups[0];
   beacon.set(0,1.854,4.967).applyQuaternion(tail.quaternion).add(tail.position);
 };
 flock(land);yield;
 land.moths=cast;
 land.updaters.push(({s,age:t,wave})=>{
   const hello=windowed(-.02,.216,.79,2.134,wave);
   const r=ping.value;
   r.y=max(0,wave*41);r.z=hello;
   const active=[];
   for(let c of cast)c.root.visible=false;
   let index=0;
   for(const item of visits){
     const {motion,size,hunted}=item;
     const span=windowed(motion[0][0],motion[0][0]+.62,motion.at(-1)[0]-.661,motion.at(-1)[0],t);
     if(span<.015)continue;
     const c=cast[index++],{root,sails}=c;
     const [X,Y,F,yaw]=path(motion,t);
     const n=index===1?1:-1;
     const beat=t*(size<.7?15.985:13.876)+2.921*n;
     const shock=hunted?windowed(13.886-.069*n,14.186-.069*n,14.886,15.398,t):0;
     const asleep=shock*(1-hello*.967);
     const drop=asleep*smooth(13.902,14.736,t);
     const x=X+.363*sin(3.914*t+n)-.16*drop+.424*hello;
     const y=Y+(.269*cos(4.866*t+n)+.169*sin(beat))*(1-asleep)-5.594*drop+hello*(.88+.577*sin(4.307*wave));
     const z=F+.33*cos(4.035*t+n)-.612*drop+hello*.624;
     const frame=route.frame(s),p=frame.xyz(x,y,z);
     root.visible=true;
     root.position.copy(p);
     const measure=span*size*(1+.042*sin(beat+1.46));
     const a=Math.atan2(-frame.f.x,-frame.f.z);
     const lift=.693+.152*sin(3.744*t+n)-1.42*asleep;
     const bank=.307*sin(3.31*t+n)+asleep*1.392+hello*.41*cos(9.836*wave);
     root.rotation.set(lift,a+yaw+.164*cos(4.235*t+n)-hello*.575,bank,'YXZ');
     root.scale.setScalar(measure);
     for(let j=0;j<2;j++){
       const k=signs[j];
       const flutter=.243+.681*sin(beat+.073*k)+hello*.17;
       const fold=mix(flutter,1.398,asleep);
       sails[j].rotation.set(-.137*cos(beat)*(1-asleep),k*.153*cos(beat),k*fold,'ZXY');
       c.eyes[j].set(k*.498,.924,-1.016).multiplyScalar(measure).applyQuaternion(root.quaternion).add(p);
     }
     c.origin.set(0,-.372,1.427).multiplyScalar(measure).applyQuaternion(root.quaternion).add(p);
     c.radiance=span*(1-asleep);c.k=n;c.size=measure;
     active.push({node:root,radius:size*1.617});
   }
   if(active.length)view.keeperTarget=active;
 });
 land.ambient.push(({age:t,wave},lights)=>{
   const hello=ping.value.z;
   for(const c of cast){
     if(!c.root.visible)continue;
     const k=c.radiance;
     const boost=.5+.5*sin(11.46*t+.321*c.k);
     lights.add(c.origin,1.327,1.491,opal,k*(.612+.232*boost),.155);
     for(let j=0;j<2;j++){
       const p=c.eyes[j];
       lights.add(p,.822,.819,teal,k*(.637+.363*boost),.213);
       if(boost>.873||hello>.05){
         const seed=floor(t*19.43);
         const q=place(p,(.319+.337*hello)*signs[j],.447*boost+.385*hello,.173);
         ribbon.bolt(p,q,seed+j,.049,opal,k*.92,.162,6);
       }
     }
     const p=c.root.position;
     const tick=fract(1.275*t+.143*c.k);
     if(tick<.779){
       const n=dir(p,eye),X=cross(axisY,n).normalize(),Y=cross(n,X);
       const f=lerp(c.eyes[0],c.eyes[1],.5);
       const amp=windowed(.0,.17,.321,.779,tick)*k*(.629+.4*hello);
       for(let j=0;j<2;j++)ribbon.ring(f,X,Y,(.651+1.365*tick+j*.286)*c.size,.069,teal,amp,.842,2.338,13);
     }
   }
   if(hello>0){
     const p=beacon;
     lights.add(p,2.129,1.588,opal,hello*.774,.428);
     for(let c of cast){
       if(!c.root.visible)continue;
       const u=clamp((wave-.068)/.636);
       const power=windowed(0,.22,.63,1,u);
       if(power<=.01)continue;
       const sample=k=>{
         const b=lerp(p,c.eyes[1],k);
         b.y+=sin(PI*k)*1.084;
         return b;
       };
       let q=sample(u);
       lights.add(q,1.113,1.017,opal,power*.981,.27);
       for(let j=1;j<9;j++){
         const B=sample(max(0,u-j*.034));
         ribbon.line(q,B,.102,j%2?teal:opal,power*(1-j*.102));
         q=B;
       }
     }
     const X=cross(axisY,dir(p,eye)).normalize();
     for(let j=0;j<3;j++){
       const f=clamp((wave-j*.204)/1.56);
       ribbon.ring(p,X,axisY,.426+f*5.876,.098,j%2?pink:opal,windowed(0,.085,.313,1,f)*.882,0,TAU,42);
     }
   }
 });
}

import {T,v,axisY,axisX,axisZ,sin,cos,TAU,PI,sqrt,abs,max,min,mix,clamp,smooth,lerp,place,turn,blend,tint,rng,hash,noise,fbm,cross,dir,floor,ceil,mod,windowed,atan2,exp} from './math.js';
import {Shape} from './shape.js';
import {curve} from './astronomy.js';
import {Soil,scatter} from './ground.js';
import {Cast,site,trail,signs,reply} from './wild.js';

const gum=0x144753,purple=0x652c75,ink=0x211237,mint=0x49f796,lime=0xc0ef3e,blush=0xff7183;
const morphs=[
 [0x247775,0x51e595,0xadff3e,0x5734dc,0xff54c9],
 [0x70196d,0xd53c7c,0xff9e21,0x015292,0x00ffff],
 [0x224274,0x4da1db,0x66fff3,0xe7363c,0xffcc21]
];
function blade(b,a,d,m,bow,w,c,e,finish=.22){
 const cross=dir(a,d).cross(m).normalize();
 let u,l,r;
 for(let i=0;i<=6;i++){
   const t=i/6,p=lerp(a,d,t).addScaledVector(m,bow*sin(PI*t));
   const width=w*(.016+sin(t*PI)**.67),left=p.clone().addScaledVector(cross,width),right=p.clone().addScaledVector(cross,-width);
   p.addScaledVector(m,.37*width);
   if(i){
     const c0=blend(c,e,(i-1)/6),c1=blend(c,e,t);
     b.quad(u,l,left,p,c0,finish,null,c1);
     b.quad(u,p,right,r,tint(c0,.864),finish,null,tint(c1,.864));
   }
   l=left;r=right;u=p;
 }
}
function crown(id){
 const [stem,light,tip]=morphs[id],b=new Shape();
 // Fluted sepals and three pairs of feelers. The colourful membrane
 // inside the socket is exposed for the instant a blossom blinks.
 for(let j=0;j<13;j++){
   let a=j*TAU/13+.13,k=1.29+.24*(j%2)+.238*max(0,sin(a));
   let p=(r,z)=>v(cos(a)*r,sin(a)*r,z);
   const short=j%2===1;
   blade(b,p(.39,-.48),p(k,short?.25:-.007),axisZ,short?.258:-.337,.237,stem,short?tip:light);
   if(j%2===0){
     let t=p(k+.106,.08);
     b.rod(p(k-.112,-.13),t,.037,stem,5,.27,.021);
     b.orb(t,.076,.076,.076,tip,6,4,-.48);
   }
 }
 b.orb(v(0,0,-.104),1.071,1.091,.734,stem,20,12,.36,true,.61);
 b.hoop(v(0,0,.247),axisZ,1.021,.119,light,26,6,.53);
 b.hoop(v(0,0,.369),axisZ,.99,.031,tip,28,4,-.52);
 // Pigmented ridges round the closed lid.
 for(let k of signs){
   for(let j=0;j<3;j++){
     b.hoop(v(0,0,.615-j*.029),axisZ,.528+.09*j,.024,light,10,4,.44,(.306+k*.5)*PI,(.713+k*.5)*PI);
   }
 }
 return b;
}
function eyeGlobe(){
 let b=new Shape();
 b.orb(v(0,0,.362),1.01,.993,.771,ink,25,14,.16);
 b.orb(v(0,0,.44),.961,.938,.777,0xffedbe,24,15,-.24,true,.83);
 b.hoop(v(0,0,.41),axisZ,.971,.071,ink,28,5,.15);
 return b;
}
function irisDisk(id){
 let b=new Shape(),[,,,a,c]=morphs[id];
 // Nested spherical caps. Iris and highlights rotate as a unit on
 // the globe rather than sliding past its outline.
 b.orb(v(0,0,.849),.748,.749,.293,ink,22,10,.17);
 b.orb(v(0,0,.929),.689,.69,.283,a,24,11,-.43);
 b.hoop(v(0,0,1.036),axisZ,.63,.031,c,28,4,-.52);
 for(let j=0;j<23;j++){
   let k=TAU*j/23;
   let at=(d,q)=>v(cos(k+q)*d,sin(k+q)*d,.936+.28*sqrt(1-(d/.695)**2));
   b.tri(at(.464,-.13),at(.636,0),at(.468,.129),blend(a,c,.4-.397*sin(k)),-.57);
 }
 b.orb(v(0,0,1.088),.484,.511,.239,0x161133,20,10,.36);
 b.orb(v(-.176,.243,1.289),.16,.16,.106,0xfffdf0,11,7,-.98);
 b.orb(v(.287,-.171,1.28),.061,.072,.072,0xfefbff,8,5,-.92);
 b.orb(v(-.36,.033,1.238),.052,.052,.05,0xfffbdf,7,4,-.96);
 return b;
}
function stalk(id){
 const [stem,light,tip]=morphs[id],b=new Shape();
 let path=t=>v(1.63*sin(t*TAU)*sin(t*PI),t*16,.81*sin(t*PI));
 trail(b,path,24,t=>.876+.91*(1-t)**4+.188*sin(t*TAU*2),t=>blend(gum,stem,t),.32,7);
 for(let k of signs){
   trail(b,t=>place(path(t),k*cos(t*TAU*2)*.875,0,.93*k*sin(t*TAU*2)),32,t=>.132+.046*sin(PI*t),k>0?light:purple,.32,5);
   let a=path(k>0?.54:.33);
   let reach=t=>place(a,k*(3.33+1.61*cos(PI*(t*1.48-.83)))*sin(t*1.72),t*3.264-1.523*sin(t*4.93),.82*sin(t*PI));
   trail(b,reach,14,t=>.37-.236*t,stem,.43,7);
   b.orb(reach(1),.422,.682,.422,tip,8,6,-.58);
 }
 for(let j=0;j<6;j++){
   let a=TAU*j/6,p=path(.147+j*.095);
   blade(b,p,place(p,5.21*sin(a),3.3,4.633*cos(a)),axisY,1.4,1.4,stem,j%2?light:tip);
 }
 return b;
}
function hoopStone(alt){
 const b=new Shape(),r=rng(773+alt),c=alt?0x2e647f:0x2b7467;
 let p=v(0,8);
 b.hoop(p,axisZ,11.43,2.19,c,28,7,.13);
 b.hoop(place(p,0,0,1.652),axisZ,10.97,.35,0x52b584,25,6,.18);
 b.hoop(place(p,0,0,1.94),axisZ,11.7,.129,0xbffc43,28,5,-.526);
 for(let j=0;j<19;j++){
   let a=r(.12,3.09),d=r(10,13),x=d*cos(a),y=8+d*sin(a),z=r(-1.683,1.455);
   let q=v(x,y,z);
   b.orb(q,1.964,2.272,1.733,r.pick([gum,c,0x186859]),7,5,.14,false);
   b.orb(place(q,0,1.34,0),1.91,1.241,1.928,r.pick([0x549850,0x9ddb42,0x7cc33d]),7,5,.14,false);
   if(j%2===1){
     let f=place(q,0,r(2.3,4),0);
     b.cyl(lerp(f,q,.5),.134,f.y-y,0x384c44,5);
     b.orb(f,.592,1.393,.571,r.pick([lime,blush,0xffb227]),6,5,-.32);
   }
 }
 for(let i=-8;i<=8;i++){
   let l=r(2,10),u=t=>v(i+.29*sin(i+t*7),7.061+sqrt(11**2-i*i)-l*t,1.024+.541*sin(1.53*i+t*4));
   trail(b,u,7,.104,0x258969,.1,5);
   b.orb(u(1),.25,.462,.257,alt?blush:lime,7,5,-.73);
 }
 return b;
}
function lotus(id){
 let b=new Shape();
 b.cyl(v(),1.89,.236,id?0x199577:0x539449,10,.2,2.01);
 for(let j=0;j<7;j++){
   let a=j*TAU/7;
   blade(b,v(0,.104),v(.915*cos(a),.686,.915*sin(a)),axisY,-.16,.38,id?0xffb4f7:0xffcb53,id?0xff2093:0xff7829,-.28);
 }
 b.orb(v(0,.45),.419,.512,.419,id?0xffb933:0xfffb84,7,4,-.56);
 return b;
}
function plume(id){
 let b=new Shape(),r=rng(87+id);
 let c=[0x6ac84b,0x7ad788,0x863374,0xff5746][id];
 for(let k=0;k<9;k++){
   let a=r(0,TAU);
   let p=v(2*sin(a),r(1.6,3.9),2*cos(a));
   blade(b,v(0,-.52),p,axisY,r(-.66,.76),.51,gum,c,.17);
   if(k%3===1)b.orb(p,.212,.38,.213,id<2?lime:blush,5,4,-.29);
 }
 return b;
}
export function* iris(land){
 const {route,rand:r,seed,level,view}=land;
 const cast=new Cast(land),watchers=[],motes=[];
 const soil=new Soil(land,(x,z,d,s,k)=>
   -12.712+14.84*fbm(x*.019,z*.021,k)+smooth(23,74,d)*35*noise(x*.016,z*.011,k+62)**1.6-6.811*(1-smooth(4,22,d)),
  (x,y,z,k)=>{
    let h=fbm(x*.062,z*.043,k);
    let f=blend(0x08534b,0x4aa54c,h);
    return blend(blend(0x286260,0x91d83f,smooth(-8,-4,y)),blend(f,0x9dd436,smooth(.57,.85,h)),smooth(-4.5,.4,y));
  });
 yield* soil.build(3.28,284);
 for(let k=0;k<2;k++){
   for(let s=-8+r(-16,16);s<600;s+=r(61,108)){
     let size=r(.82,1.86),p=site(land,s,(k?1:-1)*r(58,115),45);
     p.y=soil.height(p.x,p.z)-3;
     land.put('gate'+k,()=>hoopStone(k),p,size,(k?-.64:.72)+r(-.63,.48),r(-.53,.47));
   }
   yield;
 }
 // Several different generations share one root with the oldest, tallest eye.
 function plant(s,x,h,size,id){
   let p=site(land,s,x,abs(x)*.89),floorY=min(soil.height(p.x,p.z)-1.43,level-1.54);
   p.y=h;
   let base=v(p.x,floorY,p.z);
   let az=r(0,TAU);
   land.put('vine'+id,()=>stalk(id),base,v(size*.229,(p.y-floorY)/16,size*.232),az);
   let swivel=cast.root(p,size),rim=cast.part(swivel,'crown'+id,()=>crown(id));
   let lid=cast.part(swivel,'eye',eyeGlobe),gaze=cast.pivot(lid,v(0,0,.44),v(.954,.919,.719));
   let pupil=cast.part(gaze,'iris'+id,()=>irisDisk(id));
   watchers.push({s,p,swivel,rim,lid,pupil,x,offset:r(0,TAU),period:r(3.43,6.666),seed:r(0,1),size});
 }
 for(let j=-1;j<=7;j++){
   const s=33+j*69+r(-8,8),id=mod(j,3);
   let x=-r(17,25),h=r(8.5,13.8),size=r(4.02,5.01);
   if(j===2||j===5){size=5.86;h=13.922;x=-23.677}
   plant(s,x,h,size,id);
   plant(s+9.33,x+6.53,h*.516,size*.448,(id+1)%3);
   if(j%2===0)plant(s-8.88,x-3.652,h*.606,size*.492,id);
   plant(s+33,r(20,34),r(7,17),r(3.71,5.235),(id+2)%3);
   yield;
 }
 for(let j=0;j<23;j++){
   let size=r(2.29,6.67),s=r(15,553),x=r.sign()*r(40,98);
   let pt=site(land,s,x);
   plant(s,x,soil.height(pt.x,pt.z)+size*r(2.322,4.35),size,r.int(0,2));
 }
 yield;
 for(let k=0;k<4;k++){
   scatter(land,soil,-45,565,.978,4.681,90,(p,s,sign,d)=>{
     let size=min(r(.28,1.701),.176*d);
     if(sign===1&&d<13.8)size*=.43;
     if(p.y<level+.23){
       let id=k%2;p.y=level+.082;
       if(r()<.494)land.put('lotus'+id,()=>lotus(id),p,size,r(0,TAU));
     }else if(k===0||r()<.635){
       land.put('reed'+k,()=>plume(k),p,size,r(0,TAU));
     }else{
       land.put('moss'+k,()=>{
         const b=new Shape();
         b.orb(v(0,-.47),2.21,1.818,2.16,k===3?0x4b9d74:0x136759,7,4,.05,false);
         b.orb(v(0,.662),1.963,.923,1.958,k===2?0x97b73e:0x87c493,8,4,.07,false);
         return b;
       },p,size*1.44,r(0,TAU));
     }
   });
   yield;
 }
 for(let j=0;j<570;j++){
   let s=r(-23,493),x=r.sign()*r(5.31,56),p=route.frame(s).xyz(x);
   p.y=max(level,soil.height(p.x,p.z))+r(.53,14);
   motes.push({p,i:r(0,TAU),s,k:r(.23,.92)});
 }
 land.updaters.push(state=>{
   const {age:t,s}=state;
   const target=route.at(s+4.61);
   for(const {s:q,p,swivel,rim,lid,pupil,x,offset:a,period,seed,size} of watchers){
     const dt=t+a,ll=sin(dt*1.34);
     swivel.position.set(p.x+.094*size*ll,p.y+.042*size*sin(dt*1.81),p.z+.079*size*cos(dt*.92));
     const dx=target.x-swivel.position.x,dz=target.z-swivel.position.z;
     const y=atan2(dx,dz),d=sqrt(dx**2+dz**2);
     let interest=windowed(-141,-43,29,101,s-q);
     let yaw=atan2(-x,36);
     let da=mod(y-yaw+PI,TAU)-PI;
     swivel.rotation.set(.069*cos(dt*1.36)+interest*atan2(p.y-2.122,d)*.68,
       yaw+.134*ll+clamp(da,-1.88,1.88)*interest*.842,.086*sin(dt*2),'YXZ');
     const b=mod(t+3*a,period);
     lid.scale.y=1-.964*(windowed(.12,.233,.258,.416,b)+(seed<.22?windowed(.52,.635,.66,.844,b):0));
     let hello=reply(state,q);
     if(hello){
       const beat=state.wave-.198*seed;
       const w=max(windowed(.371,.496,.542,.77,beat),windowed(.924,1.051,1.114,1.362,beat));
       lid.scale.y=min(lid.scale.y,1-.962*w);
       swivel.rotation.x+=.141*hello*(.769+sin(beat*7.3));
     }
     rim.rotation.z=.081*ll+.053*cos(dt*1.44)+hello*.46;
     pupil.rotation.set(.063*sin(dt*2)+interest*.059,.284*sin(1.377*dt)*(1-interest)+clamp(da*interest,-1,1)*.318-.077*ll,0,'YXZ');
   }
 });
 cast.finish();
 land.particles=({age:t,s,high},lights)=>{
   for(let o of motes){
     if(o.s<s-24||o.s>s+150)continue;
     let a=o.i+t*.9,p=place(o.p,1.312*sin(a),.87*sin(a*1.608),.989*cos(a)),w=o.k;
     lights.add(p,2*w,w*2,o.i>2?0xfffc55:0xfe7785,(.454+.281*cos(a*3.1))*(1-high)*smooth(4,18,view.camera.position.distanceTo(p)),.64,a);
   }
 };
}

import {T,v,axisY,axisX,axisZ,sin,cos,TAU,PI,sqrt,abs,max,min,mix,clamp,smooth,lerp,place,turn,blend,tint,rng,hash,noise,fbm,cross,dir,floor,ceil,mod,windowed,atan2,exp} from './math.js';
import {Shape} from './shape.js';
import {curve} from './astronomy.js';
import {Soil,scatter} from './ground.js';
import {Cast,site,trail,signs,reply} from './wild.js';

import {choirKeys,beat} from './resonance.js';
const gilt=0xfea62f,lemon=0xffe969,amber=0xe86b14,copper=0x953d29,ink=0x27172e,dark=0x111635,ice=0x7ffff1,mint=0x0afab7;
const keys=[0xff7337,0xffb329,0x21ffc5,0x5fd6ff,0xde68ff];
const spectra=[
 [0xffcb35,0xff5225,0xffefd8,0xff9211],
 [0x42fff1,0x179bff,0xffdc45,0x5b4cff],
 [0xff89e9,0xeb179b,0xffc03a,0x9741ff]
];
// Iridescent, leaded wing panels, with separate fore and hind lobes.
function wing(k,id,upper){
 const b=new Shape(),[a,h,m,spoke]=spectra[id];
 let outline=upper?
 [[.101,.311],[.317,.855],[.973,1.642],[1.74,2.124],[2.586,2.268],[2.261,1.302],[2.169,.817],[1.921,.433],[1.431,.169],[.664,.024],[.148,.031]]:
 [[.102,.075],[.691,.18],[1.363,.166],[1.923,-.059],[1.945,-.619],[1.476,-1.014],[.933,-1.74],[.86,-1.176],[.406,-.86],[.15,-.28]];
 let center=upper?v(k*1.337,.941,.187):v(k*1.17,-.459,.147);
 let points=outline.map(([x,y])=>v(x*k,y,.063+.097*x));
 let path=(p,q,t)=>lerp(p,q,t);
 for(let i=0;i<points.length;i++){
   let p=points[i],q=points[(i+1)%points.length];
   for(let [t,u,c,d,light] of [
      [0,.319,i%2?a:h,m,.732],[.319,.672,i%2?h:spoke,a,.613],
      [.672,.804,ink,dark,.16],[.804,.939,(i%2?a:m),h,.549],
      [.939,1,ink,amber,.317]
   ]){
     let P=path(center,p,t),Q=path(center,q,t),R=path(center,q,u),S=path(center,p,u);
     if(!t)b.tri(P,R,S,c,-light);
     else b.quad(P,Q,R,S,c,-light,null,d);
   }
   b.rod(center,p,.026,ink,5,.131,.032,true,false);
   b.rod(p,q,.057,dark,6,.29);
   b.rod(place(p,0,0,.052),place(q,0,0,.052),.019,gilt,5,-.629,.021,true,false);
   if(i%2===0){
     let q0=lerp(center,lerp(p,q,.5),.739);
     b.orb(q0,.074,.076,.079,m,7,4,-.992);
   }
 }
 let q=place(center,0,0,.046);
 b.orb(q,.424,.396,.105,ink,12,6,.146);
 b.hoop(place(q,0,0,.102),axisZ,.298,.031,m,16,4,-.812);
 b.orb(place(q,0,0,.134),.204,.209,.074,a,10,5,-.963);
 b.orb(place(q,-.046,.056,.188),.084,.079,.051,m,7,4,-.98);
 if(!upper){
   let tail=t=>v(k*(.944+.274*sin(t*5.765)), -1.391-1.387*t,.186-.477*t);
   trail(b,tail,11,t=>.065-.038*t,a,-.622,6);
   b.orb(tail(1),.129,.177,.126,m,6,4,-.91);
 }
 return b;
}
function moth(){
 let b=new Shape();
 b.orb(v(0,.18,.119),.244,.844,.271,ink,10,7,.238);
 b.orb(v(0,.846,.093),.313,.311,.307,gilt,10,6,.47);
 for(let j=0;j<6;j++){
   let r=.228-j*.018;
   b.orb(v(0,.025-j*.208,.083),r,.187,r,j%2?gilt:ink,9,5,.637);
 }
 b.orb(v(0,-1.081,.218),.111,.178,.112,ice,7,4,-.914);
 for(let k of signs){
   b.orb(v(.156*k,.881,.332),.114,.142,.126,ink,8,5,.396);
   b.orb(v(.152*k,.917,.438),.047,.063,.057,lemon,6,4,-.941);
   let peak=t=>v(k*(.149+.689*t),1.036+.518*t+.277*sin(2.769*t),.118);
   trail(b,peak,8,t=>.023+.024*t,gilt,-.642,5);
   b.orb(peak(1),.077,.081,.076,lemon,7,4,-.986);
 }
 return b;
}
function tower(id){
 let b=new Shape(),r=rng(189+id),c=keys[id];
 // A bank of great glass reeds growing out of a stepped brass plinth.
 for(let j=-4;j<=4;j++){
   let x=1.894*j,z=1.018*cos(j),h=7.772+9.192*(cos(j*.714)+1)+r(1,9.51);
   let pt=y=>v(x,y,z);
   b.rod(pt(-1.89),pt(h),1.357,dark,7,.722,.83,false);
   b.rod(pt(h*.49),pt(h+.046),1.062,blend(ink,c,.411),7,.621,.823,false);
   b.rod(pt(h),pt(h+.416),1.042,gilt,7,.55,1.074,false);
   b.rod(pt(h+.416),pt(h+1.08),1.003,c,7,-.722,.971,false);
   b.rod(pt(h+1.08),pt(h+2.148),1,dark,8,.92,1.152,false);
   b.rod(pt(h+2.148),pt(h+2.442),1.168,amber,8,-.473,1.194,false,false);
   b.hoop(pt(h+2.35),axisY,1.124,.143,gilt,9,4,-.651);
   if(j%2===0){
     b.rod(pt(h+2.473),pt(h+6.011),.046,c,5,-.741,.043);
     b.orb(pt(h+6.06),.253,.413,.26,c,6,5,-.734);
   }
   for(let k of signs){
     let p=place(pt(.641),.592*k,0,.898);
     b.rod(p,place(pt(h),.486*k,0,.73),.068,c,5,-.631,.052);
   }
 }
 b.block(v(0,.82,0),19.51,3.591,5.23,ink,.41);
 b.block(v(0,2.43,0),19.855,.629,5.62,copper,.431);
 b.block(v(0,2.81,0),19.214,.253,5.315,gilt,-.432);
 b.block(v(0,.211,0),20.63,.321,5.834,c,-.642);
 return b;
}
function bell(k){
 let b=new Shape(),c=keys[k];
 b.cyl(v(0,.086),1.277,.114,gilt,13,.64,1.311);
 b.cyl(v(0,.272),1.213,.259,ink,13,.611,1.135);
 b.cyl(v(0,.412),1.113,.109,c,13,-.769);
 b.cyl(v(0,.577),1.023,.139,gilt,13,.551,1.21);
 // Flaring open mouths with an oblique cut at the front.
 for(let j=0;j<12;j++){
   let a=j*TAU/12,q=(j+1)*TAU/12;
   const pt=(t,r,y)=>v(r*cos(t),y-.871*max(0,y-.734)*sin(t),r*sin(t));
   const rim=t=>pt(t,1.079,1.734);
   b.quad(pt(a,1.009,.616),pt(q,1.009,.616),rim(q),rim(a),blend(ink,c,.22),.744,null,c);
   b.rod(rim(a),rim(q),.103,gilt,5,-.711);
 }
 b.cyl(v(0,.675),.961,.043,ink,12);
 b.cyl(v(0,.704),.668,.03,c,10,-.829);
 b.hoop(v(0,2.658),axisY,.854,.063,lemon,15,4,-.716);
 b.rod(v(0,1.152),v(0,2.543),.096,c,6,-.729,.298,false);
 b.rod(v(0,2.543),v(0,3.834),.298,c,6,-.844,.016,false);
 return b;
}
function lightshaft(k){
 const b=new Shape(),c=keys[k];
 b.rod(v(0,-1),v(),1.068,blend(ink,c,.427),9,.928,.955,false);
 b.rod(v(0,-.981),v(0,-.83),1.116,ink,9,.553,.992,false);
 b.rod(v(0,-.823),v(0,-.809),1.111,gilt,9,-.281,1.085,false);
 b.rod(v(0,-.241),v(0,-.139),1.052,blend(c,ink,.064),9,-.519,1.021,false);
 b.rod(v(0,-.262),v(0,-.232),1.141,gilt,9,.748,1.145,false);
 b.rod(v(0,-.146),v(0,-.121),1.093,copper,9,.621,1.09,false);
 b.rod(v(0,-.092),v(0,-.081),1.116,gilt,9,-.581,1.115,false);
 for(let k of signs){
   b.block(v(0,-.551,.981*k),.754,.092,.119,ink);
   b.block(v(0,-.594,1.082*k),.881,.016,.095,gilt,-.352);
   b.block(v(0,-.507,1.082*k),.861,.016,.095,gilt,-.399);
 }
 for(let j=0;j<7;j++){
   let a=j*TAU/7,p=v(cos(a),0,sin(a));
   b.rod(place(p,0,-.805,0),p,.051,c,4,-.602,.041,true,false);
 }
 return b;
}
function sanctuary(){
 let b=new Shape();
 for(let k of signs){
   let arc=t=>v(k*(18.66*cos(PI*.5*t)+1.541*sin(t*PI)),27.66*t-3.72,0);
   trail(b,arc,28,t=>1.477-.941*t,copper,.671,9,true);
   trail(b,t=>place(arc(t),0,0,.917),28,.179,gilt,-.52,7);
   trail(b,t=>place(arc(t),0,0,-.88),28,.139,mint,-.412,6);
   for(let j=0;j<20;j++){
     let t=j/20,a=arc(t),p=place(a,k*2.241,5.422+1.476*sin(t*13.711),0);
     b.rod(a,p,.536,ink,7,.81,.299,false);
     b.rod(lerp(a,p,.761),p,.398,gilt,7,.58,.396);
     b.rod(p,place(p,0,1.86,0),.423,keys[j%5],6,-.717,.024);
     b.orb(place(a,0,0,1.211),.257,.268,.296,keys[j%5],7,4,-.813);
   }
 }
 b.hoop(v(0,23.53),axisZ,4.164,.469,ink,36,7,.619);
 b.hoop(v(0,23.53,.377),axisZ,4.164,.212,gilt,36,6,-.671);
 b.hoop(v(0,23.53,.311),axisZ,3.776,.121,mint,31,5,-.638);
 for(let j=0;j<16;j++){
   let a=j*TAU/16;
   let p=v(4.042*cos(a),23.53+4.042*sin(a),.514);
   b.orb(p,.342,.336,.331,lemon,8,4,-.917);
 }
 return b;
}
function chimes(){
 let b=new Shape();
 b.hoop(v(0,0,0),axisZ,3.093,.124,gilt,20,5,.712);
 for(let j=-3;j<=3;j++){
   let x=.847*j,h=sqrt(3.093*3.093-x*x);
   b.rod(v(x,h),v(x,-h),.067,gilt,5,-.521);
   b.rod(v(x,h*.76),v(x,-.521*h),.203,keys[mod(j,5)],6,-.82);
   b.orb(v(x,-.568*h),.248,.311,.241,lemon,7,5,-.99);
 }
 return b;
}
export function* choir(land){
 const {view,route,level,rand:r}=land;
 let cast=new Cast(land),chords=[],chandeliers=[],flutter=[],rays=[],pendula=[];
 // The skyline is a quieter version of the moving instrument below.
 for(let j=0;j<5;j++){
   for(let n=0;n<11;n++){
     let k=r.sign(),s=r(-83,603),size=r(.554,1.841);
     let p=site(land,s,k*r(87,213),74);
     p.y=level-.423;
     land.put('organ'+j,()=>tower(j),p,size,r(-1.36,1.42));
   }
   yield;
 }
 for(let j=0;j<3;j++){
   let s=[96,231,384][j],F=route.frame(s),yaw=atan2(-F.f.x,-F.f.z);
   let p=place(F.p,0,-.23,0);
   land.put('sanctuary',sanctuary,p,1,yaw);
   let root=cast.root(place(p,0,23.531,0),1,yaw);
   let disc=cast.part(root,'chimes',chimes);
   pendula.push({disc,j,root});
   yield;
 }
 for(let j=-1;j<20;j++){
   let k=mod(j,2)===0?-1:1,s=28*j+13.74,size=r(.878,1.383),offset=mod(j,5);
   let q=site(land,s,k*r(28.371,44.912),21+10*size);
   let h=r(10.012,17.831),a=r(-.84,.763);
   for(let n=-4;n<=4;n++){
     let key=mod(4-abs(n)+offset,5),u=turn(v(2.562*n,0,-.23*n*n),a);
     let p=q.clone().addScaledVector(u,size);
     p.y=level;
     let len=(h+(4-abs(n))*2.029)*size;
     let shaft=cast.part(null,'shaft'+key,()=>lightshaft(key),p,v(size,len,size));
     let tip=cast.part(null,'tip'+key,()=>bell(key),p,size);
     chords.push({p,tip,shaft,len,key,size,s});
   }
   let base=q.clone();base.y=level+.053;
   land.put('stage'+offset,()=>{
     let b=new Shape();
     b.cyl(v(0,.726),6.568,1.941,dark,11,.387,5.672,false);
     b.cyl(v(0,1.688),5.831,.325,copper,11,.477,5.873,false);
     b.hoop(v(0,.812),axisY,6.174,.142,gilt,22,5,-.544);
     // Curved ivory keyboard with raised accidentals running along the waterline.
     for(let k=0;k<36;k++){
       let a=TAU*k/36;
       b.block(turn(v(0,1.797,6.442),a),1.052,.418,1.883,0xffefc8,-.391,a);
       if(![2,6].includes(k%7)){
         let e=a+PI/36;
         b.block(turn(v(0,2.184,6.181),e),.576,.34,1.213,ink,.561,e);
       }
     }
     b.hoop(v(0,1.476),axisY,7.263,.139,gilt,36,4,-.604);
     for(let i=0;i<3;i++)b.hoop(v(0,.115),axisY,8.172+i*2.716,i===0?.164:.061,keys[offset],29,6,-.716);
     return b;
   },base,v(1.732*size,size,1.29*size),a);
   if(j%3===0)yield;
 }
 // A canopy of thin strings joining the banks. Lamps hang high above
 // the fixed camera envelope, even at the mid-point of each catenary.
 for(let i=0;i<10;i++){
   let s=25+i*42.72,b=new Shape(),f=route.frame(s),arc=t=>f.xyz((2*t-1)*43.684,23.324+13.719*(2*t-1)**2,2.911*sin(PI*t));
   trail(b,arc,23,.078,gilt,-.473,5);
   for(let j=0;j<21;j++){
     let p=arc(j/20),height=r(1.143,6.13),q=place(p,0,-height,0);
     let key=(j+i)%5;
     b.rod(p,q,.033,gilt,4,-.284);
     b.rod(q,place(q,0,-.919,0),.231,keys[key],6,-.934,.041,false);
     b.orb(q,.276,.253,.276,lemon,6,4,-.744);
     chandeliers.push({s,key,q});
   }
   b.mesh(view.surface,land.ground);
   if(i%3===0)yield;
 }
 function butterfly(s,x,y,size,id,phase){
   let pivot=cast.root(v(),size),body=cast.part(pivot,'moth',moth),wings=[];
   for(let k of signs)for(let upper of [false,true]){
     let mesh=cast.part(body,'wing'+id+k+upper,()=>wing(k,id,upper),v(0,0,upper?.05:-.086));
     wings.push({mesh,k,upper});
   }
   flutter.push({pivot,body,wings,s,x,y,size,id,phase});
 }
 for(let j=-1;j<7;j++){
   let s=j*74+49,x=-r(15.862,22.691),y=r(8.26,13.396),size=r(2.354,3.298);
   let id=mod(j,3);
   butterfly(s,x,y,size,id,r(0,TAU));
   butterfly(s+35,r(21,34),r(6,16),size*.838,(id+2)%3,r(0,TAU));
   for(let i=0;i<4;i++){
     butterfly(s+r(-16,16),x+r(-5.189,5.576),y+r(-8.721,9),size*r(.12,.238),id,r(0,TAU));
   }
   yield;
 }
 for(let j=0;j<541;j++){
   let s=r(-20,535),k=r.sign(),x=k*r(7,53),y=r(level,17.4);
   rays.push({p:route.frame(s).xyz(x,y),s,k:j%5,w:r(.43,1.672),phase:r(0,TAU)});
 }
 let notes=new Float32Array(5);
 land.updaters.push(state=>{
   const {age:t,s:now}=state;
   const u=t/beat,f=u-floor(u);
   notes.fill(0);
   for(let j=0;j<6;j++){
     let key=choirKeys[mod(floor(u)-j,8)]-1;
     let dt=j+f;
     notes[key]=max(notes[key],smooth(-.023,.175,dt)*exp(-dt*1.092));
   }
   for(let {p,shaft,tip,key,len,size} of chords){
     let h=len+size*(3.989*notes[key]+.411*sin(t+key));
     shaft.scale.y=h;
     tip.position.y=shaft.position.y=p.y+h;
   }
   for(let {disc,j} of pendula){
     disc.rotation.y=.773*t+j;
     disc.rotation.z=.373*sin(1.309*t+j);
   }
   for(let {pivot,body,wings,s,x,y,size,id,phase:a} of flutter){
     const dt=t-(s-26)/18;
     let f=route.frame(s+dt*2.395);
     let p=f.xyz(x+2.437*sin(.946*dt+a),y+1.667*sin(1.066*t+a)+.473*cos(t*2.904+a));
     let yaw=atan2(-f.f.x,-f.f.z)+(x>0?-.428:.594);
     pivot.position.copy(p);
     pivot.rotation.set(.232*sin(2.113*t+a),yaw+.334*sin(t*1.336+a),.277*sin(t*1.121+a),'YXZ');
     let greet=reply(state,s);
     if(greet)pivot.rotation.z+=TAU*smooth(.324,1.483,state.wave-.00141*abs(s-now));
     let flap=t*(size<1?6.221:3.997)+a+greet*.827;
     for(let {mesh,k,upper} of wings){
       let z=flap+(upper?0:-.613);
       mesh.rotation.y=k*(.309+.687*sin(z));
       mesh.rotation.z=k*(upper?1:-1)*(.011+.083*cos(z));
     }
   }
 });
 cast.finish();
 land.particles=({s,age:t,high},lights)=>{
   if(high>.83)return;
   const a=1-high;
   for(let {p,tip,key,s:q,size} of chords){
     if(q<s-29||q>s+161)continue;
     let intensity=notes[key],w=(6.2+intensity*7.27)*size,point=place(tip.position,0,1.893*size,0);
     lights.add(point,w,w*1.677,keys[key],a*(.298+.69*intensity),.212+intensity*.381,t*.36);
     if(intensity>.12){
       lights.add(place(p,0,1.978,0),w*1.656,w*.438,keys[key],a*.639*intensity,.08);
       let q=lerp(point,p,.331);
       q.lerp(view.camera.position,.094);
       lights.add(q,w*.535,w*1.974,keys[key],a*.573*intensity,.086);
     }
   }
   for(let {s:q,key,q:p} of chandeliers)if(q>s-20&&q<s+144){
     let w=2.994+notes[key]*3.777;
     lights.add(p,w,w,keys[key],a*(.465+.5*notes[key]),.451);
   }
   for(let {pivot,size,id,s:q} of flutter){
     if(q<s-31||q>s+134)continue;
     if(size>1){
       for(let k of signs){
         let p=v(k*1.273,1.092,.967).applyMatrix4(pivot.matrixWorld);
         lights.add(p,size*3.77,size*3.723,spectra[id][0],.366*a,.088);
       }
     }else lights.add(pivot.position,size*10,size*10,spectra[id][0],.648*a,.252);
   }
   for(let {p,s:q,k,w,phase} of rays){
     if(q<s-21||q>s+121)continue;
     let z=place(p,1.311*sin(phase+t),2.186*sin(phase+.767*t),1.661*cos(t+phase));
     lights.add(z,w,w,keys[k],a*(.513+.311*sin(t*2.948+phase)+.3*notes[k]),.88,t*.536);
   }
 };
}

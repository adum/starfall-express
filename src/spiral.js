import {T,v,axisY,axisX,axisZ,sin,cos,TAU,PI,sqrt,abs,max,min,mix,clamp,smooth,lerp,place,turn,blend,tint,rng,hash,noise,fbm,cross,dir,floor,ceil,mod,windowed,atan2,exp} from './math.js';
import {Shape} from './shape.js';
import {curve} from './astronomy.js';
import {Soil,scatter} from './ground.js';
import {Cast,site,trail,signs,reply} from './wild.js';

const gold=0xffbc22,butter=0xffef83,ivory=0xfffacd,ink=0x381132,salmon=0xfa4767,rose=0xd1144a,eggplant=0x542262,leaf=0x1da67d;
const dyes=[
 [0x65dbb0,0x1aa498,0xff6a38,0xe12854,0x3074bd],
 [0xffc140,0xff7464,0x334ec7,0x633791,0x068d86],
 [0x59b6fb,0x3765cb,0xe54b97,0xab2086,0xff5b27]
];
function shell(id){
 const b=new Shape(),[,,c,d]=dyes[id],r=4.682;
 // A flattened whorl with a raised two-colour spiral on either cheek.
 b.orb(v(),3.742,r,r,c,24,17,.43,true,.584);
 for(let k of signs){
   let p=(a,x)=>v(k*(.064+3.678*sqrt(max(0,1-(x/r)**2))),x*cos(a),x*sin(a));
   let path=t=>p(13.942*t-.824,.261+4.298*t);
   trail(b,path,58,t=>.341+.074*cos(t*PI),d,.313,8);
   trail(b,t=>place(path(t),.281*k,0,0),56,t=>.178-.053*t,ivory,.216,6);
   for(let j=0;j<26;j++){
     let a=TAU*j/26,pt=p(a,4.41);
     b.orb(pt,.227,.218,.218,j%2?gold:ivory,6,4,.34);
   }
   b.orb(p(0,0),.611,.649,.641,gold,10,7,.513);
   b.orb(place(p(0,0),.473*k,0,0),.272,.357,.357,butter,8,5,-.48);
 }
 b.hoop(v(),axisX,r*.996,.145,0xffca53,32,6,.547);
 return b;
}
function cottage(b,p,h,c,u,flag){
 let w=h*1.061,n=6;
 b.cyl(place(p,0,.511*h,0),.49*w,1.116*h,ivory,n,.13,.621*w,false);
 b.cyl(place(p,0,.239*h,0),.552*w,.087*h,eggplant,n,.231,.562*w,false);
 for(let j=0;j<n;j++){
   let a=(j+.5)*TAU/n;
   let q=(f,t)=>place(p,sin(a)*w*f,t*h,cos(a)*w*f);
   b.block(q(.519,.622),.294*w,.487*h,.105*w,eggplant,.316,a);
   b.block(q(.566,.662),.192*w,.319*h,.047*w,butter,-.831,a);
   b.block(q(.583,.641),.056*w,.374*h,.053*w,c,.18,a);
   b.block(q(.574,.384),.359*w,.071*h,.156*w,c,.21,a);
 }
 b.cyl(place(p,0,1.096*h,0),w*.754,.209*h,u,n,.247,w*.729,false);
 b.cyl(place(p,0,1.713*h,0),w*.812,1.156*h,c,n,.23,.046*w,false);
 b.cyl(place(p,0,1.51*h,0),w*.613,.084*h,u,n,.32,w*.558,false);
 let top=place(p,0,2.282*h,0);
 b.orb(top,.101*h,.122*h,.101*h,gold,7,4,.59);
 if(flag){
   b.rod(top,place(top,0,.798*h,0),.068,eggplant,5,.12);
   b.tri(place(top,0,.801*h,0),place(top,0,.392*h,0),place(top,.162*h,.546*h,-.874*h),salmon,-.441);
 }
}
function village(id){
 let b=new Shape(),[,c,d,,roof]=dyes[id];
 b.cyl(v(),3.776,.416,eggplant,13,.21,4.11);
 b.cyl(v(0,.296),4.113,.184,gold,13,.46,4.17);
 b.cyl(v(0,.584),4.218,.487,leaf,13,.19,3.704);
 b.cyl(v(0,.814),3.71,.17,0xaadb4c,13);
 b.hoop(v(0,1.237),axisY,3.94,.048,ivory,25,4,.31);
 for(let j=0;j<24;j++){
   let a=TAU*j/24;
   b.cyl(v(3.943*cos(a),1.028,3.943*sin(a)),.054,.614,eggplant,5);
 }
 cottage(b,v(.421,.828,-.18),id===1?2.933:2.704,roof,gold,true);
 cottage(b,v(-.134,.781,2.239),1.53,salmon,rose,false);
 cottage(b,v(-.347,.784,-2.43),1.296,0xf35f25,gold,false);
 for(let k of signs){
   for(let j=0;j<3;j++){
     let x=k*(2.51-.124*j),z=j*1.613-1.743;
     let pt=v(x,2.32+.749*cos(2.16*j),z);
     b.rod(v(x,.802,z),pt,.124,0x762958,6,.22,.083);
     b.orb(pt,.823,1.032,.769,j%2?0x99cd3f:leaf,8,5,.121,false);
     b.orb(place(pt,0,.843,0),.476,.671,.539,j%2?0xddff72:0x67d57e,7,4,.126,false);
   }
 }
 return b;
}
function mill(){
 let b=new Shape();
 for(let j=0;j<4;j++){
   let a=j*PI*.5;
   let q=(h,u,x=0)=>v(x,h*cos(a)-u*sin(a),h*sin(a)+u*cos(a));
   b.bar(q(0,0),q(1.446,0),.097,.09,0x762958);
   b.quad(q(.338,-.039),q(1.433,-.039),q(1.426,.332),q(.341,.168),j%2?ivory:gold,-.334);
 }
 b.orb(v(),.182,.176,.176,rose,8,5,.433);
 return b;
}
function snail(id){
 let b=new Shape(),[c,h]=dyes[id];
 b.orb(v(0,1.283,-.145),3.514,1.772,8.443,c,18,11,.336,true,.663);
 b.orb(v(0,1.797,5.869),2.285,2.431,2.618,h,14,9,.369);
 for(let k of signs){
   for(let j=-3;j<=3;j++){
     let z=j*1.673;
     b.orb(v(k*3.228*sqrt(1-(z/8.31)**2),1.736,z),.362,.281,.436,ivory,6,4,.396);
   }
 }
 return b;
}
function head(id){
 let b=new Shape(),[c,h]=dyes[id];
 b.orb(v(0,1.216,.583),2.056,2.683,2.244,c,17,12,.294,true,.666);
 b.orb(v(0,2.722,1.14),2.378,1.972,2.164,c,17,10,.25);
 for(let k of signs){
   b.orb(v(k*1.23,2.544,2.902),.471,.237,.263,salmon,8,5,-.257);
   b.orb(v(k*.72,2.183,3.014),.239,.235,.251,0xff9945,7,4,.15);
   let path=t=>v(k*(1.46+1.599*t),1.64+.519*t*t,.764+2.21*t);
   trail(b,path,9,t=>.214-.108*t,c,.407,6);
   b.orb(path(1),.201,.236,.231,ivory,8,4,.287);
 }
 trail(b,t=>v((t-.5)*1.673,2.696-.382*sin(PI*t),3.154+.171*sin(PI*t)),9,.069,ink,.1,6);
 return b;
}
function antenna(id,k){
 let b=new Shape(),[c,h]=dyes[id];
 let path=t=>v(k*(.96*t+.247*sin(t*PI)),3.011*t,.583*t+.363*t*t);
 trail(b,path,11,t=>.323-.151*t,t=>blend(c,h,t),.274,8);
 b.orb(path(1),.93,.962,.898,h,12,8,.223);
 return b;
}
function eye(){
 let b=new Shape();
 b.orb(v(0,0,.352),.803,.842,.698,ivory,13,9,-.225);
 b.orb(v(0,-.011,.824),.552,.621,.489,ink,11,8,.318);
 b.orb(v(-.153,.196,1.227),.184,.197,.144,ivory,7,5,-.956);
 b.orb(v(.171,-.142,1.279),.071,.084,.051,0xfffcdb,7,4,-.986);
 return b;
}
function fiddlehead(id){
 const b=new Shape(),r=rng(23+id*18);
 let stem=id===1?0xf35982:0x67206b,petal=[0xff8568,0xffca35,0x6aefcc][id];
 function coil(t){
   let a=11.71*t,d=3.744-3.409*t;
   return v(2.957-d*cos(a),8.56+d*sin(a),.613*t);
 }
 let path=t=>v(-.786*t-.74*sin(t*TAU),t*8.624,0);
 trail(b,path,16,t=>.934-.464*t,stem,.206,7);
 trail(b,coil,36,t=>.511-.261*t,t=>blend(stem,petal,t),.341,7);
 b.orb(coil(1),.651,.686,.671,petal,8,5,-.39);
 for(let j=0;j<8;j++){
   let k=j%2?1:-1,t=(j+.23)/9;
   let q=path(t),p=place(q,k*r(.71,1.996),r(.283,1.032),r(-1.03,1.23));
   b.rod(q,p,.209,stem,6,.27,.116);
   b.orb(p,.619,.843,.692,j%3?petal:0xfff4a4,7,5,.171,false);
 }
 for(let j=0;j<12;j++){
   let t=(j+.138)/23;
   b.orb(coil(t),.536,.517,.555,petal,6,3,.289,false);
 }
 return b;
}
function sweet(id){
 let b=new Shape(),r=rng(48+id),c=[0xffef51,0xff5991,0xbbecff,0xff6128][id];
 for(let j=0;j<3;j++){
   let a=j-1,x=.79*a,y=1.334+r(.041,1.732),z=r(-.77,.77);
   let p=v(x,y,z);
   b.rod(v(x*.5,-.35,z*.5),p,.069,eggplant,4,.088,.054,false,false);
   b.orb(p,.642,.613,.661,c,6,4,.13,false);
   b.orb(place(p,0,.431,.287),.371,.264,.376,id===2?0x7b9ee3:ivory,5,3,-.199);
 }
 return b;
}
function meadow(id){
 let b=new Shape(),r=rng(382+id);
 for(let i=0;i<6;i++){
   let a=r(0,TAU),d=r(0,1.831);
   b.orb(v(d*cos(a),.12,d*sin(a)),1.146,r(.662,1.798),1.22,r.pick(id?[0xcd4696,0xf488ab,0xfa4f72]:[0x812a79,0x6945a5,0x9d419b]),7,4,.072,false);
 }
 return b;
}
export function* spiral(land){
 const {view,route,level,rand:r,seed}=land,cast=new Cast(land),herd=[],manna=[],beds=[];
 // Flatten a ribbon of grass under each travelling village. The body
 // flexes as it crawls while the houses ride on a more stable platform.
 for(let j=-1;j<=12;j++){
   let s=41.4*j+31,k=mod(j,2)===0?-1:1;
   let scale=k<0?r(.926,1.236):r(.76,1.16);
   if(j===4||j===8)scale=1.379;
   let x=k*(r(15.4,20.3)+7.116*scale),p=site(land,s,x,13.63+8.411*scale);
   p.y=r(-2.278,.827);
   beds.push({s,x,p,k,scale,yaw:k>0?-1.903:1.949,id:mod(j,3),a:r(0,TAU)});
 }
 let soil=new Soil(land,(x,z,d,s,k)=>{
   let h=-11.23+15.46*fbm(.022*x,.023*z,k)+smooth(34,102,d)*36.34*noise(.013*x,.014*z,k+41)**1.38;
   h-=6.324*(1-smooth(5.8,19,d));
   for(let {p,scale} of beds){
     if(abs(p.z-z)>24)continue;
     let radius=(p.x-x)**2+(p.z-z)**2;
     h=mix(p.y,h,smooth(86*scale*scale,376*scale*scale,radius));
   }
   return h;
 },(x,y,z,k)=>{
   let p=fbm(x*.058,z*.055,k),m=noise(x*.031,z*.023,k+98);
   let grass=blend(0x4a2a7e,blend(0xfc628f,0xffb489,p),smooth(.213,.83,m));
   return blend(0x9c3d75,grass,smooth(-8.6,-4.614,y));
 });
 yield* soil.build(2.921,286);
 function crawler(p,scale,yaw,id,a,s,k,pup=false){
   let pivot=cast.root(p,scale,yaw),foot=cast.part(pivot,'foot'+id,()=>snail(id));
   let body=cast.part(pivot,'house'+id,()=>shell(id),v(0,5.765,-.979));
   let tower,spin=null;
   if(!pup){
     tower=cast.part(body,'village'+id,()=>village(id),v(0,3.492,0));
     let dir=k>0?1:-1;
     spin=cast.part(tower,'mill',mill,v(2.563*dir,2.953,-.18));
   }
   let neck=cast.part(pivot,'head'+id,()=>head(id),v(0,1.865,5.872));
   let feelers=signs.map(side=>{
     let stem=cast.part(neck,'stalk'+side+id,()=>antenna(id,side),v(side*1.131,3.965,1.132));
     let orb=cast.part(stem,'eyes',eye,v(side*.96,3.011,.946));
     return {stem,orb,side};
   });
   let fringes=[];
   if(!pup)for(let j=-5;j<=5;j++){
     let z=1.394*j,w=sqrt(1-(z/8.45)**2);
     let seg=cast.part(pivot,'ruffle'+id,()=>{
       let b=new Shape();b.orb(v(),3.681,.812,1.631,dyes[id][1],10,5,.233);return b;
     },v(0,.524,z),v(w,1,1));
     fringes.push({seg,z,w,j});
   }
   herd.push({pivot,foot,body,tower,spin,neck,feelers,fringes,p,scale,yaw,id,a,s,k,pup});
 }
 for(let {s,p,k,x,scale,yaw,id,a} of beds){
   crawler(p,scale,yaw,id,a,s,k);
   let q=site(land,s-11.31,x*.632,k>0?16.873:12.444);
   q=soil.spot(q.x,q.z);
   q.y=max(level-.431,q.y);
   crawler(q,.388*scale,yaw-.374,id,a+.662,s-11.31,k,true);
   yield;
 }
 function space(p,margin){
   for(let q of beds)if((p.x-q.p.x)**2+(p.z-q.p.z)**2<(margin+q.scale*7.516)**2)return false;
   return true;
 }
 for(let i=0;i<3;i++){
   scatter(land,soil,-53,588,10.94,16,123,(p,s,k,d)=>{
     if(p.y<level||!space(p,5.17))return;
     let scale=min(.0396*d,r(.682,2.24));
     land.put('fern'+i,()=>fiddlehead(i),p,scale,r(-1.093,1.791),r(-.644,.57));
   });
   yield;
 }
 for(let j=0;j<4;j++){
   scatter(land,soil,-62,580,1.089,5.2,84,(p,s,k,d)=>{
     if(p.y<level||!space(p,1.47))return;
     let scale=min(.18*d,r(.297,1.236));
     if(k>0&&d<13)scale*=.62;
     if(r()<.674)land.put('sweet'+j,()=>sweet(j),p,scale,r(-2.199,2.69));
     else land.put('bush'+j%2,()=>meadow(j%2),p,scale*1.49,r(-1.673,2.787));
   });
   yield;
 }
 for(let j=0;j<567;j++){
   let s=r(-12,512),k=r.sign(),p=site(land,s,k*r(6,67));
   p.y=max(level,soil.height(p.x,p.z))+r(.453,21.644);
   manna.push({p,s,a:r(0,TAU),w:r(.54,1.92),c:r.pick([butter,ivory,0xff469c])});
 }
 land.updaters.push(state=>{
   const {age:t,s}=state;
   let train=route.at(s+3.1);
   for(let {pivot,foot,body,tower,spin,neck,feelers,fringes,p,scale,yaw,id,a,s:q,k,pup} of herd){
     let dt=t-(q-23)/18,slide=5.233*(smooth(-5.972,6.752,dt)-.5)+.085*sin(t*3.371+a);
     let wave=2.545*t+a;
     pivot.position.set(p.x+slide*sin(yaw),p.y-.092,p.z+slide*cos(yaw));
     let hi=reply(state,q),interest=max(hi,windowed(-4.331,-.873,1.697,3.184,dt));
     foot.scale.z=.998+.029*cos(wave);
     for(let {seg,z,w,j} of fringes){
       seg.position.y=.467+.191*cos(wave+j*.868);
       seg.scale.x=w*(1+.066*sin(wave+j*.87));
     }
     body.position.y=5.889+.061*sin(wave)+.099*cos(t*1.46+a);
     body.rotation.set(.044*sin(t*1.331+a),.039*sin(t*.764+a),.049*sin(t*.85+a));
     if(spin)spin.rotation.x=t*1.92+1.388*a+.716*hi;
     let heading=atan2(train.x-p.x,train.z-p.z);
     let nod=clamp(mod(heading-yaw+PI,TAU)-PI,-1.044,1.044);
     neck.rotation.set(.118*cos(wave)+.089*interest,mix(k*.158,nod,interest)+.068*sin(t*1.127+a),.101*sin(1.77*t+a),'YXZ');
     neck.rotation.x+=hi*(.143+.163*sin(t*7.138));
     for(let {stem,orb,side} of feelers){
       let blink=mod(t+a,4.893);
       stem.rotation.set(.142*cos(wave+side),.113*sin(t+a),.171*sin(t*2.64+side+a)+hi*.436*sin(t*9.426+a*.36));
       orb.rotation.set(.186*interest,k*(.088*interest+.131)+.081*sin(t+a),0,'YXZ');
       orb.scale.y=1-.944*windowed(.211,.334,.389,.549,blink);
     }
   }
 });
 cast.finish();
 land.particles=({s,age:t,high},lights,steam)=>{
   if(high>.75)return;
   for(let {p,s:q,a,w,c} of manna){
     if(q<s-22||q>s+150)continue;
     let z=place(p,1.841*cos(.867*t+a),.876*sin(1.415*t+a),1.016*sin(t*.923+a));
     lights.add(z,w,w,c,(1-high)*(.441+.26*sin(2.383*t+a)),.88,t*.21);
   }
 };
}

import {T,v,axisY,axisX,axisZ,sin,cos,TAU,PI,sqrt,abs,max,min,mix,clamp,smooth,lerp,place,turn,blend,tint,rng,hash,noise,fbm,cross,dir,floor,ceil,mod,windowed,atan2,exp} from './math.js';
import {Shape} from './shape.js';
import {curve} from './astronomy.js';
import {Soil,scatter} from './ground.js';
import {Cast,site,trail,signs,reply} from './wild.js';

const bone=0xffe7b1,teeth=0xfff4db,ochre=0xd58d53,haze=0xfac189,rock=0x321635,obsidian=0x1c0e27,star=0x2bfff2,sky=0x169ce3,fire=0xff6719;
function skull(fossil){
 const b=new Shape(),horn=fossil?ochre:rock;
 let profile=(p,x,y,z,c,n=11,m=8,finish=.21)=>b.orb(p,x,y,z,c,n,m,finish,false,.812);
 // The eye sockets are deep and angular. A blue light lives inside the
 // smaller travelling skulls, leaving the enormous buried ones empty.
 profile(v(0,.121,-.236),1.116,1.182,1.368,bone);
 profile(v(0,-.228,.563),.881,.764,.996,haze);
 profile(v(0,.087,.938),.541,.712,.916,bone);
 profile(v(0,-.274,1.46),.689,.419,.652,bone);
 profile(v(0,-.728,1.339),.687,.222,.764,obsidian);
 profile(v(0,-.93,.918),.671,.178,1.083,ochre);
 profile(v(0,-.896,1.242),.611,.159,.775,bone);
 for(let k of signs){
   profile(v(k*.204,-.188,2.035),.12,.122,.091,rock,7,5);
   profile(v(k*.707,.197,.847),.494,.536,.344,rock);
   profile(v(k*.707,.172,.945),.419,.462,.356,obsidian);
   b.bar(v(.292*k,.563,1.214),v(k*1.181,.851,.66),.313,.216,teeth,.19);
   b.bar(v(.312*k,-.268,1.269),v(1.106*k,-.422,.436),.276,.225,bone,.18);
   b.rod(v(.977*k,-.217,.53),v(1.321*k,-.385,-.74),.279,bone,6,.28,.071,false);
   if(!fossil){
     let p=v(k*.749,.132,1.291);
     b.orb(p,.227,.229,.149,sky,9,5,-.674);
     b.orb(place(p,.014*k,0,.046),.139,.194,.138,star,10,7,-.991);
     b.orb(place(p,0,.019,.17),.056,.124,.026,teeth,7,5,-.92);
   }
   let path=t=>v(k*(.699+1.795*sin(t*2.277)-.337*t),.698+.342*sin(t*6.48)+1.577*t,-.37-.397*sin(PI*t)-1.279*t);
   trail(b,path,22,t=>.371*(1-t)**.766*(1+.068*cos(t*TAU*10))+.012,t=>blend(horn,fossil?bone:star,smooth(.631,.981,t)),.27,9,true);
   for(let j=0;j<4;j++){
     let t=.146+j*.097;
     b.rod(path(t),path(t+.034),.452*(1-t),j===1&&!fossil?star:bone,8,j===1&&!fossil?-.864:.381,.44*(1-t));
   }
   b.rod(v(k*.562,-.527,1.726),v(k*.483,-1.262,1.958),.159,bone,7,.249,.014,false);
   for(let j=0;j<3;j++)b.rod(v(k*(.123+j*.172),-.523,1.929),v(k*(.118+j*.174),-.826,1.924),.115,teeth,6,.15,.039,false);
 }
 if(!fossil){
   b.rod(v(0,.823,.506),v(0,1.814,-.427),.316,sky,6,-.53,.026,false);
   b.rod(v(0,1.018,.514),v(0,1.732,.042),.177,star,6,-.94,.015,false);
 }
 return b;
}
function vertebra(short){
 let b=new Shape();
 b.rod(v(0,0,-.81),v(0,0,.878),.402,rock,8,.16,.398,false);
 b.rod(v(0,0,-.634),v(0,0,.54),.502,ochre,7,.27,.611,false);
 b.rod(v(0,0,.465),v(0,0,.682),.634,star,8,-.87,.582);
 for(let sign of signs){
   let q=v(.429*sign,.381,.11),a=place(q,sign*.431,.723,-1.031),d=place(q,sign*.361,.548,-1.691);
   b.tri(q,a,d,short?sky:star,-.656);
   b.tri(q,d,place(q,.031*sign,-.027,-.911),sky,-.511);
 }
 b.rod(v(0,.362,-.176),v(0,short?.946:1.381,-.964),.313,short?sky:bone,5,.197,.015,false);
 b.orb(v(0,.629,-.234),.316,.234,.331,star,7,4,-.97);
 for(let k of signs){
   let p=t=>v(k*(.147+.926*sin(t*2.633)),.364-1.776*t*t,-.117-.747*t);
   trail(b,p,7,t=>.215-.178*t,t=>blend(bone,haze,t),.21,6,true);
   b.orb(p(.263),.228,.196,.19,ochre,5,4,.18,false);
 }
 return b;
}
function rib(){
 let b=new Shape();
 for(let k of signs){
   let p=t=>v(k*(17.8*cos(t*1.558)+1.461*sin(t*PI*2)), -6.464+29.11*sin(t*1.571),1.819*sin(PI*t));
   trail(b,p,23,t=>.333+1.196*(.676+.21*cos(t*PI*2)),t=>blend(ochre,teeth,smooth(.061,.74,t)),.267,9,true);
   for(let j of [0,.337,.419,.712]){
     b.rod(p(j),p(j+.016),1.621-.624*sin(j*PI),j===.337?ochre:bone,9,.27,1.635-.653*sin(j*PI),false);
   }
   let w=p(.635);
   b.rod(w,place(w,k*4.21,5.901,-.181),1.018,ochre,7,.226,.087,false);
 }
 b.orb(v(0,22.681),2.778,1.766,2.581,bone,9,6,.29,false);
 b.orb(v(0,21.143),.893,1.213,1.143,star,7,5,-.837,false);
 return b;
}
function shard(id){
 let b=new Shape(),r=rng(62+id);
 for(let k=-1;k<=1;k++){
   let h=k?r(3.362,7.031):10.844,p=v(.853*k,-1.581,.034);
   let tip=place(p,k*1.941,h,r(-1.331,.229)),middle=lerp(p,tip,.689);
   let c=id===1?0x49152f:obsidian;
   b.rod(p,middle,1.41,c,5,.38,.811,false);
   b.rod(middle,tip,.827,rock,5,.39,.017,false);
   for(let t of [.5,.566,.618]){
     let q=lerp(p,tip,t);
     b.rod(q,lerp(p,tip,t+.023),1.552-.936*t,id===2?star:fire,5,-.62,1.53-.936*t,false);
   }
 }
 return b;
}
function blowhole(){
 let b=new Shape(),r=rng(298);
 for(let k of signs){
   for(let j=0;j<5;j++){
     let a=j*PI*.199;
     let p=t=>v(k*(3.988+1.764*sin(t*PI)-.833*t),-1+(2.841+3.19*sin(a))*t,1.577*j);
     trail(b,p,8,t=>.434-.337*t,bone,.25,6,true);
   }
 }
 b.rod(v(0),v(0,0,8.13),.873,haze,7,.216,.216,false);
 for(let j=0;j<8;j++){
   let p=v(0,0,j),q=place(p,0,r(.78,2.967),-.791);
   b.rod(p,q,.482,bone,6,.158,.076,false);
 }
 return b;
}
export function* marrow(land){
 const {view,route,level,rand:r}=land;
 const soil=new Soil(land,(x,z,d,s,k)=>{
   let swell=noise(.0198*x,.0205*z,k+82),lobe=fbm(.013*x,.007*z,k),
   dunes=sin(.182*z+.068*x+5.912*lobe);
   return -8.334+7.334*swell+sin(.073*x+dunes*.53)*1.416+dunes*1.974+smooth(39,155,d)*(lobe**1.4*49.412+7.544);
 },(x,y,z,k)=>{
   let a=fbm(.037*x,.023*z,k+18),f=smooth(.18,.83,a+.16*sin(.048*x+.123*z));
   return blend(blend(0x521432,0xc3452c,f),0xd6733e,smooth(-4.42,10.52,y)*.65+.286*a);
 });
 yield* soil.build(2.67,298);
 const cast=new Cast(land),skeins=[],jewels=[],dust=[];
 // Two partly exposed spines. Vertebrae span the irregular gaps left
 // between ribs. Each is aligned independently on the curving railway.
 for(let [start,n] of [[69,6],[278,7]]){
   let back=new Shape(),last;
   for(let j=0;j<n;j++){
     let s=start+j*10,frame=route.frame(s);
     let scale=1.023+.066*sin(j*2.653);
     let p=route.at(s);
     land.put('rib',rib,p,scale,atan2(-frame.f.x,-frame.f.z),.053*sin(j));
     let q=place(p,0,22.65*scale,0);
     if(last){
       back.rod(last,q,1.144,ochre,9,.26,1.264,false);
       back.rod(lerp(last,q,.44),lerp(last,q,.591),1.491,bone,9,.216,1.539,false);
     }
     last=q;
   }
   back.mesh(view.surface,land.ground);
   yield;
 }
 for(let j=-2;j<13;j++){
   let s=j*42+25,side=j%2===0?1:-1,x=side*r(35,91);
   let p=site(land,s,x,34),size=r(4.773,11.61);
   p.y=soil.height(p.x,p.z)+size*r(-.316,.57);
   land.put('skull',()=>skull(true),p,size,-side*r(.427,.988),r(-.488,.47));
 }
 yield;
 for(let j=0;j<3;j++){
   for(let i=0;i<52;i++){
     let side=r.sign(),s=r(-62,603),x=r(51,172),u=site(land,s,side*x,45);
     u.y=soil.height(u.x,u.z);
     land.put('blade'+j,()=>shard(j),u,r(.493,4.81),r(-.95,.93),r(-.44,.35));
   }
   scatter(land,soil,-33,540,4.37,7,87,(p,s,k,d)=>{
     let scale=min(r(.19,1.416),d*.0421);
     if(r()<.594){
       land.put('flake'+j,()=>{
         let b=new Shape();
         for(let i=0;i<7;i++){
           let q=v(r(-2,2),r(-.55,.281),r(-2,2)),size=r(.44,1.367);
           b.orb(q,size*1.411,size*.938,size,r.pick([0xa3342b,0x9e2220,0x5d1d31]),6,4,.211,false);
         }
         return b;
       },p,scale*1.621,r(0,TAU));
     }else if(d>=12.53)land.put('blade'+j,()=>shard(j),p,scale,r(0,TAU),r(-.83,.869));
   });
   yield;
 }
 for(let j=-1;j<17;j++){
   let p=site(land,j*33,r.sign()*r(19,43),21);
   p.y=soil.height(p.x,p.z)-.47;
   land.put('relic',blowhole,p,r(.784,1.488),r(-3.11,3.11),r(-.373,.215));
 }
 yield;
 for(let j=0;j<7;j++){
   let s=[31,75,162,238,288,383,461][j],sign=[-1,1,-1,-1,1,-1,1][j];
   let x=sign*r(22.13,31.463);
   if(j===2||j===5)x=j===5?-25.189:-22.712;
   let body=[],size=[2.578,2.444,3.06,2.43,2.644,2.997,2.11][j],parts=19;
   for(let l=0;l<=parts;l++){
     let scale=l===0?size:size*(.982-.737*(l/parts)**1.31);
     let m=cast.root(v(),scale),short=l%3===1;
     if(l)cast.part(m,'spine'+short,()=>vertebra(short));
     else cast.part(m,'head',()=>skull(false));
     body.push({m,l,scale});
   }
   skeins.push({s,x,j,body,size,sign,phase:r(0,TAU)});
   yield;
 }
 for(let j=0;j<383;j++){
   let s=r(-25,526),side=r.sign(),p=site(land,s,side*r(4.885,69));
   p.y=soil.height(p.x,p.z)+r(2,17);
   dust.push({p,s,a:r(0,TAU),size:r(.325,1.761)});
 }
 land.updaters.push(state=>{
   const {age:t}=state;
   for(let {s,x,j,body,size,sign,phase} of skeins){
     let dt=t-(s-39)/18,dist=dt*12.86,reach=dist;
     function at(q){
       let slither=2.76*sin(q*.119+phase)+1.56*cos(.142*q+dt*1.854);
       let f=route.frame(s-q),p=f.xyz(x+slither);
       let rise=exp(-(q*q)/798);
       p.y=-15.176+rise*(24.191+size*.836)+sin(q*.167+phase)*2.016;
       return p;
     }
     let sz=0,greet=reply(state,s);
     for(let {m,l,scale} of body){
       if(l)reach-=(sz+scale)*(l===1?1.063:.734);
       let p=at(reach),q=at(reach-.511),r=at(reach+.511);
       let f=dir(q,r);
       m.position.copy(p);
       m.rotation.set(-atan2(f.y,sqrt(f.x*f.x+f.z*f.z))+(l===0?.098:0),atan2(f.x,f.z)+(l===0?-.517*sign:0),.142*sin(dt*2.27+l*.427),'YXZ');
       if(!l)m.rotation.x+=greet*(.226+.236*sin(t*7.416));
       else m.rotation.z+=greet*.432*sin(t*7.416-l*.643);
       sz=scale;
     }
   }
 });
 cast.finish();
 land.particles=({s,age:t,high},lights,steam)=>{
   if(high>.91)return;
   for(let {body,size,s:q} of skeins){
     if(q<s-89||q>s+154)continue;
     let m=body[0].m;
     for(let k of signs){
       let p=v(.76*k,.132,1.528).applyMatrix4(m.matrixWorld);
       lights.add(p,2.436*size,2.432*size,star,.877,.282);
     }
     for(let {m,scale,l} of body){
       let p=m.position;
       if(l%2===1)lights.add(place(p,0,scale*.723,0),scale*3.312,scale*3.844,star,.581,.25);
       for(let j=0;j<2;j++){
         let w=(l+j+1.6)*1.11+t*2.78;
         let pt=place(p,scale*1.32*sin(w),scale*(.861+1.117*cos(w)),scale*1.228*sin(1.16*w));
         let d=scale*.67;
         lights.add(pt,d,d,star,.82*(1-high),.546);
       }
       let gap=p.y-soil.height(p.x,p.z);
       if(abs(gap)>4.871||l%2===1)continue;
       let w=5.571+.817*scale;
       for(let i=0;i<2;i++){
         let pt=place(p,(i?1:-1)*(.78+.912*scale),.527-gap,1.114*cos(l+t*5.3));
         steam.add(pt,w,w*.817,0xff6633,.56*(1-high),(l*5%11)/11,i*1.613+t);
         lights.add(pt,w*1.431,w*1.321,0xff5923,.47*(1-high),.161);
       }
     }
   }
   for(let j=0;j<9;j++){
     let phase=mod(t*.157+j*.428,1);
     let col=floor((s+88)/20)+j-4;
     let q=route.frame(col*20).xyz((phase-.558)*138);
     let width=13.189+8.912*phase;
     q.y=soil.height(q.x,q.z)+.579;
     steam.add(q,width,.263*width,0xff8657,.264*(1-high)*sin(PI*phase),j*.11,.058);
   }
   for(let {s:q,p,a,size} of dust){
     if(q<s-30||q>s+140)continue;
     let u=t+a;
     lights.add(place(p,5.33*sin(u*.793),1.23*sin(u),1.27*cos(u)),size*1.857,size,0xff9c33,.727*(1-high),.51,.334*cos(a));
   }
 };
}

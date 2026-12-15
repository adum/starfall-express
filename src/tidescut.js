import {v,axisY,PI,TAU,sin,cos,sqrt,mix,lerp,place,tint,max,min,clamp,abs,ceil,rng,smooth,hash,blend} from './math.js';
import {Shape} from './shape.js';
import {cuts} from './headlands.js';
import {column,coal,basalt,slate,stone,turf,peat,fern,moss,umber} from './basalt.js';

// The outline of the cut is shared by the inside of the rock and its
// exposed face. The higher right shoulder leaves room for the camera.
const spring=4.76,mid=1.239,R=7.478,N=18;
const coalBlack=0x20242a,iron=0x363133,bark=0x49362c,oak=0x805d3d,rope=0xad9168,
  copper=0xa9592d,glass=0xffcd62,salt=0xbaa985,lichen=0x687337;
const strata=[0x434651,0x4b494c,0x383f49,0x54535a,0x635951,0x303642,0x58524f];
const stones=[0x72675c,0x797568,0x847866,0x968576,0x665b53,0x665e59,0x534f49];
function arc(f,r,angle,z=0){return f.xyz(mid+r*cos(angle),spring+r*sin(angle),z)}
const slopes=(s,j,i)=>.343*sin(j*1.618+i*.728+s*.33)+.174*cos(.521*j+s*.822);
function section(f,i,sample){
 return Array.from({length:N+1},(_,j)=>{
   const a=j*PI/N;
   const relief=.641+slopes(f.s,j,i)+.117*hash(j,sample,i);
   return arc(f,R+relief,a);
 });
}
function lantern(b,land,P,k=1){
 const at=(x,y,z=0)=>place(P,x*k,y*k,z*k);
 b.cyl(P,.18*k,.572*k,glass,8,-.975,.214*k);
 b.cyl(at(0,-.04),.192*k,.239*k,0xfff2bc,8,-1,.209*k);
 for(let s of [-1,1]){
   b.cyl(at(0,.319*s),.258*k,.091*k,iron,8,.44);
   b.cyl(at(0,.283*s),.223*k,.033*k,copper,8,.44);
 }
 b.cyl(at(0,.434),.326*k,.156*k,copper,8,.466,.095*k,false);
 b.cyl(at(0,.556),.079*k,.154*k,iron,6,.373);
 for(let i=0;i<4;i++){
   let a=i*PI*.5+.794;
   b.rod(at(.186*cos(a),-.291,.186*sin(a)),at(.216*cos(a),.286,.216*sin(a)),.019*k,iron,5,.3);
 }
 land.buoys.push([P,0xff9826,4.481*k,.676],[P,0xffd878,1.974*k,.861]);
}
// A little salt-blown thatch growing out over the exposed peat.
function tussock(b,r,p,sc){
 const lift=r(-.033,.114),breeze=r(.296,.796);
 for(let j=0;j<11;j++){
   const A=place(p,r(-.508,.517)*sc,lift,r(-.18,.18)*sc);
   const h=r(.261,1.104)*sc,w=r(.074,.141)*sc;
   const tip=place(A,(breeze+r(-.46,.4))*h,h,h*r(-.487,.361));
   b.tri(place(A,-w,0,0),place(A,w,.021,.022),tip,r.pick([moss,fern,turf,0x97984d,0x9c9347]),.117);
 }
}
function face(b,f,i,out,slice,r){
 // The mouth has no flat lintel. In successive rings the fractured wall
 // becomes the underside of the turf, with steps of shale jutting out.
 const p=(x,y,d)=>f.xyz(mid+x,y,out*d);
 const rings=[slice];
 const bias=.551*i-.552;
 for(let l=1;l<6;l++){
   let row=[];
   for(let j=0;j<=N;j++){
     const a=j*PI/N;
     const sag=sin(3.51*a+bias)+.66*cos(6.67*a+i)+.61*cos(13.71*a+f.s);
     const radius=R+1.539+[0,0,.981,1.847,3.163,6.417][l]+r(-.284,.432)+.142*l*sag;
     const rise=l>=4?max(0,1.-abs(cos(a)))*(.76+sag*.483)*l:0;
     const z=[0,.543,1.057,1.229,1.613,-1.041][l]+.24*l*(sag+.367)+r(-.447,.539);
     row.push(p(radius*cos(a),spring+radius*sin(a)+rise,z));
   }
   rings.push(row);
 }
 for(let j=0;j<N;j++){
   let c=r.pick(strata);
   for(let l=1;l<6;l++){
     const a=rings[l-1],d=rings[l];
     const q=tint((l===4&&j>1&&j<16&&r()<.59)?peat:c,r(.694,1.283));
     b.tri(a[j],a[j+1],d[j+1],q,.27);
     b.tri(a[j],d[j+1],d[j],tint(q,r(.754,1.243)),.251);
     if(l===4&&j>1&&j<N-2&&r()>.192){
       let L=lerp(a[j],d[j],.641),U=lerp(a[j+1],d[j+1],.682);
       const lift=q=>q.clone().addScaledVector(f.f,out*.66).addScaledVector(f.u,.13);
       let H=lift(L),K=lift(U);
       let W=place(H,.141,.228,0),X=place(K,.059,.214,0);
       b.quad(L,U,K,H,umber,.176);
       b.quad(H,K,X,W,peat,.114,null,fern);
       b.quad(W,X,d[j+1],d[j],turf,.137);
       for(let h=0;h<4;h++)tussock(b,r,lerp(W,X,r()),r(.47,1.267));
     }
   }
 }
 for(let id of [0,N]){
   const sign=id? -1:1;
   let top=rings.map(row=>row[id]);
   for(let h=0;h<4;h++){
     const bottom=top.map((P,l)=>{
       let q=P.clone().addScaledVector(f.u,h===3?-4:-1.489);
       if(l)q.addScaledVector(f.r,sign*r(-.538,.53)).addScaledVector(f.f,r(-.566,.555));
       return q;
     });
     for(let j=0;j<5;j++)b.quad(top[j],top[j+1],bottom[j+1],bottom[j],r.pick(strata),.298);
     top=bottom;
   }
 }
}
// Only the first cut still has a laid stone arch. Its rough voussoirs
// sit against a continuous dark bed, with a second, broken outer course.
function archStones(b,f,r,out){
 const row=(rad,z,n=23)=>Array.from({length:n+1},(_,j)=>arc(f,rad,j*PI/n,z*out));
 const a=row(R-.129,1.119),b0=row(R+1.452,1.119);
 b.band(a,b0,coalBlack,.174,false);b.band(row(R-.129,-.486),a,basalt,.169,false);
 b.band(b0,row(R+1.433,-.51),coal,.19,false);
 for(let l=0;l<2;l++){
   const n=l?31:23;
   for(let j=0;j<n;j++){
     const a=j*PI/n+.00261,d=(j+1)*PI/n-.00261;
     let q=R+(l?1.093:r(-.249,-.124)),p=l?R+r(1.511,2.124):R+1.05;
     const at=(rad,a,z)=>arc(f,rad,a,out*z);
     const ring=z=>[at(q,a,z),at(p,a,z+.017),at(p,d,z+.047),at(q,d,z)];
     let h=r(1.262,1.562)-(l?.265:0);
     let lip=ring(h),c=tint(r.pick(stones),r(.841,1.263));
     b.band(ring(-.52),lip,tint(c,.725),.145);
     b.cap(lip,c,.18);
     if(r()<.552){
       let q=lerp(lip[1],lip[2],r(.142,.889)),g=lerp(lip[0],lip[1],.758);
       b.tri(lip[1],q,place(g,.011,.023,.026*out),r.pick([lichen,peat,0x746e3f]),.124);
     }
   }
 }
 for(let sign of [-1,1]){
   const pt=(x,y,z)=>f.xyz(mid+sign*(R+x),y,z*out);
   b.bar(pt(.938,1.897,-.32),pt(.938,1.897,1.11),2.032,5.759,coal,.19);
   for(let j=0;j<8;j++){
     const h=spring-.344-.701*j,p=.812+r(-.063,.063),c=r.pick(stones);
     b.bar(pt(p,h,-.244),pt(p,h,r(1.246,1.546)),2.069,.647,c,.179);
     b.bar(pt(p+1.486,h,-.18),pt(p+1.486,h,r(.818,1.253)),.823,.656,r.pick(stones),.157);
   }
   b.bar(pt(.858,4.834,-.723),pt(.858,4.834,1.773),2.582,.36,0xa79474,.134);
 }
}
function frame(b,land,r,s,kind,outer=false){
 const f=land.route.frame(s),p=(x,y,z=0)=>f.xyz(mid+x,y,z);
 // Split oak pit props, iron dogs and bolted fishplates. All timbers
 // are laid out in the local track frame, even on the falling grade.
 const plank=(a,c,w=.413,h=.638,color=oak)=>{
   b.bar(a,c,w,h,tint(color,r(.727,1.132)),.189,f.f);
   const shadow=place(a,0,0,0).addScaledVector(f.f,-h*.506);
   const end=c.clone().addScaledVector(f.f,-h*.506);
   b.bar(shadow,end,.033,.031,bark,.162,f.f);
 };
 const sea=kind===2;
 const width=R-.067;
 const points=[[-width,-.97],[-width,4.882],[-6.831,7.73],[-4.69,10.23],[-1.952,11.636],[1.952,11.636],[4.69,10.23],[6.831,7.73],[width,4.882],[width,-.97]];
 if(sea)points.splice(1,3,[-width,8.99],[-5.83,9.037],[-4.151,10.561]);
 for(let j=0;j<points.length-1;j++){
   const [x,y]=points[j],[u,k]=points[j+1],g=(j===0||j===points.length-2);
   const w=g?.686:outer?.637:.503,h=outer?.858:.675;
   plank(p(x,y),p(u,k),w,h,outer?0x916645:0x78533b);
   if(j===0)continue;
   let length=outer?.324:.251;
   const center=p(x,y,-h*.503);
   const pad=center.clone().addScaledVector(f.f,-.085);
   b.rod(center,pad,length,coalBlack,6,.381,length,false);
   for(let k of [-1,1]){
     const t=p(x+k*.133,y,-h*.503-.084);
     b.rod(t,t.clone().addScaledVector(f.f,-.105),.069,0x8e7c63,7,.454);
   }
 }
 for(let k of [-1,1]){
   const x=width*k;
   let h=sea&&k===-1?8.77:4.738;
   plank(p(x,2.016,.286),p(x-k*1.052,5.274,.286),.336,.363,bark);
   for(let y of [.718,1.355,3.416,h-.301]){
     const a=p(x,y-.138),d=p(x,y+.114);
     b.bar(a,d,.759,outer?.982:.83,iron,.294,f.f);
     b.rod(p(x,y,-.49),p(x,y,-.535),.102,0xa08865,6,.41);
   }
   b.bar(p(x,-1),p(x,1.08),1.031,1.056,slate,.255,f.f);
   if(k!==-1&&!outer&&kind===1)continue;
   const X=x-k*1.209,H=outer?4.346:3.871;
   b.rod(p(x,H+.877),p(X,H+.877),.086,iron,6,.368);
   b.rod(p(x,H+1.441),p(X,H+.877),.061,iron,6,.376);
   b.rod(p(X,H+.857),p(X,H+.442),.041,copper,5,.394);
   lantern(b,land,p(X,H),outer?1.146:.914);
 }
}
function sideLight(land,b,r,s,out,wide){
 const f=land.route.frame(s);
 for(let sign of [-1,1]){
   const k=sign===1;
   if(k&&!wide)continue;
   const x=mid+(R+.596)*sign;
   const p=(u,y,z)=>f.xyz(x-sign*u,y,z*out);
   b.bar(p(0,-.85,2.11),p(0,5.012,2.184),.474,.462,bark,.176,f.f);
   for(const y of [1.07,3.866,4.766])b.bar(p(0,y,2.124),p(0,y+.173,2.137),.528,.511,iron,.325,f.f);
   b.bar(p(-.35,4.449,2.182),p(1.73,4.449,2.182),.26,.297,oak,.174);
   b.bar(p(0,3.08,2.153),p(1.17,4.44,2.182),.198,.163,oak,.179,f.f);
   b.rod(p(1.407,4.53,2.18),p(1.407,3.782,2.18),.061,iron,6,.314);
   lantern(b,land,p(1.407,3.274,2.181),1.391);
 }
}
function* cavern(land,b,faceStone,r,a,d,i){
 const route=land.route,open=i===2;
 const start=a+4.134,stop=d-4.185;
 // Fractures form longitudinal courses instead of a tiled masonry tube.
 const lengths=[a];
 for(let s=a+2.56;s<d-1.55;s+=r(1.831,3.047))if(!open||abs(s-start)>1.117&&abs(s-stop)>1.117)lengths.push(s);
 lengths.push(d);if(open)lengths.push(start,stop);
 lengths.sort((x,y)=>x-y);
 let last,g;
 const tone=Array.from({length:N},()=>r.pick(strata));
 for(let j=0;j<lengths.length;j++){
   const s=lengths[j],f=route.frame(s),row=section(f,i,j);
   if(j===0||j===lengths.length-1){
     const out=j===0?-1:1;
     face(faceStone,f,i,out,row,r);
     if(i===0)archStones(b,f,r,out);
     if(i===0)sideLight(land,b,r,s,out,true);
     yield;
   }
   if(j>0){
     const gallery=open&&g.s>=start&&s<=stop;
     const count=gallery?14:N;
     for(let k=0;k<count;k++){
       let c=tint(tone[k],r(.789,1.104));
       b.tri(row[k],row[k+1],last[k+1],c,.298);
       b.tri(row[k],last[k+1],last[k],tint(c,r(.798,1.114)),.261);
       if(r()<.393){
         const P=lerp(row[k],row[k+1],r(.169,.368));
         b.tri(row[k],P,place(lerp(row[k],last[k+1],.919),0,-.017,0),tint(c,.691),.287);
       }
     }
     for(let side of [-1,1]){
       if(side<0&&gallery)continue;
       const id=side<0?N:0;
       const leg=(f,c)=>[c,c.clone().addScaledVector(f.u,-1.858).addScaledVector(f.r,side*r(-.396,.274)),
         f.xyz(mid+side*r(R,.311+R),1.241),f.xyz(mid+side*(R+.31),-1.9)];
       const low=leg(f,row[id]),high=leg(g,last[id]);
       // Overlap the toes of separate slabs, leaving a dark backing in every fissure.
       for(let k=0;k<3;k++)b.quad(low[k],high[k],high[k+1],low[k+1],r.pick(strata),.263);
       b.quad(f.xyz(mid+side*8.718,-1.9),g.xyz(mid+side*8.718,-1.9),g.xyz(mid+side*8.718,6.52),f.xyz(mid+side*8.718,6.52),coal,.174);
     }
     if(gallery){
       const x=mid-R;
       const H=f=>f.xyz(x-1.441,9.03);
       b.quad(last[count],row[count],H(f),H(g),slate,.26);
       b.quad(H(f),H(g),g.xyz(x-2.227,15.31),f.xyz(x-2.227,15.31),basalt,.234);
       for(let [y,w,h,c] of [[8.873,2.331,.742,bark],[8.438,1.363,.313,oak],[.291,1.389,.748,stone],[.796,1.118,.216,oak]]){
         b.bar(f.xyz(x-.163,y),g.xyz(x-.163,y),w,h,c,.213);
       }
       for(let k of [0,1])b.rod(f.xyz(x,1.344+k*.482),g.xyz(x,1.344+k*.482),.051,rope,5,.195);
     }
     for(let k of [-1,1]){
       const P=(F,x,h)=>F.xyz(x*k,h);
       const verge=F=>P(F,k===-1?6.886:10.336,-.663);
       b.quad(P(f,3.172,-.39),P(g,3.172,-.39),verge(g),verge(f),r.pick([0x4a4743,0x5b5145,slate]),.35);
       b.bar(P(f,3.867,-.436),P(g,3.867,-.436),.191,.247,bark,.163);
       if(k===1)for(let h of [.238,.611]){
         b.rod(f.xyz(8.049,h),g.xyz(8.049,h),.074,h>.3?copper:iron,6,.352);
       }
     }
   }
   last=row;g=f;
   if(j%8===0)yield;
 }
 if(open){
   for(let j=0;j<=4;j++){
     let s=mix(start,stop,j/4),f=route.frame(s);
     frame(b,land,r,s,i,true);
     const x=mid-R;
     const p=(u,y)=>f.xyz(x-.228,y,u);
     b.bar(p(0,-.811),p(0,8.702),1.353,1.281,bark,.187,f.f);
     for(let sign of [-1,1]){
       b.bar(p(0,5.38),p(sign*2.63,8.581),.423,.613,oak,.188,f.r);
       b.bar(p(0,.195),p(sign*1.361,2.593),.386,.465,bark,.198,f.r);
     }
     for(let h of [1.113,2.672,5.657,8.13])b.bar(p(0,h),p(0,h+.292),1.479,1.396,iron,.419,f.f);
     yield;
   }
 }else{
   for(let j=0;j<(i?4:3);j++){
     const s=i?mix(a+.182,d-.416,j/3):mix(a+5.966,d-6.357,j/2);
     frame(b,land,r,s,i,!!i&&(j===0||j===3));
     yield;
   }
 }
}
function* bluff(land,r,a,d,i){
 const {route}=land,b=new Shape();
 const near=route.frame(a),far=route.frame(d);
 const seal=(first,type=0)=>{
   for(let j=first;j<b.pos.length;j+=3){
     const P=v().fromArray(b.pos,j);
     for(const [f,k] of [[near,1],[far,-1]]){
       const offset=P.clone().sub(f.p).dot(f.f)*k;
       const h=P.y-f.p.y;
       const lip=-1.252-2.914*smooth(14.267,26,h)-1.486*cos(.604*P.x+.149*P.z);
       if(offset<lip)P.addScaledVector(f.f,k*(lip-offset));
     }
     const q=route.atZ(P.z);
     if(!type)P.y=max(P.y,q.y+13.23+.335*(sin(P.x*2.1)+1.));
     else if(type===1)P.x=min(P.x,q.x-8.297-.957*smooth(10.,.3,P.y-q.y));
     else P.x=max(P.x,q.x+10.201);
     P.toArray(b.pos,j);
   }
 };
 for(let s=a+1.593;s<d;s+=r(3.637,5.75)){
   const f=route.frame(s);
   const H=[28.761,38.348,24.57][i]+5.782*sin((s-a)*.283)+r(-3.242,4.5);
   const rock=(x,h,w,l,height,lean=0,grass=true,rough=.831)=>{
     const p=f.xyz(x,h,r(-2.362,1.23));
     column(b,p,w,l,height,r,{lawn:grass,lean,tilt:.178,rough,aft:r(-2.66,2.632)});
   };
   let first=b.pos.length;
   for(let j=-2;j<=2;j++)rock(j*6.02+r(-1.318,1.381),13.25,r(4.552,8.428),r(4.417,7.389),
       max(3.51,H+j*4.511-13.82+r(-4.763,5.791)),r(-4.858,4.537));
   seal(first);
   first=b.pos.length;
   for(let j=0;j<3;j++)rock(r(10.879,15.156),-3.3,r(2.106,6.038),r(3.041,5.914),r(.481,.916)*H,r(-2.634,3.55),r()>.213);
   seal(first,2);
   if(i!==2||s<a+3.1||s>d-1.9){
     first=b.pos.length;
     for(let j=0;j<5;j++){
       let x=-r(9.417,13.821)-j*1.566;
       rock(x,-10.91,r(2.434,5.12),r(2.843,5.263),
         max(9.71,H+r(-5.862,2.517)+1.156-j*4.347),r(-2.413,3.184),r()>.337);
     }
     seal(first,1);
   }
   yield;
 }
 // Small broken spurs bed the ends of the headland in the sea.
 for(let sign of [-1,1]){
   const F=sign<0?near:far,first=b.pos.length;
   for(let j=0;j<12;j++){
     const p=F.xyz(-r(10.633,16.316),-14.463,sign*r(1.841,5.827));
     const h=j<3?r(24.714,33.48):r(7.668,20.21);
     column(b,p,r(1.411,3.44),r(1.825,3.844),h,r,{rough:.862,spike:j<3?0:.487,lawn:j<3,tilt:.087,lean:r(-2.1,2.063)});
   }
   for(let a=first;a<b.pos.length;a+=3){
     const q=route.atZ(b.pos[a+2]);
     b.pos[a]=min(b.pos[a],q.x-7.411);
   }
   yield;
 }
 // Dark core behind the jointed face. Keep it clear of the arched cavity.
 const n=ceil((d-a)/1.932);
 for(let j=0;j<n;j++){
   const f=route.frame(mix(a+.836,d-.893,j/n)),g=route.frame(mix(a+.836,d-.893,(j+1)/n));
   const band=(x,y,w,h)=>b.bar(f.xyz(x,y),g.xyz(x,y),w,h,basalt,.326);
   band(mid,15.784,22.527,4.231);
   band(12.963,7.253,5.68,18.211);
   if(i===2){
     band(-7.852,12.843,4.225,5.639);
     if(f.s<a+3.01||g.s>d-3.01)band(-8.872,5.298,2.63,12.755);
   }else band(-9.197,6.814,3.627,17.356);
 }
 b.mesh(land.view.terrain,land.ground).name='Grass-capped headland';
}
export function* portals(land){
 const r=rng(land.seed+21341);
 for(let i=0;i<cuts.length;i++){
   const [a,d]=cuts[i],b=new Shape(),cliff=new Shape();
   yield* bluff(land,r,a,d,i);yield;
   yield* cavern(land,b,cliff,r,a,d,i);
   cliff.mesh(land.view.terrain,land.ground).name='Cut face '+(i+1);
   b.mesh(land.view.seaFX.stone||land.view.surface,land.ground).name='Wild cut '+(i+1);
   yield;
 }
}


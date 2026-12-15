import {T,v,axisY,axisX,axisZ,sin,cos,TAU,PI,sqrt,abs,max,min,mix,clamp,smooth,lerp,place,turn,blend,tint,rng,hash,noise,fbm,cross,dir,floor,ceil,mod,windowed,atan2,exp} from './math.js';
import {Shape} from './shape.js';
import {curve} from './astronomy.js';
import {Soil,scatter} from './ground.js';
import {Cast,site,trail,signs,reply} from './wild.js';

const night=0x1f1b3c,blue=0x454775,porcelain=0xfff5d4,beige=0xd9b797,amber=0xff9622,sun=0xffff76,scarlet=0xfe3e2a;
function frame(b,p,r,c,h=.69,t=1.24,finish=.37){
 for(let k of signs){
   b.block(place(p,k*r,0,0),h,2*r-h,t,c,finish);
   b.block(place(p,0,k*r,0),2*r+h,h,t,c,finish);
 }
}
function prism(b,p,r,c,finish=.35){
 let ring=[v(r),v(0,0,-r),v(-r),v(0,0,r)].map(q=>q.add(p));
 for(let j=0;j<4;j++)for(let k of signs){
   b.tri(ring[j],ring[(j+1)%4],place(p,0,k*1.641*r,0),k>0?c:tint(c,.83),finish);
 }
}
function compass(layer){
 let b=new Shape();
 const r=16.48+2.19*layer,c=[night,porcelain,night][layer];
 frame(b,v(),r,c,1.217,1.361);
 frame(b,v(0,0,.723),r,layer===1?night:amber,.117,.159,layer===1?.54:-.732);
 for(let k of signs){
   for(let h of signs){
     let a=v(k*r,h*r);
     b.block(a,2.437,2.436,2.167,layer===1?night:porcelain,.52);
     b.block(place(a,0,0,1.113),1.478,1.478,.166,scarlet,-.382);
     b.block(place(a,0,0,1.244),.627,.627,.211,sun,-.86);
   }
   for(let j=-10;j<=10;j++){
     let q=r*j/11,d=j%5===0?.841:.268;
     b.block(v(q,r*k,.726),.088,d,.143,amber,-.41);
     b.block(v(r*k,q,.726),d,.088,.143,amber,-.41);
   }
 }
 return b;
}
function door(b,p,side,c,yaw=0){
 const q=(x,y,z)=>turn(v(x,y,z),yaw).add(p),bar=(x,y,z,w,h,d,ink,f=.15)=>b.block(q(x,y,z),w,h,d,ink,f,yaw);
 for(let k of signs){
   bar(k*1.785,3.42,0,.54,6.84,.726,c,.312);
   bar(k*1.688,3.42,.383,.11,6.56,.078,amber,-.815);
   bar(k*1.792,.48,0,.88,.93,1,c);
 }
 bar(0,6.883,0,4.27,.546,1.04,c);
 bar(0,7.226,0,4.71,.166,1.17,amber,-.61);
 bar(0,3.436,-.313,3.174,6.884,.14,side>0?0xff621e:night,side>0?-.884:.22);
 // A red door swings open into empty space. Stray keys drift above it.
 const dir=yaw-side*.91;
 let pt=q(side*1.61,3.33,.04);
 b.block(turn(v(-side*1.56),dir).add(pt),3.193,6.482,.208,scarlet,.41,dir);
 for(let k of signs){
   b.block(turn(v(-side*1.54,1.47*k,.111),dir).add(pt),2.48,2.32,.13,0xd52436,.31,dir);
 }
 let knob=turn(v(-side*2.741,0,.31),dir).add(pt);
 b.orb(knob,.233,.233,.233,amber,7,4,.71);
 // A floating key above the lintel
 b.hoop(q(0,10.47,0),turn(axisZ,yaw),.83,.169,amber,9,6,-.64);
 bar(0,8.871,0,.28,1.938,.286,amber,-.525);
 bar(.32,8.01,0,.719,.23,.313,amber,-.525);
 bar(.296,8.432,0,.548,.231,.313,amber,-.525);
}
function staircase(id){
 const b=new Shape(),r=rng(11+id),A=id%2?night:porcelain,B=id%2?porcelain:night;
 let trail=v(-8.4,-.746,8.4);
 const spans=id===2?5:4;
 for(let j=0;j<spans;j++){
   let yaw=j*PI*.5,col=j%2?B:A,accent=j%2?A:B;
   let step=(x,y,z)=>turn(v(x,y,z),yaw).add(trail);
   b.block(trail,4.86,1.4,4.86,col,.211);
   b.block(place(trail,0,-.477,0),4.897,.144,4.897,amber,-.32);
   if(j===1||j===3){
     let q=step(1.461,-.66,1.311);
     b.rod(q,place(q,0,-12.741,0),.541,accent,4,.2,.352,false);
     prism(b,place(q,0,-13.6,0),.682,amber,-.421);
   }
   let n=13,h=.561;
   if(id===1&&j>1)h*=-1;
   for(let k=0;k<n;k++){
     let x=2.418+11.965*(k+.5)/n,y=h*(k+1);
     let top=step(x,y,0);
     b.block(top,1.001,1.38,3.917,col,.223,yaw);
     b.block(step(x,y+.632,0),.975,.131,3.996,k%4===3?amber:accent,.32,yaw);
     if((k+1)%4===0){
       let t=step(x,y+.799,1.768);
       b.block(t,.271,1.311,.271,col,.32);
       b.block(place(t,0,.831,0),.321,.321,.321,amber,-.631);
     }
   }
   b.bar(step(1.61,-.35,0),step(15.2,n*h-.45,0),3.771,.97,accent,.31);
   b.bar(step(2.39,1.93,1.79),step(14.48,1.93+n*h,1.79),.124,.132,amber,.39);
   if(j===1&&id%2===0)door(b,place(trail,0,.712,0),-1,accent,yaw+PI*.5);
   trail=step(16.8,h*n,0);
 }
 b.block(trail,5.28,1.4,5.28,A);
 door(b,place(trail,0,.73,0),1,B,PI*(spans-1)*.5);
 return b;
}
function monolith(id){
 const b=new Shape(),r=rng(id+87),c=id%2?night:porcelain,k=id%2?porcelain:night;
 b.block(v(0,9),10,23,10,c);
 b.block(v(0,19.42),10.33,.658,10.33,k);
 for(let j=0;j<5;j++){
   let h=r(12,26);
   const p=v(r(-5,5),18,r(-5,5));
   b.block(p,3.6,h,3.6,r()<.5?c:k);
   b.block(place(p,0,h*.5,0),3.63,.433,3.63,j===2?scarlet:amber,-.52);
   for(let q of signs){
     b.block(place(p,1.833*q,h*.352,.794),.067,h*.242,.26,k===night?amber:night,.381);
     b.block(place(p,.89*q,h*.352,1.833),.26,h*.242,.067,k===night?amber:night,.36);
   }
 }
 if(id===3){
   b.rod(v(1,23),v(1,41),1.621,k,4,.28,.058,false);
   prism(b,v(1,43),1.683,amber,-.55);
 }
 for(let y=3;y<=15;y+=4){
   b.block(v(0,y,5.033),8,.413,.172,k);
   for(let j=-3;j<=3;j+=2)b.block(v(j,y+.781,5.018),.337,1.37,.123,r()<.51?k:scarlet,.28);
 }
 return b;
}
function chess(id){
 // Pawns, rooks and a few solemn bishops marooned on the water.
 let c=id%2?porcelain:night,b=new Shape(),rook=id>1;
 for(let [h,d1,d2,y,k] of [
   [.51,2.14,2.14,.25,c],[.52,2.11,1.64,.77,c],[.21,1.74,1.68,1.132,amber],
   [.427,1.796,1.47,1.416,c],[2.69,1.436,rook?1.133:.684,2.966,c],[.507,rook?1.121:.682,1.481,4.554,c],
   [.197,1.472,1.472,4.89,amber],[.286,1.473,1.342,5.13,c]
 ])b.cyl(v(0,y,0),d1,h,k,12,.597,d2);
 if(rook){
   b.cyl(v(0,5.632),1.42,.931,c,12,.46);
   for(let j=0;j<7;j++){
     let a=j*TAU/7;b.block(turn(v(0,6.366,1.017),a),.629,.78,.74,c,.42,a);
   }
 }else b.orb(v(0,6.32),1.49,1.49,1.49,c,14,9,.69);
 return b;
}
function origamiWing(k,c){
 let b=new Shape();
 let a=v(0,.091,.283),p=v(.012,0,-.436),m=v(k*.637,.244,.519),d=v(k*2.116,.033,-.461);
 b.tri(a,m,p,tint(c,.776));
 b.tri(p,d,m,c);
 b.tri(m,d,v(k*1.16,.112,.088),0xef411e,-.297);
 return b;
}
function origamiBody(){
 let b=new Shape(),p=v(0,-.241,.019),head=v(.086,.592,-.98),tail=v(-.086,.517,1.265);
 for(let k of signs){
   let f=v(k*.177,.067,-.416),t=v(k*.158,.05,.24);
   b.tri(f,t,p,k>0?porcelain:0xff6134);
   b.tri(f,p,head,scarlet);b.tri(t,p,tail,amber);
   b.tri(head,v(.091,.49,-1.326),v(k*.071,.39,-.848),night);
 }
 return b;
}
export function* parallax(land){
 const {route,rand:r,level,view}=land;
 let cast=new Cast(land),windows=[],birds=[],stones=[],pawns=[];
 for(let j=0;j<3;j++){
   const s=[89,219,383][j],F=route.frame(s),q=F.xyz(0,4.5);
   for(let k=0;k<3;k++){
     const g=cast.root(q,1,atan2(-F.f.x,-F.f.z));
     let m=cast.part(g,'compass'+k,()=>compass(k),v(0,0,-k*1.556));
     windows.push({m,j,k});
   }
   yield;
 }
 for(let k of signs){
   for(let s=-52;s<587;s+=r(24,39)){
     let j=r.int(0,3),size=r(.699,2.733);
     let p=site(land,s,k*r(102,174),89);
     p.y=level-1.377;
     land.put('pylon'+j,()=>monolith(j),p,v(size,r(.496,1.37),size),r.pick([0,.787]));
     for(let n=0;n<2;n++){
       let q=site(land,s+r(-34,34),k*r(148,277),95);
       q.y=level;land.put('pylon'+j,()=>monolith(j),q,r(1.161,2.772),0);
     }
   }
   yield;
 }
 for(let h=0;h<4;h++){
   for(let j=-1;j<=12;j++){
     if(r()<.43)continue;
     let s=j*45+r(-9,9),k=h%2?-1:1;
     let p=site(land,s,k*r(16,53),k>0?19:12);
     p.y=level-.2;
     const m=cast.part(null,'chess'+h,()=>chess(h),p,r(1.21,3.26),r(-.53,.83));
     pawns.push({m,p,k,offset:r(0,7.2),id:h});
   }
   yield;
 }
 for(let j=0;j<19;j++){
   let s=4+28*j,side=j%2===0?-1:1;
   let id=j%4,scale=r(.782,1.293),x=side*r(29.9,45.88);
   let p=site(land,s,x,15+scale*17.711);
   p.y=r(-10.2,3.281)+(id===1?10.5:0);
   let m=cast.part(null,'stairs'+id,()=>staircase(id),p,scale,r(-.643,.542));
   if(j%4===0)m.rotation.z=PI*.5;
   windows.push({m,y:p.y,s,tilt:m.rotation.z});
   if(j%5===1){
     let a=place(p,side*24.2,r(26,44),r(-23,26));
     let q=cast.part(null,'stairs'+id,()=>staircase(id),a,.771,r(-.944,1.544));q.rotation.z=PI;
   }
   yield;
 }
 for(let i=0;i<115;i++){
   let s=r(-40,527),k=r.sign(),x=k*r(13.89,66);
   let p=site(land,s,x,k>0?17:11);
   let size=r(.427,2.33);
   p.y=r(-7.491,38.5);
   let j=r.int(0,2);
   let m=cast.part(null,'prism'+j,()=>{
     const b=new Shape();
     prism(b,v(),1,[amber,scarlet,night][j],j===2?.37:-.382);
     b.hoop(v(),axisY,1.331,.047,amber,4,4,-.631);
     return b;
   },p,size);
   stones.push({m,p,k,s,size,i});
 }
 yield;
 // Cranes peel off the steps and glide above the observation coach.
 for(let j=0;j<5;j++){
   let s=91.48*j+38,side=j%2===0?1:-1;
   for(let k=-5;k<=5;k++){
     let c=k%3===0?porcelain:scarlet;
     let g=cast.root(v(),k? r(.536,1.27):1.761),a=r(-.8,.8);
     cast.part(g,'crane',origamiBody);
     let wings=signs.map(d=>cast.part(g,'paper'+d+c,()=>origamiWing(d,c)));
     birds.push({g,wings,s:s+abs(k)*3.1,j,k,a,side});
   }
 }
 land.updaters.push(state=>{
   const {age:t,s:now}=state;
   for(let {m,p,k,offset,id} of pawns){
     const time=mod(t+offset,9.6);
     const shift=windowed(1.71,2.635,6.51,7.435,time);
     m.position.x=p.x+k*(shift/.109);
     m.position.y=p.y+4.83*shift*(1-shift)*(id<2?3.22:1.522)+2.156*reply(state,land.route.atZ(p.z).s)*(1+cos(6.18*t+offset*.151));
     m.rotation.z=.174*k*sin(TAU*shift);
   }
   for(let a of windows){
     if(a.k!==undefined){
       a.m.rotation.z=PI*(a.j*.25+.042*a.k)+t*(.151-.048*a.k)+.134*sin(t*.91+a.k);
     }else{
       a.m.position.y=a.y+.768*sin(.77*t+a.s);
       a.m.rotation.z=a.tilt+.08*cos(.403*t+a.s);
     }
   }
   for(let {m,p,s,i} of stones){
     m.position.y=p.y+1.13*sin(t*1.23+i);
     m.rotation.set(.376*sin(t*.621+s),i+.961*t,.372*cos(t*.925+i));
   }
   for(let {g,wings,s,j,k,a,side} of birds){
     let dt=t-(s-32)/18;
     let f=route.frame(s-5.3*abs(k)+dt*4.47);
     let x=side*(-14.22+dt*9)+k*3.22;
     const greet=reply(state,s);
     let p=f.xyz(x,12.61+abs(k)*.29+1.21*sin(dt+.47*j)+a);
     // Banking cranes lift over the camera before they roll in reply.
     // The longest wingtips are almost four metres from the pivot.
     g.position.copy(p);
     g.position.y+=greet*(1.41*sin(t*5.87+.63*k)+1.461+2.973*smooth(39,21,abs(f.s-now)));
     g.rotation.set(.135*sin(t+a),atan2(-f.f.x,-f.f.z)-side*1.08,(.196+.941*greet)*cos(t*.582+k*.4+greet*6.28),'YXZ');
     for(let h=0;h<2;h++)wings[h].rotation.z=signs[h]*(.242+.599*sin(t*4.92+a+.786*k));
   }
 });
 cast.finish();
 land.particles=({age:t,s,high},lights)=>{
   if(high>.965)return;
   for(let {m,s:q,size,i} of stones){
     if(q<s-23||q>s+160||i%3===1)continue;
     lights.add(m.position,size*4,size*4,0xffa532,(1-high)*.441,.52,t*.5);
   }
 };
}

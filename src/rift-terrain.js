import {v,place,abs,TAU,cos,sin,smooth,tint,blend,rng,noise} from './math.js';
import {Shape} from './shape.js';

// The basin curves up behind the front ranks so a rider can see the
// rolling collision lines all the way to the shoulders of the valley.
export function floorAt(x,z){
 const a=abs(x),edge=smooth(4,41,a);
 const slope=smooth(8,128,a);
 return -1.68+edge*(2.53+1.72*sin(.055*z+.031*x)+1.02*cos(.13*x-.052*z))+
   slope*(18+4.31*cos(.024*x+.036*z)+2.72*sin(.111*x+.027*z))+
   smooth(112,223,a)*(21+14*sin(.043*x+.013*z))+
   smooth(484,661,-z)*(20+8*cos(.063*x))+
   4.17*smooth(-5,-13,x)*smooth(-53,-28,x)*smooth(-155,-190,z)*smooth(-293,-263,z);
}

function* basin(land){
 const {route,rand:r}=land;
 let last,b=new Shape();
 for(let j=-34;j<=180;j++){
   const row=[],z=-4*j,mid=route.atZ(z).x;
   for(let k=-70;k<=70;k++){
     const x=4*k+r(-.71,.71),w=z+r(-.66,.66),y=floorAt(x,w);
     const vein=noise(x*.044,w*.089,16),high=noise(x*.057,w*.096,245);
     const stripes=.5+.5*sin(.264*x-.185*w+7*vein);
     let c=blend(0x531e79,0xaf5798,.52*vein+.19*stripes+.29*high);
     c=blend(c,0xda7792,.64*smooth(12,35,y));
     row.push({p:v(mid+x,y,w),c});
   }
   if(last)for(let k=1;k<row.length;k++){
     const a=last[k-1],d=last[k],e=row[k],f=row[k-1];
     b.tri(a.p,d.p,e.p,blend(d.c,a.c,.32));
     b.tri(a.p,e.p,f.p,blend(f.c,e.c,.32));
   }
   if(j%20===0||j===180){b.mesh(land.view.terrain,land.ground);b=new Shape();yield}
   last=row;
 }
}

// Wind-carved stacks and the smaller pieces suspended above them use
// the same rings of basalt. Thin layers of luminous ore run through both.
function crag(id,aloft){
 const b=new Shape(),r=rng(787+109*id),n=r.int(8,11);
 const band=r.pick([0xf350a4,0x36eed4,0xffaa65]),mass=0x4e236d;
 const rings=aloft?[
   [-.93,.06,mass],[-.51,.44,0x692794],[-.425,.47,band],[-.32,.56,mass],
   [-.09,.93,0x853484],[.24,1,0xcf5e93],[.35,.81,0xff9c91]
 ]:[
   [-.19,1,mass],[.06,.82,0x66327c],[.21,.54,mass],[.42,.367,0x763a8c],
   [.477,.407,band],[.49,.41,0x441f64],[.66,.58,0x8d3e84],[.81,.93,0xbc5b93],
   [.867,.986,0x733684],[.912,.929,0xcc658d],[1,.75,0xffaf99]
 ];
 const profile=[...Array(n)].map(()=>r(.8,1.18));
 const lean=r(-.73,.73);
 let last;
 for(const [y,w,c] of rings){
   const row=profile.map((q,j)=>{
     const a=TAU*j/n+.49*y;
     return v(cos(a)*w*q+lean*y+.24*sin(4*y),y+(q-1)*.112,-sin(a)*w*q);
   });
   if(last){
     for(let j=0;j<n;j++){
       const k=(j+1)%n;
       b.quad(last[j],last[k],row[k],row[j],tint(c,r(.79,1.07)),c===band?-.68:0);
     }
   }else b.cap(row,mass,0,true);
   last=row;
 }
 b.cap(last,0xe885a2);
 return b;
}

// Bell-shaped, bioluminescent plants, with fine dangling feelers under
// the rim. Different heights keep the sight lines through the mobs open.
function canopy(id){
 const b=new Shape(),r=rng(8209+id),mint=id%2;
 const petal=mint?0x1ab8b6:0xf24b88,dew=mint?0xbaff67:0xffce59;
 const stem=0x411956;
 const pt=t=>v(.23*sin(t*3.71+id),t,.12*sin(t*4.9));
 let last=pt(-.12);
 for(let i=1;i<=6;i++){
   const u=i/6,p=pt(u);
   b.rod(last,p,.071-.041*u,stem,7,.18,.059-.025*u,true,false);
   if(i===4||i===5)b.orb(p,.061,.028,.061,dew,7,3,-.59);
   last=p;
 }
 const size=r(.256,.397);
 b.orb(last,size,.169,size,petal,13,6,.39,true,.42);
 b.orb(place(last,0,-.029,0),size*1.032,.054,size*1.032,dew,13,4,-.5);
 for(let j=0;j<9;j++){
   const a=j*TAU/9,x=cos(a),z=sin(a),q=size*r(.47,.85);
   const p=place(last,x*q,.167*Math.sqrt(1-(q/size)**2),z*q);
   b.orb(p,.036,.015,.036,dew,6,3,-.34);
   if(j%2)continue;
   const tip=place(last,size*x*.89,r(-.42,-.19),size*z*.89);
   b.rod(place(last,size*x*.91,-.04,size*z*.91),tip,.0054,petal,4,0,.004);
   b.orb(tip,.018,.032,.018,dew,6,3,-.89);
 }
 return b;
}

function fronds(id){
 const b=new Shape(),r=rng(781+id);
 const colors=[0xfe588f,0x1ef0cd,0xff9c2f],c=colors[id];
 for(let j=0;j<7;j++){
   const a=TAU*j/7,h=r(.38,1.09),x=r(.24,.83);
   const p=v(x*cos(a),h*.68,x*sin(a)),w=v(.15*sin(a),0,-.15*cos(a));
   const tip=v(p.x*1.21,h,p.z*1.21);
   const left=p.clone().sub(w),right=p.clone().add(w);
   b.tri(v(),left,p,c);b.tri(v(),p,right,tint(c,.7));
   b.tri(p,left,tip,blend(c,0xffef86,.5),-.36);
   b.tri(p,tip,right,c,-.36);
 }
 b.orb(v(0,.04),.54,.36,.49,0x562864,7,4,.11,false);
 return b;
}

export function* riftTerrain(land){
 yield* basin(land);
 const {route,rand:r}=land;
 for(let i=0;i<192;i++){
   const z=r(-740,105),k=r.sign(),x=k*r(108,255);
   const y=floorAt(x,z)-3,h=r(18,94),w=r(9,29);
   const p=v(route.atZ(z).x+x,y,z),id=i%5;
   land.put('mesa'+id,()=>crag(id,false),p,v(w,h,w*r(.65,1.24)),r(0,TAU));
   if(i%2){
     const q=place(p,r(-15,15),h+r(13,31),r(-16,16));
     land.put('float'+id,()=>crag(id,true),q,r(4,16),r(0,TAU));
     for(let j=0;j<3;j++)land.put('float'+id,()=>crag(id,true),place(q,r(-19,19),r(-19,23),r(-17,17)),r(1.1,4.5));
   }
   if(i%34===0)yield;
 }
 for(let k of [-1,1]){
   for(let z=54;z> -625;z-=r(17,32)){
     const mid=route.atZ(z).x;
     const x=k*r(47,103),p=v(mid+x,floorAt(x,z)-1,z);
     for(let i=0;i<4;i++){
       const q=i?place(p,r(-8,8),-.7,r(-7,7)):p;
       const id=r.int(0,3);
       land.put('bell'+id,()=>canopy(id),q,i?r(4,19):r(17,41),r(0,TAU));
     }
   }
   yield;
   for(let z=63;z> -572;z-=r(.69,1.93)){
     const x=k*(r()<.62?r(3.18,5.72):r(8,54)),p=v(route.atZ(z).x+x,floorAt(x,z)-.13,z);
     const id=r.int(0,2);
     land.put('fronds'+id,()=>fronds(id),p,r(.42,abs(x)<6?1.39:2.4),r(0,TAU));
     const q=place(p,r(-1,1),-.048,r(-1,1));
     land.put('pebble',()=>crag(3,true),q,v(r(.18,.74),r(.15,.54),r(.29,1)),r(0,TAU));
   }
   yield;
 }
}

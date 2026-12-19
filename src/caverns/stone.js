import {v,turn,place,rng,fbm,PI,TAU,axisY,max,min,abs,smooth,sin,cos,mix,blend} from '../math.js';
import {Shape,Instances} from '../shape.js';

function bulb(s,c,w){
 const a=max(0,1-((s-c)/w)**2);
 return a*a*(2-a);
}
export function bounds(s){
 const a=bulb(s,42,96),b=bulb(s,207,76),c=bulb(s,365,87);
 // Cut higher lunettes in the rock where the supply lines cross.
 const bridge=bulb(s,117,15)+bulb(s,270,16);
 const throat=smooth(-90,-17,s)*smooth(476,430,s);
 return {
   half:17.6-5.7*throat+38*a+36*b+60*c+6.2*bridge,
   height:18.8-4.2*throat+24*a+21*b+50*c+7.8*bridge,
   offset:5.17*sin(s*.032)*max(a,b,c)
 };
}

const basalt=0x354562,lime=0x517085,depth=0x273553;
function stoneMesh(b,land,outer=false){
 const m=b.mesh(land.view.terrain,land.ground);
 const sphere=m.geometry.boundingSphere;
 m.select=(f,eye,far,pass)=>{
   if(outer&&(pass==='shadow'||pass==='bake')){m.visible=false;return}
   const dist=pass==='mirror'?121:far;
   m.visible=eye.distanceToSquared(sphere.center)<(dist+sphere.radius)**2;
 };
 return m;
}

// Follow the sloping rail at both mouths. The cross section grows into
// three unequal chambers with low natural saddles between them.
function skin(land,s,t){
 const {half,height,offset}=bounds(s);
 const k=land.seed,route=land.route;
 const scallop=fbm(12*cos(t),s*.041,k);
 const crease=fbm(5*sin(t*3)+s*.053,s*.151,k+261);
 const buckle=sin(t*9+s*.077)+.683*sin(t*23-.05*s);
 const lip=.923+.278*(scallop-.45)+.224*(crease-.45)+.042*buckle;
 // During orbital descent the camera is above and to the right of the
 // train. Flare both mouths beyond its path, including the outer bends.
 const mouth=smooth(-72,-143,s)+smooth(438,547,s);
 const x=offset+(half+18.61*mouth)*cos(t)*lip;
 let y=(height+22.617*mouth)*sin(t)*(.904+.286*(crease-.43)+.146*(scallop-.41)+.042*buckle);
 if(t<0||t>PI)y-=4.5;
 // Close the floor of the inclined bore behind the waterline.
 if(t<-.09||t>PI+.09)y-=smooth(435,483,s)*95+smooth(-41,-128,s)*54;
 const p=route.at(s);
 p.x+=x;p.y+=y;
 const color=blend(depth,lime,.071+scallop*.32+.49*crease);
 return {p,color};
}

// The two spare courses at each division are only for the shared normals.
function gallery(land,start,end){
 const b=new Shape(),n=Shape.tile?34:56;
 const span=1.995;
 const count=Math.ceil((end-start)/span);
 for(let j=-1;j<=count+1;j++){
   const s=mix(start,end,j/count);
   for(let i=0;i<=n;i++){
     const t=mix(-.115,PI+.115,i/n);
     const {p,color}=skin(land,s,t);
     const k=b.vert(p,axisY,color,.684),a=k-n-1;
     if(j>=0&&i)b.idx.push(a-1,k-1,k,k,a,a-1);
   }
 }
 const m=stoneMesh(b,land,true);
 m.geometry.computeVertexNormals();
 m.geometry.setDrawRange(n*6,count*n*6);
}

function tooth(i){
 const b=new Shape(),r=rng(18472+i),n=Shape.tile?8:12;
 const ribs=Array.from({length:n},()=>r(.769,1.247));
 const rows=[[0,.047],[.116,.235],[.27,.312],[.386,.484],[.627,.538],[.816,.867],[1,1.18],[1.25,1.33]];
 let previous;
 for(const [t,w] of rows){
   const row=[];
   for(let k=0;k<n;k++){
     const a=TAU*k/n+.124*t;
     const d=w*ribs[k]*r(.94,1.075);
     row.push(v(d*cos(a)+.145*sin(5*t+i),t,-d*sin(a)));
   }
   if(previous)b.band(previous,row,blend(0x65869a,0x29334b,t*.71),.874);
   previous=row;
 }
 return b.geometry();
}

export function ledge(land,p,w,h,l,angle=0,seed=77,shade=0x435268){
 const b=new Shape(),r=rng(seed),n=Shape.tile?12:19;
 const ring=Array.from({length:n},(_,i)=>{
   const a=i*TAU/n;
   return [w*cos(a)*r(.92,1.038),-l*sin(a)*r(.936,1.024)];
 });
 let prev;
 for(const [y,k,c] of [[-h-.21,.913,depth],[-h*.5,.946,basalt],[-.766,1.01,shade],[-.39,1.04,shade],[0,.978,shade]]){
   const section=ring.map(([x,z])=>turn(v(x*k,y===0?0:y+r(-.118,.115),z*k),angle).add(p));
   if(prev)b.band(prev,section,c,.539);
   prev=section;
 }
 b.cap(prev,shade,.44,false,axisY);
 stoneMesh(b,land);
}

export function* caverns(land){
 for(let s=-164;s<556;s+=24){
   gallery(land,s,s+24);
   yield;
 }
 const rocks=new Instances(land.ground,land.view.flowstone),r=rng(land.seed+153);
 const points=Array.from({length:5},(_,i)=>tooth(i));
 // Columns of flowstone frame the lateral galleries and close together
 // over each narrow channel. Extra-tall flutes break up the vault.
 for(let s=-84;s<=507;s+=3){
   const {half,height,offset}=bounds(s);
   const count=half>22?9:6;
   const base=land.route.at(s);
   const crossing=abs(s-117)<8||abs(s-270)<8;
   const spur=s>190&&s<279;
   // Leave a clear, rising sightline to the crown of the idol.
   const vault=smooth(299,323,s)*smooth(409,387,s)*(.412*(s-290)+14);
   for(let i=0;i<count;i++){
     const t=r(.29,PI-.29);
     const pos=skin(land,s,t).p;
     const h=r(.12,.476)*height;
     const wide=r(.67,1.46)*h*.162;
     const tip=pos.y-h;
     const away=abs(pos.x-base.x)>11.4+wide;
     const clearance=max(crossing?15.7:spur&&pos.x<base.x?9.86:1.8,away?1.8:max(vault,11.96));
     const y=max(base.y+clearance+r(0,.94),tip);
     if(y<pos.y-.874){
       const p=v(pos.x,y,pos.z+r(-1.5,1.5));
       rocks.put(r.pick(points),p,v(wide,pos.y-y+1,wide*r(.7,1.2)),r(0,TAU));
     }
   }
   for(const k of [-1,1]){
     const w=r(1.49,4.24),x=offset+k*(half*r(.721,.981));
     const p=place(base,x,-4,r(-1.544,1.44));
     const leftTrack=spur&&k<0;
     const limit=crossing?15.1:leftTrack?(s<232?29:20):10;
     if(abs(x)>limit+w){
       const h=r(.141,.814)*height;
       p.y+=h;
       rocks.put(r.pick(points),p,v(w,h,w*r(.69,1.22)),r(0,TAU),PI);
     }
     if(half<21)continue;
     const foot=place(base,offset+k*half*r(.703,.843),-4,r(-2,2));
     const size=r(3.9,8.9);
     const h=r(2.41,12.828);
     if(abs(foot.x-base.x)<limit+size)continue;
     rocks.put(r.pick(points),place(foot,0,h,0),v(size,h,size*.76),r(0,TAU),PI);
   }
   if(!(s%24))yield;
 }
 rocks.finish();
 for(const m of land.ground.children){
   if(!points.includes(m.geometry))continue;
   const select=m.select;
   m.select=(frustum,eye,far,pass)=>{
     if(pass==='bake'||pass==='shadow')m.visible=false;
     else select(frustum,eye,min(far,pass==='mirror'?93:153),pass);
   };
 }
 // Small limestone islets at the bases of the wall settlements.
 for(const k of [-1,1]){
   for(let s=-21;s<448;s+=9){
     const {half,offset}=bounds(s);
     const w=min(half*.289,r(4.8,13.12));
     if(half<24)continue;
     const p=land.route.at(s);
     p.x+=offset+k*(half*.86);
     if(k<0&&s>189&&s<277)p.x=min(p.x,land.route.at(s).x-w-(s<232?31:21));
     p.y+=r(-1.46,5.19);
     ledge(land,p,w,p.y+5,r(6.7,13.47),0,s+284*k);
     if(!(s%3))yield;
   }
 }
}

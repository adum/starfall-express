import {T,v,axisY,axisX,axisZ,sin,cos,TAU,PI,sqrt,abs,max,min,mix,clamp,smooth,lerp,place,blend,tint,rng,hash,noise,fbm,cross,dir,floor,ceil} from './math.js';
import {Shape,Instances} from './shape.js';
import {biomeAt,city} from './line.js';
import {planetFor} from './weather.js';
import {foundry} from './foundry.js';
import {garden} from './garden.js';
import {alpine} from './alpine.js';
import {nocturne} from './nocturne.js';
import {desert} from './desert.js';
import {coast} from './coast.js';
import {iris} from './iris.js';
import {parallax} from './parallax.js';
import {upsea} from './upsea.js';
import {marrow} from './marrow.js';
import {spiral} from './spiral.js';
import {choir} from './choir.js';
import {neon} from './neon.js';
import {whiteout} from './whiteout.js';
import {grandMeridian} from './meridian.js';
import {gutterwick} from './gutterwick.js';
import {stormCape} from './cape.js';
import {voxelVale} from './voxel.js';
import {pearlReef} from './seafloor.js';
import {starLaundry} from './laundry.js';
import {mountLarkspur} from './mountain.js';
import {muralEngine} from './magitech.js';
import {infiniteLibrary} from './library.js';
import {redrock} from './oilfield.js';
import {glimmergill} from './caverns.js';
import {sleepingCourt} from './jungle.js';
import {elsewhere} from './junction.js';
import {moonbase} from './moon.js';
import {photosphere} from './sun.js';
import {lastFires} from './embers.js';
import {kingsmere} from './kingsmere.js';
import {blackjawPass} from './blackjaw.js';
import {rumbleRift} from './rumble.js';
import {pianoPalace} from './piano.js';
import {thunderbell} from './thunderbell.js';
import {lodestar} from './lodestar.js';
import {ironworks} from './ironworks.js';
import {grandCanyon} from './canyon.js';
import plateau from './canyon/plateau.bin';
import {petriPassage} from './petri.js';
import {thousandLanterns} from './lanterns.js';
import {cloudback} from './skywhale.js';
import {quarterMoon} from './arcade.js';
const visitors=[iris,parallax,upsea,marrow,spiral,choir,neon,whiteout,stormCape,grandMeridian,gutterwick,ironworks,lodestar,thunderbell,voxelVale,pearlReef,pianoPalace,rumbleRift,blackjawPass,kingsmere,lastFires,photosphere,moonbase,elsewhere,starLaundry,sleepingCourt,glimmergill,redrock,infiniteLibrary,muralEngine,mountLarkspur,quarterMoon,cloudback,thousandLanterns,petriPassage,land=>grandCanyon(land,plateau)];

// Four bands of terrain, coloured by elevation and exposure. Long views end
// in mountains that come from the same seed as the foreground settlement.
const climate=[
 [0x527785,0x568778,0x6f9785,0x80a492,0xaececc],
 [0x953e38,0xb95033,0xe07440,0xee8853,0xffc17b],
 [0x222455,0x31346a,0x374572,0x677bb5,0xcd99c4],
 [0x48618a,0x7487ab,0x8ba5c6,0xe1f3ff,0xffffff],
 [0x663457,0x834562,0xb15d6b,0xcc7c81,0xffc5b5],
 [0x58223e,0x391939,0x432045,0x291832,0x3e2240],
 [0x154865,0x187072,0x218981,0x3e9a73,0x9fe883],
 [0x382b5e,0x686195,0x8c7cac,0x9b9fdd,0xc0a4bd],
 [0x153588,0x077dae,0x1caeca,0x8decff,0x9ac8ef],
 [0x72142d,0x97213f,0xb9363d,0xd64e34,0xd3874e],
 [0x7e3a8b,0x932e76,0xb45b96,0xe593cc,0xfbaacb],
 [0x121329,0x141535,0x25284d,0x205369,0x199aba]
];
function* farRanges(land){
 let {route,i,seed,w}=land,palette=climate[i],b=new Shape();
 // The last yachts continue out into the bay beneath Bellamar's launch.
 const step=11,dx=49,dz=86,waterway=route.bella?528:432;
 let last;
 for(let j=-17;j<=dz;j++){
   let row=[];
   for(let k=-dx;k<=dx;k++){
     let x=(k+hash(k,j,seed)*.602)*step,z=(-j+hash(j,k,seed)*.602)*step;
     let dist=Infinity;
     for(let l=0;l<=waterway;l+=48){
       let q=route.points[904+l];
       dist=min(dist,(q.x-x)**2+(q.z-z)**2);
     }
     dist=sqrt(dist);
     let a=fbm(x*.0084,z*.0084,seed+54),
         m=1.-abs(noise(x*.014,z*.014,seed+10)-.5)*2,
         rough=noise(x*.037,z*.037,seed+87)-.5;
     let span=dist+54*(a-.5);
     let e=smooth(98,288,span);
     let ht=(22+(a-.38)*143+m*m*33+rough*20)*e;
     if(i===0)ht*=.591;
     if(i===3)ht*=1.419;
     if(i===2)ht*=.72;
     if(i===1)ht=(floor(ht/9)*9+3*rough)*1.12;
     if(i===4)ht*=.881;
     if(i===5)ht*=.739;
     if(i===6)ht*=.793;
     if(i===7)ht=floor(ht/30)*9;
     if(i===8)ht*=.29;
     if(i===9)ht*=.932;
     if(i===10)ht*=.721;
     if(i===11)ht*=.71;
     let y=w.water-4+ht;
     let zone=clamp(ht/(i===3?127:96)+.26*rough)*3.999;
     const c=blend(palette[floor(zone)],palette[floor(zone)+1],zone%1);
     row.push({p:v(x,y,z),c,zone});
   }
   if(last)for(let k=1;k<row.length;k++){
     const pts=[last[k-1],last[k],row[k],row[k-1]];
     if(pts.every(q=>q.p.y<w.water-.43))continue;
     for(let [a,d,e] of [[0,1,3],[1,2,3]]){
       let A=pts[a],B=pts[d],C=pts[e],n=cross(dir(A.p,B.p),dir(A.p,C.p)).normalize();
       let k0=b.count;
       let hue=blend(C.c,blend(A.c,B.c,.5),.68);
       for(let p of [A,B,C])b.vert(p.p,n,blend(hue,p.c,.37));
       b.idx.push(k0,k0+1,k0+2);
     }
   }
   last=row;if(j%9===0)yield;
 }
 b.mesh(land.view.terrain,land.ground);
}

export class Landscape {
 constructor(route,view,root,airRoot){
   this.route=route;this.view=view;
   this.seed=42565+route.index*124321;this.i=biomeAt(route.index);
   this.w=planetFor(route.index);this.level=this.w.water;this.rand=rng(this.seed);
   this.ground=new T.Group();this.atmos=new T.Group();
   root.add(this.ground);airRoot.add(this.atmos);
   this.models=new Map();this.props=new Instances(this.ground,view.surface);
   this.movers=[];this.updaters=[];this.blocks=[];
 }
 model(key,build){
   if(!this.models.has(key))this.models.set(key,build().geometry());
   return this.models.get(key);
 }
 put(key,build,p,size=1,yaw=0,roll=0){
   this.props.put(this.model(key,build),p,size,yaw,roll);
 }
 actor(key,build,p,size=1,yaw=0){
   let mesh=new T.Mesh(this.model(key,build),this.view.surface);
   mesh.userData.mobile=true;
   mesh.position.copy(p);mesh.scale.setScalar(size);mesh.rotation.y=yaw;
   this.ground.add(mesh);return mesh;
 }
 flush(){
   this.props.finish();
 }
 clear(x,z){
   const a=this.route.atZ(z);
   return abs(a.x-x)*.874+max(0,-a.s-53,a.s-492)*.619;
 }
 range(x,z){
   let m=Infinity;
   for(let j=-36;j<490;j+=11){
     const p=this.route.points[j+904];
     m=min(m,(p.x-x)**2+(p.z-z)**2);
   }
   return sqrt(m);
 }
 *build(){
   if(this.i<city)yield* farRanges(this);
   yield;
   if(this.i>=6)yield* visitors[this.i-6](this);
   else if(this.i===1)yield* desert(this);
   else if(this.i===2)yield* nocturne(this);
   else if(this.i===3)yield* alpine(this);
   else if(this.i===4)yield* garden(this);
   else if(this.i===5)yield* foundry(this);
   else yield* coast(this);
   this.flush();
 }
 update(state){
   let on=state.high<.997;
   this.ground.visible=this.atmos.visible=on;
   if(!on)return;
   for(let f of this.updaters)f(state);
 }
}


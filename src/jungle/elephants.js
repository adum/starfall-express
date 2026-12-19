import {T,v,sin,lerp,place,tint,rng,windowed} from '../math.js';
import {Shape} from '../shape.js';
import {site} from './temple.js';
import {bough} from './roots.js';

const slate=0x807985,cloud=0x948b96,ivory=0xffe0ae;
function bull(calf){
 const b=new Shape();
 b.orb(v(0,2.169,-.32),1.153,1.494,1.915,slate,16,11,.138,true,.66);
 b.orb(v(0,2.399,.791),1.092,1.212,1.148,slate,15,10,.1);
 b.orb(v(0,2.79,1.519),1.003,1.106,.981,cloud,16,11,.131,true,.697);
 b.orb(v(0,2.544,2.03),.691,.788,.612,cloud,13,9,.105,true,.782);
 for(const k of [-1,1]){
   b.orb(v(k*.293,3.512,1.61),.544,.436,.682,cloud,13,8,.128);
   const p=v(k*.715,2.909,2.137);
   b.orb(p,.146,.112,.104,0x503c3e,10,7);
   b.orb(place(p,.022*k,0,.061),.093,.088,.062,0x1d1720,10,6);
   b.orb(place(p,.044*k,.043,.11),.028,.028,.026,0xfff0d6,7,4,-.55);
   for(const z of [-1.38,.967]){
     const ankle=v(k*.67,-.268,z);
     b.rod(ankle,v(k*.693,2.05,z),.374,slate,12,.09,.529);
     b.orb(place(ankle,0,.672,0),.417,.524,.413,slate,11,8,.139);
   }
   if(!calf){
     const at=(x,y,z)=>v(x*k,y,z);
     const tusk=[at(.499,2.342,2.044),at(.588,1.994,2.61),at(.773,1.963,3.247),at(.84,2.279,3.653)];
     bough(b,tusk,[.161,.151,.082,.008],ivory,8,5);
   }
 }
 bough(b,[v(0,2.865,-1.968),v(0,1.938,-2.381),v(-.52,.577,-2.233)],[.106,.093,.024],slate,7);
 return b;
}

function ear(side){
 const b=new Shape();
 const outline=[[0,.2],[.113,.683],[.392,1.071],[.944,1.127],[1.462,.777],
    [1.494,.59],[1.395,.221],[1.456,.019],[1.215,-.371],[.764,-.931],[.499,-.821],[.11,-.373]];
 const p=(x,y,z=0)=>v(x*side,y,z-x*.143);
 const center=p(.298,.052,.237);
 for(let i=0;i<outline.length;i++){
   const a=p(...outline[i]),q=p(...outline[(i+1)%outline.length]);
   b.tri(center,a,q,i%2?0x756876:0x806d71,.114);
   b.quad(a,q,lerp(q,center,.167),lerp(a,center,.167),0xac7e74,.064);
 }
 return b;
}

// The trunk has ten linked, tapered sections. As the tip turns upward
// each spray droplet leaves at the moving tip and then follows gravity.
const joints=10;
function curl(t,k){
 const i=k/joints,u=windowed(-1.133,-.119,.718,1.714,t);
 return v(.149*i*sin(4.62*i+t*1.44),
   2.651-2.283*i+u*3.658*i*i,
   2.251+i*.537+u*1.17*sin(i*2.577));
}
const families=[
 [51,-16,1.47,.95,1.8],[45,-18,.92,.65,1.54],[56,-22,1.05,1.12,2.283],
 [326,-17,1.42,.79,16.2],[330,-25,1.15,1.069,16.81],[319,-20,.736,1.348,16.61]
];
export function elephants(land){
 const r=rng(land.seed+691);
 const model=(key,f)=>land.model('bath '+key,f);
 const herd=families.map(([s,x,scale,angle,time])=>{
   const {at,yaw}=site(land,s,x,0);
   const group=new T.Group();group.userData.mobile=true;
   group.position.copy(at(0,-3.176,0));group.rotation.y=yaw+angle;
   group.scale.setScalar(scale);land.ground.add(group);
   const part=(key,f,p)=>{
     const obj=new T.Mesh(model(key,f),land.view.surface);
     obj.position.copy(p);group.add(obj);return obj;
   };
   const calf=scale<1.16;
   part('elephant'+calf,()=>bull(calf),v());
   const ears=[-1,1].map(k=>part('ear'+k,()=>ear(k),v(k*.679,2.879,1.422)));
   const trunk=[];
   for(let i=0;i<joints;i++){
     const segment=part('section'+i,()=>{
       const b=new Shape(),radius=.338-.021*i;
       b.rod(v(0,0,-.217),v(0,0,.149),radius,tint(cloud,1-i*.021),10,.113,radius-.022);
       b.orb(v(0,0,.086),radius*.94,radius*.94,.143,slate,9,5,.079);
       return b;
     },v());
     trunk.push(segment);
   }
   const bubbles=Array.from({length:66},()=>({delay:r(0,.721),vx:r(-1.09,1.08),vy:r(4.11,6.933),vz:r(2.27,5.183),r:r(.036,.1)}));
   const drops=new T.InstancedMesh(model('water',()=>{
     const b=new Shape();b.orb(v(),.771,1.164,.79,0xcefff7,5,3,-.54);return b;
   }),land.view.surface,bubbles.length);
   drops.frustumCulled=false;group.add(drops);
   return {s,time,group,ears,trunk,drops,bubbles};
 });
 const matrix=new T.Matrix4();
 land.updaters.push(({age,s})=>{
   for(const animal of herd){
     const {time,group,ears,trunk,bubbles,drops}=animal;
     group.visible=animal.s>s-38&&animal.s<s+170;
     if(!group.visible)continue;
     const t=age-time;
     ears.forEach((e,i)=>{e.rotation.y=(i?1:-1)*(.357+.257*sin(t*4.69))});
     for(let i=0;i<joints;i++){
       const a=curl(t,i),b=curl(t,i+1),part=trunk[i];
       part.position.lerpVectors(a,b,.5);
       part.scale.z=a.distanceTo(b)/.246;
       part.quaternion.setFromUnitVectors(v(0,0,1),b.sub(a).normalize());
     }
     drops.count=0;
     for(const {delay,vx,vy,vz,r} of bubbles){
       const u=t-delay;
       if(u<0||u>1.772)continue;
       const p=curl(delay,joints);
       p.x+=u*vx;p.y+=u*(vy-5.391*u);p.z+=u*vz;
       if(p.y<.689)continue;
       const radius=r*windowed(0,.081,1.068,1.772,u);
       matrix.makeScale(radius,radius,radius).setPosition(p);
       drops.setMatrixAt(drops.count++,matrix);
     }
     drops.instanceMatrix.needsUpdate=true;
   }
 });
 return herd.map(({group})=>({node:group,y:2.26,radius:3.82}));
}

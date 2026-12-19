import {T,v,place,orient,lerp,TAU,PI,mix,rng,tint,sin,cos,dir,windowed,smooth} from '../math.js';
import {Shape} from '../shape.js';
import {bough} from './roots.js';

const coal=0x182237,cream=0xfff2d8,mango=0xffbf26;
function body(egret){
 const b=new Shape(),color=egret?cream:coal;
 b.orb(v(),.297,.284,.732,color,11,7,.12);
 if(egret){
   const neck=[v(0,.02,-.29),v(0,.052,-.749),v(0,.313,-.928),v(0,.445,-.861),v(0,.591,-1.304)];
   bough(b,neck,[.202,.163,.111,.089,.113],cream,7);
   for(const k of [-1,1]){
     b.rod(v(.112*k,-.039,.41),v(.133*k,-.233,1.51),.028,coal,5,.09,.021);
     b.rod(v(.133*k,-.233,1.51),v(.101*k,-.25,1.759),.032,mango,5);
   }
 }else{
   b.orb(v(0,.167,-.372),.329,.366,.47,0x88542c,11,6);
   b.orb(v(0,.121,-.534),.369,.406,.36,0xffc764,11,6);
   for(let j=-2;j<=2;j++){
     const p=v(j*.048,0,.364),tip=v(.136*j,-.072,1.606-.062*j*j);
     b.bar(p,tip,.183,.059,cream);
     b.bar(lerp(p,tip,.64),lerp(p,tip,.89),.186,.068,coal);
   }
 }
 const p=egret?v(0,.567,-1.365):v(0,.29,-.747);
 b.orb(p,.219,.211,.342,color,11,7,.11);
 const end=place(p,0,egret?-.078:-.211,-1.018);
 if(egret)b.rod(place(p,0,0,-.137),end,.103,0xff950f,7,.181,.006);
 else{
   bough(b,[place(p,0,-.02,-.14),place(p,0,.011,-.569),place(p,0,-.046,-.787),end],
     [.187,.147,.092,.011],0xffae0a,9,4);
   b.orb(place(p,0,.186,-.312),.17,.13,.44,0xf8910f,10,6,-.18);
   b.orb(place(p,0,.26,-.521),.139,.103,.198,0xffce29,8,5,-.194);
 }
 for(const k of [-1,1]){
   b.orb(place(p,k*.193,.061,-.093),.039,.061,.067,0xff8b04,8,5,-.32);
   b.orb(place(p,k*.22,.063,-.094),.029,.044,.045,0x1f121a,7,4);
 }
 return b;
}
function wing(egret,k){
 const b=new Shape(),feather=egret?cream:coal;
 for(let i=0;i<11;i++){
   const f=i/10,x=.141+f*.853;
   const tip=v(k*(.437+1.477*f),-.039,.713-.783*f+.247*sin(PI*f));
   const start=v(k*x,.09*sin(f*PI),-.376+.068*f);
   const p=lerp(start,tip,.708);
   const width=v(k*(.101-.024*f),0,.098*f);
   const q=start.clone().addScaledVector(width,.991),r=start.clone().sub(width);
   const l=p.clone().add(width),m=p.clone().sub(width);
   b.quad(q,r,m,l,tint(feather,1-.017*i),.036);
   b.tri(m,l,tip,feather);
   if(!egret){
     const inner=lerp(q,l,.474),edge=lerp(r,m,.474);
     b.quad(place(inner,0,.009,0),place(edge,0,.009,0),place(m,0,.009,0),place(l,0,.009,0),cream);
   }
 }
 b.orb(v(k*.695,.034,-.17),.746,.096,.301,feather,10,5);
 return b;
}

// A small fixed number of instance batches shares all joint transforms.
// Kinematics are evaluated from the ride clock so a replay starts cleanly.
function flock(land,egret,count){
 const group=new T.Object3D(),joint=new T.Object3D(),list=[];
 for(const k of [0,-1,1]){
   const g=(k?wing(egret,k):body(egret)).geometry();
   const m=new T.InstancedMesh(g,land.view.surface,count);
   m.frustumCulled=false;m.userData.mobile=true;
   m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.count=0;
   land.ground.add(m);list.push([k,m]);
 }
 return {
   reset(){
     for(const [,m] of list){m.count=0;m.instanceMatrix.needsUpdate=true}
   },
   bird(p,tangent,roll,flap,scale){
     group.scale.setScalar(scale);
     orient(group,p,tangent,roll);group.updateMatrix();
     for(const [k,m] of list){
       if(!k)m.setMatrixAt(m.count++,group.matrix);
       else{
         joint.rotation.set(0,0,k*flap);joint.updateMatrix();joint.matrix.premultiply(group.matrix);
         m.setMatrixAt(m.count++,joint.matrix);
       }
     }
   }
 };
}

// Cross from bank to bank in staggered flights. The hornbills have a
// slower, heavier wingbeat and alternate three strokes with a long glide.
export const passages=[
 [1.54,1,8,true],[4.32,-1,3,false],[7.38,1,2,false],[11.359,-1,2,false],
 [15.63,1,10,true],[18.36,-1,3,false],[22.68,-1,14,true]
];
export function flight(land){
 const r=rng(land.seed+1649),{route}=land;
 const herons=flock(land,true,40),hornbills=flock(land,false,14);
 const birds=[];
 for(const [t,k,n,white] of passages)for(let i=0;i<n;i++){
   const f=route.frame(18*t+r(-1.63,2.85));
   birds.push({f,k,white,t:t+i*(white?.172:.362),offset:r(5,17),size:r(.767,1.289)*(white?.91:1.121),
     y:r(7.77,white?12.33:10.5),rate:r(7.7,11.28),phase:r(0,TAU)});
 }
 land.updaters.push(({age})=>{
   herons.reset();hornbills.reset();
   for(const bird of birds){
     const {t,k,f,y,white,rate,size,phase,offset}=bird,dt=age-t;
     if(dt< -3.7||dt>2.5)continue;
     const climb=white?smooth(-2.17,-.25,dt):1;
     const f0=phase+age*(white?12.8:8.157);
     const glide=white?1:.28+.72*smooth(-.56,.17,sin(age*2.848+phase));
     const flap=.072+.654*sin(f0)*glide;
     const x=-k*dt*rate;
     const h=mix(-1.45,y,climb)+.162*sin(f0-.67)+.726*sin(phase+dt*1.55);
     const p=f.xyz(x,h,offset+dt*(white?4.17:6.61));
     const tangent=f.xyz(x-.11*k*rate,h+.49*sin(PI*climb),offset+dt*(white?4.17:6.61)+(white?.458:.727));
     const appear=windowed(-3.7,-2.709,2.12,2.5,dt);
     if(appear>0)(white?herons:hornbills).bird(p,dir(p,tangent),k*.178*cos(dt*2.96),flap,size*appear);
   }
 });
}

// A wave starts a new spiral of vivid wing pairs. The launch points stay
// on the stones the train was passing at the instant the player waved.
export function butterflies(land){
 const r=rng(land.seed+9821),{route}=land;
 const n=118,entries=[];
 const meshes=[];
 for(const side of [-1,1]){
   const b=new Shape();
   const p=v(0,0,-.152),q=v(0,0,.27),a=v(.39*side,.08,-.343),d=v(.461*side,.052,-.047),e=v(.278*side,.078,.356);
   b.quad(p,a,d,q,0x1dcdfb,-.736);
   b.tri(q,d,e,0x236af5,-.71);
   b.tri(a,d,v(.566*side,.053,-.267),0x151856,-.25);
   b.tri(q,p,v(.073*side,.069,.131),0x1f1759,-.33);
   const m=new T.InstancedMesh(b.geometry(),land.view.surface,n);
   m.userData.mobile=true;m.frustumCulled=false;
   m.instanceMatrix.setUsage(T.DynamicDrawUsage);land.atmos.add(m);meshes.push(m);
 }
 for(let i=0;i<n;i++)entries.push({delay:r(0,.696),side:r.sign(),size:r(.43,1.036),
   span:r(3.6,15.11),s:r(8,48),speed:r(4.2,9.361),phase:r(0,TAU),rate:r(18,33)});
 const butterfly=new T.Object3D();
 land.updaters.push(({s,age,wave})=>{
   for(const m of meshes){m.count=0;m.visible=wave>=0&&wave<3.461;m.instanceMatrix.needsUpdate=true}
   if(!meshes[0].visible)return;
   for(const e of entries){
     const t=wave-e.delay,a=e.phase+2.723*t;
     const size=e.size*windowed(0,.207,2.118,2.755,t);
     if(size<=.002)continue;
     const x=e.side*(e.span*(1-.649*smooth(0,1.286,t))+t*3.581*cos(a));
     const p=route.at(s-18*wave+e.s+e.speed*t);
     p.x+=x;p.y+=1.87+(5.332+e.size*1.581)*t+1.387*sin(a)+.254*sin(11.1*t);
     butterfly.position.copy(p);butterfly.scale.setScalar(size);
     for(const [j,m] of meshes.entries()){
       butterfly.rotation.set(.84+.52*sin(a),a*.46,(j?1:-1)*(.34+.914*sin(e.rate*t+e.phase)), 'YXZ');
       butterfly.updateMatrix();m.setMatrixAt(m.count++,butterfly.matrix);
     }
   }
 });
}

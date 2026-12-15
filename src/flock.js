import {T,v,place,sin,cos,TAU,PI,axisY,rng,smooth,clamp} from './math.js';
import {Shape} from './shape.js';

const white=0xfff8e7,pearl=0xdfe7f3,ink=0x223049,sun=0xfbb33c;
function body(crane){
 const b=new Shape();
 b.orb(v(),.132,.128,.31,white,8,5,-.14);
 let z=crane?-.788:-.297;
 if(crane){
   b.rod(v(0,.069,-.168),v(0,.115,-.523),.084,white,7,0,.054);
   b.rod(v(0,.115,-.523),v(0,.136,z),.053,ink,7,0,.047);
   for(let k of [-1,1])b.rod(v(k*.041,-.034,.19),v(k*.077,-.24,.946),.018,ink,4);
 }
 b.orb(v(0,.095,z),.085,.094,.112,white,8,5,-.18);
 b.rod(v(0,.084,z-.082),v(0,.058,z-(crane?.401:.238)),.044,sun,6,0,.006);
 if(crane)b.orb(v(0,.166,z-.006),.078,.047,.09,0xe62924,6,4);
 for(let k of [-1,1]){
   b.orb(v(.079*k,.114,z-.033),.016,.018,.018,ink,5,3);
   b.tri(v(0,.018,.108),v(.173*k,.028,.474),v(0,-.018,.43),crane?ink:pearl);
 }
 return b;
}
function wing(k,tip,crane){
 const b=new Shape(),p=(x,y,z)=>v(x*k,y,z);
 if(!tip){
   b.quad(p(.033,.046,-.117),p(.637,.114,-.174),p(.64,.138,-.082),p(.024,.08,.068),white,-.26);
   b.quad(p(.024,.08,.068),p(.64,.138,-.082),p(.64,.074,.147),p(.033,-.012,.213),crane?white:pearl,-.24);
 }else{
   b.quad(p(0,-.024,-.092),p(.413,-.102,.042),p(.427,-.109,.128),p(0,0,0),white,-.25);
   b.quad(p(0,0,0),p(.427,-.109,.128),p(.443,-.14,.267),p(0,-.064,.229),crane?ink:pearl,-.22);
   for(let j=0;j<4;j++){
     let a=.042+.055*j;
     b.tri(p(.41,-.101-j*.01,a),p(.726-.070*j,-.17-.019*j,.216+.064*j),p(.422,-.117-j*.011,a+.102),ink);
   }
 }
 return b;
}
// The elbow folds on the upstroke. A few unpowered beats between banks let
// each flock glide as its wings catch the sun.
export function flock(land,crane=false){
 const {route}=land,r=rng(land.seed+1301),birds=[];
 function flight(anchor,heading,start,n,scale){
   const fore=v(-sin(heading),0,-cos(heading)),right=v(cos(heading),0,-sin(heading));
   for(let j=0;j<n;j++){
     const side=j%2===0?-1:1,rank=Math.ceil(j/2);
     const p=anchor.clone().addScaledVector(right,rank*side*r(3.1,4.28)).addScaledVector(fore,-rank*r(2.75,3.736));
     p.y+=r(-1.6,1.78)+rank*.12;
     birds.push({p,fore,right,start,heading,size:r(.73,1.17)*scale,seed:r(0,TAU),speed:r(.88,1.16)});
   }
 }
 if(!crane&&route.index===0)flight(v(-39,22.52,-31),.454,0,5,1.12);
 for(let t of (crane?[6.8,15.1]:[6.7,12.2,18.35])){
   const f=route.frame(t*18+51),a=f.xyz(r(-19,4));a.y=r(15.61,20.373);
   const heading=Math.atan2(-f.f.x,-f.f.z)+(t<10?.87:-.61);
   flight(a,heading,t,crane?5:7,crane?1.16:1.02);
 }
 const meshes=[body(crane),wing(-1,false,crane),wing(-1,true,crane),wing(1,false,crane),wing(1,true,crane)].map(b=>{
   const mesh=new T.InstancedMesh(b.geometry(),land.view.surface,birds.length);
   mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   land.atmos.add(mesh);return mesh;
 });
 const frame=new T.Object3D(),shoulder=new T.Matrix4(),end=new T.Matrix4(),bend=new T.Matrix4();
 land.updaters.push(({age})=>{
   let j=0;
   for(const bird of birds){
     const {seed,fore,heading,right,p,start,speed,size}=bird;
     const t=age-start;
     if(t>6.37||t<-10.8)continue;
     let bank=t*.578+start*.42,angle=t*speed*(crane?7.14:12.288)+seed;
     const glide=smooth(.02,.49,sin(t*1.309+seed*.53));
     const flap=.14+(.09+.49*glide)*sin(angle);
     const side=5.576*sin(bank)+.6*sin(t+seed);
     frame.position.copy(p).addScaledVector(fore,t*(crane?9:9.77)).addScaledVector(right,side);
     frame.position.y+=1.37*sin(t*.729+seed*.62)-.106*glide*sin(angle);
     frame.rotation.set(.063*cos(t*.729+seed*.62),heading-.33*cos(bank),.203*sin(bank)+.05*cos(t+seed),'YXZ');
     frame.scale.setScalar(size*smooth(-10.8,-7.81,t)*smooth(6.37,5.19,t));
     frame.updateMatrix();
     meshes[0].setMatrixAt(j,frame.matrix);
     for(let k of [-1,1]){
       shoulder.makeRotationZ(k*flap).premultiply(frame.matrix);
       end.makeTranslation(k*.64,.138,-.082).premultiply(shoulder);
       end.multiply(bend.makeRotationZ(k*(-.16+glide*.49*sin(angle-.965))));
       meshes[k<0?1:3].setMatrixAt(j,shoulder);
       meshes[k<0?2:4].setMatrixAt(j,end);
     }
     j++;
   }
   for(const m of meshes){m.count=j;m.visible=j>0;m.instanceMatrix.needsUpdate=true}
 });
}

import {T,v,axisY,TAU,cross,sqrt} from './math.js';
import {Shape} from './shape.js';
import {radial,white,slate,graphite,
 steel,teal,cyan,ice,amber} from './moon-kit.js';
import {site,passage} from './moon-hab.js';
import {gardens} from './moon-plan.js';

export const span=25,floor=3.034;
const ratio=.92;

// Subdivide an icosahedron with a pole at the zenith. With an even
// frequency a complete course of edges falls on the equator. The same
// vertices drive the pressure shell, all the struts and their joints.
function lattice(){
 const n=4,points=[],vertices=new Map(),edges=new Map(),positions=[],normals=[];
 const index=(a,b,c,i,j)=>{
   const p=a.clone().multiplyScalar(n-i-j).addScaledVector(b,i).addScaledVector(c,j);
   p.normalize().multiplyScalar(span);
   p.y*=ratio;
   const key=p.toArray().map(x=>Math.round(x*1000)).join('/');
   if(!vertices.has(key)){vertices.set(key,points.length);points.push(p)}
   return vertices.get(key);
 };
 const add=(i,j,k)=>{
   let a=points[i],b=points[j],c=points[k];
   if(Math.min(a.y,b.y,c.y)<-.01)return;
   const n=cross(b.clone().sub(a),c.clone().sub(a)).normalize();
   if(n.dot(a)<0){n.negate();[b,c]=[c,b]}
   for(const p of [a,b,c]){
     positions.push(p.x,p.y,p.z);
     normals.push(n.x,n.y,n.z);
   }
   for(let [x,y] of [[i,j],[j,k],[k,i]]){
     if(x>y)[x,y]=[y,x];
     edges.set(x*1000+y,[x,y]);
   }
 };
 function face(a,b,c){
   const at=(i,j)=>index(a,b,c,i,j);
   for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){
     add(at(i,j),at(i+1,j),at(i,j+1));
     if(i+j<n-1)add(at(i+1,j),at(i+1,j+1),at(i,j+1));
   }
 }
 const vertex=(j,top)=>radial(2/sqrt(5),top?1/sqrt(5):-1/sqrt(5),(j+(top?0:.5))*TAU/5);
 for(let i=0;i<5;i++){
   const a=vertex(i,true),b=vertex(i+1,true),c=vertex(i,false),d=vertex(i+1,false);
   face(axisY,a,b);face(a,c,b);face(b,c,d);
 }
 const skin=new T.BufferGeometry(),b=new Shape();
 skin.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 skin.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
 for(const [x,y] of edges.values()){
   const a=points[x],d=points[y];
   b.rod(a,d,.134,white,6,.61,.134,true,false);
 }
 for(let p of points)if(p.y>=-.01){
   const n=p.clone().normalize();
   b.rod(p.clone().addScaledVector(n,-.348),p.clone().addScaledVector(n,.3),.471,steel,6,.64,.388,false);
   b.rod(p.clone().addScaledVector(n,.262),p.clone().addScaledVector(n,.378),.263,cyan,6,-.657);
 }
 return {skin,frame:b};
}

function plinth(){
 const b=new Shape();
 b.cyl(v(0,-2.343),25.842,2.439,steel,48,.516,25.299);
 b.cyl(v(0,-.823),25.312,.637,teal,48,.607);
 b.cyl(v(0,-.519),25.423,.138,ice,48,-.653);
 b.cyl(v(0,-.236),25.697,.446,white,48,.58,25.419);
 b.cyl(v(0,-.013),24.645,.16,0x295f57,48,.58);
 for(let i=0;i<20;i++){
   const a=TAU*i/20;
   b.block(radial(25.532,-1.597,a),1.189,2.871,1.6,slate,.637,a);
   b.block(radial(25.836,-.264,a),1.528,.781,1.426,white,.563,a);
   b.block(radial(26.554,-.661,a),.793,.365,.093,i%2?amber:cyan,-.758,a);
 }
 // Cap the air processor at the pole and suspend the inner grow lights.
 b.cyl(v(0,22.681),3.11,.749,graphite,20,.578);
 b.cyl(v(0,23.142),3.567,.227,ice,20,-.841);
 b.cyl(v(0,23.531),3.464,.533,white,20,.544,2.878);
 b.cyl(v(0,23.924),1.849,.298,teal,16,.672);
 for(let i=0;i<5;i++){
   const a=i*TAU/5;
   b.rod(radial(1.926,22.515,a),radial(9.336,18.144,a),.138,slate,6,.64);
 }
 b.hoop(v(0,18.111),axisY,9.387,.301,steel,32,5,.62);
 b.hoop(v(0,17.843),axisY,9.401,.139,0xffec98,32,4,-.861);
 return b;
}

export function* biodomes({land,particles}){
 const {skin,frame}=lattice();
 const framework=frame.geometry();
 yield;
 for(let i=0;i<gardens.length;i++){
   const {x,d,r}=gardens[i],size=r/span;
   const p=site(x,d,floor*size),yaw=.274+.859*i;
   land.put('dome base',plinth,p,size,yaw);
   land.props.put(framework,p,size,yaw);
   const film=new T.Mesh(skin,land.view.moonFX.glass);
   film.position.copy(p);film.rotation.y=yaw;film.scale.setScalar(size);
   film.renderOrder=4;
   land.atmos.add(film);
   particles.push(({s},lights)=>{
     if(s<21||s>d+81)return;
     for(let k=0;k<10;k++){
       const a=TAU*k/10;
       const q=radial(size*9.367,17.815*size,a).add(p);
       lights.add(q,5.73*size,3.526*size,0xffdf58,.286,.059);
     }
   });
   yield;
 }
 for(const path of [[-51,233,-51,212],[-54,212,-40,209],[-56,275,-43,260],
  [-44,256,-59,256],[-64,256,-64,226],[54,255,69,255],[67,255,67,266]]){
   passage(land,...path);
 }
}

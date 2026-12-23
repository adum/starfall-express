import {T,rng,sin,cos,TAU,smooth,clamp,v} from '../math.js';
import {circuit} from '../line.js';
import {Shape} from '../shape.js';
import {beside,colony,specimen} from './specimens.js';
import {membrane,envelope} from './membrane.js';
import {inclusions,cytoplasm} from './cytoplasm.js';
import {hairs,cilia} from './cilia.js';
import {dishCenter,radius,closure} from './line.js';

export const cellMaterials={membrane,cytoplasm,cilia};

export function fission(t){
 return smooth(4.27,closure,t)+.857*smooth(closure,9.17,t);
}
export function motherPosition(route,t){
 return beside(route,151+clamp((t-6.4)*7,-26,29),-20.3+sin(t)-2.36*smooth(7.13,9.4,t),7.22+1.38*cos(.91*t));
}

function cellLayer(land,cells,kind,small,swim){
 const {membrane,cytoplasm,cilia}=land.view.dishFX;
 const layers=[
   [inclusions(kind,small),cytoplasm,small?0:3],
   [small?envelope(9,16):envelope(kind===4?43:26,kind===4?76:46),membrane,small?1:4]
 ];
 if(kind===0||kind===3)layers.push([hairs(kind===3,small),cilia,small?2:5]);
 colony(land,cells,layers,swim);
}

// A few large, slow-moving swimmers pass close enough to see inside.
// s, lateral offset, absolute height, scale, tilt, yaw, pigment, drift
const closeups=[
 [[5,-24,7.9,10.1,.27,.61,0,2.6],[76,27.42,7.4,8.73,-.55,-.33,6,-2],
  [174,28.7,9.51,8.11,.37,2.94,0,2.1],[252,-23,9.1,8.35,.23,.91,1,2.7],
  [373,34,7.69,7.46,-.47,2.42,3,-1.8],[433,-35,6.2,10.36,.31,.17,2,1]],
 [[23,28,3.6,10.13,.178,-.58,1,1.8],[102,-32,-2.49,7.18,.36,.26,4,2],
  [225,36.67,6.397,9.27,.37,-.71,5,-1.3],[300,-22,4.61,9.66,-.15,.13,0,-1],
  [411,22.3,1.71,10.61,.19,-.63,1,-2.4]],
 [[-14,-44,4.4,9.3,.33,1.73,2,2.8],[57,-17,9.37,7.471,.08,.81,6,1.2],
  [115,29,5.4,9.33,-.66,2.93,3,1.4],[213,-21,6.7,8.23,.5,.031,6,-3],
  [326,76,-3,6.44,.32,2.53,0,-1.1],[382,-20.3,4.246,8.23,.64,1,6,3.4]],
 [[36,-27,-.94,4.98,-.65,.39,4,3.1],[46,16.7,-.48,3.2,.28,2.71,4,-1.24],
  [92,-16,12.63,3.94,-.45,.63,5,-5],[120,18.67,12.84,4.31,.13,2.48,1,1.44],
  [183,-26,4.94,5.13,.28,-.3,5,3.7],[189,17,-.32,4.176,-.36,2.6,2,-2.9],
  [252,38,-4.41,3.31,.35,2.75,6,1.7],[338,-18,4.124,4.36,.05,.7,4,3.37],
  [361,-24,9,5.364,.48,.734,5,-1.2],[433,36,11.68,4.65,.51,2.51,0,1.43]]
];

export function* swimmers(land){
 const {route}=land;
 const rand=rng(land.seed+857),night=Math.floor(route.index/circuit)%2;
 const mother=specimen(4,night?0:3,5.03,9.24,v());
 // Give each daughter a hit sphere that travels with its nucleus.
 const daughters=[-1,1].map(side=>{
   const node=new T.Object3D();
   mother.node.add(node);
   return {node,kind:mother.kind,side};
 });
 cellLayer(land,[mother],4,false,({node},state)=>{
   const t=state.age;
   node.position.copy(motherPosition(route,t));
   const h=mother.stage=fission(t);
   mother.targets=h>0?daughters:null;
   for(const d of daughters){
     d.stage=h;
     d.radius=mother.radius*(1-.2063*Math.min(1,h));
     d.node.position.x=d.side*(.7937*Math.min(1,h)+Math.max(0,h-1));
   }
   node.rotation.set(.165*sin(t),.69-.18*smooth(5,8,t),.285+.15*smooth(4,8,t),'YXZ');
 });
 yield;
 for(let kind=0;kind<4;kind++){
   const large=[];
   for(const [s,x,y,k,tilt,yaw,dye,drift] of closeups[kind]){
     const p=beside(route,s,x,y);
     const cell=specimen(kind,dye,rand(0,TAU),k,p);
     const d=rand(-.3,.3);
     Object.assign(cell,{p,tilt:tilt+d*.45,yaw:yaw+d,drift,time:(s-33)/18,side:x>0?1:-1});
     large.push(cell);
   }
   cellLayer(land,large,kind,false,({node,p,tilt,yaw,seed,drift,time,side},{age:t})=>{
     const u=seed+t;
     node.position.copy(p);
     node.position.x+=1.581*sin(u*.76)+side*5.064*smooth(1.21,3.37,t-time);
     node.position.y+=1.237*sin(u*1.39);
     node.position.z+=clamp(t-time,-3,3)*drift+1.74*cos(u*.77);
     node.rotation.set(.196*sin(u),yaw+.4*cos(u*.731),tilt+.168*sin(u*1.17),'YXZ');
     if(kind===2)node.rotation.y+=t*side*.314;
   });
   yield;
 }
 // Smaller ensembles in the outer parts of the dish. Groups of related
 // forms and families of colours give the slide different neighbourhoods.
 const distant=[[],[],[],[]];
 const n=Shape.tile?52:97;
 for(let j=0;j<n;j++){
   const a=rand(0,TAU),r=218*Math.sqrt(rand());
   const x=r*sin(a),z=dishCenter+r*cos(a),y=rand(-4.9,11.6);
   const h=route.atZ(z);
   if(Math.abs(x-h.x)<46)continue;
   const kind=rand.pick([0,0,1,2,2,3,3,3]);
   const k=rand(3.6,8.9),dye=rand.int(0,6),yaw=rand(0,TAU);
   const count=kind===3?rand.int(4,9):rand.int(2,5);
   for(let i=0;i<count;i++){
     const p=v(x+rand(-14,14),y+rand(-2.4,2.4),z+rand(-17,17));
     const scale=i?k*rand(.257,.629):k;
     if(Math.hypot(p.x,p.z-dishCenter)>radius-29||Math.abs(p.x-route.atZ(p.z).x)<32)continue;
     if(p.x<0&&p.x> -81&&p.z< -142&&p.z> -205)continue;
     const cell=specimen(kind,dye,rand(0,TAU),scale,p);
     Object.assign(cell,{p,yaw:yaw+rand(-.72,.72),tilt:rand(-.914,.914)});
     const edge=Math.abs(p.x-route.atZ(p.z).x);
     if(edge>49&&(!i||edge>57))distant[kind].push(cell);
   }
 }
 for(let kind=0;kind<4;kind++){
   cellLayer(land,distant[kind],kind,true,({node,p,yaw,tilt,seed},{age})=>{
     const u=seed+.6*age;
     node.position.set(p.x+4.64*cos(u),p.y+2.13*cos(u*1.34),p.z+5.38*sin(u));
     node.rotation.set(.37*sin(.63*u),yaw+.63*sin(u),tilt+.47*cos(.87*u));
   });
 }
 yield;
}

import {v,axisZ,TAU,sin,cos,place,mix,smooth,cross} from './math.js';
import {Shape} from './shape.js';
import {paint} from './stock.js';
import {pair} from './linkage.js';

const {navy,ink,steel,dark,gold,bronze,ivory,cherry,red,wine}=paint;
const stroke=.732,back=1.109;

// The firebox, guide collar and bell nest. The moving parts stay their
// original size when their travel is taken up by the outer barrel.
function motor(kit,root,side){
 const body=new Shape(),casing=new Shape(),bell=new Shape();
 const lathe=(b)=>(z,d,r,R,c,gloss=.55,n=18)=>b.rod(v(0,0,z),v(0,0,d),r,c,n,gloss,R);
 const drum=lathe(body),outer=lathe(casing),inner=lathe(bell);
 drum(-2.402,-2.057,.063,.286,gold,.73);
 drum(-2.057,-1.712,.286,.418,red);
 drum(-1.712,-1.403,.418,.456,red);
 drum(-1.403,.422,.456,.456,red);
 drum(.422,.739,.457,.439,cherry);
 drum(.739,.872,.439,.425,navy,.53);
 for(const [z,r] of [[-1.71,.444],[-1.386,.481],[-1.236,.473],[.189,.475],[.442,.477],[.706,.471]]){
   drum(z-.026,z+.026,r,r,gold,.752);
 }
 for(let i=0;i<6;i++){
   let a=i*TAU/6,x=cos(a)*.451,y=sin(a)*.451;
   body.rod(v(x,y,-1.22),v(x,y,.173),.023,ivory,6,.47);
 }
 // A pair of polished cooling scoops and the enamel shroud.
 for(let k of pair){
   const a=v(.288*side,k*.331,-.538),b=v(.363*side,k*.369,.405);
   body.rod(a,b,.083,cherry,8,.49,.116);
   body.rod(b,place(b,0,0,.072),.116,gold,9,.718,.111);
   body.rod(place(b,0,0,.069),place(b,0,0,.079),.079,ink,9,.473);
 }
 body.rod(v(.441*side,0,-1.237),v(.441*side,0,.172),.059,bronze,8,.57);
 body.rod(v(.479*side,0,-1.113),v(.479*side,0,.126),.032,gold,8,.72);
 kit.solid.add(root,body);

 outer(.304,.839,.391,.391,steel,.588);
 outer(.841,.94,.406,.408,bronze,.588);
 for(let j=0;j<3;j++)outer(.622+j*.087,.663+j*.087,.399,.399,navy,.544);
 outer(.932,.989,.43,.43,gold,.72);
 const throat=kit.part(casing,root);
 inner(.477,.916,.31,.311,navy,.584);
 inner(.713,.771,.341,.341,bronze,.597);
 inner(.917,.99,.323,.408,dark,.63);
 inner(.988,1.063,.416,.46,steel,.72);
 inner(1.039,1.098,.468,.475,gold,.826);
 inner(1.093,1.105,.413,.411,navy,.623);
 inner(1.101,back,.351,.351,ink,.28);
 for(let i=0;i<12;++i){
   const a=TAU*i/12;
   const spoke=(r,d=0)=>v(cos(a+d)*r,sin(a+d)*r,back+.002);
   bell.bar(spoke(.148,-.23),spoke(.326,.09),.058,.021,i%2?steel:navy,.63,axisZ);
 }
 inner(1.11,1.125,.174,.167,bronze,.74);
 inner(1.12,1.137,.124,.122,wine,.378);
 inner(1.132,1.148,.056,.054,0xffbc36,-.626);
 const exhaust=kit.part(bell,throat);
 // Opposed butterfly vanes hinge out as the second sleeve slides back.
 const leaves=[];
 for(const k of pair){
   const fin=new Shape(),m=side;
   const p=v(),q=v(.024*m,0,.532),r=v(.314*m,0,.529);
   const a=v(m*.258,0,.298);
   fin.quad(p,q,r,a,red,.628,v(0,k,0));
   fin.rod(p,a,.04,bronze,7,.571);fin.rod(a,r,.042,gold,7,.722);
   fin.rod(r,q,.029,wine,6,.49);
   fin.rod(v(0,0,-.073),v(0,0,.274),.061,gold,8,.733);
   leaves.push({node:kit.part(fin,root,.4*m,.293*k,.62),k});
 }
 kit.actions.push(({burner})=>{
   throat.position.z=stroke*.494*smooth(0,.74,burner);
   exhaust.position.z=stroke*.506*smooth(.24,1,burner);
   for(let {node,k} of leaves)node.rotation.z=side*k*mix(-.862,.764,smooth(.06,.907,burner));
 });
 return exhaust;
}

// Parallel swing arms keep a nacelle aligned with its coach at all times.
// The shafts are canted so the same movement also lifts the nozzle.
export function boosters(kit,bay){
 const pods=[];
 for(let k of pair){
   const rear=bay.car===0,z0=rear?1.93:-.788;
   const foot=v(1.806*k,.896,z0+1.53),park=v(2.581*k,1.136,z0);
   const a=park.clone().sub(foot);
   const length=a.length();
   const b=v(k*1.339,.867,-.621).setLength(length);
   const axis=cross(a,b).normalize();
   const housing=kit.pivot(),nozzle=motor(kit,housing,k);
   const arms=[];
   for(let z of [-1.272,.132]){
     const base=place(foot,0,0,z);
     const bar=new Shape(),pivot=kit.pivot(kit.root,base.x,base.y,base.z);
     kit.fixed.block(place(base,-.141*k,.087,0),.514,.169,.471,navy,.462);
     kit.fixed.block(place(base,-.075*k,.025,0),.363,.081,.416,gold,.716);
     const end=a.clone(),out=v();
     bar.bar(out,end,.268,.157,navy,.545,axis);
     for(let s of pair){
       const offset=axis.clone().multiplyScalar(.079*s);
       bar.rod(offset,offset.clone().add(end),.049,s>0?gold:bronze,8,.717);
     }
     for(let f of [0,1]){
       const mid=out.clone().lerp(end,f);
       const P=t=>mid.clone().addScaledVector(axis,t);
       bar.rod(P(-.139),P(.139),.183,cherry,12,.54);
       for(let side of pair){
         bar.rod(P(.133*side),P(.156*side),.167,gold,12,.76);
         bar.rod(P(.153*side),P(.184*side),.099,steel,10,.61);
       }
     }
     kit.solid.add(pivot,bar);arms.push(pivot);
   }
   const sweep=a.angleTo(b);
   kit.actions.push(({pod})=>{
     for(let arm of arms)arm.quaternion.setFromAxisAngle(axis,pod*sweep);
     housing.position.copy(a).applyQuaternion(arms[0].quaternion).add(foot);
   });
   pods.push({k,car:kit.car,seed:3.271*bay.car+k,arms,housing,nozzle,
     tip:v(0,0,back+.052)});
 }
 return pods;
}


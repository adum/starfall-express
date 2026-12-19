import {v,PI,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {pose,join,both,lathe} from '../form.js';
import {shield} from './chitin.js';
import {emblem} from '../symbols.js';
import {letters} from '../type.js';
import {opal,coal,onyx,indigo,iris,grape,orchid,prism,verdigris,teal,brass,amber} from './stone.js';
import {lemon,ice} from '../kit.js';

export const joint=4.678,sill=7.826,hold=-4.824;

export function mantle(){
 const b=new Shape();
 const p=v(0,0,hold);
 shield(b,p,[
   [3.009,1.812,3.473,.791],[4.817,2.728,3.555,.881,coal,.551],
   [5.31,3.237,3.71,1.137,onyx],[5.625,4.43,3.939,1.456,brass,.617],
   [5.824,4.721,3.904,1.197,amber,.646],[5.992,4.925,3.823,1.149,teal,-.576],
   [6.618,5.117,3.752,1.035,verdigris,.583],[7.573,5.019,3.718,.913,indigo,.683],
   [7.711,4.549,3.693,.789,onyx,.548]
 ]);
 lathe(b,place(p,0,7.521,0),[
   [0,3.266],[.362,3.191,amber],[.454,3.019,teal,-.681],[.573,2.674,coal],
   [.421,2.33,iris],[.369,1.963,prism,-.783],[.291,1.413,coal],[.281,.001,teal,-.591]
 ],18);
 for(const j of both){
   const at=(x,y,z)=>place(p,x*j,y,z);
   for(const z of [-2.61,0,2.61]){
     b.rod(at(joint,sill,z-.631),at(joint,sill,z+.631),.411,onyx,9,.49);
     for(const k of both)b.rod(at(joint,sill,z+k*.411),at(joint,sill,z+k*.58),.482,amber,8,.79);
   }
   const plate=new Shape();
   plate.block(v(),4.527,.914,.197,coal,.51);
   letters(plate,(x,y)=>v(x,y,.112),'BASALT',.507,ice,3.113);
   join(b,plate,pose(at(5.148,6.943,0),PI*.5*j));
 }
 return b;
}

// The two wing cases are rigid shells hinged along the edge of the
// tender. Their inner faces are just as visible when the case is open.
export function wing(j){
 const b=new Shape();
 const ribs=[
   [ .113,0,3.013],[ .489,1.219,3.421],[ .118,2.491,3.679],
   [-1.493,3.627,3.716],[-3.717,4.077,3.389],[-4.646,4.013,2.713]
 ];
 const strip=[onyx,indigo,iris,grape,brass];
 const points=(i,y=0)=>{
   const [x,h,z]=ribs[i];
   return [v(j*x,h+y,z),v(j*x,h+y,-z)];
 };
 for(let i=1;i<ribs.length;i++){
   const [a,b1]=points(i-1),[c,d]=points(i);
   const [a1,b2]=points(i-1,-.226),[c1,d1]=points(i,-.226);
   b.quad(a,b1,d,c,strip[i-1],i===3?1:.574);
   b.quad(a1,c1,d1,b2,i===4?verdigris:onyx,.673);
   b.quad(b1,b2,d1,d,amber,.71);
   b.quad(a,c,c1,a1,brass,.621);
   for(const k of both){
     const p=a.clone(),q=c.clone();
     p.z*=k;q.z*=k;
     b.rod(p,q,.088,i%2?orchid:teal,6,-.741);
   }
   if(i===ribs.length-1){
     b.quad(c,c1,d1,d,amber,.781);
     b.rod(c,d,.119,lemon,7,-.669);
   }
 }
 // A ladder of cut stones and a three-pronged seal on the hinge.
 for(let k=-2;k<=2;k++){
   const root=v(-.143*j,2.578,1.343*k);
   const tip=v(1.436*j,4.38-.268*Math.abs(k),1.581*k);
   opal(b,root,tip,.719-.067*Math.abs(k),k%2?grape:teal,k%2?orchid:prism,6,.347);
 }
 const seal=new Shape();
 seal.rod(v(0,0,-.661),v(),1.273,amber,8,.692,1.146,false);
 seal.rod(v(),v(0,0,.167),1.098,onyx,8,.417,.971,false);
 emblem(seal,'march',v(0,0,.211),.794,ice);
 join(b,seal,pose(v(.587*j,1.304,0),PI*.5*j));
 return b;
}

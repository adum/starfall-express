import {v,axisX,PI,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {frame} from '../map.js';
import {both,pose,join,terrace,tile,steps,tube,arc} from '../form.js';
import {claret,grouse,scarlet,sunset,silk} from './quill.js';
import {gold,honey,lemon,ink,marine} from '../kit.js';
import {letters,badge} from '../type.js';

// Each pair of pickups rides the two edges of the light rail. The
// carriages turn a little less sharply than the swivelling contacts.
function pickup(){
 const b=new Shape();
 for(const j of both){
   const p=(x,y=1.057)=>v(x*j,y);
   b.rod(p(.962),p(2.581),.862,claret,12,.439);
   b.rod(p(1.413),p(1.716),1.051,honey,14,-.761);
   b.rod(p(1.734),p(1.882),1.118,gold,14,.746);
   b.rod(p(2.436),p(2.671),.991,ink,14,.536,.925);
   b.hoop(p(2.679),axisX,.796,.117,gold,15,5,.667);
   b.orb(p(2.699),.278,.554,.561,lemon,10,6,-.812);
   b.bar(p(1.921,1.588),p(.722,2.611),.792,.559,marine,.661);
   b.bar(p(2.21,1.521),p(.989,2.63),.313,.311,sunset,.576);
 }
 b.rod(v(-1.211,1.057),v(1.211,1.057),.457,marine,10,.613);
 b.rod(v(0,1.081),v(0,2.397),.964,ink,9,.391,1.136);
 return b;
}
function pedestal(head){
 const b=new Shape();
 const x=head?9.281:7.714,z=head?11.376:7.779;
 const p=v(0,0,head?-.478:0);
 terrace(b,p,x,z,.445*x,[
   [1.532,1.85,ink],[1.839,1.463,marine],[1.985,1.299,lemon,-.682],
   [2.349,.827,claret],[2.679,.251,scarlet],[2.839,.132,gold,.633],
   [3.083,0,sunset],[3.274,.147,honey,-.711],[3.638,.324,claret]
 ],8);
 for(const j of both){
   const a=arc(v(j*1.893,1.667,.351*z),v(j*3.279,1.543,.198*z),
     v(j*3.134,1.567,-.114*z),v(j*1.436,1.665,-.316*z));
   const path=steps(10,a);
   tube(b,path,.214,grouse,.536,7);
   tube(b,path.map(p=>place(p,.136*j,-.122,0)),.124,lemon,-.779,6);
 }
 if(head){
   b.orb(v(0,4.683,-2.411),5.313,3.569,4.081,claret,22,13,.549);
   const crest=new Shape();
   tile(crest,v(),3.981,1.971,.649,.938,gold,.732);
   tile(crest,v(0,0,.147),3.678,1.798,.17,.827,ink,.61);
   letters(crest,(x,y)=>v(x,y,.199),'06',1.257,lemon);
   join(b,crest,pose(v(0,2.912,5.392),0,.328));
 }
 const seal=new Shape();
 seal.rod(v(0,0,-.313),v(),1.327,marine,18,.617);
 seal.hoop(v(),v(0,0,1),1.252,.129,honey,18,5,.681);
 badge(seal,v(0,0,.079),1.118,silk,sunset);
 join(b,seal,pose(v(0,1.514,0),0,PI*.5));
 return b;
}

export function dynamos(train){
 const {batch,vehicles,line,trip,drive}=train;
 const contacts=batch(pickup(),vehicles*2,{far:159,shadow:68,mirror:0});
 const opt={far:433,shadow:77,mirror:0};
 const engine=batch(pedestal(true),1,opt);
 const sled=batch(pedestal(false),vehicles-1,opt);
 drive(q=>{
   for(const j of both){
     const {m}=frame(line,q.s+.5*j*trip.span);
     contacts(m);
   }
   (q.index?sled:engine)(q.m);
 });
}

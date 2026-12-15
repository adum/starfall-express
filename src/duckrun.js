import {v,axisX,axisY,axisZ,TAU,PI,cos,sin,tint,rng,turn,place,max,min,smooth} from './math.js';
import {Shape} from './shape.js';
import {W,water,green,black,iron,red,cream,brass,gold,copper,teal,glass,moss,patina,sides,zones,zoneAt,moving,group,tube} from './wick-iron.js';
import {board} from './foundry-seals.js';
const custard=0xffb511,lemon=0xffff52,bill=0xef5a13;
function bathToy(leader){
 const b=new Shape(),yellow=leader?custard:lemon;
 b.orb(v(0,.231),.664,.577,.828,yellow,14,8,.479,true,.763);
 b.orb(v(0,.865,.348),.535,.574,.522,yellow,14,8,.474,true,.918);
 b.rod(v(0,.342,-.472),v(0,.757,-.96),.352,yellow,9,.468,.068);
 for(let s of sides){
   b.orb(v(s*.513,.36,-.057),.193,.279,.511,leader?lemon:custard,10,6,.416);
   b.orb(v(s*.348,1.004,.723),.114,.139,.124,0x160d1b,10,7,.628);
   b.orb(v(s*.363,1.069,.804),.041,.043,.046,0xfffaed,6,4,-.865);
   b.orb(v(s*.401,.845,.683),.119,.062,.061,0xff792f,7,4,.275);
 }
 b.orb(v(0,.739,.894),.359,.137,.355,bill,12,7,.372);
 b.orb(v(0,.659,.927),.289,.084,.291,0xe24811,12,6,.278);
 if(leader){
   b.cyl(v(0,1.353,.328),.581,.089,black,18,.57);
   b.orb(v(0,1.476,.331),.413,.383,.418,black,15,7,.479);
   b.cyl(v(0,1.451,.33),.426,.128,red,16,.391);
   b.cyl(v(0,1.547,.33),.418,.054,brass,16,.663);
 }else b.rod(v(0,1.337,.357),v(0,1.591,.176),.127,yellow,6,.412,.021);
 return b;
}
function clockwork(){
 const b=new Shape();
 for(let s of sides)b.hoop(v(s*.216,0,.0),axisZ,.206,.059,gold,12,5,.711);
 b.cyl(v(),.115,.154,brass,7,.666);
 return b;
}
function duckNotice(land,x,d,yaw){
 // A cantilever off the wall keeps the wet promenade clear below the sign.
 const p=W(x,4.217,d),at=(x,y,z)=>turn(v(x,y,z),yaw).add(p);
 const b=new Shape();
 const sign=Math.sign(x);
 for(let x of [-3.319,3.319]){
   const a=at(x,.431,-.244),q=at(x,1.726,-.244);
   b.rod(a,q,.056,brass,6,.583);
   b.rod(q,v(16.665*sign,q.y,q.z),.119,iron,8,.599);
   b.rod(q,v(16.665*sign,q.y+1.506,q.z),.077,green,8,.596);
   b.orb(q,.176,.177,.173,brass,8,4,.682);
 }
 b.rod(at(-3.586,1.726,-.244),at(3.586,1.726,-.244),.156,green,9,.598);
 b.mesh(land.view.surface,land.ground);
 board(land,14,p,8.664,1.234,yaw);
}
export function* ducks(land){
 duckNotice(land,-11.629,84,.926);
 const fleet=[];
 let uv=land.view.u.ducklings?.value;
 for(let [x,d,when,k] of [[-5.151,87.316,4.682,1.334],[7.693,179.43,8.692,.936],[-5.544,272.31,16.321,1.108],[5.611,368.17,20.817,1.172]]){
   const party=group(land.ground);
   const birds=Array.from({length:4},(_,j)=>{
     const lead=j===0,size=(lead?1:.604-.021*j)*k;
     const body=moving(land,'spring duck'+lead,()=>bathToy(lead),party);
     body.scale.setScalar(size);
     if(lead){
       const key=moving(land,'winder',clockwork,body);
       key.position.set(0,.958,-.432);
       const stem=new Shape();
       stem.cyl(v(0,.792,-.431),.066,.398,brass,7,.638);
       moving(land,'duck winding pin',()=>stem,body);
     }
     return body;
   });
   fleet.push({x,d,k,when,party,birds});
   yield;
 }
 land.updaters.push(({s,age})=>{
   let best=1e5;
   for(const {x,d,k,when,party,birds} of fleet){
     const t=age-when,z=-d+t*1.443,dist=Math.abs(z+s-5);
     party.visible=dist<68&&z+s<24;
     if(!party.visible)continue;
     for(let i=0;i<4;i++){
       const bird=birds[i],a=t*2.526-i*.71;
       let lateral=i===0?0:i===1?.432:i===2?-.531:.054;
       bird.position.set(x+k*lateral+.397*sin(.848*a),water+.044*cos(a*1.373),z-(i?i*1.432+.667:0)*k);
       bird.rotation.set(.062*sin(2.141*a),.541*cos(a*.844)+.084*sin(4.22*a),.133*cos(a*1.472),'YXZ');
       if(i===0)bird.children[0].rotation.y=t*2.738;
       if(dist<best)uv[i].set(bird.position.x,bird.position.z);
     }
     best=min(best,dist);
   }
   if(best>62)for(let q of uv)q.set(-1134,-1841);
 });
}

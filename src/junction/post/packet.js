import {v,PI,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,terrace,plate,tile} from '../form.js';
import {frame} from '../map.js';
import {gold,honey,lemon,pearl,marine,ink} from '../kit.js';
import {envelope} from './postroom.js';
import {vanilla,scarlet,burgundy} from './dispatch.js';

function axle(){
 const b=new Shape();
 b.block(v(0,.449),1.248,.373,.454,ink,.39);
 for(const j of both){
   const rim=(x,y=.412)=>v(x*j,y);
   b.rod(rim(.532),rim(.856),.411,marine,11,.588);
   b.rod(rim(.846),rim(1.084),.354,gold,11,.614);
   b.rod(rim(1.063),rim(1.114),.292,burgundy,10,.45);
   b.rod(rim(1.082),rim(1.198),.157,vanilla,9,.621);
 }
 return b;
}

export const floor=1.271;
function wagon(){
 const b=new Shape();
 terrace(b,v(),3.591,3.963,.697,[
   [.533,.479,marine],[.819,.122,burgundy],[.896,0,gold],
   [1.019,.067,scarlet],[1.176,.068,vanilla],[floor,.149,scarlet]
 ],4);
 for(const j of both){
   const p=v(j*1.561,1.331);
   tile(b,place(p,0,0,j*.019),2.982,.368,.248,.137,burgundy,.426,j*PI*.5);
   for(let i=-1;i<=1;i++){
     tile(b,v(1.589*j,1.315,i*.857),.537,.172,.096,.081,honey,-.744,j*PI*.5,2);
   }
   for(const k of both){
     b.cyl(v(1.469*j,1.462,k*1.419),.124,.581,gold,7,.511);
     b.cyl(v(1.469*j,1.726,k*1.419),.161,.166,honey,8,-.87);
   }
 }
 return b;
}

function motor(){
 const b=new Shape();
 terrace(b,v(0,0,.027),2.739,5.327,.985,[
   [.491,.293,marine],[.72,.071,marine],[.848,0,gold],[1.119,.209,burgundy]
 ]);
 b.orb(v(0,1.487,.13),1.57,1.061,3.213,scarlet,26,14,.52,true,.778);
 b.orb(v(0,1.198,.219),1.592,.437,3.17,vanilla,24,9,.632);
 b.orb(v(0,2.306,-.456),1.159,.431,1.596,gold,22,9,.518);
 b.orb(v(0,2.419,-.428),1.061,.396,1.508,ink,18,8,.397);
 for(const j of both){
   // Long fairings with the airmail flashes carried into the tail.
   const fin=(x,y,z)=>v((1.201+z)*j,y,x);
   plate(b,fin,[[.622,1.429],[.826,1.687],[-2.571,2.99],[-2.931,2.991],
     [-2.51,1.212],[-1.657,.949]],.341,gold,.581,burgundy);
   plate(b,(x,y,z)=>fin(x,y,z+.041),[[.051,1.73],[-2.771,2.811],
     [-2.391,1.347],[-1.061,1.279]],.117,scarlet,.469);
   const at=(y,z)=>v(1.301*j,y,z);
   for(let i=0;i<2;i++)b.bar(at(1.781+i*.264,-2.343),at(1.413+i*.239,-1.222),.413,.131,pearl,.557);
   const p=v(j*1.209,1.56,1.724);
   for(const [z,r,c,f] of [[.491,.401,gold,.62],[.606,.31,marine,.42],[.638,.221,lemon,-.96]]){
     b.rod(place(p,0,0,.069),place(p,0,0,z),r,c,14,f);
   }
 }
 tile(b,v(0,1.58,3.431),2.178,.931,.577,.417,burgundy,.518);
 tile(b,v(0,1.58,3.477),2.077,.804,.251,.397,scarlet,.492);
 envelope(b,v(0,1.58,3.538),.456);
 for(let i=0;i<3;i++)tile(b,v(0,.919-i*.12,3.191-i*.213),1.441-i*.186,.061,.353,.029,gold,.79);
 return b;
}

export function mailCars(train){
 const {drive,batch,trip,line,vehicles}=train;
 const wheel=batch(axle(),vehicles*2,{far:96,shadow:51,mirror:47});
 const cart=batch(wagon(),vehicles,{far:252,shadow:83,mirror:58});
 const engine=batch(motor(),2,{far:269,shadow:112,mirror:86});
 drive(q=>{
   (q.index?cart:engine)(q.m);
   for(const side of both)wheel(frame(line,q.s+side*.5*trip.span).m);
 });
}

import {v,axisZ,PI,TAU,sin,cos,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {point,lathe,tube,steps,arc,leaf} from '../form.js';
import {services,level} from '../map.js';
import {letters} from '../type.js';
import {pearl,ceramic,marine,ink,ocean,gold,honey,lemon,jade,lime,ice,rose,berry,lilac} from '../kit.js';

const moss=0x096251,mint=0x42df72,blush=0xffcfab;
const radial=(r,a,y=0)=>v(r*cos(a),y,r*sin(a));

// The ticket windows on Floris are shaded by a flower. Outer petals
// droop over the waiting passengers while the inner petals turn upwards.
function cup(){
 const b=new Shape(),c=services.bloom;
 for(let layer=0;layer<2;layer++){
   const n=layer?7:9;
   for(let i=0;i<n;i++){
     const a=TAU*i/n+.291*layer;
     const start=radial(.648,a,-1.49);
     const tip=radial(layer?5.51:8.473,a,layer?2.94+.417*sin(i*4.46):.74+1.328*sin(i*1.61));
     const bow=radial(.813,a,layer?-.354:1.815);
     const width=radial(layer?2.42:3.182,a+PI*.5,.084*sin(i));
     const center=leaf(b,start,tip,bow,width,layer?gold:c.body,layer?blush:c.color,.571,9);
     tube(b,steps(9,center),t=>.047+.242*sin(PI*t),layer?blush:rose,.492,5);
     if(!layer){
       const p=place(tip,0,-1.06,0);
       b.rod(tip,p,.054,honey,5,.49);
       b.orb(p,.286,.417,.286,lemon,8,5,-.937);
     }
   }
 }
 b.orb(v(0,1.329),2.654,1.521,2.654,gold,16,9,.583);
 for(let i=0;i<16;i++){
   const a=i*2.4,r=2*Math.sqrt(i/16);
   const p=radial(r,a,1.441),d=radial(r*1.15,a,5.173-r+.627*sin(i));
   b.rod(p,d,.107,honey,5,.512);
   b.orb(d,.414,.551,.414,lemon,8,5,-.703);
 }
 return b;
}

function stem(){
 const b=new Shape();
 lathe(b,v(),[
   [-.046,5.104],[.419,5.214,ceramic],[.677,5.116,berry],
   [1.877,4.81,ocean],[2.129,4.838,services.bloom.color,-.754],[2.397,5.115,ceramic],
   [2.638,4.962,jade],[3.351,3.681,ink],[5.683,3.816,marine,.733],
   [6.218,5.214,berry],[6.491,5.341,gold],[7.011,4.618,mint],[7.172,.191,moss]
 ],32);
 for(let i=0;i<9;i++){
   const a=i*TAU/9;
   const path=arc(radial(3.659,a,2.72),radial(4.924,a+.42,5.343),
     radial(2.027,a-.729,8.617),radial(1.154,a-1.669,11.19));
   tube(b,steps(12,path),t=>.171+.598*t,moss,.451,6);
   const tip=radial(5.714,a,9.443+1.849*sin(i*1.941));
   const bow=radial(.212,a,1.381);
   const shoot=leaf(b,path(.792),tip,bow,radial(1.831,a+PI*.5),jade,lime,.497);
   tube(b,steps(6,shoot),t=>.174-.15*t,mint,.26,5);
 }
 b.cyl(v(0,8.436),2.626,5.28,moss,12,.392,1.19);
 b.rod(v(0,3.463,3.661),v(0,3.463,5.971),2.771,berry,24,.558,2.542);
 b.rod(v(0,3.463,5.96),v(0,3.463,6.214),2.385,marine,24,.419);
 b.hoop(v(0,3.463,6.253),axisZ,2.398,.188,services.bloom.color,24,6,-.891);
 letters(b,(x,y)=>v(x,3.463+y,6.261),'03',2.13,ice,1.735);
 return b;
}

function planter(){
 const b=new Shape();
 lathe(b,v(),[[0,1.453],[.219,1.684,marine],[1.191,1.927,pearl],[1.54,1.964,rose],[1.893,.036,moss]],14);
 for(let i=0;i<12;i++){
   const a=i*2.4;
   const q=radial(1.886,a,2.71+.897*sin(i));
   leaf(b,radial(.526,a,1.49),q,v(0,1,0),radial(.641,a+1.571),moss,i%2?lime:mint,.387,5);
   if(i%3===0){
     const p=place(q,0,.48,0);
     b.orb(p,.374,.656,.396,i%2?rose:lilac,9,5,.38);
     b.orb(place(p,0,.567,0),.218,.213,.211,lemon,7,4,-.901);
   }
 }
 return b;
}

export function* pavilion({model,lamp}){
 const plant=model('floris',stem,251,117,97);
 const shade=model('corolla',cup,251,118,104);
 const pot=model('seedbeds',planter,181,62,51);
 const p=point(41.568,level,148.812);
 plant(p,1,-.487);
 shade(place(p,0,12.067,0),1,-.28,.12,.363);
 lamp(place(p,-1.367,10.123,5.48),honey,9.72,.484,.134,175);
 lamp(place(p,-3.085,3.514,5.481),rose,6.17,.43,.277,135);
 pot(point(32.134,level,144.212),1.213,.637);
 pot(point(50.01,level,141.06),.983,1.124);
 pot(point(35.621,level,156.57),.82,.411);
 for(const d of [172.71,191.542,211.341,226.564,249.33]){
   pot(point(36.12,level,d),1.137+.292*cos(d),d*.48);
 }
 yield;
}

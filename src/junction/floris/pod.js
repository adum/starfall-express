import {v,PI,TAU,sin,cos,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {skin,terrace,tube,steps,arc,both,leaf,tile} from '../form.js';
import {fern,malachite,plum,fir,pollen,peony,mint,pistachio} from './botany.js';
import {gold,honey,lemon,rose,marine,lime,ice} from '../kit.js';

const rim=(a,t,push=0)=>{
 const b=t*1.571;
 return v((3.743+push)*sin(a)*cos(b),4.774+(3.49+push)*sin(b),3.294+(4.533+push)*cos(a)*cos(b));
};
export function pod(){
 const b=new Shape(),glass=new Shape();
 skin(glass,31,14,(s,t)=>rim(s*TAU,.066+t*.934),0x4cdfb9,.156,true);
 terrace(b,v(0,0,3.119),7.89,9.692,3.793,[
   [3.35,.761,plum],[4.192,.179,fir],[4.574,.02,fern],[4.702,.044,gold],
   [4.839,.11,malachite],[4.973,.113,rose,-.719],[5.058,.296,fir],[5.116,.324,marine]
 ],7);
 // A high backrest shades the cab from the bright heart of the flower.
 tile(b,v(0,5.912,1.967),5.116,3.634,1.728,1.632,fir,.556);
 tile(b,v(0,5.901,2.036),4.727,3.31,.483,1.494,malachite,.539);
 for(const side of both){
   for(const a of [.079,1.076,2.193]){
     const edge=steps(16,t=>rim(a*side,.053+t*.947,.068));
     tube(b,edge,t=>.154-.09*sin(PI*t),a<1?gold:fir,.672,7);
     if(a>1)tube(b,steps(16,t=>rim(a*side,.061+.927*t,.201)),.054,pollen,-.718,5);
   }
   const p=v(1.213*side,5.371,5.674);
   b.cyl(place(p,0,-.254,.037),.926,.921,plum,12,.473,1.023);
   b.cyl(place(p,0,.238,.037),1.087,.183,gold,12,.582,.931);
   b.cyl(place(p,0,.373,.02),.921,.14,marine,12,.487,.829);
   for(let i=0;i<3;i++){
     const q=place(p,(i-1)*.378,.496,-.269+.137*sin(i*3));
     b.orb(q,.154,.103,.161,[lime,rose,honey][i],7,4,-.939);
   }
   b.hoop(place(p,0,.599,-.639),v(0,.554,-.832),.449,.069,gold,14,6,.61);
   const seat=v(1.28*side,5.914,3.419);
   tile(b,seat,1.629,1.947,.622,.733,fern,.487);
   b.orb(place(seat,0,-.673,.342),.773,.181,.734,mint,10,5,.457);
 }
 const finial=v(0,8.112,3.294);
 b.cyl(finial,.832,.31,malachite,12,.462,.741);
 b.cyl(place(finial,0,.191,0),.763,.149,gold,13,.559,.587);
 b.orb(place(finial,0,.301,0),.459,.268,.457,lemon,11,6,-.74);
 return {metal:b,glass};
}

export function tendrils(){
 const b=new Shape();
 const p=v(-.251,9.174,-2.836);
 b.orb(v(0,5.107,-3.191),3.794,1.944,3.216,fir,20,11,.482);
 const stem=arc(v(0,4.79,-2.06),v(.962,6.456,-6.115),v(-.569,6.942,-3.738),p);
 tube(b,steps(21,stem),t=>2.313-1.32*t,malachite,.519,16,true);
 for(let i=0;i<9;i++){
   const a=TAU*i/9;
   const path=steps(15,t=>{
     const r=2.101-.998*t;
     return place(stem(t),r*sin(a+t*1.941),0,r*cos(a+t*1.941));
   });
   tube(b,path,t=>.345-.139*t,i%2?fern:mint,.447,7);
 }
 for(const j of both){
   const base=stem(.308);
   for(let k=0;k<4;k++){
     const tip=v(j*(4.839-.432*k),7.762+1.181*k,-2.637-k*1.327);
     const fold=v(j*.829,1.139,-.664);
     const edge=leaf(b,base,tip,fold,v(.644*j,-.446,1.479),fir,k%2?mint:pistachio,.481,9);
     tube(b,steps(8,edge),t=>.157-.086*t,k%2?malachite:gold,.527,6);
   }
   const thread=arc(place(base,0,1.461,0),v(3.816*j,7.971,-6.39),v(5.319*j,11.17,-5.239),v(4.931*j,10.419,-3.847));
   tube(b,steps(14,thread),t=>.282-.204*t,fern,.52,6,true);
   const lamp=thread(1);
   b.orb(lamp,.335,.522,.361,peony,10,6,.517);
   b.orb(place(lamp,0,-.191,.146),.259,.481,.267,ice,8,5,-.616);
 }
 return b;
}

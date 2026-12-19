import {v,axisX,TAU,sin,cos} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,terrace,tile} from '../form.js';
import {hide,coat,trim} from '../palette.js';
import {gold,marine,ink,ice,rose} from '../kit.js';

export const rim=.643;
export function wheel(){
 const b=new Shape();
 const across=(x,y=0,z=0)=>v(x,y,z);
 b.rod(across(-.28),across(.28),rim,ink,16,.423);
 for(const j of both){
   b.rod(across(.269*j),across(.313*j),.516,coat,13,.624);
   b.rod(across(.302*j),across(.352*j),.437,marine,13,.42);
   for(let i=0;i<5;i++){
     const a=i*TAU/5;
     b.bar(across(.357*j),across(.357*j,.483*sin(a),.483*cos(a)),.113,.064,trim,-.464,axisX);
   }
   b.rod(across(.314*j),across(.433*j),.234,gold,10,.644,.181);
 }
 return b;
}

export function carriage(){
 const b=new Shape();
 terrace(b,v(0,0,-.113),1.211,1.063,.317,[
   [-.246,.149,marine],[-.137,.047,coat],[.299,0,coat],[.391,.049,hide],[.413,.078,gold]
 ],3);
 for(const j of both){
   b.bar(v(.401*j,-.121),v(.401*j,-.821),.141,.24,hide,.487);
   b.rod(v(.377*j,-.832),v(.482*j,-.832),.183,marine,9,.582);
   b.rod(v(.47*j,-.832),v(.511*j,-.832),.105,trim,8,-.823);
 }
 b.cyl(v(0,.427),.261,.614,marine,11,.521);
 b.cyl(v(0,.54),.366,.099,trim,12,-.679);
 tile(b,v(0,.107,.472),.769,.323,.137,.137,ink,.534,0,2);
 for(let i=-2;i<=2;i++){
   tile(b,v(.136*i,.109,.499),.083,.176,.098,.039,i===2?ice:trim,-.815,0,1);
 }
 return b;
}

export function display(){
 const b=new Shape();
 tile(b,v(0,0,.521),1.924,1.229,1.116,.412,hide,.662,0,5);
 tile(b,v(0,0,.549),1.814,1.109,1.165,.396,coat,.489);
 tile(b,v(0,0,.587),1.742,1.046,.084,.369,gold,.634);
 tile(b,v(0,0,.623),1.644,.934,.063,.318,ink,.317);
 for(const j of both){
   b.rod(v(j*.91,.003,.012),v(j*1.057,.003,.012),.273,marine,9,.477);
   b.rod(v(j*1.037,.003,.012),v(j*1.119,.003,.012),.192,trim,8,-.604);
   tile(b,v(.532*j,-.177,.648),.217,.081,.061,.036,rose,-.597,0,2);
 }
 b.cyl(v(0,.618),.517,.136,marine,12,.581,.426);
 b.cyl(v(0,.671),.466,.074,gold,12,.641,.415);
 b.orb(v(0,.746),.339,.169,.311,trim,10,5,-.751);
 return b;
}

export function expression(){
 const b=new Shape();
 for(const j of both)tile(b,v(j*.347,.031),.193,.409,.053,.084,trim,-.95,0,3);
 return b;
}
export function grin(){
 const b=new Shape();
 for(let i=-2;i<=2;i++){
   tile(b,v(i*.091,-.243+.019*i*i),.084,.077,.026,.014,trim,-.94,0,1);
 }
 return b;
}

export function icons(){
 const b=new Shape();
 for(let i=-3;i<=3;i++)for(let j=-3;j<=2;j++){
   if(j+3<Math.abs(i)||j>0&&i===0||j===2&&Math.abs(i)===3)continue;
   tile(b,v(.12*i,.119*j+.063),.102,.104,.019,.017,j===2&&i===-1?ice:rose,-.942,0,1);
 }
 return b;
}

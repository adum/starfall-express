import {v,cos,sin,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,steps,lathe,tube,terrace,tile} from '../form.js';
import {suit,gauntlet} from './courier.js';
import {envelope} from './postroom.js';
import {vanilla,scarlet,burgundy} from './dispatch.js';
import {gold,honey,ice,ink,cobalt,marine} from '../kit.js';

export function mailCoat(){
 const b=new Shape();
 b.orb(v(),.717,.782,.592,suit,16,10,.412,true,.667);
 lathe(b,v(),[
   [-.55,.436],[-.476,.597,marine],[-.401,.668,gold],
   [-.305,.672,marine],[-.203,.658,suit]
 ],14);
 tile(b,v(0,-.384,.671),.379,.247,.103,.057,gold,.571,0,3);
 tile(b,v(0,-.379,.684),.276,.157,.062,.039,marine,.416,0,2);
 for(const j of both){
   const p=v(j*.523,.341,.017);
   b.orb(p,.237,.242,.324,gold,10,5,.521);
   b.orb(place(p,0,.061,0),.213,.224,.306,scarlet,10,6,.516);
   const braces=steps(7,t=>{
     const a=t*2.935;
     return v(.393*j,.064+.614*sin(a),.524*cos(a));
   });
   tube(b,braces,.078,marine,.54,6);
 }
 b.orb(v(0,.561,.038),.716,.228,.613,scarlet,13,7,.487);
 for(let i=0;i<3;i++){
   const p=v(0,.269-.197*i,.593);
   b.orb(p,.074,.07,.047,gold,8,5,.612);
 }
 // The saddlebag on the back of the jacket still contains today's mail.
 const satchel=v(0,.016,-.639);
 terrace(b,satchel,1.226,.518,.117,[
   [-.579,.064,burgundy],[-.421,0,scarlet],[.332,0,scarlet],
   [.411,.008,burgundy],[.45,.036,gold]
 ],3);
 for(let i=0;i<5;i++){
   const p=place(satchel,0,.384+.037*cos(i),.113-.061*i);
   const a=.31*sin(9.137*i);
   b.box(p,v(.493*cos(a),.314*sin(a)),v(-.251*sin(a),.211*cos(a)),v(0,0,.027),i%2?vanilla:ice,.371);
 }
 const logo=new Shape();
 envelope(logo,v(),.218);
 b.add(logo,v(0,-.042,-.921),1,Math.PI);
 return b;
}

export function jackboot(){
 const b=new Shape();
 terrace(b,v(0,0,.091),.577,.869,.247,[
   [.002,.047,ink],[.117,0,marine],[.174,.024,gold],[.219,.046,burgundy]
 ],4);
 b.orb(v(0,.227,.097),.271,.214,.414,scarlet,11,7,.514);
 b.orb(v(0,.238,.341),.236,.164,.193,vanilla,9,5,.41);
 b.cyl(v(0,.413,-.057),.253,.386,burgundy,11,.447,.22);
 b.cyl(v(0,.576,-.057),.283,.142,gold,12,.579,.267);
 b.cyl(v(0,.607,-.057),.29,.038,honey,12,-.583);
 return b;
}
export function leg(){
 const b=new Shape();
 b.rod(v(),v(0,0,1),.234,marine,10,.368,.184);
 b.orb(v(0,0,.708),.225,.219,.28,cobalt,10,6,.437);
 return b;
}
export function sleeve(){
 const b=new Shape();
 b.orb(v(),.197,.201,.258,suit,10,6,.425);
 b.rod(v(),v(0,0,.873),.194,suit,10,.378,.15);
 return b;
}
export function cuff(){
 const b=sleeve();
 b.rod(v(0,0,.579),v(0,0,.907),.212,scarlet,10,.568);
 b.rod(v(0,0,.686),v(0,0,.793),.231,gold,11,.581);
 b.rod(v(0,0,.886),v(0,0,.973),.239,vanilla,11,.465);
 return b;
}
export function hand(){
 const b=new Shape();
 gauntlet(b,v());
 return b;
}

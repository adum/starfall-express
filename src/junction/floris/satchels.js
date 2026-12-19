import {v,axisZ,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,tube,steps,tile,leaf} from '../form.js';
import {fir,fern,mint,plum,peony,pistachio} from './botany.js';
import {lemon,rose,honey,gold,ice} from '../kit.js';

function canteen(){
 const b=new Shape();
 tile(b,v(0,0,.397),1.341,1.357,.654,.397,fir,.581);
 tile(b,v(0,0,.446),1.219,1.271,.174,.336,gold,.612);
 tile(b,v(0,0,.517),1.061,1.124,.123,.292,fern,.45);
 for(const j of both){
   tile(b,v(j*.336,0,.541),.144,1.136,.091,.067,plum,.567);
   tile(b,v(j*.336,-.272,.577),.247,.224,.073,.046,honey,.6);
 }
 const a=v(-.821,.562,.271),z=place(a,1.642,0,0);
 b.rod(a,z,.236,peony,10,.482);
 for(const p of [a,z])b.rod(place(p,-.039,0,0),place(p,.039,0,0),.263,gold,10,.572);
 b.hoop(v(0,.012,.553),axisZ,.31,.064,gold,12,5,.648);
 b.orb(v(0,.011,.56),.241,.239,.114,lemon,10,6,-.638);
 return b;
}

// Transparent portable nursery with a seed light in the lid.
function nursery(){
 const b=new Shape(),glass=new Shape();
 tile(b,v(0,-.051,.179),1.167,1.094,.486,.313,plum,.613);
 const p=v(0,-.086,.417);
 b.orb(p,.746,.711,.357,fir,13,7,.497);
 b.hoop(place(p,0,0,.204),axisZ,.621,.103,gold,15,6,.531);
 const soil=place(p,0,-.309,.374);
 b.orb(soil,.383,.13,.194,fern,8,4,.551);
 for(const j of both){
   const tip=place(soil,.354*j,.563,.053);
   const path=leaf(b,soil,tip,v(.024*j,.084,.171),v(.139,-.044*j,.039),fern,pistachio,-.384);
   tube(b,steps(6,path),.041,mint,-.539,5);
 }
 b.rod(soil,place(soil,0,.681,0),.047,mint,7,-.321);
 b.orb(place(soil,0,.648,.038),.146,.188,.131,rose,8,5,-.622);
 glass.orb(place(p,0,0,.168),.633,.611,.539,0x66ffbf,13,7,.172);
 for(let j=0;j<3;j++){
   const p=v((j-1)*.201,-.663,.727);
   b.orb(p,.063,.061,.064,ice,6,3,-.711);
 }
 return {b,glass};
}

export function satchels(station,count){
 const {batch}=station;
 const {b,glass}=nursery();
 const options={far:67,shadow:38,mirror:38};
 const plant=batch(b,count,options),pack=batch(canteen(),count,options);
 const lens=batch(glass,count,{material:station.view.junctionFX.pane,far:67,shadow:0,mirror:0});
 return (m,kind)=>{
   if(kind===1)pack(m);
   else{plant(m);lens(m)}
 };
}

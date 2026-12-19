import {v,TAU,sin,cos,mod,max,place,windowed} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,lathe,arc,tube,steps,tile} from '../form.js';
import {letters} from '../type.js';
import {ink,marine,pearl,ocean,aqua,honey,lemon,coral,rose,copper,gold,lime} from '../kit.js';
import {jewel,smile} from '../face.js';
import {child} from '../tailor.js';

const cab=v(0,0,-.484),mint=0x5bdc93,deep=0x087668;
const dot=(r,a,y)=>v(r*sin(a),y,r*cos(a));

function canopy(){
 const b=new Shape(),glass=new Shape();
 lathe(b,v(),[
   [.819,1.471],[1.161,2.146,marine],[1.346,2.482,copper],
   [1.507,2.748,gold],[1.737,2.831,marine],[1.812,2.937,aqua,-.819],
   [1.869,2.993,marine],[2.237,3.051,marine],[2.312,3.067,gold],
   [2.489,3.03,honey],[2.572,2.981,marine],[2.582,2.771,marine],
   [2.339,2.72,ocean],[2.221,.001,ocean]
 ],32);
 for(let i=0;i<32;i++){
   const y=i%2?2.058:1.879,r=i%2?3.041:3.017;
   const a=TAU*i/32,z=TAU*(i+1)/32;
   b.quad(dot(r,a,y),dot(r,z,y),dot(r+.031,z,y+.178),dot(r+.031,a,y+.178),lemon,-.642);
 }
 lathe(glass,v(),[
   [2.471,2.891],[2.981,2.968,aqua,.091],[4.063,2.812,aqua,.091],
   [4.804,2.317,aqua,.128],[5.286,1.591,aqua,.157],[5.493,.221,aqua,.149]
 ],30);
 for(const j of both){
   const path=arc(v(2.952*j,2.357),v(3.427*j,4.409),v(1.956*j,5.678),v(0,5.556));
   tube(b,steps(12,path),t=>.128-.049*t,marine,.614,8);
   tube(b,steps(12,t=>place(path(t),0,0,.091)),.046,gold,.713,6);
   b.orb(v(j*2.983,2.711),.211,.372,.344,gold,10,6,.49);
   b.orb(v(j*3.111,2.716,.113),.159,.159,.176,aqua,8,5,-.622);
   b.orb(v(j*1.121,2.434,-.263),1.043,.386,.894,coral,12,7,.334);
   b.orb(v(j*1.12,2.942,-.886),1.066,.709,.436,copper,13,6,.347);
 }
 b.cyl(v(0,5.461),.812,.228,marine,16,.561);
 tile(b,v(0,5.957,.297),3.896,1.269,.594,.384,marine,.584);
 tile(b,v(0,5.987,.347),3.751,1.106,.671,.319,honey,-.771);
 letters(b,(x,y)=>v(x,5.997+y,.362),'TAXI',.763,ink,2.71,1.018,.264);
 return {b,glass};
}

function driver(){
 const b=new Shape();
 b.orb(v(),.846,.737,.614,mint,14,9,.31);
 for(const j of both){
   const a=v(j*.497,.418,-.147),z=v(j*.727,.813,-.297);
   b.rod(a,z,.106,deep,7,.428,.074);
   b.orb(z,.135,.157,.126,lemon,8,5,-.768);
   b.orb(v(j*.548,-.167,.431),.159,.113,.08,rose,8,5,.464);
 }
 b.orb(v(0,.099,.36),.629,.576,.372,pearl,15,8,.382);
 b.hoop(v(0,.117,.603),v(0,0,1),.511,.073,gold,15,5,.634);
 smile(b,v(0,-.381,.552),.41,.085,.036,.041);
 return b;
}
function meter(){
 const b=new Shape();
 b.orb(v(-1.153,2.998,-.06),.613,.573,.598,deep,13,7,.437);
 b.hoop(v(-1.139,3.153,.912),v(0,.747,1),.379,.081,ink,12,6,.511);
 b.rod(v(-1.113,2.62,1.37),v(-1.139,3.128,.911),.097,gold,8,.58);
 for(const j of both){
   const p=v(-1.137+.372*j,3.179,.877);
   b.rod(v(-1.117+.476*j,3.079,.119),p,.144,deep,8,.333);
   b.orb(p,.179,.149,.163,mint,9,5,.359);
 }
 b.block(v(-1.09,2.612,1.447),1.257,.381,.476,marine,.452);
 for(let i=0;i<4;i++){
   b.block(v(-1.51+i*.29,2.817,1.397),.221,.084,.141,i===1?coral:lime,-.747);
 }
 return b;
}

export function drivers(station,count){
 const {batch}=station;
 const {b,glass}=canopy();
 const opt={far:205,shadow:77,mirror:42};
 const rim=batch(b,count,opt);
 const cell=batch(glass,count,{far:186,shadow:0,mirror:0,material:station.view.junctionFX.pane});
 const detail={far:148,shadow:0,mirror:0};
 const pilot=batch(driver(),count,detail),nose=batch(jewel(deep),count,detail);
 const wheel=batch(meter(),count,detail);
 const fare=station.company.choir();
 return ({m,greet,phase,t,i})=>{
   const frame=child(m,cab);
   rim(frame);cell(frame);wheel(frame);
   const face=child(frame,v(-1.114,3.663+.047*sin(phase*2),.131),-.214+.164*sin(phase),
     -.227-.147*greet,.113*cos(phase));
   pilot(face);
   const blink=windowed(.391,.497,.541,.663,mod(t+i,2.814));
   const eye=v(.067*sin(phase),.127,.724);
   nose(child(face,eye,-.213,0,0,v(.378,.394-.361*blink,.312)));
   const hail=max(greet,windowed(-1.886,-1.039,-.47,.167,t));
   fare(child(frame,v(1.116,2.61,.16),-.271,-.197,.039*cos(phase),.597),i,t,hail);
 };
}

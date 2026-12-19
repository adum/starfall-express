import {v,TAU,sin,cos,place,smooth,windowed} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,steps,tube,arc,pose,leaf} from '../form.js';
import {fern,mint,pistachio,wine,peony,blush,pollen} from './botany.js';
import {rose,coral,lemon,ice,ink} from '../kit.js';
import {eye} from '../face.js';

function berry(){
 const b=new Shape();
 b.orb(v(),.809,.799,.836,peony,16,11,.49,true,.77);
 b.orb(v(0,-.132,.321),.764,.544,.594,blush,14,9,-.313);
 b.orb(v(0,.046,-.693),.684,.606,.818,wine,12,8,.517);
 for(const j of both){
   const root=v(j*.366,.477,-.233);
   const tip=v(j*.972,1.152,-.549);
   const e=leaf(b,root,tip,v(.178*j,.123,.271),v(-.297*j,.203,0),wine,rose,.43,7);
   tube(b,steps(8,e),t=>.106-.079*t,blush,-.434,5);
   eye(b,v(j*.443,.01,.748),.248,.312,.218,wine,.495*j);
   b.orb(v(.143*j,-.193,.878),.198,.139,.112,pollen,8,5,-.518);
   const p=v(.34*j,-.691,.081);
   b.orb(p,.182,.324,.206,coral,8,6,.519);
   b.orb(place(p,0,-.163,.071),.176,.191,.213,blush,8,5,-.253);
   for(let i=0;i<4;i++){
     const a=i*.442+.393;
     b.orb(v(.751*j*sin(a),.291,.738*cos(a)),.054,.081,.067,lemon,6,4,-.622);
   }
 }
 b.orb(v(0,-.113,.937),.119,.091,.099,ink,9,5,.496);
 const tip=v(-.329,.736,-1.781);
 const stem=arc(v(0,0,-1.116),v(.81,.22,-2.092),v(.138,1.471,-2.218),tip);
 tube(b,steps(12,stem),t=>.162-.106*t,fern,.471,6);
 b.orb(tip,.207,.209,.243,lemon,9,6,-.743);
 return b;
}
function frill(j){
 const b=new Shape();
 for(let i=0;i<3;i++){
   const tip=v((1.094-.173*i)*j,.328-.121*i,-.451-.465*i);
   const fold=leaf(b,v(),tip,v(.281*j,.176,.116),v(.097,.084,.373),fern,i===1?mint:pistachio,.48,7);
   tube(b,steps(8,fold),.039,i?mint:ice,-.617,5);
 }
 return b;
}

function pipfruit(station,n){
 const opt={far:71,shadow:48,mirror:47};
 const pet=station.batch(berry(),n,opt);
 const leaves=both.map(j=>station.batch(frill(j),n,opt));
 return (m,t)=>{
   pet(m);station.target(m,1.09,0,'pip');
   for(let i=0;i<2;i++){
     const j=both[i],flap=.167+.66*sin(17.69*t);
     leaves[i](m.clone().multiply(pose(v(j*.461,.073,-.334),0,.198*cos(t*17.69),j*flap)));
   }
 };
}

// One of the orchard passengers has a pet. It nips out ahead of its
// keeper and doubles back to check on them. Its last mark is on the
// platform so the departing train can leave without it.
export function companion(station,train){
 const fly=pipfruit(station,1);
 const trip=train.trip;
 const stop=pose(train.line.at(trip.position(10)-trip.lead-trip.pitch*2));
 const tip=v();
 let light=0;
 station.effects.push(({age:t},glow)=>{
   if(t>7.12&&t<9.31&&light)glow.add(tip,2.172,2.172,lemon,.53*light,.231);
 });
 return (m,t,wave)=>{
   const out=smooth(7.147,8.099,t);
   const swoop=windowed(7.981,8.67,9.03,9.934,t);
   const land=smooth(8.714,10.329,t);
   const visit=windowed(7.672,7.986,10.043,10.738,t);
   const spin=smooth(.084,1.207,wave)*smooth(7.716,8.061,t-wave);
   const roll=TAU*spin+.172*sin(t*5.321);
   const x=3.544+.141*smooth(6.071,6.776,t)+7.38*out+1.194*swoop+2.457*land;
   const y=3.497+.243*sin(8.83*t)+1.137*swoop-.593*land;
   const z=.043+2.336*smooth(7.579,8.326,t)+.297*sin(t*4.482)*out;
   const angle=-1.558+1.033*smooth(7.452,7.994,t)+1.932*smooth(8.271,8.917,t)+1.178*land;
   const lift=.13*sin(6.48*t)-.308*windowed(7.623,8.035,8.319,8.723,t);
   const root=t>8.71?stop:m;
   const body=root.clone().multiply(pose(v(-x,y,z),angle,lift,roll,.886));
   tip.set(-.329,.736,-1.781).applyMatrix4(body);
   light=visit;
   fly(body,t);
 };
}

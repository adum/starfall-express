import {v,place} from './math.js';
import {Shape} from './shape.js';
import {iron,oak,gold,silk,red,blue,wine,azure,device} from './castle-fabric.js';

export const steel=0x9fb2cd,mail=0x495575,plate=0xe1eff6,boot=0x371e27;
const signs=[-1,1];

function helmet(b,royal,archer){
 const main=royal?red:azure;
 if(archer){
   b.orb(v(0,2.374,0),.464,.467,.467,0xe4a06c,8,5,.068,false);
   b.cyl(v(0,2.631),.748,.181,mail,12,.542,.463);
   b.cyl(v(0,2.819),.464,.38,steel,10,.581,.173);
   b.cyl(v(0,2.639),.486,.11,main,10,.088,.454);
   for(const k of signs)b.orb(v(.169*k,2.416,.423),.061,.066,.057,0x241721,6,3);
   b.cyl(v(0,2.148,.086),.283,.269,0x713a23,8,.015,.372);
   return;
 }
 b.cyl(v(0,2.43),.438,.693,steel,10,.41,.534);
 b.orb(v(0,2.687),.524,.336,.517,plate,10,5,.452);
 b.cyl(v(0,2.524),.532,.202,iron,10,.167,.556);
 b.cyl(v(0,2.67),.568,.091,royal?gold:plate,10,.521);
 b.block(v(0,2.455,.514),.123,.587,.137,plate,.473);
 for(const k of signs){
   b.orb(v(k*.228,2.522,.466),.097,.039,.044,silk,5,3,-.425);
   for(const d of [.205,.334])b.block(v(k*d,2.278,.458-.41*d*d),.053,.173,.046,iron,.266);
 }
 b.cyl(v(0,3.035),.134,.197,gold,7,.641);
 b.rod(v(0,3.087,0),v(0,3.34,-.294),.086,main,7,-.219,.212);
 b.rod(v(0,3.34,-.294),v(0,3.207,-.719),.217,main,7,-.219,.134);
 b.rod(v(0,3.207,-.719),v(0,2.836,-.911),.142,main,6,-.183,.018);
}
export function coat(royal,archer=false){
 const b=new Shape(),cloth=royal?red:blue;
 b.cyl(v(0,.997),.647,.568,cloth,8,.041,.463,false);
 b.cyl(v(0,.787),.662,.096,gold,8,.326,.631,false);
 b.cyl(v(0,1.645),.478,.956,cloth,8,.143,.634,false);
 b.cyl(v(0,1.244),.512,.203,boot,8,.237,.525,false);
 b.block(v(0,1.249,.51),.24,.183,.064,gold,.473);
 b.cyl(v(0,2.061),.563,.253,mail,9,.292,.47);
 for(const k of signs)b.orb(v(.532*k,1.994,0),.293,.237,.379,steel,7,4,.367,false);
 if(archer){
   b.bar(v(-.491,1.304,.293),v(.382,1.978,.481),.192,.103,oak);
   b.rod(v(.36,1.384,-.425),v(-.487,2.289,-.569),.236,oak,7,.14,.317);
   for(let j=0;j<3;j++)b.rod(v(-.487,2.289,-.569),v(-.929+.17*j,2.589+.139*j,-.627),.071,silk,5);
 }else{
   b.block(v(0,1.696,-.568),.126,.747,.079,silk,-.216);
   b.block(v(0,1.766,-.598),.62,.132,.074,silk,-.21);
 }
 helmet(b,royal,archer);
 return b;
}
export function shield(royal){
 const b=new Shape();
 for(let j=0;j<3;j++){
   const k=[1,.969,.842][j],z=j*.047;
   const ring=[[-.662,.592],[0,.787],[.662,.592],[.573,-.215],[.32,-.677],[0,-.923],[-.32,-.677],[-.573,-.215]];
   const pts=ring.map(([x,y])=>v(x*k,y*k,z));
   const c=[iron,gold,royal?wine:blue][j];
   if(j===0)b.band(pts,pts.map(p=>place(p,0,0,-.162)),c,.341);
   b.cap(pts,c,j===2?-.118:.4);
 }
 device(b,(x,y)=>v(.848*x,.833*y,.137),royal);
 return b;
}
export function sword(){
 const b=new Shape();
 b.cyl(v(0,.082),.073,.692,oak,6,.15);
 b.block(v(0,.344),.671,.099,.14,gold,.574);
 b.cyl(v(),.124,.141,gold,6,.35);
 const edge=v(0,2.08);
 for(const k of signs){
   const u=v(k*.154,.419),w=v(0,.419,k*.094);
   b.tri(u,w,edge,plate,.529);
   b.tri(u,v(0,.419,-k*.094),edge,steel,.616);
 }
 return b;
}
export function pike(royal){
 const b=new Shape();
 b.rod(v(0,-1.236),v(0,3.62),.067,oak,6,.107);
 b.cyl(v(0,3.951),.187,.802,plate,5,.672,.016,false);
 b.cyl(v(0,3.501),.129,.22,gold,6,.672);
 b.tri(v(0,3.386),v(0,2.874),v(0,3.094,-1.229),royal?red:azure,-.341);
 return b;
}
export function longbow(){
 const b=new Shape();
 const at=i=>v(0,i*.266,-.575*(i/6)**2);
 for(let i=-6;i<6;i++)b.rod(at(i),at(i+1),.07,oak,6,.063);
 b.cyl(v(),.112,.421,gold,7,.421);
 return b;
}
export function shaft(){
 const b=new Shape();
 b.block(v(0,0,-1.087),.105,.105,2.171,0x391912,.058);
 b.rod(v(0,0,-.362),v(),.184,iron,5,.636,.009,false);
 b.rod(v(0,0,-.624),v(0,0,-.337),.091,gold,5,-.61);
 for(const k of signs){
   b.tri(v(0,0,-1.742),v(0,.169*k,-2.249),v(0,0,-2.184),red,-.29);
   b.tri(v(0,0,-1.742),v(.17*k,0,-2.249),v(0,0,-2.184),silk,-.16);
 }
 return b;
}

// Distant files share a single mesh. Keep the plume, kite shield, steel
// helm and pike even when the knight is only a few pixels tall.
export function levy(royal,near=false){
 const b=new Shape(),color=royal?red:blue;
 for(let k of signs)b.block(v(.247*k,.502,k*.172),.336,.96,.419,iron);
 b.cyl(v(0,1.445),.608,1.34,color,6,-.133,.601,false);
 b.cyl(v(0,2.431),.452,.711,steel,6,.317,.535,false);
 b.cyl(v(0,2.92),.548,.337,plate,6,.247,.115,false);
 b.rod(v(0,3.176,.042),v(0,3.21,-.746),.154,royal?red:azure,4,-.193,.097,false);
 b.block(v(-.678,2.641,.426),.108,4.47,.106,oak);
 b.tri(v(-.853,4.906,.412),v(-.684,5.664,.412),v(-.494,4.906,.412),plate,.481);
 if(near){
   for(let k of signs)b.block(v(k*.576,1.789,.063),.371,.677,.533,mail,.421);
   b.cyl(v(0,1.259),.632,.212,boot,6,.107,.612,false);
   b.block(v(0,2.526,.446),.658,.157,.162,iron);
   b.tri(v(-.669,4.649,.443),v(-.669,4.097,.443),v(-1.69,4.456,.457),color,-.314);
 }
 b.quad(v(-.073,1.37,-.602),v(.072,1.37,-.602),v(.072,2.013,-.602),v(-.073,2.013,-.602),silk,-.26);
 b.quad(v(-.363,1.71,-.611),v(.364,1.71,-.611),v(.364,1.839,-.611),v(-.363,1.839,-.611),silk,-.22);
 b.tri(v(-.258,1.939,.641),v(1.097,1.939,.641),v(.42,.589,.641),gold,.218);
 b.tri(v(-.159,1.861,.683),v(.991,1.861,.683),v(.42,.77,.683),color,-.191);
 return b;
}

import {v,axisZ,place,lerp,dir,sin,cos,PI,TAU} from '../math.js';
import {Shape} from '../shape.js';
import {Figure} from './figure.js';
import {eyes,blink,plume,gem} from './ornament.js';
import {arc,disk,cable,ivory,gold,brass,coral,coal,teal,ice,mint} from './kit.js';

const snow=0xfffae8,pearl=0xe6d8da,thistle=0xab6779,ribbon=0xea2454,coat=0x0e6686,blue=0x2bc3cf;

// The courier carries the gallery clock, wound by the key on its back.
function jacket(){
 const b=new Shape();
 b.orb(v(-1.539,-.31),1.217,1.133,1.013,snow,19,12,.097);
 b.orb(v(-2.773,.072),.759,.696,.666,ivory,15,11,.094);
 for(let i=0;i<7;i++){
   const a=TAU*i/7;
   b.orb(v(-2.763+.467*cos(a),.051+.377*sin(a),.231),.326,.314,.421,snow,10,6,.046);
 }
 b.orb(v(-.261,-.216),1.846,1.297,1.128,coat,23,14,.158);
 b.orb(v(.516,-.093),1.004,1.238,1.112,blue,18,12,.229);
 for(const x of [-1.111,-.096]){
   b.hoop(v(x,-.182),v(1,.273),x<-.3?1.094:1.212,.087,gold,27);
 }
 // Recessed face, chapter ring, twelve luminous indices.
 const p=v(-.632,-.143,1.197);
 b.rod(v(p.x,p.y,-p.z),p,.861,brass,28,.579);
 b.hoop(p,axisZ,.816,.102,gold,32);
 disk(b,place(p,0,0,.026),.761,ivory,32);
 arc(b,place(p,0,0,.044),.478,.014,brass);
 for(let j=0;j<12;j++){
   const a=j*PI/6;
   const q=r=>place(p,r*cos(a),r*sin(a),.079);
   b.rod(q(j%3?.58:.491),q(.694),j%3?.026:.048,coat,6,.17);
 }
 b.orb(place(p,0,0,.165),.113,.113,.074,coral,10,6,.42);
 for(const k of [-1,1]){
   b.hoop(v(-1.38+.361*k,1.481,.04),axisZ,.337,.106,gold,14,6,.593);
 }
 b.cyl(v(-1.38,.977),.122,1.07,brass,9,.47);
 b.cyl(v(-1.38,.829),.211,.256,gold,8,.436);
 return b;
}

function face(){
 const b=new Shape();
 b.orb(v(1.946,.4),1.478,1.342,1.251,snow,23,15,.093,true,.911);
 for(const side of [-1,1]){
   for(let i=0;i<3;i++){
     const p=v(1.141,.23-i*.16,.684*side);
     plume(b,[p,place(p,-.348,.116,.296*side),place(p,-.687,.17-i*.311,.29*side)],.229,.163,snow,0);
   }
   b.orb(v(3.074,-.102,.422*side),.614,.469,.536,ivory,16,10,.074);
   b.orb(v(2.175,-.184,1.126*side),.315,.149,.088,0xffa5a0,12,7);
   b.orb(v(3.444,-.527,.112*side),.132,.207,.132,snow,11,8,.051);
   cable(b,[v(.913,.745,.348*side),v(1.316,.942,1.028*side),
     v(1.974,1.139,1.129*side),v(2.492,1.301,.927*side)],.114,thistle,.22);
   // Tinted brass goggles, pushed up off the eyes.
   const lens=v(2.606,1.381,.792*side),n=v(.538,.585,.612*side).normalize();
   b.rod(lens.clone().addScaledVector(n,-.392),lens,.452,brass,17,.46,.478);
   b.rod(lens,lens.clone().addScaledVector(n,.108),.415,teal,17,.484,.37);
   b.hoop(lens.clone().addScaledVector(n,.093),n,.4,.068,gold,20,6,.648);
   b.orb(lens.clone().addScaledVector(n,.048),.334,.313,.306,blue,14,10,.652);
   b.orb(lens.clone().addScaledVector(n,.306).add(v(.014,.037,.037*side)),.116,.083,.087,mint,9,5,-.411);
   for(let j=0;j<3;j++){
     const p=v(3.222,-.136+.076*j,.827*side);
     cable(b,[p,place(p,.337,-.178+.097*j,side*.623),place(p,.826,-.419+.213*j,side*1.226)],.024,thistle,.194,5);
   }
 }
 b.rod(v(2.781,1.604,-.473),v(2.781,1.604,.473),.112,gold,9,.503);
 b.orb(v(3.633,.052),.196,.155,.231,coral,12,7,.156);
 b.orb(v(3.671,.126,.133),.071,.05,.051,ivory,8,5,.032);
 cable(b,[v(3.676,.021,.128),v(3.678,-.186,.288),v(3.592,-.264,.486),v(3.551,-.183,.627)],.028,coal,.066,5);
 return b;
}
function ear(k){
 const b=new Shape();
 const start=v(1.461,1.117,.554*k),tip=k<0?v(.549,4.335,-1.207):v(-1.618,3.154,1.31);
 const mid=lerp(start,tip,.591).add(v(-.372,.496,.123*k));
 const p=t=>lerp(lerp(start,mid,t),lerp(mid,tip,t),t);
 plume(b,[start,mid,tip],.591,.257,k<0?pearl:snow,0);
 plume(b,[p(.134),place(mid,.087,-.042,.457),p(.927)],.319,.068,0xff8b92,0);
 return b;
}

function scarf(){
 const b=new Shape();
 b.orb(v(.842,.047),.605,1.177,1.203,ribbon,19,12,.141);
 for(const h of [-.213,.212])b.hoop(v(.848+h,.136),v(1,.444),1.081,.122,h>0?gold:coral,28,6,.272);
 b.orb(v(.144,.809,.544),.512,.428,.557,coral,11,8,.14);
 gem(b,v(.272,.682,1.013),.263,ice);
 return b;
}

export function hare(){
 const fig=new Figure(0xff598a);
 const body=fig.part(jacket());
 const head=fig.part(face(),v(1.268,.321),body);
 const eye=eyes(fig,head,v(2.566,.459,1.098),.479,teal,1.113);
 const collar=fig.part(scarf(),v(),body);

 const ears=[-1,1].map(k=>fig.part(ear(k),v(1.461,1.117,.554*k),head));
 const flags=[0,1].map(i=>{
   const b=new Shape();
   const p=v(.213,.861,.37);
   plume(b,[p,v(-1.417,2.946,.878),v(-3.071,.476+i*1.309,.322),
      v(-4.396,3.153-i*2.11,.938),v(-5.69+i*.667,1.791+i*.954,.78)],i?.273:.418,.078,i?coral:ribbon,gold);
   return fig.part(b,p,body);
 });
 const hands=[.372,.628].map((length,i)=>{
   const b=new Shape(),p=v(-.632,-.143,1.316);
   b.rod(p,place(p,length*cos(i?1.27:-.448),length*sin(i?1.27:-.448),0),.062,coal,6,.151,.024);
   return fig.part(b,p,body);
 });
 const legs=[];
 for(const back of [false,true])for(const k of [-1,1]){
   const z=k*.762,fur=k>0?snow:pearl;
   const hip=back?v(-1.68,-.627,z):v(.818,-.57,z);
   const joint=back?v(-1.816,-1.411,z):v(1.411,-1.417,z);
   const ankle=back?v(-3.893,-1.25+(k<0?-.559:0),z):v(2.445,-1.735+(k<0?.457:0),z);
   const tip=back?place(ankle,.451,-1.134,0):place(ankle,.785,.249,0);
   const upper=new Shape(),lower=new Shape(),foot=new Shape();
   upper.rod(hip,joint,back?.674:.484,fur,13,.124,back?.55:.336);
   upper.orb(hip,back?.748:.526,back?.841:.45,back?.562:.486,fur,15,10,.132);
   lower.orb(joint,back?.592:.347,back?.491:.344,back?.439:.345,fur,13,8,.111);
   lower.rod(joint,ankle,back?.453:.331,fur,12,.094,.253);
   const n=dir(joint,ankle);
   lower.rod(lerp(joint,ankle,.753),ankle,.356,coat,12,.227,.329);
   for(const u of [.727,.936])lower.hoop(lerp(joint,ankle,u),n,.33,.049,gold,12,5,.489);
   foot.orb(ankle,.321,.321,.314,fur,11,6,.113);
   foot.rod(ankle,tip,.297,fur,12,.094,.381);
   foot.orb(tip,.392,.375,.412,fur,14,9,.113);
   for(let j=-1;j<=1;j++)foot.orb(place(tip,.207,back?-.177:.021,.196*j),.228,.236,.157,fur,9,6,.176);
   const thigh=fig.part(upper,hip,body),shin=fig.part(lower,joint,thigh),paw=fig.part(foot,ankle,shin);
   legs.push({back,k,thigh,shin,paw});
 }
 fig.trail(flags[0],v(-5.69,1.791,.78),coral);
 fig.trail(flags[1],v(-5.023,2.745,.78),gold,.73);
 fig.trail(legs.at(-1).paw,v(-3.442,-2.384,.762),ice,.669);
 fig.animate=({age,stride,hello})=>{
   const t=stride*3.84;
   fig.move(body,.092*sin(t*.29),.108*sin(t*.48),.093*sin(t-.833),0,.393*cos(t)+.17*hello);
   fig.move(collar);
   fig.move(head,-.363-.483*hello,.187*hello,.079*sin(t+1.21)+.246*hello);
   fig.move(eye,0,0,0,0,0,0,blink(age,.995));
   for(let i=0;i<2;i++){
     fig.move(ears[i],.066*cos(t*.361),i?.12:-.12,.189*sin(t+i*1.28)-.522*hello);
     fig.move(flags[i],.203*cos(t*.57+i),.216*sin(t),.128*cos(t-.66*i)+.103*hello);
     fig.move(hands[i],0,0,-fig.elapsed*(i?.932:.076)-TAU*hello);
   }
   for(const {back,k,thigh,shin,paw} of legs){
     const a=t+.423*k+(back?.36:0);
     const wave=!back&&k>0?hello:0;
     fig.move(thigh,0,-wave*.574,(back?-.241:-.109)+.623*sin(a)+.427*wave);
     fig.move(shin,0,0,(back?.161:-.243)+.433*sin(a+1.418)+.322*wave);
     fig.move(paw,0,0,.31*sin(a+2.166)+wave*(.527*sin(t*1.746)+.351));
   }
 };
 return fig;
}

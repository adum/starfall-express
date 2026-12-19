import {axisZ,v,PI,TAU,sin,cos,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {tile,both,tube,arc,steps,lathe} from '../form.js';
import {smile} from '../face.js';
import {ink,marine,pearl,ice,copper,honey,lemon,gold,coral,jade,aqua,rose} from '../kit.js';

const shell=0xff6c39,carmine=0xb71941,belly=0xffcac3;

export function tripod(){
 const b=new Shape();
 // Three broad suction cups. A bellows above the hip takes the recoil.
 const knee=v(0,-1.39);
 for(let j=0;j<3;j++){
   const a=TAU*j/3+.491;
   const k=v(1.018*cos(a),-1.135,1.018*sin(a));
   const p=v(1.385*cos(a),-2.372,1.385*sin(a));
   b.rod(knee,k,.209,marine,8,.539,.16);
   b.orb(k,.221,.231,.221,coral,9,5,.39);
   b.rod(k,place(p,0,.182,0),.144,shell,8,.414,.09);
   lathe(b,p,[[0,.316],[.099,.364,marine],[.211,.28,carmine],[.321,.143,coral],[.32,.04,belly]],10);
 }
 lathe(b,v(),[[-1.771,.04],[-1.643,.526,carmine],[-1.447,.671,coral],[-1.305,.618,pearl],
   [-1.3,.379,marine],[-.62,.329,marine]],14);
 for(let i=0;i<4;i++)b.cyl(v(0,-.811-i*.136),.448,.072,copper,12,.616);
 return b;
}

export function box(){
 const b=new Shape();
 b.orb(v(0,.018,-.122),1.332,1.037,.912,carmine,19,12,.416);
 tile(b,v(0,-.04,.492),2.741,1.869,1.073,.732,shell,.33,0,6);
 tile(b,v(0,-.04,.613),2.691,1.704,.223,.663,pearl,.427,0,6);
 tile(b,v(0,.011,.65),2.653,1.282,.117,.472,coral,.48,0,6);
 for(const j of both){
   b.orb(v(j*1.001,.14,.654),.224,.112,.037,belly,10,5,.316);
   for(let i=-1;i<=1;i++)b.orb(v(j*(1.001+.144*i),.107-.059*(i%2)**2,.686),.043,.047,.024,carmine,6,4,.352);
 }
 smile(b,v(0,-.717,.658),.685,.096,.024,.053,carmine);
 // A slot between the two eye stalks.
 tile(b,v(0,.927,.173),1.36,.246,.387,.102,honey,.564);
 b.block(v(0,1.05),1.154,.038,.089,ink,.67);
 // Prism spot-meter and winding key.
 tile(b,v(-1.031,-.283,.717),.374,.246,.133,.061,carmine);
 tile(b,v(-1.031,-.283,.741),.272,.194,.052,.054,aqua,-.736);
 b.rod(v(1.142,-.27,.558),v(1.142,-.27,.762),.166,gold,13,.611);
 const arc=(depth,end,r,c,f=.434,s=r)=>b.rod(v(0,0,depth),v(0,0,end),r,c,23,f,s);
 arc(.619,.834,.753,marine,.452,.689);
 arc(.712,.794,.779,gold,.699);
 arc(.83,1.031,.646,ink);
 for(let i=0;i<3;i++)arc(.864+.053*i,.889+.053*i,.681,i===1?honey:marine,.619);
 return b;
}

export function focus(){
 const b=new Shape();
 const z=(a,y,r,c,f=.52,s=r)=>b.rod(v(0,0,a),v(0,0,y),r,c,22,f,s);
 z(-.336,.172,.593,ink);
 z(.144,.204,.638,honey,.664);
 z(.188,.292,.597,marine,.336);
 b.hoop(v(0,0,.288),axisZ,.525,.044,aqua,23,5,-.774);
 z(.292,.3,.463,jade,.515);
 for(let i=0;i<9;i++){
   const p=(t,r)=>v(r*cos(t+.6981*i),r*sin(t+.6981*i),.315);
   b.quad(p(0,.466),p(.6981,.466),p(1.28,.267),p(.5819,.267),i%2?0x146dae:0x089ee4,.384);
 }
 b.orb(v(0,0,.294),.327,.327,.127,0x0e2364,16,8,.712);
 b.orb(v(-.137,.114,.409),.097,.092,.034,ice,9,5,-.933);
 b.orb(v(.043,.187,.409),.042,.041,.031,aqua,7,4,-.894);
 b.orb(v(.119,-.163,.412),.052,.044,.03,rose,7,4,-.774);
 return b;
}

export function stalk(){
 const b=new Shape();
 b.rod(v(),v(0,.617),.094,carmine,8,.491,.13);
 b.orb(v(0,.638),.359,.379,.298,shell,12,7,.396);
 b.orb(v(0,.677,.113),.324,.329,.282,pearl,12,7,.374);
 b.hoop(v(0,.137),v(0,1),.116,.056,honey,10,5,.618);
 return b;
}

export function mitten(){
 const b=new Shape();
 tube(b,steps(7,arc(v(),v(.849,-.574),v(.661,.116,.121),v(.762,.407,.237))),
   t=>.106+.044*sin(PI*t),carmine,.413,8);
 b.orb(v(.758,.422,.212),.167,.141,.166,gold,9,5,.551);
 b.orb(v(.765,.63,.257),.311,.309,.197,coral,11,6,.413);
 b.orb(v(.759,.622,.411),.211,.217,.069,belly,8,5,.36);
 for(const j of both){
   const a=v(.769+j*.183,.69,.249),d=v(.764+j*.313,1.101+.078*j,.266);
   b.rod(a,d,.137,coral,9,.422,.096);
   b.orb(d,.098,.117,.096,lemon,9,5,-.71);
 }
 return b;
}

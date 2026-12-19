import {v,TAU,cos,sin,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {hide,coat,trim} from '../palette.js';
import {both} from '../form.js';
import {ink,pearl,ice,lemon,aqua,lime,coral,rose,lilac,honey,violet} from '../kit.js';

// Family size in metres and the colours for body, garment and trim.
export const travelers={
 bell:[3.631,[[0x41b4ff,0x7233e4,0x5effff],[0xff82c7,0x9637df,0xffe292],[0x38eccf,0x2064cd,0xff78b4],[0xce93ff,0x2854cb,0xffba64]]],
 stride:[4.346,[[0xffb749,0x145eb4,0xff7741],[0x6dffc7,0xbc3754,honey],[0xff8b89,0x225abe,lemon],[0xf3eb8a,0x225d6a,0xff5686]]],
 porter:[3.414,[[0xffbb24,0x3e4c8a,aqua],[0x8fe5ef,0x664999,coral],[0xff6c47,0x262967,lemon],[0xffdfa8,0x24549e,lime]]],
 village:[3.739,[[0x77d987,0x177288,honey],[0xffc07c,0x3653ae,rose],[0x88eecc,0x6e3bea,0xff9024],[0xb092ff,0x245594,aqua]]],
 pool:[3.897,[[0xf49753,0x0657ad,honey],[0xf294ef,0x9c2c55,ice],[0x94ffce,0x204a96,0xff7245],[0xf2d72d,0x0c8d91,0xd0b4ff]]],
 twins:[3.547,[[0xed8bf9,0x445ec7,aqua],[0x72ebff,0xb03489,honey],[0xff7e66,violet,lemon],[0xa1f275,0x087c9e,0xff98a6]]],
 horn:[3.777,[[0x9bbaff,0x9c3164,0xffd771],[0x73e3bc,0x3075bb,honey],[0xffa8a8,0x4a35bd,0xffffb1],[0xfba567,0x086574,ice]]],
 cloak:[4.164,[[0x5a479e,0x1b697d,0x72fbff],[0x2c4a95,0x784da1,0xfba5ff],[0x412877,0x99286d,0xffce6a],[0x088ba1,0x2844a1,lime]]],
 dew:[3.138,[[0x73ffcc,0x125a87,aqua],[0xab7af6,0x2744b1,lemon],[0xff8d66,0xce3458,ice]]],
 gem:[3.534,[[0x21d7ca,0x095975,ice],[0x9252f4,0x472eaa,lilac],[0xff8447,0xa83052,lemon]]],
 seed:[3.461,[[lime,0x0d95a1,rose],[0xffd960,0x047068,coral],[0x42eeaf,0x334ca3,lilac]]],
 chorus:[4.183,[[0x6ee9f2,0x097eb4,honey],[rose,0x8b2c66,lilac],[0xffad56,0xdd363e,lemon]]]
};

// At the far end of the building passengers keep the same colours and
// outline. Hands, eyelashes and the contents of glass are near details.
export function silhouette(kind){
 const b=new Shape();
 const orb=(p,x,y,z,c,f=.349)=>b.orb(p,x,y,z,c,8,5,f);
 const dot=(p,r,c)=>b.orb(p,r,r,.67*r,c,6,3,-.718);
 let w=.87,h=.833,y=2.46,black=false;
 switch(kind){
   case 'bell':
     w=1.283;y=2.817;
     for(let i=0;i<6;i++){
       const a=TAU*i/6,p=v(.672*sin(a),2.326,.672*cos(a));
       b.rod(p,place(p,.23*sin(a),-1.96,.19*cos(a)),.149,trim,5,-.351,.047);
     }
     b.cyl(v(0,2.643),1.449,.39,coat,10,.383,1.201);
     break;
   case 'stride':
     y=3.368;w=1.061;h=.573;
     for(let k=-1;k<=1;k++)orb(v(k*.697,y+.429,-.061),.219,.439,.267,trim);
     orb(v(0,2.104),.662,.871,.689,coat);
     for(const j of both)b.rod(v(j*.386),v(j*.354,1.821),.129,coat,6,.347);
     break;
   case 'porter':
     h=.71;y=2.513;w=1.036;black=true;
     b.rod(v(-.334,.639),v(.334,.639),.642,coat,9,.31);
     b.cyl(v(0,1.535),.58,1.012,hide,8,.43,.763);
     break;
   case 'village':
     orb(v(0,1.132),1.391,.984,1.599,coat);
     orb(v(0,2.101,-.223),1.293,1.312,1.273,trim);
     for(const k of both)for(const j of both)b.cyl(v(j*.853,.419,k*.896),.286,.826,hide,6);
     orb(v(0,1.376,1.363),.647,.564,.67,hide);
     for(const j of both)orb(v(j*.269,1.489,1.917),.114,.167,.091,ink);
     return b;
   case 'twins':
     w=.809;y=2.73;h=.657;
     b.cyl(v(0,1.606),.354,2.79,trim,7,.421);
     orb(v(0,1.244),.864,.712,.746,coat);
     break;
   case 'cloak':
     black=true;w=1.027;y=2.541;
     b.cyl(v(0,1.584),1.124,2.203,coat,9,.39,.616);
     for(const j of both)b.rod(v(.416*j,2.491),v(1.211*j,4.077),.489,trim,6,.36,.071);
     break;
   case 'gem':
     b.cyl(v(0,2.15),1.391,1.172,coat,7,.433,1.046,false);
     b.cyl(v(0,1.013),.084,1.223,hide,7,.411,1.364,false);
     b.cyl(v(0,2.959),1.151,1.036,hide,7,.631,.103,false);
     for(const j of both)dot(v(j*.451,2.1,1.162),.17,trim);
     return b;
   case 'dew':
     orb(v(0,1.177),.951,1.038,.842,coat);
     orb(v(0,2.107),1.101,1.011,.994,hide);
     orb(v(0,2.168,.867),.504,.611,.231,ink);
     dot(v(-.123,2.331,1.118),.121,pearl);
     return b;
   default:
     black=kind==='seed'||kind==='pool';
     w=kind==='horn'?1.023:1.101;
     y=kind==='seed'?2.401:2.766;
     orb(v(0,1.297),w*.911,1.198,.796,coat);
     for(const j of both){
       b.rod(v(j*.587,1.729),v(j*1.168,1.272),.216,hide,5,.349);
       orb(v(j*.427,.243),.336,.278,.42,trim);
       if(kind==='chorus')b.rod(v(.233*j,3.171),v(j*.592,4.112),.251,trim,6,.36,.094);
       else orb(v(j*w,y),.332,.574,.276,trim);
     }
 }
 orb(v(0,y),w,h,.89*w,hide);
 if(black)orb(v(0,y,.417*w),w*.839,h*.766,.61*w,ink);
 for(const j of both){
   const p=v(.409*w*j,y,(black?.96:.797)*w);
   b.orb(p,w*.181,h*.298,.181,black?trim:ink,6,4,black?-.741:.326);
   if(!black)dot(place(p,-.066,.073,.154),.052,pearl);
 }
 return b;
}

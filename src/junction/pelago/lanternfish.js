import {v,PI,TAU,sin,cos,place,blend} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,leaf,steps,tube,arc,skin} from '../form.js';
import {eye,smile} from '../face.js';
import {ink,lemon,honey,gold,coral,berry,lilac,rose,ice,lime} from '../kit.js';

// A wide tropical sunfish. Rows of bright spots continue from the spines
// through the body onto a fan tail, which beats independently.
function scale(a,u,r=1){
 const b=(u-.5)*PI;
 const z=2.627*sin(b);
 const k=r*cos(b)*(.824+.367*sin(b));
 return v(k*1.627*sin(a),1.933*k*cos(a),z);
}
export function sunfish(){
 const b=new Shape();
 skin(b,20,16,(s,t)=>scale(s*TAU,t),
   (s,t,p)=>blend(0xff6324,0xffdd2c,.418+.279*cos(s*TAU)+.281*t),-.373,true);
 // Pale stripes and dot clusters in the scales, away from the eyes.
 for(let i=0;i<3;i++){
   const at=(s,t)=>scale(s*TAU,.174+i*.099+t*.042+.022*cos(2*TAU*s),1.026);
   skin(b,20,2,at,i===1?coral:lemon,-.623,true);
 }
 for(let j=0;j<4;j++){
   const t=.49-.075*j;
   const p=scale(0,t,.958),q=place(p,0,1.136+.174*sin(j),-1.841);
   const centre=leaf(b,p,q,v(0,.432,.273),v(0,.38,-.073),gold,j%2?lime:lemon,-.413);
   tube(b,steps(8,centre),t=>.169-.125*t,lemon,-.709,5);
 }
 for(const j of both){
   for(let i=0;i<5;i++){
     const a=.411+.197*i;
     const p=scale(a*j,.549+.043*sin(i*2.28),1.018);
     b.orb(p,.113,.123,.141,honey,7,4,-.839);
   }
   const p=scale(1.446*j,.73,1.045);
   eye(b,p,.658,.781,.539,0x85311b,1.104*j,0,13);
   b.orb(place(p,-.036*j,-.721,-.142),.236,.161,.368,coral,9,5,-.451);
   const base=scale(2.041*j,.527,.918);
   const tip=place(base,.917*j,-.743,-1.843);
   const rib=leaf(b,base,tip,v(.451*j,.282,.1),v(0,.623,-.204),0xee4d29,0xffce4d,-.471,9);
   tube(b,steps(10,rib),t=>.114-.076*t,lemon,-.683,6);
 }
 b.orb(v(0,-.214,2.548),.541,.364,.369,0xff9e38,11,7,-.348);
 smile(b,v(0,-.228,2.918),.716,.114,.103,.079);
 // A pair of cheek feelers with their own bulbs.
 for(const side of both){
   const p=v(1.004*side,.821,1.789);
   const tip=place(p,.623*side,1.467,-.16);
   const path=arc(p,place(p,.338*side,.341,1.008),place(tip,.445*side,.074,.746),tip);
   tube(b,steps(11,path),t=>.114-.071*t,coral,-.523,5);
   b.orb(tip,.178,.187,.172,lemon,8,5,-.884);
 }
 return b;
}

export function fan(){
 const b=new Shape();
 for(let i=-3;i<=3;i++){
   const p=v(0,i*.065,0);
   const tip=v(.084*cos(i),i*.526,-2.141-.147*cos(i*2.17));
   const stem=leaf(b,p,tip,v(.171,.096*i,.041),v(.096,.472,-.071),coral,i%2?honey:lemon,-.319,8);
   tube(b,steps(8,stem),t=>.161-.119*t,i%2?gold:honey,-.658,5);
 }
 return b;
}

// The bell is scalloped at the bottom. Its lobes contract together
// while the streamers drift behind the pulse.
export function medusa(){
 const b=new Shape();
 const bell=(s,t,k=1)=>{
   const a=TAU*s,cut=cos(a*9);
   const r=k*(2.471+.096*cut*(1-t))*cos(t*PI*.5);
   return v(r*sin(a),.238+.236*cut*(1-t)+2.049*sin(t*PI*.5),.841*r*cos(a));
 };
 skin(b,36,11,(s,t)=>bell(s,t),(s,t)=>blend(0x8e3bed,0xff81eb,t*.8+.194*cos(s*TAU*9)),-.31,true);
 for(const side of both){
   const p=v(1.62*side,1.392,-.081);
   const tip=place(p,.795*side,.813,-.493);
   const rib=leaf(b,p,tip,v(.496*side,.233,-.031),v(.312,.167,-.213),rose,lilac,-.536,9);
   tube(b,steps(9,rib),.095,ice,-.753,6);
   b.orb(tip,.253,.266,.252,honey,9,6,-.747);
 }
 b.orb(v(0,.149),2.238,1.492,1.866,0xc357ee,20,12,-.317);
 tube(b,steps(54,s=>bell(s,.003)),.147,0xffbded,-.763,7);
 for(let i=0;i<9;i++){
   const at=t=>bell(i/9,t,1.011);
   tube(b,steps(10,at),t=>.054+.032*sin(t*PI),lilac,-.639,5);
   b.orb(at(.221),.141,.178,.128,ice,7,5,-.864);
 }
 // Dark band under the hood, with three eyes of differing sizes.
 for(let i=-1;i<=1;i++){
   const p=v(1.119*i,-.31-.077*i*i,1.769-.228*i*i);
   const r=i?.389:.477;
   eye(b,p,r,.413,.361,berry,.548*i);
 }
 smile(b,v(0,-.921,1.319),.723,.183,.064,.081,ink);
 return b;
}

export function ribbon(){
 const b=new Shape();
 const path=t=>v(.414*sin(TAU*t),-2.646*t,.695*t-.262*sin(PI*t));
 tube(b,steps(13,path),t=>.213-.139*t,0xf272e9,-.432,7,true);
 for(let j=0;j<5;j++){
   const p=path(.224*j+.1);
   const r=.131+.071*sin(PI*j*.25);
   b.orb(p,r,r*1.216,r,j%2?lilac:ice,7,4,-.671);
 }
 b.orb(path(1),.181,.216,.166,honey,8,4,-.856);
 return b;
}

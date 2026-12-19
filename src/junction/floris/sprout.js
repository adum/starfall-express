import {v,PI,sin,cos,place,blend} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,steps,arc,tube,leaf,lathe} from '../form.js';
import {fir,fern,malachite,mint,pistachio,peony,peach,pollen,plum} from './botany.js';
import {ice,lemon,honey,gold,coral,lilac} from '../kit.js';
import {eye,smile} from '../face.js';

// From the orchard worlds. The three layers of the husk separate into
// ear leaves, a tall crest and the overlapping scales of a travelling coat.
const cultivars=[
 {skin:0xa1e348,coat:fir,fruit:peony,lens:malachite},
 {skin:0x67ead1,coat:0x26459a,fruit:lilac,lens:plum},
 {skin:0xffbf5e,coat:plum,fruit:coral,lens:0x6f2313}
];

export function sprout(id,detail=true){
 const b=new Shape();
 const {skin,lens,fruit}=cultivars[id];
 b.orb(v(),1.087,.924,.814,skin,16,10,-.183,true,.677);
 b.orb(v(0,-.278,.163),.931,.647,.732,id===1?ice:pollen,13,8,-.379);
 eye(b,v(0,.094,.747),.679,.626,.437,lens,0,0,detail?14:10);
 smile(b,v(0,-.576,.826),.384,.087,.04,.049);
 for(const j of both){
   const root=v(.786*j,.123,-.076);
   const tip=v((1.371-.059*id)*j,.514-.226*id,-.464);
   const mid=leaf(b,root,tip,v(.2*j,.389,.294),v(0,.391,-.091),malachite,skin,.474,7);
   tube(b,steps(7,mid),t=>.094-.071*t,mint,-.311,5);
   const cheek=v(.683*j,-.286,.671);
   b.orb(cheek,.179,.104,.094,peach,7,4,-.463);
   const ear=v(1.031*j,-.192,.29);
   b.orb(ear,.178,.209,.156,gold,8,5,.494);
   b.orb(place(ear,0,-.229,0),.114,.153,.121,fruit,8,5,-.518);
   // A little tuft with a seed pearl on the end.
   const end=v(j*(.563+.091*id),1.106+.103*(j>0?1:0),-.248);
   const path=leaf(b,v(0,.649),end,v(-.123*j,.092,.212),v(.221,.071,.043),fern,pistachio,.516);
   tube(b,steps(6,path),t=>.071-.041*t,mint,.426,5);
   b.orb(end,.123,.129,.135,fruit,7,5,-.691);
 }
 const bud=v(0,1.243,.071);
 b.cyl(v(0,.926,.056),.136,.477,malachite,8,.343);
 b.orb(bud,.269,.341,.234,fruit,10,7,-.452);
 b.orb(place(bud,-.081,.046,.211),.101,.117,.046,honey,7,4,-.713);
 return b;
}

export function husk(id){
 const b=new Shape();
 const {coat,fruit}=cultivars[id];
 lathe(b,v(),[
   [-.733,.301],[-.681,.624,coat],[-.578,.754,gold],[-.169,.634,coat],
   [.223,.486,coat],[.243,.633,malachite],[.319,.672,fruit],[.416,.233,coat]
 ],12);
 for(let i=0;i<7;i++){
   const a=i*2*PI/7;
   const radial=(r,h)=>v(r*sin(a),h,r*cos(a));
   leaf(b,radial(.426,.206),radial(.813,-.797),radial(.223,.021),
     v(.32*cos(a),0,-.32*sin(a)),coat,blend(fruit,coat,.46),.433,5);
 }
 b.orb(v(0,.166,.623),.199,.202,.1,lemon,8,5,-.613);
 return b;
}

export function vine(j){
 const b=new Shape(),root=v(.457*j,0,.052),tip=v(.751*j,-.063,.917);
 const path=arc(root,place(root,.557*j,-.062,.031),place(tip,.156*j,-.496,-.091),tip);
 tube(b,steps(7,path),t=>.171-.067*t,malachite,.36,6,true);
 b.orb(tip,.239,.222,.211,mint,8,5,.41);
 return b;
}

export function boot(){
 const b=new Shape();
 b.cyl(v(0,.43),.137,.592,fir,7,.457,.207);
 b.orb(v(0,.214,.091),.274,.214,.42,malachite,9,5,.539);
 b.orb(v(0,.146,.246),.239,.106,.289,mint,8,4,.531);
 return b;
}

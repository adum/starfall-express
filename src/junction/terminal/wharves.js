import {v,place,PI,hash} from '../../math.js';
import {Shape} from '../../shape.js';
import {point,both,tile,terrace} from '../form.js';
import {level,services} from '../map.js';
import {letters,badge} from '../type.js';
import {pearl,ceramic,silver,iris,marine,dusk,ink,ocean,gold,aqua,ice,turquoise} from '../kit.js';

// The aquarium runs above the landing; the wasps dock under their rail.
// Each station surface is level with the sill on its own visiting train.
const berths=[
 {id:'tide',side:-1,x:32.75,y:4.19,start:68,end:125,width:21.8},
 {id:'bloom',side:1,x:28.48,y:level,start:136,end:288,width:26.52},
 {id:'march',side:-1,x:28.48,y:level,start:164,end:305,width:26.52},
 {id:'hive',side:1,x:73.47,y:25.58,start:152,end:257,width:7.24}
];

function dock({id,side,x,y,start,end,width}){
 const b=new Shape(),c=services[id],l=end-start;
 const at=(u,h,z)=>point(side*(x+u),y+h,start+z);
 const mid=at(width*.5,0,l*.5);
 const hive=id==='hive';
 const r=hive?3.24:5.39;
 terrace(b,mid,width,l,r,[
   [-6.14,3,ink],[-4.74,2,iris],[-4.16,1.15,marine],[-3.96,.448,c.body],
   [-3.39,.085,ceramic],[-3.08,.085,pearl],[-2.89,.349,silver],
   [-2.64,.41,aqua,-.816],[-1.43,.41,marine],[-1.22,.24,ocean],
   [-.946,.037,c.body],[-.489,.037,c.color,-.678],[-.261,0,ocean],[0,0,silver]
 ]);
 // Matching landing stripes on the two sides of each ship.
 const edge=hive?width:0;
 for(const [u,w,paint] of [[.267,.23,pearl],[.738,.475,c.body],[1.14,.114,ice]]){
   const p=at(edge+(hive?-u:u),.024,l*.5);
   b.block(p,w,.059,l-2*r,paint,-.536);
 }
 for(let i=0;i+2*r<l;i+=3.651){
   const d=r+i+.358;
   const p=at(hive?width-.371:.371,-2.085,d);
   b.block(p,.178,.612,3.219,ink,.339);
   b.block(at(hive?width-.331:.331,-2.085,d),.229,.261,2.644,
     hash(i*100,8)<.2?gold:c.color,-.861);
   if(!hive){
     b.block(at(2.19,.024,d),1.452,.066,.236,ice,-.5);
     b.block(at(.532,-3.361,d),1.19,1.32,.27,c.body,.589);
   }
 }
 const z=at(width*.5,-1.683,-.031);
 if(!hive){
   tile(b,z,9.783,2.612,.413,1.29,marine,.264);
   letters(b,(u,h)=>place(z,u,h,.093),c.name,1.512,c.color,2.84,.898);
   const foot=-7.22-y;
   terrace(b,mid,width-6,l-7,r-1,[
     [foot,1.4,marine],[foot+.918,.05,ocean],[-6.98,.079,iris],[-5.19,1,ink]
   ]);
   for(let d=11.87;d<l-5;d+=16.384){
     const h=(foot-4.12)*.5;
     const p=at(width*.5,h,d);
     b.block(p,width-4.316,-foot-4.11,5.28,dusk,.46);
     b.block(p,width-4.179,-foot-4.07,.457,aqua,-.71);
   }
 }
 if(id==='bloom'){
   // The track turns away before the last two bays of the gallery.
   terrace(b,point(44.61,0,296.31),25.08,36.67,9.22,[
     [-7.224,1.91,marine],[-2.941,.03,ocean],[-2.284,0,ceramic],
     [-.121,.069,marine],[.121,.107,c.color,-.81],[level-.021,0,silver]
   ]);
 }
 return b;
}

function abutments(){
 const b=new Shape();
 for(const side of both){
   for(let i=0;i<8;i++){
     const d=121.37+i*27.74;
     const rail=d<141?side>0?23.41:26:d<=291?22.8:24.73;
     const near=point(side*12.26,-6.196,d);
     const far=point(side*43.216,-6.196,d+1.817);
     b.bar(near,far,7.534,1.795,dusk,.489);
     b.bar(place(near,0,.613,0),place(far,0,.613,0),5.424,1.238,iris,.364);
     if(side<0&&d<166)continue;
     const p=point(side*rail,-3.667,d+.665);
     b.block(p,4.14,4.24,3.852,marine,.64);
     b.block(p,4.416,2.78,3.491,silver,.4);
     b.block(p,4.511,.379,3.623,aqua,-.742);
   }
 }
 return b;
}

function breakwater(){
 const b=new Shape(),p=v(0,-4.98);
 tile(b,p,10.786,4.612,.591,1.47,marine,.535);
 tile(b,place(p,0,0,.091),10.077,3.986,.356,1.774,ocean,.361);
 tile(b,place(p,0,0,.178),8.742,3.682,.23,1.542,ink,.311);
 for(const side of both){
   b.block(v(side*5.064,-4.979,.274),.412,2.273,1.156,ceramic,.44);
   b.block(v(side*5.081,-4.979,.964),.174,1.912,.531,turquoise,-.82);
   for(let i=1;i<=3;i++){
     const x=side*(1.197+i*.761);
     b.block(v(x,-5.14,.254),.294,2.329-.29*i,.12,i<3?iris:turquoise,i<3?.448:-.849);
   }
 }
 badge(b,place(p,0,0,.282),1.671,gold,ice);
 return b;
}

// Scalloped panels below the name lights at the noses of the islands.
export function* wharves({land,view,model,lamp}){
 for(const berth of berths){
   dock(berth).mesh(view.surface,land.ground);
   yield;
 }
 abutments().mesh(view.surface,land.ground);
 const ends=model('end lights',breakwater,164,45,0);
 for(const side of both){
   ends(point(10.71*side,0,108.764));
   ends(point(side*10.71,0,323.236),1,PI);
   lamp(point(side*10.71,-4.93,108.071),gold,6.16,.532,.183,115);
 }
}

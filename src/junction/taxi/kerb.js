import {v,PI,TAU,sin,cos,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {point,pose,both,lathe,terrace,tile,join,roundRect} from '../form.js';
import {marine,ocean,ink,ceramic,silver,pearl,gold,lemon,honey,ice,aqua,coral} from '../kit.js';
import {apron,forecourt as height} from './cabs.js';
import {letters,badge} from '../type.js';
import {runes} from '../symbols.js';


function kerb(){
 const b=new Shape();
 terrace(b,point(61.096,0,113.021),58.973,44.848,14.326,[
   [-10.853,9.916,marine],[-8.171,7.8,ink],[-7.86,6.392,ceramic],
   [-6.619,4.363,ocean],[-5.413,2.8,silver],[-5.144,1.71,marine],
   [-4.662,1.482,aqua,-.637],[-2.064,1.378,marine],[-1.633,.832,gold],
   [-.793,.113,ceramic],[-.433,0,pearl],[.314,.039,marine],[height,.18,silver]
 ],8);
 for(let i=0;i<9;i++){
   const x=44.317+i*4.192,p=point(x,-3.313,91.826);
   b.block(p,3.911,1.436,.517,ink,.378);
   b.block(place(p,0,.191,.279),3.148,.712,.164,i%3?ice:honey,-.857);
 }
 const rim=(w,y)=>roundRect(0,0,58.973-2*w,44.848-2*w,14.326-w,14)
   .map(([x,z])=>point(x+61.096,y,113.021+z));
 b.band(rim(.394,.491),rim(1.181,.491),marine,.497);
 b.band(rim(.512,.509),rim(.749,.509),aqua,-.782);
 for(let i=0;i<11;i++){
   const p=point(44.12+i*3.428,.591,91.382);
   b.block(p,1.784,.189,.31,honey,-.687);
 }
 for(let i=0;i<5;i++){
   const z=92.44+i*2.362;
   b.block(point(72.694,.493,z),10.511,.032,2.141,marine,.412);
   for(let k=0;k<5;k++)b.block(point(68.491+k*2.097,.526,z),1.78,.02,1.793,
     (k+i)%2?honey:ocean,(k+i)%2?-.391:.391);
 }
 // A pair of flush strips leads from stand three into the main hall.
 for(const j of both){
   const x=43.665+j*3.441;
   b.bar(point(x,.51,125.734),point(x,1.103,136.916),.216,.128,lemon,-.731);
 }
 b.bar(point(43.665,.271,125.696),point(43.665,.828,136.947),6.841,.558,marine,.39);
 return b;
}

function helipad(){
 const b=new Shape();
 lathe(b,v(),[
   [-.282,10.131],[.119,10.716,marine],[.251,10.713,gold],[.363,10.41,marine],
   [.363,9.419,ink],[.363,9.16,honey,-.68],[.362,8.478,marine],[.361,.001,ocean]
 ],36);
 for(let i=0;i<32;i++){
   const a=i*PI/16;
   const p=v(9.732*sin(a),.414,9.732*cos(a));
   b.block(p,1.772,.068,.483,i%2?lemon:ink,i%2?-.657:.427,a);
   if(i%4)continue;
   const q=v(10.406*sin(a),.51,10.406*cos(a));
   b.orb(q,.197,.233,.197,i%8?honey:aqua,7,5,-.743);
 }
 const logo=new Shape();badge(logo,v(),3.979,honey,ice);
 join(b,logo,pose(v(0,.419),0,-PI/2));
 for(const k of both){
   for(let i=0;i<4;i++){
     const p=v(5.312*k,.423,i*2.991-4.488);
     b.block(p,.391,.093,1.92,pearl,.453);
   }
 }
 return b;
}

function booth(){
 const b=new Shape();
 lathe(b,v(),[
   [0,6.651],[.596,7.217,marine],[.815,7.384,aqua,-.711],[1.239,7.116,ceramic],
   [1.68,6.579,gold],[7.487,6.512,marine],[7.83,7.671,ink],[8.123,7.942,honey,-.591],
   [8.902,7.878,ceramic],[9.431,6.227,pearl],[9.447,.001,ocean]
 ],32);
 for(let i=0;i<16;i++){
   const a=TAU*i/16;
   const at=(r,y)=>v(r*sin(a),y,r*cos(a));
   tile(b,at(6.634,4.186),2.223,4.687,.281,.842,ocean,.592,a);
   b.block(at(6.767,5.746),1.814,.417,.174,i%3?ice:honey,-.718,a);
   b.block(at(6.761,2.683),1.189,.213,.164,i%2?gold:honey,-.647,a);
 }
 tile(b,v(0,4.194,6.769),6.118,5.363,.803,.72,ink,.461);
 for(const j of both){
   tile(b,v(1.282*j,3.941,6.827),2.376,4.827,.211,.411,ocean,.585);
   b.block(v(.518*j,4.251,7.052),.129,1.284,.367,honey,-.781);
 }
 runes(b,v(0,7.105,7.013),'TAXI',.846,lemon);
 for(let i=-4;i<=4;i++){
   const a=i*.163;
   for(const j of both){
     const p=v(7.943*sin(a),8.195+.298*j,7.943*cos(a));
     b.block(p,1.282,.582,.238,(i%2===0)===(j>0)?marine:honey,.391,a);
   }
 }
 return b;
}

function lightbox(){
 const b=new Shape();
 b.cyl(v(0,.461),1.436,1.363,marine,12,.521,1.11);
 for(const j of both){
   if(j>0)tile(b,v(0,2.474,.643),12.448,4.484,1.286,1.187,marine,.517);
   tile(b,v(0,2.512,.843*j),11.92,3.911,.626,.944,honey,-.691,j<0?PI:0);
   letters(b,(x,y)=>v(j*x,2.516+y,j*.899),'TAXI',2.574,ink,2.883);
   b.orb(v(6.149*j,2.621),.497,.914,.519,coral,9,6,-.841);
 }
 return b;
}

export function* kerbside(station){
 const {view,land,model,lamp,batch}=station;
 kerb().mesh(view.surface,land.ground);
 const stand=model('livery',helipad,273,98,0);
 for(const {x,d,size} of apron){
   stand(point(x,height,d),size);
   for(const j of both)lamp(point(x+j*6.328*size,1.113,d-7.26*size),honey,3.129,.49,.273);
 }
 yield;
 const p=point(62.861,height,128.289);
 model('taxi rank',booth,239,82,0)(p,1,-.69);
 const sign=batch(lightbox(),1,{far:249,shadow:73,mirror:0});
 station.motion.push(({age:t})=>{
   if(t<9.7)sign(pose(place(p,0,9.468,0),-.593+.269*sin(2.03*t)));
 });
 lamp(place(p,-3.174,12.146,.861),honey,7.96,.317,.117,180);
 yield;
}

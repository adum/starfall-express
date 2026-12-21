import {v,place,axisZ,PI,sin,cos} from '../math.js';
import {Shape} from '../shape.js';
import {wall,story,star,bulb,trim,halo,overhead,mahogany,cedar,oak,brass,gold,lightGold,flame,midnight,ruby,peacock,glass} from './kit.js';
import {openBook} from './pages.js';
import {armchair,lamp,rug,cup} from './furniture.js';
import {pile} from './bindery.js';

function proscenium(c){
 const b=new Shape();
 const center=v(0,11.838);
 for(let j=0;j<32;j++){
   const pt=i=>place(center,7.48*cos(i*PI/32),7.48*sin(i*PI/32),.163);
   const a=pt(j),d=pt(j+1),top=p=>v(p.x,2*story,p.z);
   b.quad(a,d,top(d),top(a),c,.137);
   b.quad(a,d,place(d,0,0,-2.282),place(a,0,0,-2.282),mahogany,.227);
 }
 for(const [r,w,col] of [[7.529,.227,brass],[7.963,.319,cedar],[8.279,.158,gold]]){
   b.hoop(center,axisZ,r,w,col,34,5,.413,0,PI);
 }
 for(let i=0;i<=12;i++){
   const a=PI*i/12;
   star(b,place(center,8.826*cos(a),8.826*sin(a),.224),.207,lightGold,4,-.341);
 }
 for(const k of [-1,1]){
   b.block(v(8.119*k,story,-.543),1.437,story*2,2.649,mahogany,.141);
   b.cyl(v(7.732*k,5.923,.546),.449,11.89,brass,11,.444);
   for(let l=0;l<2;l++)trim(b,v(7.813*k,.42+11.251*l,.431),1.48,.706,1.779,cedar);
   // Scalloped velvet swags tuck under the stonework.
   for(let j=0;j<11;j++){
     const point=(t,y)=>v(k*(7.142+.613*sin(t*PI)-y*.766),t*7.44+5.212,.489-y*.514);
     const h=j/11,d=(j+1)/11;
     b.quad(point(h,0),point(h,1),point(d,1),point(d,0),c,.159);
     b.rod(point(h,1),point(d,1),.063,gold,5,.419);
   }
 }
 return b;
}

function teatable(){
 const b=new Shape();
 b.cyl(v(0,.203),1.286,.416,mahogany,13,.197,.887);
 b.cyl(v(0,1.13),.42,1.833,brass,12,.421,.249);
 b.cyl(v(0,1.983),2.64,.383,oak,20,.179);
 b.cyl(v(0,2.144),2.722,.11,gold,20,.412);
 b.add(lamp(peacock),v(1.49,2.233,-.799),.88,-.314);
 b.add(openBook(ruby),v(.153,2.244,.616),.659,-.22);
 b.add(cup(),v(-1.761,2.258,.616),.786,.211);
 b.add(pile(713,4),v(-.906,2.262,-1.323),.75);
 return b;
}

// Return walls fan outward behind the arch. From a moving train this
// reveals a second bank of books at right angles to the main aisle.
export function alcove(land,left,right,s,side,c){
 const front=wall(left,right,side,s),{at,yaw,width}=front;
 const r=width/2,b=new Shape();
 const arch=land.model('alcove'+c,()=>proscenium(c));
 land.props.put(overhead(arch),front.p,v(width/16,1,1),yaw);
 b.block(v(0,2*story,-6.593),width+5.809,.337,14.499,midnight,.134);
 b.block(v(0,.017,-6.321),width+4.223,.096,13.244,mahogany,.168);
 const span=(width+1.98)/3;
 for(let j=-1;j<=1;j++){
   for(let l=0;l<2;l++)land.shelve(at(j*span,l*story,-11.36),yaw,span+.119);
 }
 for(const k of [-1,1]){
   const panel=wall(at(k*r,0,-.172),at(k*(r+.929),0,-11.487),k,s);
   for(let l=0;l<2;l++)land.shelve(panel.at(0,story*l),panel.yaw,panel.width+.131);
   const col=k>0?ruby:peacock;
   land.put('wingback'+col,()=>armchair(col),at(k*3.591,.104,-5.668),1.023,yaw-k*.569);
   land.put('stack8',()=>pile(land.seed+56,4),at(k*5.373,.09,-2.239),1.214,yaw+.37);
 }
 const bg=land.model('teaTable',teatable);
 bg.userData.cull=[0,92];
 land.props.put(bg,at(0,.152,-3.019),1.179,yaw);
 land.put('deskRug'+peacock,()=>rug(peacock),at(0,.082,-4.553),1.329,yaw);
 land.shade(at(0,.177,-4.482),yaw,7.21,5.944,.783);
 land.rose(front,0,15.221,-10.284,3.653,glass,.338);
 const light=at(1.782,5.39,-3.961);
 halo(land,s,light,8.919,flame,.549);
 for(const x of [-4.478,0,4.478]){
   const h=12.751+.778*cos(x);
   b.cyl(v(x,(h+21)/2,-3.199),.069,21-h,gold,6,.461);
   bulb(b,v(x,h,-3.199),.572,flame);
   halo(land,s,at(x,h,-3.199),8.33,flame,.541);
 }
 land.props.put(overhead(b.geometry()),front.p,1,yaw);
}

import {v,axisY,axisZ,PI,place,abs,max} from '../../math.js';
import {Shape} from '../../shape.js';
import {lip,edge,level,center} from '../map.js';
import {both,point,roundRect,tile} from '../form.js';
import {ink,marine,ocean,dusk,gold,aqua,pearl,ceramic,silver,copper,lemon,turquoise} from '../kit.js';

const length=216;
const half=(edge-lip)*.5,middle=lip+half;

// The two edges share replaceable six-metre sections. The lower return
// carries the power conductor, the upper strip lights the track gap.
function facing(){
 const b=new Shape();
 tile(b,v(0,.48,.029),5.92,.975,.155,.166,dusk,.57);
 tile(b,v(0,.701,.04),5.817,.426,.213,.146,marine,.44);
 tile(b,v(-.36,.696,.053),3.69,.244,.189,.101,ink,.36);
 tile(b,v(-.36,.697,.065),3.528,.107,.075,.049,aqua,-.866);
 tile(b,v(1.957,.704,.079),.339,.155,.036,.028,lemon,-.941);
 for(const side of both){
   b.block(v(2.638*side,.51,.053),.13,.794,.087,ceramic,.5);
   b.block(v(2.638*side,.41,.108),.149,.056,.038,ink,.352);
 }
 b.block(v(0,.313,.064),5.08,.077,.082,copper,.39);
 for(let i=0;i<7;i++){
   const x=i*.176-.484;
   b.bar(v(x,.382,.061),v(x-.24,.067,.07),.068,.04,gold,.55);
 }
 return b;
}

function hull(side,deck){
 const b=new Shape();
 const ring=(a,y)=>roundRect(middle,center,2*(half-a),length-2*a,3.34-a,8)
   .map(([x,d])=>point(side*x,y,d));
 const top=ring(0,level);
 const layers=[
   [0,level-.119,pearl,.55],
   [.08,level-.311,silver,.484],
   [.08,-.28,marine,.364],
   [.22,-.38,gold,.648],
   [.22,-.62,ocean,.42],
   [.26,-.676,aqua,-.759],
   [.26,-.933,ink,.39],
   [-.01,-1.192,ceramic,.38],
   [-.01,-1.573,silver,.48],
   [.534,-2.066,dusk,.457],
   [.534,-2.32,ink,.57],
   [1.05,-2.96,marine,.345]
 ];
 deck.cap(top,pearl,.36,false,axisY);
 let last=top;
 for(const [a,y,c,k] of layers){
   const cur=ring(a,y);
   b.band(cur,last,c,k);last=cur;
 }
 b.cap(last,ink,.31,true);
 for(let i=0;i<4;i++){
   const p=point(side*middle,-4.929,center+(i-1.5)*54);
   b.block(p,half*1.591,4.594,52,marine,.33);
   for(const offset of [-19.64,19.64]){
     b.block(place(p,0,-.12,offset),half*1.662,4.383,1.68,ocean,.44);
     b.block(place(p,0,-.13,offset),half*1.68,3.756,.435,turquoise,-.734);
   }
 }
 return b;
}

// Smooth capsule ends to the platforms, recessed faces, and lightboxes
// identifying each approach lane before the arch comes into view.
function prow(dir){
 const b=new Shape();
 tile(b,v(0,-.48,.08),6.385,1.88,.427,.657,ink,.61);
 tile(b,v(0,-.531,.139),5.936,1.507,.242,.467,ocean,.36);
 tile(b,v(0,-.531,.224),5.744,1.302,.116,.438,marine,.53);
 for(let i=-2;i<=2;i++)for(const s of both){
   b.bar(v(i*1.021+.239*dir,-.53,.27),v(i*1.021-.197*dir,-.531+s*.452,.27),.139,.102,
     i%2?pearl:aqua,-.95,axisZ);
 }
 for(const i of both){
   tile(b,v(i*3.472,-.119,-.082),.638,1.934,.515,.177,ink,.29);
   for(let j=0;j<3;j++)b.rod(v(i*3.472,.437-.551*j,-.1),v(i*3.472,.437-.551*j,.154),.203,j===1?lemon:turquoise,12,-.931);
 }
 return b;
}
// Project the sealed train onto the polished deck from the reflected
// eye. Along the straight most of it projects entirely into the track
// gap. Keep the full reflection on both bends and pad for the tile blur.
function overGap(land,floor){
 const hidden=floor.userData.gap=[];
 land.updateTrain=(stock,{s})=>{
   hidden.length=0;
   if(s>64&&(s<114||s>278))return;
   const {x,y}=land.view.camera.position;
   const limit=lip-.43;
   const slope=max(0,abs(x)-limit)/(y-level);
   // Before the nose reaches the first tile there is no reflection.
   // The occupants sit inside a smaller envelope than the canopy.
   if(s<=64||1.91+3.64*slope<limit)hidden.push(stock.saloon.interior);
   if(s<=64||2.48+4.63*slope<limit)hidden.push(...stock.groups,...stock.couplers);
 };
}
export function* islands({land,model,lamp,view}){
 const deck=new Shape();
 const panel=model('quay',facing,104,55,0);
 const ends=both.map(dir=>model('prow '+dir,()=>prow(dir),216,216,0));
 for(const side of both){
   hull(side,deck).mesh(view.surface,land.ground);
   for(let i=-17;i<17;i++){
     const d=center+6*i+3;
     panel(point(side*(lip+.071),-.186,d),1,-side*PI*.5);
     panel(point(side*(edge-.071),-.186,d),1,side*PI*.5);
     if(i%3===0)lamp(point(side*(lip-.171),.51,d),aqua,1.551,.39,.101,62);
   }
   for(const dir of both){
     const d=center+dir*length*.5;
     ends[dir===side?1:0](point(side*middle,0,d),1,dir===1?PI:0);
     for(const i of both)lamp(point(side*middle+i*3.47,-.098,d+dir*.281),lemon,2.937,.679,.206,141);
   }
   yield;
 }
 const floor=deck.mesh(view.junctionFX.deck,land.atmos);
 overGap(land,floor);
 land.ground.userData.platform=floor;
}

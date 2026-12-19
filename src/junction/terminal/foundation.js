import {v,TAU,sin,cos,place,mix,hash} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,point,steps} from '../form.js';
import {center} from '../map.js';
import {pearl,ceramic,silver,iris,ocean,marine,ink,gold,copper,aqua,turquoise,lemon} from '../kit.js';

const bays=24,step=TAU/bays;
const radial=(r,y,a)=>v(r*sin(a),y,r*cos(a));

// Radial section of the transfer decks. Keep the centre hollow between
// the rings. The power spines and the lift shafts pass through this space.
function courses(b,path,a=-step/2,z=step/2,n=6){
 const row=(r,y)=>steps(n,t=>radial(r,y,mix(a,z,t)));
 for(let j=1;j<path.length;j++){
   const [r,h,c,f=.36]=path[j], [q,k]=path[j-1];
   const normal=steps(n,t=>radial(h-k,q-r,mix(a,z,t)).normalize());
   b.band(row(q,k),row(r,h),c,f,false,normal,normal);
 }
}
function shell(){
 const b=new Shape();
 courses(b,[
   [17,-59.73],[37,-60.14,marine],[41,-57.09,turquoise,-.72],
   [49,-56.46,ink],[56,-48.22,ceramic,.55],[65,-45.71,silver],
   [65,-40.83,ocean],[68,-39.16,gold,.71],[80,-37.38,iris],
   [89,-34.45,ink],[94,-30.14,ocean],[101,-30.14,silver],
   [118,-23.38,ceramic,.68],[121,-21.07,pearl],[130.2,-19.73,silver],
   [131.17,-18.85,ocean,.61],[131.17,-18.36,aqua,-.938],[129.18,-17.76,marine],
   [129.18,-13.37,ink,.92],[130.63,-12.91,iris],[131.03,-12.34,ceramic,.71],
   [131.03,-11.77,gold,.43],[129.14,-10.56,pearl,.65],
   [124,-10.56,ceramic],[123,-8.97,marine],[122,-8.97,turquoise,-.67],
   [122,-8.21,ocean],[117.1,-7.091,silver],[111,-7.091,iris],
   [111,-7.319,marine],[54,-7.319,ocean],[54,-6.991,silver],[52,-6.991,pearl],
   [51.15,-7.74,iris],[51.15,-10.31,marine],[49,-10.31,ink],
   [49,-10.59,aqua,-.91],[49,-15.73,ink],[48.52,-16.17,ceramic],
   [43.27,-16.17,iris],[43.27,-18.37,marine],[34.81,-20.18,silver],
   [21.8,-23.417,ocean],[21.13,-24.17,gold],[20.66,-36.39,ink]
 ]);
 // Three rows of lit cabins in the outer rim. The gaps line up with
 // bridge columns, so the bays can be read even on the first approach.
 for(let j=0;j<3;j++){
   for(let i=0;i<19;i++){
     const a=step*((i-9)/20.34);
     const c=hash(i,j,11)<.19?ocean:hash(i,j,8)<.32?lemon:aqua;
     const y=-17.131+j*1.32;
     const half=i%4===1?.0034:.00451;
     b.quad(radial(129.29,y,a-half),radial(129.29,y,a+half),radial(129.29,y+.711,a+half),radial(129.29,y+.711,a-half),c,c===ocean?.3:-.86);
   }
 }
 courses(b,[[131.49,-18.97],[131.78,-14.07,ceramic],[131.78,-12.71,marine],
   [131.24,-12.14,gold]],-.009,.009,2);
 for(const direction of both){
   const a=direction*.0911;
   b.bar(radial(69,-39.72,a),radial(119,-22.658,a),2.73,2.421,marine,.54);
   b.bar(radial(75,-40.23,a),radial(115,-26.496,a),1.871,1.619,silver,.62);
   b.bar(radial(92,-7.278,a),radial(116,-7.278,a),1.671,.293,marine,.47);
   b.bar(radial(97,-7.101,a),radial(112,-7.101,a),.298,.084,aqua,-.779);
 }
 courses(b,[[82,-6.983],[85,-6.983,marine],[85,-7.312,copper]],-.128,.128);
 courses(b,[[82.75,-6.935],[83.25,-6.935,gold]],-.123,.123);
 courses(b,[[121,-8.011],[119,-7.219,ocean],[109,-6.611,ceramic],
   [107,-7.297,silver]],-.044,.044,3);
 return b;
}

// The lower docking windows pass between the long blade-shaped pylons.
// Use a swept outline for each pylon so it reads as a single large fin.
function blade(){
 const b=new Shape();
 const profile=[
   [43,-42.4],[69,-37.3],[106,-28.5],[134,-17.8],[137.9,-11.44],
   [139.12,-1.917],[136.71,1.79],[133.54,2.14],[130.39,-3.18],
   [122.11,-6.12],[88,-11.44],[51,-27.41]
 ];
 function row(x){
   return profile.map(([r,y])=>v(x,y,r));
 }
 const front=row(-3.16),back=row(3.16);
 for(let i=0;i<profile.length;i++){
   const j=(i+1)%profile.length;
   b.quad(front[i],front[j],back[j],back[i],[silver,marine,ceramic,pearl,pearl,gold,pearl,pearl,silver,iris,marine,marine][i],.55);
 }
 for(const side of both){
   b.cap(row(side*3.16),ceramic,.45);
   const x=side*3.18;
   b.quad(v(x,-31,78),v(x,-16.71,134.18),v(x,-6.72,133.16),v(x,-22,93),marine,.497);
   b.bar(v(x,-26.58,96),v(x,-14.56,133.93),.137,.616,turquoise,-.899);
 }
 b.block(v(0,-8.6,138.75),3.74,7.9,1.16,marine,.55);
 for(let i=0;i<4;i++)b.block(v(0,-11.16+i*1.7,139.4),2.65,.52,.275,aqua,-.941);
 return b;
}

function keel(){
 const b=new Shape();
 const p=point(0,-12.31,center);
 b.cyl(p,13.81,11.17,ink,48,.4,18.42);
 b.cyl(place(p,0,.823,0),17.58,.835,turquoise,48,-.937);
 for(let j=0;j<24;j++){
   const a=TAU*j/24,d=radial(41,-9.777,a).add(point(0,0,center));
   b.bar(place(p,0,-5,0),d,6.71,3.517,marine,.467);
   b.bar(place(p,0,-3.13,0),place(d,0,1.209,0),5.18,2.904,silver,.46);
   b.bar(place(p,0,-1.35,0),place(d,0,2.947,0),.346,.132,aqua,-.913);
 }
 return b;
}

export function* foundation({land,view,model,lamp}){
 const hub=point(0,0,center),ring=model('berth',shell,542,181,0),fin=model('keel fin',blade,489,181,0);
 for(let i=0;i<bays;i++){
   const a=i*step;
   ring(hub,1,a);
   if(i%2===1)fin(hub,1,a);
   lamp(radial(131.947,-15.88,a).add(hub),aqua,7.7,.74,.17,325);
   if(i%2===1)lamp(radial(139.72,-5.85,a).add(hub),aqua,10.83,.91,.233,367);
 }
 yield;
 keel().mesh(view.surface,land.ground).layers.set(1);
}

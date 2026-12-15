import {v,axisY,sin,cos,TAU} from './math.js';
import {black,panel,steel,silver,stop} from './blocks.js';

// The two broadcast relays bracket the city. Lit conduits run up from
// the service decks to a pair of saucer-shaped transmitter housings.
export function crown(group,x,z,base,scale,light){
 const {b,land}=group;
 const pos=(y,r=0,a=0)=>v(x+scale*r*cos(a),base+scale*y,z+scale*r*sin(a));
 const drum=(low,high,r1,r2,ink,finish,n=16)=>
   b.rod(pos(low),pos(high),r1*scale,ink,n,finish,r2*scale,false);
 drum(.43,16,10.1,6.9,black,.48);
 drum(16,30,5.74,4.75,panel,.66);
 for(let i=0;i<12;i++){
   const a=TAU*i/12;
   b.bar(pos(.69,10,a),pos(15.6,7,a),scale,scale,steel,.56);
   b.bar(pos(.94,10.54,a),pos(15.6,7.54,a),.39*scale,.37*scale,light,-.99);
   b.bar(pos(16.8,5.75,a),pos(28.17,4.88,a),scale,scale,black,.61);
   if(i%2===0)b.bar(pos(17.6,6.27,a),pos(27.87,5.34,a),.299*scale,.282*scale,light,-.91);
 }
 for(let [y,w] of [[16,8.9],[29.38,11.21]]){
   drum(y-1.61,y,w*.68,w,steel,.79);
   drum(y,y+.793,w,w,light,-.973);
   drum(y+.793,y+1.62,w*1.04,w*1.04,panel,.55);
   drum(y+1.62,y+1.86,w,w,light,-.94);
   drum(y+1.86,y+3.13,w*.99,w*.73,black,.65);
 }
 drum(32,37.21,5.76,3.17,panel,.63);
 drum(33.74,34.21,4.88,4.83,light,-1);
 drum(37,45,2.15,1,steel,.82);
 drum(37.6,39.23,2.32,1.98,stop,-.96);
 drum(45,54,.48,.22,black,.56,8);
 drum(46,52,.41,.31,light,-.94,8);
 drum(53.86,54.64,.49,.44,stop,-1,8);
 for(let i=0;i<4;i++){
   let a=TAU*i*.25+.319;
   b.bar(pos(30,9.11,a),pos(40,9.11,a),.303*scale,.312*scale,steel,.65);
   b.bar(pos(40,9.11,a),pos(40.73,9.11,a),.413*scale,.42*scale,stop,-1);
   land.signalPoints.push(pos(40.51,9.11,a));
 }
 land.signalPoints.push(pos(54.36));
 b.hoop(pos(28),axisY,12.8*scale,.164*scale,light,48,4,-.991);
 for(let i=0;i<8;i++){
   let a=TAU*i/8;
   b.bar(pos(28,12.81,a),pos(29.3,10.89,a),.254*scale,.244*scale,silver,.67);
 }
}

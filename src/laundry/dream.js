import {v,sin,cos,PI,TAU,mod,hash,smooth,windowed} from '../math.js';
import {press,ink,sepia,paper,cream,peach,gold,teal,red} from './ink.js';

function cat(c){
 const {shape,ellipse,line,hatch,fur,clip,wash,strand,whiskers,r}=press(c,631);
 const body=shape('M26 290 C-6 163 63 35 197 26 C386 2 484 106 522 209 L563 337 C422 396 265 422 86 369 Q37 350 26 290Z',
   wash(32,325,298,75,'#9c4d38','#c67746','#efad63'),5.767);
 clip(body,()=>{
   for(let j=0;j<7;j++){
     c.save();c.translate(39+63.7*j,76-.037*j);c.rotate(-.674+.17*j);
     shape('M-51 -84 L27 -79 C-11 12 26 69 2 136 Q-12 47 -31 15Z','#733b2e',2.496);
     c.restore();
   }
 });
 fur(body,19,23,438,388,1531,1.98,18.55);
 hatch(body,142,193,144,379,.384,4.1,.772,18);
 hatch(body,255,351,331,121,-.846,4,.738,12);
 const bib=ellipse(289,265,139,115,'#efc689',4.41,-.2);
 fur(bib,160,158,276,226,492,2.511,13.426);
 hatch(bib,277,269,291,204,-.761,4,.678,11);
 for(const k of [0,1]){
   c.save();c.translate(k?618:311,367);
   const paw=shape('M-71 -39 Q-40 -102 27 -78 Q86 -57 68 -2 Q46 33 -26 20 Q-105 16 -71 -39Z',paper,4.29);
   line('M19 17 Q26 -18 48 -23 M-17 19 Q-16 -21 7 -23',3.35);
   hatch(paw,-62,-21,66,147,.718,4,.749,5);
   c.restore();
 }
 const head=shape('M279 189 Q226 139 250 25 Q260 5 370 96 Q457 49 540 87 Q639 -10 632 27 Q655 105 610 177 Q645 214 637 278 L650 276 L619 317 L631 320 Q577 369 469 368 C372 381 298 352 266 314 L279 314 L244 262 L262 264 Q247 223 279 189Z',wash(395,81,472,387,'#dd8a46','#e19855','#a95634'),5.381);
 for(const [x,k] of [[289,-1],[595,1]]){
   c.save();c.translate(x,103);c.scale(k,1);
   const core=shape('M-55 4 L27 -50 Q39 17 2 57Z','#d67d60',3.491);
   hatch(core,0,13,77,135,.81,4,.744,13);
   for(let j=0;j<3;j++)shape('M14 '+(88+j*31)+' l-77 19 l89 2Z','#713932',2.148);
   c.restore();
 }
 for(let j=0;j<5;j++){
   const x=385+32*j;
   shape('M'+x+' '+(72+3*Math.abs(2-j))+' l23 -3 q-14 67 -4 '+(j%2?93:76)+'Z','#77412f',2.75);
 }
 fur(head,261,78,360,266,723,1.827,16);
 hatch(head,304,297,89,223,.71,4.118,.73,9);
 const mask=shape('M329 302 C304 265 330 235 413 250 Q435 246 453 210 Q469 244 486 244 Q551 221 582 261 C628 348 387 402 329 302Z',paper,3.446);
 hatch(mask,431,343,226,93,-.823,4,.566,11);
 for(const k of [-1,1]){
   c.save();c.translate(452+84*k,207);c.scale(k,1);
   line('M-47 3 Q4 50 63 -17',6.314);
   line('M-42 -8 Q8 28 39 -7 M-49 -35 Q-12 -65 29 -35',2.988);
   for(let j=0;j<9;j++)strand(-14+6*j,18-j,6*j,31-j*1.422,1.753);
   c.restore();
 }
 shape('M420 259 Q455 245 487 256 Q472 287 454 288 Q434 286 420 259Z','#974436',3.357);
 line('M453 286 Q445 318 398 300 M453 286 Q472 315 515 290 M445 318 Q454 326 466 317',3.717);
 for(let i=0;i<22;i++)ellipse(451+r.sign()*r(36,73),r(269,293),1.633,1.638,sepia,0);
 whiskers(378,287,-1,176);whiskers(533,278,1,152);
}

function tail(c){
 const {shape,hatch,fur,line,wash,clip}=press(c,567);
 const q=shape('M327 192 C364 218 386 280 325 297 C191 347 26 301 15 182 C0 23 139 -54 221 60 Q262 121 204 166 C147 208 106 154 126 113 C63 172 135 268 287 196Z',
   wash(11,112,312,192,'#cc7636','#f4ac58','#a54e32'),4.748);
 clip(q,()=>{
   for(let i=0;i<10;i++){
     c.save();c.translate(144,132);c.rotate(-.513*i+1.54);
     shape('M105 -31 L51 -194 L105 -217Z','#743832',2.481);c.restore();
   }
   shape('M102 90 Q122 37 180 25 Q285 60 250 174 L121 198Z',paper,3.251);
   for(let j=0;j<4;j++)line('M'+(143+53*j)+' 209 l34 107',22,'#86402e');
 });
 hatch(q,213,292,318,129,-.644,4,.731,13);fur(q,16,19,295,276,648,.78,11);
}
function bed(c){
 const p=press(c,517),{shape,line,ellipse,hatch,wash,flower,clip,dots,strand}=p;
 for(const [x,h] of [[36,173],[479,233]]){
   line('M'+x+' '+(274-h)+' L'+x+' 282',29);
   line('M'+x+' '+(274-h)+' L'+x+' 282',21,'#a4523d');
   ellipse(x,274-h,23,25,gold,3.185);
   ellipse(x,286,16,16,'#8b583b',3.047);
 }
 const trim=shape('M17 188 L494 186 L493 253 Q231 267 17 240Z','#b76541',4.719);
 hatch(trim,271,220,481,92,.741,4,.817);
 line('M29 223 Q202 251 486 232',4.39,paper);
 const pillow=shape('M67 188 Q45 133 99 137 Q198 164 311 116 Q402 63 447 112 Q476 180 439 197 Q184 216 67 188Z',cream,4.434);
 hatch(pillow,310,166,339,73,.68,4,.681,5);
 const quilt=shape('M64 189 C65 86 159 128 261 101 C354 89 426 165 438 244 Q336 287 239 261 L201 280 L78 249Z',
   wash(212,119,173,273,'#779c97',teal,'#39606c'),4.328);
 clip(quilt,()=>{
   for(let j=0;j<6;j++){
     strand(54,86+j*38,443,108+j*38,2.738,ink,.8,13);
     for(let i=0;i<9;i++){
       const x=75+i*44,y=108+j*38;
       flower(x,y,13,j%2?cream:gold);
       strand(x+19,y-17,x+24,y+18,2.14,ink,.831);
     }
   }
 });
 hatch(quilt,198,233,260,106,.714,4,.673);
}
function skipper(c){
 const {shape,line,ellipse,eye,whiskers,hatch,dots,wash}=press(c,775);
 for(const x of [77,185]){
   ellipse(x,83,54,56,peach,4);ellipse(x,86,38,39,'#be7059',2.931);
 }
 const face=shape('M60 109 Q74 69 146 77 Q224 73 219 154 Q233 231 144 231 Q71 234 28 184 Q6 147 60 109Z',wash(99,103,107,228,'#eac08a','#cc8658'),4.484);
 hatch(face,161,173,89,142,-.65,4,.626);
 eye(86,144,23,26,-11,-5);eye(137,133,26,28,-12,-7);
 ellipse(43,172,18,14,ink,1);
 line('M74 189 Q94 203 128 170',4.847);
 whiskers(134,175,1,112);
 const cap=shape('M66 99 Q48 9 158 8 Q211 3 276 86 Q224 42 191 103Z','#b5503b',3.116);
 dots(cap,65,7,203,91,21,4);
 ellipse(270,82,17,18,cream,3.286);
 shape('M61 80 Q129 50 205 80 L197 106 Q123 83 62 109Z',paper,3.289);
 ellipse(105,232,52,19,red,3.85);
}

export const bedding=[['tabby',731,411,cat],['tail',377,338,tail],['bed',516,309,bed],['skipper',298,257,skipper]];

// The last bed sails clear of the house before rising above the launch
// curve. A star on a string trails the footboard like a child's kite.
export function goodnight(stage){
 const {s,t,wave}=stage;
 if(t<13.49)return;
 const d=414,x=-17;
 if(s<445){
   const h=15.63+.261*sin(3.716*t);
   stage.quad('wall0',v(-32,.21,-409),v(-4.17,.21,-409),v(-4.17,-37,-409),v(-32,-37,-409),.88);
   stage.quad('wall0',v(-4.17,.21,-409),v(-4.17,.21,-431),v(-4.17,-37,-431),v(-4.17,-37,-409),.628);
   stage.quad('roof',v(-32,.21,-431),v(-4.17,.21,-431),v(-4.17,.21,-409),v(-32,.21,-409),1.3);
   stage.card('tabby',x,.11,d,28,h,0,1,.5,.96);
   stage.card('tail',x-2.94,2.53,d-.278,13.19,11.46,-.043+.167*sin(t*2.62)-wave*.35,1,.868,.722);
   stage.mark(x+3.56,6.824,d,9.092);
 }
 const u=smooth(17.51,25.92,t);
 const X=41-33*u+7.61*sin(1.25*t+.17)*smooth(23.86,26,t);
 const y=10.59+1.48*sin(t*2.49)+4.42*u+13.29*smooth(24.027,25.72,t);
 const z=451+12.86*u;
 const tilt=.086*sin(t*3.37)+.068;
 const local=(a,b)=>[X+a*cos(tilt)-b*sin(tilt),y+a*sin(tilt)+b*cos(tilt)];
 stage.card('skipper',...local(1.81,3.948+.32*sin(t*3.42)+.63*wave),z+.15,7.1,6.281,tilt-.077*sin(t*2.43));
 stage.card('bed',X,y,z,17.76,10.73,tilt);
 const [a,b]=local(6.7,3.837),q=6.35+1.528*sin(2.364*t);
 const y1=b+7.573+.671*sin(2*t);
 stage.link('cord',a,b,a+q,y1,z,.159);
 stage.star(a+q,y1,z-.15,4.24,.44+.162*sin(t*2.447));
 stage.mark(X,y,z,8.136);
 // A gathering procession streaks towards the slumbering moon.
 const wake=smooth(18.2,21.7,t);
 for(let i=0;i<44;i++){
   const q=mod(i*.377+t*(.072+.025*hash(i,61)),1);
   const depth=466+q*233;
   const x=51+q*(-137)+22*sin(q*6.09)+26*(hash(i,82)-.5);
   const y=5+q*74+14*sin(q*5.941)+23*(hash(i,94)-.5);
   const size=wake*windowed(0,.116,.69,1,q)*(2.37+hash(i,77)*4.83);
   if(size>.12)stage.star(x,y,depth,size,cos(t*2.372+i)*.826,i%2,-1);
 }
}

// Fast at the start, then the little stars turn nose up and drift away.
export function wish(stage){
 const {state:{wave},s}=stage;
 if(wave<0||wave>3.55)return;
 for(let j=0;j<23;j++){
   const u=(wave-.627*hash(j,3))/2.73;
   if(u<0||u>1)continue;
   const dir=j%2?1:-1;
   const x=dir*(4.36+hash(j,25)*5.77+u*(15*hash(j,4)-5)+3.784*sin(u*TAU+j*.3));
   const y=2.41+u*(16+hash(j,5)*14)+2.712*sin(PI*u);
   const d=s-18*wave+17+24*hash(j,2)+25*u;
   const size=windowed(0,.141,.67,1,u)*(1.06+1.639*hash(j,7));
   if(size>.021)stage.star(x,y,d,size,dir*(4.7*u+1.613)*sin(u*6.19),0,-1);
 }
}

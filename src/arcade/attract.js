import {sin,cos,floor,sqrt,blend,rng,mix,round,TAU} from '../math.js';
import {Pixels,icon} from './pixels.js';
import {record,bonus} from './round.js';
import {label} from './letters.js';
import {zip,token,spark,shades,palette,ink,red,pink,cream,violet,cyan,mint,sun,melon,white,gold} from './art.js';

const titles=['MOON RUN','BUG RUSH','ION DASH','BONUS','ORBIT 7'];
const marqueeColors=[
 [0xfff9c9,0xfff27b,0xffc81c,0xff9f2d,0xff5947,0xff2863,0xff306e],
 [white,cream,0x88ff86,0x34ffa4,0x00d7cf,0x0b9bff,0x2432ff],
 [white,0xa4fbff,0x4fceff,0x418eff,0xb87dff,0xfc51cb,red]
];

// Turn the same lettering as the score into a slanted, shaded
// seven-row marquee, with a dark keyline and an offset drop shadow.
export function marquee(index){
 return banner(titles[index],marqueeColors[index%3],index%3===1?0xdd2679:0x5544fd);
}
export function banner(copy,palette,shadow){
 const src=enlarge(label(copy,palette,1,2),2);
 const p=new Pixels(src.w+5,src.h);
 for(let j=0;j<src.h;j++)for(let x=0;x<src.w;x++){
   const c=src.get(x,j);
   if(c>=0)p.fill(x+4-floor(j/3),j,2,1,c);
 }
 const border=p.outline(ink,true);
 const echo=border.map(()=>shadow);
 return new Pixels(border.w+3,19).add(echo,0,3).add(echo,1,2).add(echo,2,1).add(border,3,0);
}

function enlarge(p,n){
 const big=new Pixels(p.w*n,p.h*n);
 for(let j=0;j<p.h;j++)for(let i=0;i<p.w;i++){
   big.fill(i*n,j*n,n,n,p.get(i,j));
 }
 return big;
}

function stars(p,seed,count){
 const rand=rng(seed);
 for(let i=0;i<count;i++){
   const x=rand.int(1,p.w-2),y=rand.int(1,p.h-10);
   const c=rand.pick([white,sun,0x8fc8ff,0x8f67fc]);
   // Keep the score in the upper left readable over the star field.
   if(x<45&&y<25)continue;
   if(i%13===0)p.add(spark.map(()=>c),x-3,y-3);
   else p.set(x,y,c);
 }
}

function titleScreen(cheering=false){
 const w=162,h=108;
 const p=new Pixels(w,h);
 for(let j=0;j<h;j++){
   p.fill(0,j,w,1,blend(0x100948,0x7829b6,floor(j/6)/18));
 }
 stars(p,491,145);
 for(let j=-30;j<=30;j++){
   const half=floor(sqrt(30*30-j*j));
   const fill=blend(0xfff779,0xff4265,(j+30)/60);
   if(j<0||(j+1)%5>floor(j/13))p.fill(65-half,j+47,2*half+1,1,fill);
 }
 // A succession of tiny city silhouettes at the foot of the tube.
 const rand=rng(976);
 for(let i=0;i<3;i++){
   for(let x=0;x<w;){
     const y=rand.int(48,67)+i*13,wide=rand.int(5,13);
     p.fill(x,y,wide,h-y,[0x6126a1,0x31196d,0x141247][i]);
     for(let a=1;a<wide-1;a+=3)for(let b=y+2;b<h-4;b+=4)if(rand()>.62)p.fill(x+a,b,1,2,rand.pick([cyan,0xf37bf5,violet]));
     x+=wide;
   }
 }
 p.add(enlarge(zip(cheering?3:2),3),18,14);
 p.add(token,101,31).add(token,120,23).add(token,139,15);
 p.add(spark,148,41);
 const copy=enlarge(label('READY',shades),2).outline(ink,true).outline(ink);
 p.add(copy,94,47);
 p.add(label('1UP',cyan),5,5).add(label(cheering?String(bonus).padStart(6,'0'):'000000'),5,14);
 p.add(label('HI',pink).outline(ink,true),131,71).add(label(String(record),sun).outline(ink,true),123,80);
 return p;
}

const drone=icon(`
 .g........g.
 ..g......g..
 ..cggggggc..
 .ccgllllggc.
 cpgllkkllgpc
 .pgllkkllgp.
 ..ggllllgg..
 ..bggggggb..
 .cb.tnnn.bc.
 g...b..b...g
`,palette).outline(ink);
const dart=icon(`
 .....w.....
 ....wcw....
 ...wcycw...
 ...cryrc...
 .w.cwkwc.w.
 wcctrwrtccw
 crtttttttrc
 rnroyyyornr
 ...orrro...
 ....oro....
`,palette);
function satellite(index){
 const p=new Pixels(126,84);
 p.fill(0,0,p.w,p.h,0x080a2f);stars(p,index*83,83);
 if(index%2){
   const rand=rng(986);
   for(let j=0;j<4;j++)for(let i=0;i<7;i++){
     if(i===6&&j===3||rand()<.17&&j>1)continue;
     const art=drone.map(c=>c===mint?[melon,gold,mint,cyan][j]:c);
     p.add(art,7+i*16,12+j*12);
   }
   p.add(dart,44,70).fill(49,61,1,7,sun).fill(100,44,1,9,red);
 }else{
   // A tiny mountain road bends away towards a low striped sun.
   for(let j=0;j<23;j++){
     const dx=floor(sqrt(144-(j-11)**2));
     if(j<13||j%3!==0)p.fill(76-dx,10+j,2*dx,1,blend(sun,red,j/22));
   }
   for(let x=0;x<p.w;x++){
     const start=25+floor(7*sin(x*.073)+4*cos(x*.296));
     p.fill(x,start,1,29,0x4527a5).set(x,start,pink);
   }
   for(let j=0;j<44;j++){
     const center=62+floor(24*cos(j*.1)*(1-j/44));
     p.fill(0,j+40,p.w,1,j%8===0?0x8440ff:0x191444);
     const w=floor(7+.84*j);
     p.fill(center-w,40+j,w*2,1,0x34205a);
     for(const sign of [-1,1])p.fill(center+sign*w,40+j,3,1,j%8<4?red:white);
     if(j%10<6)p.fill(center-1,40+j,2,1,cream);
   }
   p.add(icon('...rrrrrr... ..rccccccr.. .rnccccccnr. rrrrrrrrrrrr ooyyrrrryyoo kkrrrrrrrrkk kk........kk',palette),75,53);
   p.add(enlarge(dart,2),35,62);
 }
 p.add(label(index%2?'1UP':'GO!',cream),6,3);
 return p;
}

// Two short attract loops on the outer cabinets. The ball,
// paddle and vector shot are animated directly on the CRT.
function bricks(){
 const p=new Pixels(126,84).fill(0,0,126,84,0x160d48);
 p.add(label('BONUS',sun),6,3).add(label('05250',white),88,3);
 for(let i=0;i<5;i++)for(let j=0;j<10;j++){
   if(i>2&&j>1&&j<4||i===4&&j===6)continue;
   const c=[red,pink,gold,cyan,mint][i];
   const x=3+j*12,y=15+i*5;
   p.fill(x,y,11,4,c).fill(x+1,y,9,1,blend(c,white,.572));
   p.fill(x,y+3,11,1,blend(c,0x160d48,.432));
 }
 for(let i=0;i<4;i++)p.add(spark.map(()=>0x604097),14+i*27,43+((i+2)%3)*9);
 return p;
}

function debris(){
 const p=new Pixels(126,84).fill(0,0,126,84,0x0a0a2d);
 stars(p,91,61);
 const rand=rng(447);
 for(const [x,y,r] of [[19,32,14],[109,56,11],[65,16,8],[44,66,11],[92,29,6],[16,67,6]]){
   const points=[];
   for(let j=0;j<10;j++){
     const a=TAU*(j+.251)/10;
     const sr=r*rand(.621,1.157);
     points.push([x+cos(a)*sr,y+sin(a)*sr]);
   }
   for(let j=0;j<10;j++){
     const [x0,y0]=points[j],[x1,y1]=points[(j+1)%10];
     for(let i=0;i<=20;i++)p.set(round(mix(x0,x1,i/20)),round(mix(y0,y1,i/20)),cyan);
   }
 }
 p.add(label('19450',cream),8,3);
 p.add(label('1UP',pink),95,3);
 return p.add(dart,57,45);
}

export function screens(add){
 add('tube0',titleScreen());
 add('tube1',satellite(1));
 add('tube2',satellite(2));
 // Keep the two changing regions, including the city behind the scarf.
 const active=titleScreen(true);
 add('salute',new Pixels(84,74).add(active,-15,-21));
 add('early',new Pixels(35,7).add(active,-5,-14));
 add('tube3',bricks());add('tube4',debris());
}

import {rng,hash} from '../math.js';
import {Pixels,icon} from './pixels.js';
import {carrot} from './bugs.js';
import {ink,white,heart,token,spark,cyan,cream,pink,violet,gold,palette} from './art.js';

function earth(id){
 const p=new Pixels(16,16),rand=rng(3791+id*27);
 const clay=[0x54204c,0x913250,0xbe503a,0xe56f33,0xffa647,0xffca69];
 for(let j=0;j<2;j++)for(let i=0;i<2;i++){
   const k=(i+j+id)%2;
   const x=8*i,y=8*j;
   p.fill(x,y,8,8,clay[k+1]);
   p.fill(x,y,7,7,clay[k+2]);
   p.fill(x,y,6,1,clay[k+3]);
   p.fill(x,y,1,5,clay[k+3]);
   for(let l=0;l<4;l++){
     p.fill(x+rand.int(1,5),y+rand.int(1,6),2,1,clay[rand.pick([k+1,k+3])]);
   }
 }
 if(id>1)p.add(icon(`
 ..d..
 .dhd.
 dhyhd
 .dhd.
 ..d..
`,{d:clay[0],h:clay[4],y:clay[5]}),6,6);
 return p;
}

function cliff(id){
 const p=earth(id);
 const plant=[0x183f4a,0x008463,0x09bd64,0x5ce637,0xc3fb52,0xfff783];
 for(let x=0;x<16;x+=2){
   const r=Math.floor(hash(x,id,33)*4),y=6+r;
   p.fill(x,0,2,y+2,0x56204a);
   p.fill(x,0,2,y+1,plant[0]);
   p.fill(x,0,2,y,plant[1]);
   p.fill(x,0,2,y-2,plant[2]);
   p.fill(x,0,2,1+r,plant[3]);
   p.fill(x,0,2,1,plant[4]);
   if((x+id)%6===0)p.fill(x,1,1,3,plant[4]);
   if(r>2)p.fill(x+1,y-2,1,1,plant[3]);
 }
 return p;
}

function turf(){
 const p=new Pixels(16,16).fill(0,0,16,16,0x73df44),rand=rng(242);
 for(let i=0;i<29;i++){
   p.fill(rand.int(0,14),rand.int(0,15),2,1,rand.pick([0xd9f949,0xa1f44f,0x3ac457]));
 }
 return p;
}

const bolt=icon(`
 ......lll...
 .....lyyl...
 ....lyya....
 ...lyyaa....
 ..lyyaa.....
 .lyyyaaaaao.
 oaaaayyyao..
 ....oyyao...
 ...oyyao....
 ..oyyao.....
 .oyao.......
 .oo.........
`,palette).outline(ink);

function prizeFace(c,art){
 const p=new Pixels(20,20);
 for(let i=0;i<=6;i++){
   const col=[ink,0xffc231,cream,gold,0xdb4432,ink,c][i];
   p.fill(i,i,20-2*i,20-2*i,col);
 }
 p.fill(2,16,16,2,0xf57531).fill(16,3,2,15,0xf57531);
 for(const [x,y] of [[2,2],[16,2],[16,16],[2,16]]){
   p.fill(x,y,2,2,ink).set(x,y,white);
 }
 if(art)p.add(art,Math.round((20-art.w)/2),Math.round((20-art.h)/2));
 return p;
}

function spring(){
 const p=new Pixels(18,9).fill(0,0,18,9,ink);
 p.fill(1,1,16,7,0x4e1966).fill(1,1,16,3,pink).fill(2,1,14,1,cream).fill(2,5,14,1,cyan);
 for(let i=0;i<4;i++)p.fill(2+i*4,6,2,2,violet);
 return p;
}

const rock=icon(`
 bbbppbbrrrbbbbbb
 bbpppbrrrrrbbrbb
 bbppbbrrrrrbbrrb
 bppbbbrrrrbbbrrr
 ppbbbbrrrrbbrrrr
 rrbbbrrrbbbbbbrb
 rbbbrrrbbbbbbbbp
 bbrrrrbbrrbbbbpp
 pbbbrrbrbbbrrppp
 pppbrrbbbbrrbbpp
 bbbbbrbbbrrrbbbp
 bbbbrrbbrrbbprbb
 bprbbbbrrbbpprrb
 ppbbrrrbbbppprbb
 bbbrrrrbbppprbbb
 bbrrrbbbrppbbbbb
`,{b:0x541d53,p:0xa93154,r:0x7e2550});

export function terrainArt(add){
 for(let j=0;j<3;j++){
   add('cliff'+j,cliff(j));add('earth'+j,earth(j));
 }
 add('rock',rock);add('turf',turf());
 add('spring',spring());
 add('runway',icon(`
 kkkkkkkkkkkkkkkkk
 kpppppppppppppppk
 kvvvvvvvvvvvvvvvk
 kvnnnnnwwnnnnnnvk
 kvnnnnwwwwnnnnnvk
 kvnnnwwnnwwnnnnvk
 kvnnwwnnnnwwnnnvk
 kvnwwnnnnnnwwnnvk
 kvnnnnnccnnnnnnvk
 kvnnnnccccnnnnnvk
 kvnnnccnnccnnnnvk
 kvnnccnnnnccnnnvk
 kvnccnnnnnnccnnvk
 kvvvvvvvvvvvvvvvk
 kpppppppppppppppk
 kkkkkkkkkkkkkkkkk
`,palette));
 add('metal',new Pixels(1,1).fill(0,0,1,1,0x261440));
 add('bolt',bolt);
 add('prize0',prizeFace(0x7144e5,carrot));
 add('prize1',prizeFace(0x19b4ea,heart));
 add('prize2',prizeFace(0x6f2793,token));
 add('prize3',prizeFace(0xd92c77,bolt));
 add('rivet',prizeFace(0x713863,spark));
}

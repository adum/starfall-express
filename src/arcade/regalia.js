import {floor,abs} from '../math.js';
import {Pixels,icon} from './pixels.js';
import {ink,palette,cream,sun,gold,red,rose,cyan,blue,sea,teal,heart,token} from './art.js';
import {carrot} from './bugs.js';

const plum=0x4a134d,raisin=0x7b1146,claret=0xb7184d,coral=0xf43454,apricot=0xff8754;
const bronze=0xd4532d,plated=0xfc9426;

// One-pixel stepped corners rather than a raster ellipse. The pilot
// light and all three reel wells remain separate from the armour.
function bevel(p,x,y,w,h,r,c){
 for(let j=0;j<h;j++){
   const inset=Math.max(0,r-Math.min(j,h-1-j));
   p.fill(x+inset,y+j,w-2*inset,1,c);
 }
}

export function carapace(){
 const p=new Pixels(63,41);
 const profile=[12,16,18,19,20,23,24,24,25,25,27,28,29,29,29,30,30,31,31,31,
   31,31,30,30,29,29,28,28,27,27,27,26,25,25,24,24,22,21,19,17,14];
 for(const [y,w] of profile.entries()){
   p.fill(31-w,y,2*w+1,1,plum);
   if(y===40)continue;
   for(let i=0;i<=w;i++){
     const c=i<2?raisin:i<4?claret:y>=33?raisin:y>30?claret:
       y===0?cream:y<2?sun:y<4?gold:y<6?bronze:y===6?plum:y<9?apricot:
       y<13?coral:y<16?red:y<21?claret:rose;
     p.set(31-w+i,y,c);p.set(31+w-i,y,c);
   }
 }
 // A graduated chrome brow with an inset cockpit.
 bevel(p,11,2,41,19,7,plum);
 bevel(p,13,2,37,18,7,gold);
 bevel(p,15,3,33,16,6,cream);
 bevel(p,14,5,35,16,6,bronze);
 bevel(p,16,4,31,17,6,plum);
 bevel(p,17,5,29,15,5,ink);
 bevel(p,19,6,25,13,4,blue);
 p.fill(19,10,25,5,sea);
 p.fill(19,13,25,1,teal);
 p.fill(20,15,23,1,cyan);
 const brow=icon(`
 ....lyyyyyy...
 ...lyaaaaoy...
 ..lyaooorr....
 .lyaoooo......
 lyaroorr....oo
 yarrrrm...orrl
 aorrmm..orrllr
 oorrm..orllrrm
 oorrm.orllrrrm
 orrm..ollrrrmm
 rrm..ollrrrmm.
 rm...llrrrmm..
 ....rrrrmm....
 ...mmm........
`,palette);
 for(const k of [-1,1]){
   p.add(brow,k<0?3:46,5,k>0);
   const x=k<0?4:52;
   for(let i=0;i<3;i++){
     p.fill(x+1,19+3*i,6,2,plum);
     p.fill(x+(k<0?2:1),19+3*i,5,1,i?gold:cream);
   }
   p.fill(k<0?7:54,29,2,2,gold);
   p.fill(k<0?10:51,32,2,3,apricot);
 }
 // Brass mask and the deep square windows of the counter.
 bevel(p,8,20,47,19,3,plum);
 bevel(p,9,20,45,18,3,bronze);
 bevel(p,10,20,43,16,2,gold);
 p.fill(12,20,39,2,cream);
 p.fill(13,35,37,1,plated);
 for(let i=0;i<3;i++){
   const x=11+14*i;
   bevel(p,x,22,13,13,1,plum);
   p.fill(x+1,23,11,11,ink);
   p.fill(x+1,34,11,1,bronze);
   p.fill(x+2,35,9,1,cream);
 }
 p.fill(23,38,17,2,raisin).fill(26,38,11,1,coral);
 return p.outline(ink,true);
}

export const crown=icon(`
 ................lyl................
 ...............lyyyl...............
 ..lyy.........lyaaaayl........yyl..
 .lyyyy.......lyaooaaayl......yyyyl.
 lyyaayl.....lyarrrooayl.....lyaaayl
 lyaoaayl...lyaoorrroaayl...lyaaoayl
 layooaayl.lyaaorlwroaaayl.lyaaoryal
 .loooaaaylyyaarlwwlraaaaylyyaaoroa.
 .loooaaayyyaorlwwcclroaaayyyyaoooa.
 ..looaayyyaaorlwcccdlroaaayyyaooa..
 ..loaaayyaaaorllcccllroaaaayyaaao..
 ...lyaaoorrroorllcllroorrrooaayl...
 ...raoorrrrroroorrroororrrrrooar...
 ...myyyyyyyaaaaaaoaaaaaayyyyyyym...
 ...rllllllyyyyyyyyyyyyyyyyyllyyr...
 ...roaaaaaaaaaaaaaaaaaaaaaaaaoor...
 ...mrrrrrrrrrrrrrrrrrrrrrrrrrrrm...
`,palette).outline(ink,true);

export const pupil=icon(`
 ....ccwwcc....
 ..ccwwwwwwcc..
 .cwwwnnnnwwwc.
 cwwnnkkkkknwwc
 cwnkkkwwkkknwc
 cwnkkkwwkkknwc
 cwnkkkkkkkknwc
 tcnkkkkcckknct
 .twnkkkkkknwt.
 ..tccnnnncct..
 ....tttttt....
`,palette).outline(ink);

export const wink=icon(`
 ....cccccc....
 ..ccwwwwwwcc..
 .cwwwwwwwwwwc.
 cwwwccccccwwwc
 cwwcttttttcwwc
 tcc........cct
`,palette).outline(ink,true);

export const finger=icon(`
 .........yyyyl..
 .......yylllo...
 .....yyllarr....
 ....yllarrm.....
 ...yllarrm......
 ..lyaaorm.......
 .lyaooor........
 .lyaooor........
 lyaorrmm........
 lyaorrmm........
 yaoorrm.........
 yaoorrm..rr.....
 aoorrrmmram.....
 aorrrrmmrom.....
 oorrmmmrrom.....
 oorrrrmaorm.....
 .rrrrryaorm.....
 .mrrrlyaorm.....
 ..mrrlaaorm.....
 ..mmrooorrrm....
 ...mmrrrrrmm....
 .....mmmm.......
`,palette).outline(ink,true);

export const knuckle=icon(`
 ....yyyyy....
 ..yylllllyy..
 .ylloaaaooly.
 .yloanbnarry.
 yloanbbbnarry
 ylanbcccbnray
 ylonbcwcbnray
 yaonbcccbnray
 yoornbbbnrroy
 .yoornbnrroy.
 .yroorrrrory.
 ..yrrrrrrry..
 ....mmmmm....
`,palette).outline(ink,true);

const cherries=icon(`
 .......gggg
 .....gggg..
 ....e.e....
 ...e...e...
 ..ee....e..
 .rrrr...e..
 rrlrrr.rrr.
 rlrrrrrwrrr
 rrrrrrlrrrr
 .rrrm.rrrrr
 .......rrr.
`,palette).outline(ink);

function reelPicture(art){
 const card=new Pixels(11,11);
 for(let y=0;y<11;y++){
   for(let x=0;x<11;x++){
     const c=art.get(floor((x+.5)*art.w/11),floor((y+.5)*art.h/11));
     card.set(x,y,c<0?(abs(y-5)>3?0x9493df:0xfffbee):c);
   }
 }
 return card;
}

export const reelFrames=6;
export function reelArt(add){
 const cards=[token,cherries,heart,carrot].map(reelPicture);
 for(let i=0;i<4;i++){
   for(let j=0;j<reelFrames;j++){
     const y=Math.round(j*11/reelFrames);
     const p=new Pixels(11,11).add(cards[i],0,y).add(cards[(i+1)%4],0,y-11);
     add('reel'+(reelFrames*i+j),p);
   }
 }
}

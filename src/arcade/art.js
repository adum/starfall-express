import {Pixels,icon} from './pixels.js';
import {label} from './letters.js';

// Shared palette. Dark violet rather than transparency in the eyes
// keeps the expressions readable against both daylight and the void.
export const ink=0x0c0826,berry=0x3b195b,red=0xff205a,melon=0xff714f,
 gold=0xffbb1a,sun=0xffec48,cream=0xfff9ca,white=0xfffdff,
 violet=0x9337f3,pink=0xff50b1,rose=0x9f165b,cyan=0x56f9ff,
 teal=0x008dbc,sea=0x092a72,blue=0x2950ef,mint=0x4af8a6,leaf=0x0c9681;
export const palette={
 k:ink,b:berry,r:red,o:melon,a:gold,y:sun,l:cream,w:white,
 v:violet,p:pink,m:rose,c:cyan,t:teal,n:sea,d:blue,g:mint,e:leaf
};

export const token=icon(`
 ....aaaaa....
 ..aayyyyyaa..
 .ayllllyyyya.
 .yllaoooayyo.
 aylaooyooayyo
 aylrolylooyyo
 ayrolyyyloomr
 ayroolyloomar
 ayarooyoorayr
 .ayarrrraaar.
 .oayyyyyyaar.
 ..roaaaaoor..
 ....rrrrr....
`,palette).outline(ink);
export const spark=icon(`
 ...w...
 ...w...
 ..www..
 wwwwwww
 ..www..
 ...w...
 ...w...
`,palette);

export const heart=icon(`
 .rrr...rrr.
 rowpr.roppr
 rwpprrrrrrp
 rprrrrrrrrp
 mrrrrrrrrrm
 .mrrrrrrrm.
 ..mrrrrrm..
 ...mrrrm...
 ....mrm....
 .....m.....
`,palette).outline(ink);

// Zip, a little moon courier with a glass face and a long red scarf.
// Separate silhouettes for a stride, a leap, a bank and a salute.
export function zip(phase){
 const stride=phase%2,up=phase===2,cheer=phase===3;
 const p=new Pixels(26,25);
 const scarf=icon(stride?`
 rrr........
 orrrrrr....
 .mmrrrororr
 ....mmrrrrm
 .......mm..
`:`
 ........orr
 ...orrorrmm
 .oorrrmm...
 rrrmm......
 mm.........
`,palette);
 p.add(scarf,0,14);
 const ears=icon(up||cheer?`
 ..ww.....ww..
 .wpwc...cwpw.
 .wppw...wppw.
 .wppc...cppw.
 .cwpw...wpwc.
 ..ccww.wwcc..
 ...tccwcct...
`:stride?`
 ..www.........
 ..wppww.......
 ...wppcw...ww.
 ...cwppcw.wwpw
 ....ccppwwppwc
 ......ccwwcct.
`:`
 ........w.....
 .www...wpw....
 wwppwwwppw....
 .wppppwppw....
 ..cwwpccpw....
 ....ccwwc.....
`,palette);
 p.add(ears,6,cheer||up?0:1);
 p.add(icon(`
 .....wwwwwww....
 ...wwwwwwwwwwc..
 ..wwwwwwwwwwwwc.
 .cwwwcccccccccct
 .wwccnnnnnnnnnnt
 cwwtnkkkkkkkkkkn
 cwcnkkkwckkkwckn
 cwtnkkkcckkkcckn
 tcctnkkggkkkggkn
 .tcctnnkkkkkknn.
 ..ttcctttttttt..
 ...rrooorrrrr...
 ....mmrrrrmm....
`,palette),6,5);
 if(cheer){
   p.fill(12,11,9,3,ink);
   p.add(icon('.g...g. g.g.g.g',{g:mint}),13,11);
 }
 p.add(icon(`
 ...cwwwwwc...
 .ccwwllwwwc..
 cwtwayyyawcc.
 wwtwlayaltcww
 .cttwaawtttc.
 ..ncttttcn...
`,palette),8,17);
 const foot=icon('cwwww tccwc ntttt',palette);
 p.add(foot,up||stride?7:10,up?20:22);
 p.add(foot,stride||up?17:15,stride||up?21:22);
 if(cheer||up)p.add(icon('ww. wcw .wt .ct .tt',palette),20,14);
 if(cheer)p.add(icon('wwc www .cc .ct',palette),6,14);
 return p.outline(ink);
}

export const shades=[white,cream,sun,sun,gold,melon,red];

export function loadArt(add){
 add('dot',new Pixels(1,1).fill(0,0,1,1,white));
 add('spark',spark);add('token',token);
 add('heart',heart);
 for(let i=0;i<4;i++)add('zip'+i,zip(i));
 for(const c of '0123456789+')add(c,label(c).outline(ink,true));
 add('1UP',label('1UP').outline(ink,true));
}

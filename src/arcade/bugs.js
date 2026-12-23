import {Pixels,icon} from './pixels.js';
import {ink,palette} from './art.js';

// The winding key turns edge-on on alternate steps. The feet
// and claws alternate in time with the key.
const coats=[
 [0xe92b5b,0xff7049,0xffab62,0x97004b],
 [0x23d9b4,0x65ffee,0xd5fff9,0x116184],
 [0xf99717,0xffcc24,0xfff884,0xa02937],
 [0x9346fc,0xe572fa,0xffc2f4,0x471076]
];
export function clockBug(hue,step=0){
 const [coat,light,shine,shadow]=coats[hue];
 const c={...palette,a:coat,f:light,h:shine,s:shadow};
 const p=new Pixels(24,23);
 p.add(icon(step?'yy. yo. .o. oy. yy. .o.':'.yy..yy. ywwyywwy .oryyro. ...yy... ...oo...',c),step?11:8,0);
 p.add(icon(`
 ...ssssssss...
 .sahhhhhhfhas.
 saffaaaaaaaas.
 ahfwwwwwwwwaas
 afwwwwwwwwwwas
 afwwwkkkkwwwas
 aawwwkwkkwwwas
 aswwwkkkkwwwas
 asawwcwwccwaas
 saasaaffaasass
 .saaassssaass.
 ..ssaaaaaass..
 ....ssssss....
 `,c),5,5);
 const claw=icon(step?'hf..h aafff .aaa. ..ss. ....s':'..hf. ..aa. a.af. .asa. ..ass ...s.',c);
 p.add(claw,0,step?8:10);
 p.add(claw,19,step?8:10,true);
 const foot=icon('..s.. .aaa. ahffa aaaas ssss.',c);
 p.add(foot,step?5:3,step?17:18);
 p.add(foot,step?16:14,step?18:17,true);
 return p.outline(ink,true);
}

export const carrot=icon(`
 .......g..g..
 ......gg.gg.e
 ......egeeegg
 ......eegeee.
 ....waae.ee..
 ...wyyooo....
 ..wyaaaao....
 ..aooaao.....
 .waaaaoo.....
 .oaaoo.......
 .aao.........
 oo...........
`,palette).outline(ink);

export const passkey=icon(`
 ..yyyyy.............
 .ylwllly............
 ylwooooya...........
 yyoo..ooy...........
 ylo....oyyyyyyyyyyyy
 ylo....ollllllllllly
 yyo...ooyyyyyyyyyyya
 ayyoooyyaaaaarraaray
 .ayyyya.rrrrr..or.ar
 ..orra.......oor.aar
 ..............rr.rr.
`,palette).outline(ink,true);

export function bugArt(add){
 for(let i=0;i<coats.length;i++){
   add('bug'+i+'a',clockBug(i));
   add('bug'+i+'b',clockBug(i,1));
 }
 add('carrot',carrot);
 add('shade',icon('...bbkkkkkkbb... .bbkkkkkkkkkkbb. bkkkkkkkkkkkkkkb bkkkkkkkkkkkkkkb .bbkkkkkkkkkkbb. ...bbkkkkkkbb...', {k:0x030317,b:0x1f144b}));
}

import {floor,hash,mod,PI,cos,sin,smooth} from './math.js';
import {circuit} from './line.js';

// Each group of ten flights contains one of each passage.
export const shoal=0,observatory=1,comets=2,flotilla=3,umbra=4,express=5,reef=6,garden=7,wormhole=8,fold=9;
export const entry=728,exit=976;
const paths=[
 [shoal,observatory,wormhole,comets,fold,flotilla,umbra,express,reef,garden],
 [umbra,reef,express,fold,shoal,flotilla,wormhole,comets,observatory,garden],
 [comets,reef,observatory,fold,umbra,shoal,express,wormhole,garden,flotilla],
 [observatory,wormhole,garden,flotilla,comets,express,fold,reef,shoal,umbra],
 [express,garden,reef,umbra,wormhole,comets,flotilla,fold,observatory,shoal],
 [reef,express,wormhole,shoal,comets,fold,observatory,umbra,flotilla,garden]
];
export const tourLength=paths[0].length;
export function encounter(n){
 const tour=floor(n/tourLength);
 const plan=tour===0?0:tour===1?1:2+floor(hash(tour,9246,2)*4)%4;
 // A 35-stop circuit already offsets each departure by five. Another
 // five would cancel it and repeat the same passage on the next lap.
 // Pick a single shift for the whole tour, including one that crosses
 // a lap boundary, so each group still contains all ten passages.
 const lap=floor(tour*tourLength/circuit);
 const shift=mod(circuit,tourLength)===5?4:5;
 return paths[plan][mod(n+shift*lap,tourLength)];
}
// Deep sky, two emission colours, rim light, key light, reflected ambient light.
export const palettes=[
 [0x070e34,0x106bb9,0x9967f4,0x44eeff,0xffd59e,0x7495de],
 [0x090f26,0x0d799b,0xf5ae4d,0x7afcff,0xffbf6e,0x8098cd],
 [0x071837,0x0577a6,0x28e1b3,0x73ffe8,0xb7faff,0x8190ee],
 [0x170935,0xa93c7c,0xf39063,0xffcd8d,0xffd399,0xd88eb7],
 [0x10091e,0x791b3b,0xef531f,0xff9742,0xff9257,0xac7097],
 [0x080e36,0x254fbf,0x9752de,0xffdf7b,0xffc79b,0x899ada],
 [0x041b2c,0x066a88,0x10e9ae,0x65fff4,0xf5bdff,0x7aaedc],
 [0x160f3b,0x742bbc,0xf778a8,0x94ffec,0xffc787,0xcca0ee],
 [0x060828,0x1740a7,0x9a56ef,0x4afaff,0xffcc9b,0x849ced],
 [0x060822,0x087d9f,0xe43a70,0x47ffec,0xffd07e,0x788de2]
];
// Lateral bends join the same ascent and descent with zero slope.
const turns=[0,.119,-.183,.171,-.11,.128,-.15,.061,-.224,.067];
export function airBend(s,i){
 const k=floor(s/1200),t=s-1200*k,n=i+k;
 if(t<586||t>1060)return 0;
 const band=smooth(586,722,t)*smooth(1060,925,t);
 const strength=turns[encounter(n)]+(n>=tourLength?(hash(n,54,6)-.5)*.143:0);
 return band*strength*(.63+.51*cos((t-780)*.0192));
}


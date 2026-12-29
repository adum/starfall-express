import {hash,floor,mod} from './math.js';

// Each trip visits both halves of the circuit. Shuffle each half on its
// own so that a familiar destination always leads to an alien one. This
// lookup needs no history and can also be used by the audio scheduler.
const paths=[
 [0,1,2,3,4,5],
 [0,4,3,5,2,1],
 [3,1,0,5,2,4],
 [2,4,0,1,3,5],
 [0,2,1,4,3,5],
 [3,4,1,2,0,5],
 [2,3,5,0,4,1],
 [3,5,0,1,2,4],
 [0,5,2,4,3,1]
];
export const city=12,blizzard=13,atlantic=14,meridian=15,sewer=16,ironworks=17,lodestar=18,thunderbell=19,voxel=20,seafloor=21,piano=22,rumble=23,maw=24,castle=25,embers=26,sun=27,moon=28,junction=29,laundry=30,jungle=31,caverns=32,oilfield=33,library=34,magitech=35,mountain=36,arcade=37,skywhale=38,lanterns=39,petri=40,canyon=41;
export const circuit=canyon+1;
export const inCanyon=n=>n>0&&mod(n,circuit)===canyon;
export const inPetri=n=>n>0&&mod(n,circuit)===petri;
export const inLanterns=n=>n>0&&mod(n,circuit)===lanterns;
export const inSkywhale=n=>n>0&&mod(n,circuit)===skywhale;
export const inArcade=n=>n>0&&mod(n,circuit)===arcade;
export const inMountain=n=>n>0&&mod(n,circuit)===mountain;
export const inMagitech=n=>n>0&&mod(n,circuit)===magitech;
export const inLibrary=n=>n>0&&mod(n,circuit)===library;
export const inOilfield=n=>n>0&&mod(n,circuit)===oilfield;
export const inCaverns=n=>n>0&&mod(n,circuit)===caverns;
export const inJungle=n=>n>0&&mod(n,circuit)===jungle;
export const inLaundry=n=>n>0&&mod(n,circuit)===laundry;
export const inJunction=n=>n>0&&mod(n,circuit)===junction;
export const inMoon=n=>n>0&&mod(n,circuit)===moon;
export const inSun=n=>n>0&&mod(n,circuit)===sun;
export const inEmbers=n=>n>0&&mod(n,circuit)===embers;
export const inCastle=n=>n>0&&mod(n,circuit)===castle;
export const inMaw=n=>n>0&&mod(n,circuit)===maw;
export const inRumble=n=>n>0&&mod(n,circuit)===rumble;
export const inPiano=n=>n>0&&mod(n,circuit)===piano;
export const inReef=n=>n>0&&mod(n,circuit)===seafloor;
export const inVale=n=>n>0&&mod(n,circuit)===voxel;
export const inSquall=n=>n>0&&mod(n,circuit)===thunderbell;
export const inDunes=n=>n>0&&mod(n,circuit)===lodestar;
export const inWorks=n=>n>0&&mod(n,circuit)===ironworks;
export const inBellamar=n=>n>=0&&biomeAt(n)===0;
export const inSewer=n=>n>0&&mod(n,circuit)===sewer;
export const inMeridian=n=>n>0&&mod(n,circuit)===meridian;
export const inAtlantic=n=>n>0&&mod(n,circuit)===atlantic;
export const inBlizzard=n=>n>0&&mod(n,circuit)===blizzard;
export const inCity=n=>n>0&&mod(n,circuit)===city;
export function biomeAt(n){
 const lap=floor(n/circuit),stop=mod(n,circuit),odd=stop%2;
 if(stop>=city)return stop;
 const order=lap===0?0:lap===1?(odd?5:1):1+floor(hash(lap,odd?148:279,39)*(paths.length-1));
 return 6*odd+paths[order][floor(stop/2)];
}

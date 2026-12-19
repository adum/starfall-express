import {keys,trumpet,singer} from './ensemble.js';
import {syllable} from './intercom.js';
import {gateBeat,orbitalBeat,atlasBeat,caseBeat,whistleBeat} from './refrain.js';
import {sendsBirds,signedPrint,delivery,release} from './hello.js';

// Small variations on the station call. Speakers have different vocal
// ranges, instruments and ways of finishing each other's sentences.
function group(s,t,x,notes,style,step=.117,gain=.099,length=1.316){
 for(const [j,n] of notes.entries()){
   const side=x+.073*(j%3-1);
   s.note(n,t+step*j,gain/(1+.102*j),length,style,side);
 }
}

export const greetings={
 express(s,t,x){
   for(const [i,hz] of [442,589].entries()){
     const start=t+i*whistleBeat;
     const pan=.611*x+(i?.236:-.236);
     const train=[.882,.997,1,1.006,.975,i?.863:.957];
     const duration=i?.489:.242;
     s.glide(start,duration,train.map(f=>hz*f),.078,pan,.81*pan,'pipe');
     s.glide(start,duration,train.map(f=>hz*f*.5),.051,pan,.71*pan,'horn');
     s.hiss(start,.068,1816,.241,pan);
     s.note(i?93:88,start+.211,.067,1.683,'box',pan);
   }
 },
 atlas(s,t,x){
   group(s,t,x,[69,71,76,78,81,86],keys,atlasBeat,.107,2.1);
   s.bell(t+5*atlasBeat,1174.66,.711,-x*.468);
 },
 bags(s,t,x){
   const tune=[57,64,69,59,66,71,62,69,74,66,71,78];
   for(const [j,n] of tune.entries()){
     const start=t+j*caseBeat;
     s.tap(start,.095,.82+.284*(j%3),x*.621);
     s.note(n,start+.014,j%3?.048:.081,.172,'chip',x*.676+.29*Math.sin(.524*j));
   }
 },
 fish(s,t,x){
   for(const [i,hz] of [371,445,593,741,889].entries())s.droplet(t+i*.084,hz,x,.067);
   s.glide(t+.429,.574,[446,523,611,597,746,894],.069,x,.412*x,'ooh');
 },
 bell(s,t,x){
   s.bell(t,739.99,.389,x);
   s.glide(t+.219,.463,[493,554,729,741,591],.073,x,.51*x);
 },
 stride(s,t,x){
   for(let i=0;i<3;i++){
     s.note([69,73,76][i],t+.127*i,.169,.108,syllable([76,76,69][i],i),x);
   }
 },
 porter(s,t,x){
   s.tap(t,.231,2.694,x);
   group(s,t+.026,x,[74,81,86,81],'chip',.099,.121,.614);
   s.hiss(t+.379,.118,2744,.193,x);
 },
 village(s,t,x){
   s.glide(t,.679,[139,148,111,146,195,176],.088,x,x*.78,'reed');
   group(s,t+.191,x,[81,83,90,88,86],'box',.088,.079,1.62);
 },
 pool(s,t,x){
   for(const [i,n] of [294,441,586,556].entries())s.droplet(t+.132*i,n,x,.079);
 },
 twins(s,t,x){
   s.glide(t,.246,[391,493,652,593],.079,x,x*.519,'chip');
   s.glide(t+.206,.291,[557,743,979,699],.068,x*.51,x,'box');
 },
 horn(s,t,x){
   s.note(66,t,.121,.193,trumpet,x);
   s.note(69,t+.186,.134,.367,trumpet,x*.897);
 },
 cloak(s,t,x){
   s.glide(t,.574,[147,196,219,221,196,177],.091,x,x*.651,'ooh');
   s.note(76,t+.053,.054,.68,singer,x);
 },
 dew(s,t,x){
   s.droplet(t,377,x,.072);
   s.glide(t+.102,.353,[776,989,787,988,807,756],.057,x,.78*x);
 },
 gem(s,t,x){
   group(s,t,x,[74,78,81,86,90,93],'wire',.081,.123,1.773);
 },
 seed(s,t,x){
   group(s,t,x,[76,78,81,83],keys,.123,.093,.818);
   s.note(90,t+.396,.089,2.153,'box',x);
 },
 chorus(s,t,x){
   s.note(69,t,.073,.173,singer,x);
   s.note(74,t+.161,.079,.376,singer,x);
   s.note(66,t+.197,.073,.41,singer,x*.744);
 },
 speaker(s,t,x){
   s.note(62,t,.237,.132,syllable(69,0),x);
   s.note(71,t+.159,.227,.099,syllable(67,1),x);
   s.note(66,t+.276,.247,.212,syllable(73,2),x);
 },
 cab(s,t,x){
   s.glide(t,.207,[248,293,345,329],.092,x*.6,x,'horn');
   s.glide(t+.223,.38,[359,408,447,432,303],.073,x,x*.46,'horn');
 },
 pelago(s,t,x){
   s.glide(t,.895,[173,211,287,369,371,293,233],.091,x,x*.6,'ooh');
   s.droplet(t+.146,489,x,.079);
   s.droplet(t+.382,672,x*.67,.061);
 },
 vespa(s,t,x){
   s.glide(t,.316,[222,278,291,325],.071,x,x*.673,'signal');
   s.glide(t+.229,.428,[295,367,372,364,291],.069,x*.716,x,'reed');
 },
 post(s,t,x){
   s.glide(t,.24,[568,659,736,747],.062,x,x*.72);
   s.glide(t+.209,.34,[789,879,877,711,588],.057,x*.762,x);
 },
 letter(s,t,x){
   s.note(83,t,.219,.143,syllable(78,0),x);
   s.note(78,t+.117,.212,.186,syllable(81,1),x);
   s.note(86,t+.238,.081,1.52,'box',x*.763);
 },
 floris(s,t,x){
   group(s,t,x,[64,69,71,74,78,81,83,90],'harp',.073,.14,1.869);
 },
 pip(s,t,x){
   s.droplet(t,745,x,.064);
   s.glide(t+.098,.251,[537,686,625,477],.069,x,x,'chip');
 },
 scarab(s,t,x){
   s.tap(t,.45,.574,x);
   s.glide(t+.044,.612,[111,139,146,177,133,87],.086,x,.729*x,'signal');
 },
 regent(s,t,x){
   s.bell(t,493.883,.314,x);
   group(s,t+.14,x,[78,85,86,90],'box',.099,.09,1.414);
 },
 chest(s,t,x){
   s.catchPlate(t,.217,.848,x);
   s.glide(t+.068,.273,[144,297,171,115],.091,x,x,'pulse');
   s.catchPlate(t+.314,.165,1.292,x);
 },
 punch(s,t,x){
   s.catchPlate(t,.268,1.358,x);
   s.catchPlate(t+.094,.221,1.715,x);
   s.droplet(t+.166,724,x,.076);
 },
 clear(s,t,x){
   s.tap(t,.196,1.236,x);
   group(s,t+.077,x,[66,69,74],trumpet,.158,.107,.178);
 },
 chime(s,t,x){
   s.bell(t,659.26,.532,x);
   s.bell(t+.319,880,.352,x);
 },
 world(s,t,x){
   for(let i=0;i<4;i++)s.tap(t+i*.092,.119,2.544,x);
   s.glide(t+.124,.482,[735,885,881,744,586],.059,x,-x,'horn');
 },
 sol(s,t,x){
   s.bell(t,587.33,.437,x);
   s.note(66,t+.181,.117,.159,trumpet,x);
   s.note(69,t+.352,.118,.317,trumpet,x*.743);
 },
 crab(s,t,x){
   s.tap(t,.244,2.643,x);s.hiss(t+.008,.148,2826,.098,x);
   s.tap(t+.056,.194,3.246,x);
   group(s,t+.116,x,[78,81,86],'box',.086,.118,1.536);
 },
 vela(s,t,x){
   s.glide(t,.769,[158,179,217,288,296,244,193],.088,x,x*.644,'ooh');
   s.glide(t+.089,.709,[287,375,436,578,505,437],.061,x,x*.566);
 },
 stars(s,t,x){
   s.droplet(t,712,x,.057);
   group(s,t+.132,x,[81,86,90],'box',.123,.104,1.99);
 },
 kite(s,t,x){
   s.glide(t,.39,[391,573,742,741],.071,x,x*.772,'ooh');
   s.glide(t+.332,.588,[666,872,879,699,585],.068,x*.641,-.36*x,'pipe');
   s.glide(t+.346,.534,[289,431,447,387,293],.068,x,x*.413,'horn');
 },
 orbit(s,t,x){
   s.glide(t,.546,[201,243,329,435,492,391],.073,x,x*.473,'reed');
   group(s,t,x,[66,69,74,76,83,81,78,74],'box',orbitalBeat,.114,1.352);
 },
 portal(s,t,x,id){
   group(s,t,x,[74,76,81,78],'box',gateBeat,.102,2.65);
   // A return call from the place on the other side of the gate.
   const home={tide:'ooh',hive:'reed',bloom:'harp',march:'signal',kite:'pipe'}[id];
   if(home)group(s,t+.391,-.5*x,[62,64,69,66],home,gateBeat,.052,1.349);
 }
};


// W is a greeting to the current part of the station. Tapping instead
// lets the actual passenger or object in front of us answer, on its side.
function nearest(age){
 if(age<-.381)return ['cab',.609];
 if(age<=1.962||delivery(age,1))return ['post',.496];
 if(age<3.159)return ['pelago',-.413];
 if(age<6.839)return ['floris',.427];
 if(age<8.21)return ['speaker',.346];
 if(age<10.249)return ['letter',-.64];
 if(age<13.242)return ['sol',-.403];
 if(signedPrint(age))return age<15.374?['vela',.314]:['crab',.328];
 if(age<18.997)return ['stars',.457];
 if(sendsBirds(age))return ['kite',age>21.842?.534:-.417];
 return ['portal',.11];
}

export function junctionReply(s,t,age,voice,x,hail){
 if(!voice)[voice,x]=nearest(age);
 greetings[voice](s,t,x,hail?.ticket);
 // A wave can also send a letter or release the paper birds, regardless
 // of whom the passenger hailed. Match the chimes to the flight.
 for(let i=0;i<2;i++){
   if(!delivery(age,i)||hail&&hail.mail[i]!==hail.age)continue;
   const start=t+release(age,i)-age;
   s.hiss(start,.089,2761,.476,.457);
   s.glide(start+.844,.411,[392,442,590,662,742],.047,.459,.227);
   s.note(86,start+1.113,.084,1.586,'box',.316);
 }
 if(sendsBirds(age)&&(!hail||hail.flock===hail.age)){
   for(const [i,n] of [74,78,81,86,88,90,93].entries()){
     s.note(n,t+.639+i*.119,.072,1.431,'harp',.72-.218*i);
   }
 }
}

import {PI,abs,min,max,mix,rng} from '../../math.js';
import {forecourt} from '../taxi/cabs.js';
import {both} from '../form.js';

// Island figures are specified in platform coordinates (positive
// distance along the Express). Keep the centre of each crossing clear
// right back to the waiting line. A fresh casting changes the parties
// and the colours without changing anyone's safe route.
const publicLine=['stride','bell','pool','cloak','horn','twins','porter','village'];
const small=['twins','bell','gem','dew','porter','seed'];
const commuters=['stride','bell','pool','horn','twins','porter','cloak','dew','gem','chorus'];

export function passengers(seed){
 const pick=rng(seed+396706),people=[];
 function place(kind,x,d,yaw,scale=1,traits={}){
   if(Array.isArray(kind))kind=pick.pick(kind);
   if(traits.trip&&kind==='village')x=Math.sign(x)*max(abs(x),6.866);
   if(kind==='cloak'&&Math.abs(x)<8.4)scale=min(scale,.853);
   people.push({ticket:people.length,kind,x,d,yaw,scale,style:pick.int(0,11),
     phase:pick(0,49.99),delay:pick(0,.282),tempo:pick(.863,1.123),
     eager:pick()<.476?pick(.759,1):0,...traits});
 }
 // Different speeds at the front and rear of the queue mean groups
 // naturally draw together again when a vacancy opens on the platform.
 function stream(x,a,b,z,w,begin,duration,kinds,scale=.89,fan=0){
   const front=people.length;
   const side=x<0?-1:1;
   for(let j=0;j<kinds.length;j++){
     const k=j/(kinds.length-1);
     const p=pick(-.617,.617);
     const d=mix(a,b,k)+p,end=mix(z,w,k)+.61*p;
     const across=fan*max(0,1-.421*(kinds.length-1-j));
     const yaw=across?Math.atan2(across,d-end):d>end?0:PI;
     const toward=yaw+(d>end?-side:side);
     const trip={length:Math.hypot(across,end-d),begin,duration};
     const type=kinds[j]??publicLine;
     const lane=x+pick(-.291,.291)+(type==='village'?.276:type==='porter'?.131:0)*side;
     place(type,lane,d,yaw,scale*pick(.799,1.063),
       {trip,startYaw:pick()<.4?toward:yaw,endYaw:pick()<.68?toward:yaw});
   }
   return people[front];
 }
 function gather(x,d,angle,kinds,scale=.864){
   const front=people.length;
   const offset=pick(-.092,.092);
   for(let i=0;i<kinds.length;i++){
     const main=i===0;
     place(kinds[i],x+pick(-.391,.391),d+i*3.879+pick(-.21,.21),
       angle+offset+pick(-.293,.293),scale*(main?1:pick(.619,.879)));
   }
   return people[front];
 }

 // Alongside Pelago. The near party is changing trains, with an open
 // strip behind it for the platform shops and a group of train spotters.
 stream(-6.455,122.29,174.46,143.55,196.33,3.042,11.581,
   ['bell','pool',null,'horn','twins','porter','village',null,'seed'],.891);
 gather(-12.68,113.881,.724,['porter','dew','stride'],.91);
 gather(-11.038,127.611,.599,['village','bell','gem']);
 gather(-14.673,131.893,1.132,['pool','pool','dew'],.851);
 gather(-11.557,142.138,1.611,['cloak','chorus']);
 gather(-11.477,160.632,-.274,['horn','seed','stride'],.879);
 gather(-15.136,163.298,1.206,['bell','twins']);
 stream(-11.361,188.571,200.631,174.812,187.921,5.159,7.066,
   ['porter','village','pool'],.872);
 gather(-15.541,176.144,1.331,['chorus','dew','gem'],.74);
 gather(-15.241,189.311,-.873,['bell','seed','cloak'],.759);

 // Parcel line, then the open view of the flower locomotive. A small
 // procession follows the near edge past all six boarding ramps.
 // The last two walk out to the side, leaving a clear view of the
 // photographer on their way to the end of the queue.
 gather(6.611,114.38,-.692,['porter','dew'],.745);
 // Keep the subjects of the station views by role, independent of
 // the number or order of people in the surrounding parties.
 gather(6.462,128.73,-.278,['horn','twins','bell'],.797).portrait='horn';
 gather(13.568,130.519,-.617,['stride','porter'],.771);
 gather(10.458,141.638,-1.321,['pool','seed']);
 gather(15.042,144.61,-1.251,['cloak','chorus'],.741);
 gather(6.996,146.317,-.617,['village','gem','twins'],.843).portrait='village';
 gather(11.261,152.719,-.556,['bell','cloak','stride'],.881);
 gather(15.221,154.437,1.467,['porter','seed'],.762);
 stream(6.411,179.739,237.675,159.478,232.014,5.337,10.536,
   ['bell','stride','porter','village',null,'pool','twins','horn','cloak','chorus','stride','bell'],.878,2.592).portrait='bell';
 gather(12.41,165.713,.49,['seed','dew'],.848);
 gather(12.173,178.683,-.435,['pool','bell'],.923);
 gather(15.223,181.081,.911,['gem'],.769);
 gather(12.176,195.621,-.976,['village'],.824);
 gather(15.837,196.891,-.709,['dew'],.638);
 gather(10.601,205.603,-1.18,['horn','seed']);
 gather(14.497,206.43,.673,['porter','bell'],.799);
 gather(11.172,219.11,-.799,['cloak','twins']);
 gather(15.203,220.062,-.121,['chorus','dew'],.736);
 gather(12.68,233.281,.993,['gem','stride'],.896);
 gather(15.674,235.653,-.911,['dew'],.679);

 // Basalt. The dispatch desk has its own bay between the two flows.
 stream(-6.589,231.311,253.517,220.061,242.44,10.067,6.26,
   ['stride','bell','village','cloak','pool'],.931);
 gather(-11.089,222.373,.314,['gem','dew','horn'],.919);
 gather(-11.051,238.998,.863,['twins','porter','stride','gem'],.824);
 gather(-11.58,254.107,1.187,['bell'],.724);
 gather(-6.162,267.781,.49,['gem','dew'],.72);
 gather(-11.047,270.357,1.265,['porter','twins','cloak'],.832);
 gather(-6.1,278.344,.132,['pool'],.739);
 gather(-7.267,298.711,.84,['village','dew'],.876);
 gather(-11.543,301.877,.467,['stride','gem','porter'],.897);
 gather(-6.418,312.717,.36,['chorus','chorus','chorus'],.894).portrait='chorus';
 gather(-11.79,316.012,.861,['cloak','seed'],.752);

 // Two groups leave a clear shot for the photographer under the
 // air bridge and room for Vela to lean over the track beyond it.
 stream(6.659,249.276,264.356,239.271,256.993,12.196,8.411,
   ['porter','bell','pool','twins'],.82);
 stream(6.659,296.276,310.356,284.271,304.993,12.196,8.411,
   ['chorus','village','cloak'],.82);
 gather(12.47,246.561,-.928,['stride','seed','bell'],.967);
 gather(14.297,261.727,-.661,['village','cloak','dew'],.829);
 gather(10.661,295.523,.194,['porter','stride','chorus'],.798);
 gather(15,302.714,-1.142,['bell','pool','twins'],.869);
 gather(6.586,315.453,-.956,['horn','horn'],.98);
 gather(10.231,316.551,-1.574,['chorus','gem'],.917);

 // Passengers arrive at either lift inside the tower. The dense second
 // row shows through gaps in the first, travelling the other way.
 for(const side of both){
   const pace=side>0?1.447:1.21;
   const count=side>0?15:16;
   for(let i=0;i<count;i++){
     const x=(i+pick(.17,.81)*.431)*70.74/count;
     place(commuters,0,0,0,pick(.633,.891),{bridge:{side,x,pace},eager:0});
   }
 }
 // The outer berths are visible between trains and through the gates.
 for(const [x,d,n,delta] of [[-38,91,6,5.137],[34.54,181.75,12,6.137],
   [-38.63,201.91,11,5.423],[42.611,149.661,4,4.313]]){
   for(let i=0;i<n;i++){
     place(i%4?commuters:small,x+pick(-1.23,1.23),d+i*delta,
       Math.sign(-x)*pick(.47,1.78),pick(.631,.977),{floor:d===91?4.19:1.06,outer:true});
   }
 }
 // Kerbside. Leave the centre of each pad free, including the sweep
 // of the fins when the two outward taxis turn into their lanes.
 const rank={floor:forecourt,outer:true};
 place('stride',33.939,110.61,2.416,.807,rank);
 place('porter',37.171,110.91,-2.917,.866,rank);
 place('twins',40.851,110.709,-2.63,.799,rank);
 place('pool',34.071,115.121,-.753,.882,rank);
 place('gem',48.589,114.607,-.268,.631,rank);
 place('porter',56.347,120.442,-.481,.813,{...rank,trip:{length:4.508,begin:-.364,duration:3.11}});
 place(commuters,61.152,117.581,-.936,.829,rank);
 place('chorus',64.697,114.923,-.697,.847,rank);
 place('bell',76.224,106.771,-1.362,.901,rank);
 place(small,79.976,106.333,2.261,.684,rank);
 return people;
}

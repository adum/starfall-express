import {squallFog} from './squall-light.js';
import {dusk,twinOrbit} from './lodestar-light.js';
import {level} from './dune-line.js';
import {worksFog} from './works-light.js';
import {sewerFog} from './wick-light.js';
import {T,v,rgb,cos,sin,clamp,smooth,windowed,mix,lerp,PI,rng,noiseTile} from './math.js';
import {stationFog} from './meridian-light.js';
import {tide} from './headlands.js';
import {biomeAt,circuit} from './line.js';
import {gust,cover} from './drifts.js';
import {alienSkies,secondLight} from './exoplanets.js';
import {encounter,greatComet,palettes,tourLength} from './starline.js';
import atlas from './cumulus.webp';
import {seaLight} from './cape-light.js';
import {emberFog,fireCount,perFire} from './embers-light.js';
import {castleFog} from './castle-light.js';
import {mawFog} from './maw-light.js';
import {rumbleFog} from './rumble-light.js';
import {pianoFog} from './piano-light.js';
import {reefWater,reefFog} from './reef-light.js';
import {canyonFog,canyonSun} from './canyon/light.js';
import {dishFog} from './petri/light.js';
import {inDrop} from './petri/line.js';
import {nightFog} from './lanterns/light.js';
import {whaleFog} from './skywhale/light.js';
import {replyTime} from './skywhale/line.js';
import {arcadeFog} from './arcade/light.js';
import {mountainFog,alpineSun} from './mountain/light.js';
import {engineFog} from './magitech/light.js';
import {inkFog,libraryCloud} from './library/light.js';
import {basinFog,derrickSun} from './oilfield/light.js';
import {caveFog,lamps} from './caverns/light.js';
import {jungleFog} from './jungle/light.js';
import {stratusShader} from './stratus.js';
import {junctionFog,junctionSun} from './junction/light.js';
import {lunarFog,lunarSun,moonFromSpace} from './moon-light.js';

export const worlds=[
 {name:'Bellamar',id:'coast',water:-13.5,
  zenith:0x1358af,sky:0x259ee4,horizon:0xfff2cf,haze:0x93d5ec,
  cloudLow:0x829dd1,cloudHigh:0xfff7d6,
  ambient:0x8ba4ca,direct:0xffdda3,sun:0xffecab,sunYaw:-1.33,sunY:.37,
  planetA:0xe98765,planetB:0xffebb0,orb:[-.418,.184,.096,.29],rings:1,
  deep:0x00669e,shallows:0x12dfc8,foam:0xe5fff4,night:0,
  stone:[0xdfa775,0x986057,0x744852]},
 {name:'Solara',id:'mesa',water:-17,
  zenith:0x392755,sky:0xd95745,horizon:0xffe398,haze:0xfaa479,
  cloudLow:0xbf5964,cloudHigh:0xffd888,
  ambient:0xa2738d,direct:0xffbc64,sun:0xffefa7,sunYaw:.13,sunY:.18,
  planetA:0xd6868e,planetB:0xffd38b,orb:[-.83,.236,.148,-.17],rings:.24,
  deep:0x595284,shallows:0xdd7c59,foam:0xffd790,night:.23,
  stone:[0xf49651,0xa34435,0x702939]},
 {name:'Noctiluca',id:'glow',water:-7.5,
  zenith:0x080e35,sky:0x212263,horizon:0x4d9dbc,haze:0x353782,
  cloudLow:0x2e2754,cloudHigh:0x9e5ac2,
  ambient:0x5156a5,direct:0x8499fc,sun:0x84f3f1,sunYaw:-.44,sunY:.39,
  planetA:0x7886ff,planetB:0xafffec,orb:[-.36,.199,.114,-.41],rings:.92,
  deep:0x0e1135,shallows:0x233877,foam:0x50fff6,night:1,
  stone:[0x695397,0x494781,0x332452]},
 {name:'Winterglass',id:'alpine',water:-10.8,
  zenith:0x3756b3,sky:0x6ba3d8,horizon:0xffcdb2,haze:0xadbdde,
  cloudLow:0x858bc5,cloudHigh:0xffefef,
  ambient:0x8196c5,direct:0xf9c798,sun:0xffc999,sunYaw:-1.17,sunY:.26,
  planetA:0x61bdd7,planetB:0xfff2ef,orb:[.06,.19,.132,.05],rings:.51,
  deep:0x295da9,shallows:0x67ceeb,foam:0xe6ffff,night:.05,
  stone:[0x94abc3,0x667ca2,0x506895]},
 {name:'Hanamori',id:'bloom',water:-9.2,
  zenith:0x593687,sky:0xdc7ea3,horizon:0xffefba,haze:0xf59daf,
  cloudLow:0xad7099,cloudHigh:0xffdab9,
  ambient:0xad82b0,direct:0xffc194,sun:0xffddb0,sunYaw:-.84,sunY:.18,
  planetA:0xfb6783,planetB:0xffefb9,orb:[.12,.235,.148,.26],rings:0,
  deep:0x6b487a,shallows:0xffb69a,foam:0xffeed0,night:.25,
  stone:[0x9b7488,0x704664,0x593e62]},
 {name:'The Foundry',id:'caldera',water:-12.15,
  zenith:0x0c0926,sky:0x4b2349,horizon:0xff723a,haze:0xad4a49,
  cloudLow:0x331f4a,cloudHigh:0xff6730,
  ambient:0x916584,direct:0xf6ae78,sun:0xff531c,sunYaw:-.47,sunY:.24,
  planetA:0x211634,planetB:0x693446,orb:[-.47,.24,.123,-.12],rings:.088,
  deep:0x4e1931,shallows:0xde5230,foam:0xff9b26,night:.68,
  stone:[0x3c2843,0x702530,0x421936]},
 ...alienSkies,
 {name:'Neon City',id:'neon',water:-23.75,
  zenith:0x080d28,sky:0x282558,horizon:0x5c669f,haze:0x235083,
  cloudLow:0x142344,cloudHigh:0x6a96bc,
  ambient:0x665f95,direct:0x97a3da,sun:0x9689ea,sunYaw:-.61,sunY:.27,
  planetA:0xf1476e,planetB:0xffd09b,orb:[-.415,.242,.177,.03],rings:0,
  deep:0x040923,shallows:0x08263f,foam:0x6ad4ff,night:1},
 {name:'Whiteout Pass',id:'blizzard',water:-84,
  zenith:0x2b548a,sky:0x6498bb,horizon:0xf1faff,haze:0xb7daec,
  cloudLow:0x47749f,cloudHigh:0xf3fdff,ambient:0x849abc,direct:0xe4e8e1,
  sun:0xffe5ba,sunYaw:-.702,sunY:.276,night:.33,
  planetA:0x899ec1,planetB:0xfffffe,orb:[.191,.269,.212,.17],rings:.19,
  deep:0x15508e,shallows:0x639beb,foam:0xf4fcff},
 {name:'Storm Cape',id:'atlantic',water:tide,
  zenith:0x0e2348,sky:0x49687a,horizon:0x9aaeb6,haze:0x6a8fa0,
  cloudLow:0x293f60,cloudHigh:0xffdfb1,
  ambient:0x8293ab,direct:0xf8d6a2,sun:0xffc472,sunYaw:-1.445,sunY:.085,
  planetA:0x27658a,planetB:0xffd7ac,orb:[-.69,.216,.095,.18],rings:.3,
  deep:0x061e38,shallows:0x118687,foam:0xe1fff9,night:.395},
 {name:'Grand Meridian',id:'meridian',water:-84,
  zenith:0x21517d,sky:0x64bbd2,horizon:0xffd39b,haze:0x97705e,
  cloudLow:0x9a7981,cloudHigh:0xffe4be,ambient:0x9c98aa,direct:0xffc174,sun:0xffe4ac,sunYaw:-1.271,sunY:.68,
  planetA:0x872d28,planetB:0xf6d885,orb:[-.717,.291,.163,.351],rings:.871,
  deep:0x18192d,shallows:0x32ceda,foam:0xece8fc,night:.26},
 {name:'Gutterwick Sewers',id:'sewer',water:-1.535,
  zenith:0x121938,sky:0x35708a,horizon:0xf7b577,haze:0x63808a,
  cloudLow:0x30465b,cloudHigh:0xffdaad,ambient:0x738896,direct:0xffc28c,
  sun:0xffcf78,sunYaw:-.551,sunY:.236,night:.65,
  planetA:0x447072,planetB:0xdebf94,orb:[.539,.319,.176,-.27],rings:.314,
  deep:0x052329,shallows:0x228787,foam:0xbffded},
 {name:'Crown Ironworks',id:'ironworks',water:-48,
  zenith:0x141933,sky:0x274568,horizon:0xffad68,haze:0x91515c,
  cloudLow:0x2f2846,cloudHigh:0xffb566,ambient:0x827589,direct:0xffb65a,
  sun:0xffec96,sunYaw:-.49,sunY:.177,night:.72,
  planetA:0x441d42,planetB:0xc53b28,orb:[-.572,.212,.135,.437],rings:.824,
  deep:0x723733,shallows:0xff932e,foam:0xffdb86},
 {name:'Lodestar Dunes',id:'lodestar',water:level,
  zenith:0x0d0928,sky:0x403376,horizon:0xff9968,haze:0x9c6a92,ambient:0x9899c5,direct:0xffc27b,
  sun:0xffc084,night:.83,sunYaw:-.481,sunY:.257,
  cloudLow:0x37224e,cloudHigh:0xe49598,planetA:0x0fdffe,planetB:0xbba2ff,
  orb:[-.172,.352,.074,.208],rings:0,deep:0x180f34,shallows:0x97bbce,foam:0xdfb2ff},
 {name:'Thunderbell Isles',id:'thunderbell',water:-89,
  zenith:0x100d31,sky:0x203461,horizon:0x90d4e7,haze:0x527cab,cloudLow:0x182454,cloudHigh:0xb5d6f4,
  ambient:0x687ca6,direct:0x85c2f4,sun:0xe6faff,sunYaw:-.49,sunY:.24,night:.927,
  planetA:0x0b417e,planetB:0x70e6e9,orb:[-.27,.28,.141,-.41],rings:0,deep:0x09152b,shallows:0x295c80,foam:0xb3f3ff},
 {name:'Voxel Vale',id:'voxel',water:-10.5,
  zenith:0x2653bb,sky:0x46b8f3,horizon:0xfff4c5,haze:0x93d7ea,cloudLow:0x91c5f6,cloudHigh:0xfff9de,
  ambient:0x8b9ec7,direct:0xffefbb,sun:0xffed9d,sunYaw:-.453,sunY:.417,night:0,
  planetA:0x1143bd,planetB:0x79fff1,orb:[.51,.351,.131,-.32],rings:0,deep:0x0562b5,shallows:0x25dbbd,foam:0xc1ffff},
 {name:'Pearl Reef',id:'seafloor',water:58,
  zenith:0x99fff5,sky:0x0ec6d9,horizon:0x077fb9,haze:0x06477e,cloudLow:0x2676b8,cloudHigh:0xbefffa,
  ambient:0x85a0c5,direct:0xfff2be,sun:0xfffee7,sunYaw:-.62,sunY:.61,night:.06,
  planetA:0x043798,planetB:0x19dfd7,orb:[-.34,.21,.14,.21],rings:0,deep:0x022a58,shallows:0x1bdbc8,foam:0xc5fffc},
 {name:'Piano Palace',id:'piano',water:-58,
  zenith:0x0c0a35,sky:0x34237c,horizon:0xea708c,haze:0x9c5081,cloudLow:0x271751,cloudHigh:0xff81c9,
  ambient:0x5a5281,direct:0xf9d2a7,sun:0xffefb7,sunYaw:-.67,sunY:.35,night:.9,
  planetA:0x522d84,planetB:0x55bfff,orb:[-.49,.286,.143,-.3],rings:0,deep:0x0c113e,shallows:0x5942a6,foam:0xffccac},
 {name:'Rumble Rift',id:'rumble',water:-54,
  zenith:0x271270,sky:0x2675c9,horizon:0xffdda5,haze:0xea9ebe,cloudLow:0x9659ac,cloudHigh:0x74ffe4,
  ambient:0x908fbd,direct:0xffd893,sun:0xffec77,sunYaw:.138,sunY:.32,night:.23,
  planetA:0xd72871,planetB:0xffda72,orb:[-.437,.354,.182,.32],rings:1,deep:0x3f155c,shallows:0xbc69f8,foam:0xffedbe},
 {name:'Blackjaw Pass',id:'maw',water:-167,
  zenith:0x030519,sky:0x121738,horizon:0x657aab,haze:0x2c426f,cloudLow:0x0c1535,cloudHigh:0x3a547d,
  ambient:0x63729d,direct:0x8dc5f4,sun:0xb4f7ff,sunYaw:-.68,sunY:.29,night:1,
  planetA:0x57c0e8,planetB:0x5e5ab9,orb:[-.415,.263,.151,-.26],rings:0,deep:0x0b1937,shallows:0x306483,foam:0xcdefff},
 {name:'Kingsmere Castle',id:'castle',water:-11.32,
  zenith:0x245cc1,sky:0x6fbbf8,horizon:0xffedbf,haze:0xaccede,cloudLow:0x97aed0,cloudHigh:0xfff9e9,
  ambient:0x9da6bc,direct:0xffe3a7,sun:0xffe08a,sunYaw:-.199,sunY:.464,night:0,
  planetA:0x465833,planetB:0xd0b95d,orb:[-.41,.286,.18,-.3],rings:0,deep:0x0c647d,shallows:0x40c9bf,foam:0xb6fff1},
 {name:'The Last Fires',id:'embers',water:-1.89,
  zenith:0x020409,sky:0x101824,horizon:0x596270,haze:0x303b4b,cloudLow:0x0a0e16,cloudHigh:0x455468,
  ambient:0x222839,direct:0x333f51,sun:0xe16e46,sunYaw:-.37,sunY:.04,night:1,
  planetA:0x653f38,planetB:0x393853,orb:[-.48,.23,.18,.17],rings:0,deep:0x0a0d14,shallows:0x484958,foam:0xad7866},
 {name:'The Sun',id:'sun',water:-98,
  zenith:0x090517,sky:0xe0440c,horizon:0xffd34a,haze:0xf3651b,cloudLow:0xab1705,cloudHigh:0xffde73,
  ambient:0x97605c,direct:0xffd382,sun:0xfffbc2,sunYaw:-.64,sunY:.06,night:0,
  planetA:0xbe1f05,planetB:0xffd25c,orb:[0,0,.01,0],rings:0,deep:0xff4805,shallows:0xff9b14,foam:0xffefae},
 {name:'Moonbase Selene',id:'moon',water:-118,
  zenith:0x020416,sky:0x101a39,horizon:0x253052,haze:0x66708e,cloudLow:0x393c51,cloudHigh:0x8b93a2,
  ambient:0x506592,direct:0xfff2d8,sun:0xfffaff,sunYaw:2.07,sunY:.57,night:.81,
  planetA:0x164d9a,planetB:0x45cff4,orb:[.182,.229,.171,-.24],rings:0,deep:0x434757,shallows:0xa1a7b1,foam:0xffffff},
 {name:'Elsewhere Junction',id:'junction',water:-175,
  zenith:0x080727,sky:0x2b2c72,horizon:0x82cfff,haze:0x434984,cloudLow:0x50356f,cloudHigh:0xb1dcff,
  ambient:0x798dd3,direct:0xffe4cd,sun:0xffdec1,sunYaw:-.826,sunY:.61,night:.915,
  planetA:0xb04d72,planetB:0xffd6a6,orb:[.659,.256,.155,-.313],rings:.997,deep:0x092775,shallows:0x0ccdcc,foam:0xe8fbff},
 {name:'The Star Laundry',id:'laundry',water:-100,
  zenith:0x132944,sky:0x3b5971,horizon:0xe4b688,haze:0x84909c,cloudLow:0x526884,cloudHigh:0xffe2b9,
  ambient:0xbab4b7,direct:0xffdeb2,sun:0xffedca,sunYaw:.27,sunY:.32,night:.74,
  planetA:0xf7be62,planetB:0x244a65,orb:[.27,.32,.12,.14],rings:0,deep:0x162c46,shallows:0x42617a,foam:0xffefcd},
 {name:'The Sleeping Court',id:'jungle',water:-2.3,
  zenith:0x2c8daa,sky:0x97d6cd,horizon:0xfff2bc,haze:0x9dbdaf,cloudLow:0xc1d2b4,cloudHigh:0xfff8dc,
  ambient:0x86a1a2,direct:0xffdf9a,sun:0xfff1bf,sunYaw:.51,sunY:.53,night:0,
  planetA:0x0c5551,planetB:0xa5be71,orb:[-.4,.24,.1,.14],rings:0,deep:0x103f3b,shallows:0x619880,foam:0xe1e8ae},
 {name:'Glimmergill Caverns',id:'caverns',water:-1.85,
  zenith:0x050515,sky:0x10243e,horizon:0x1d4255,haze:0x112837,cloudLow:0x173644,cloudHigh:0x4996a7,
  ambient:0x56698c,direct:0xffd5a3,sun:0x92ecff,sunYaw:-.46,sunY:.43,night:1,
  planetA:0x07716f,planetB:0xe58261,orb:[0,0,.01,0],rings:0,deep:0x030c17,shallows:0x123843,foam:0x86fff2},
 {name:'Redrock Oilfield',id:'oilfield',water:-35,
  zenith:0x293458,sky:0x7370a1,horizon:0xffc266,haze:0xdb8071,cloudLow:0x93485d,cloudHigh:0xffcb87,
  ambient:0xc2a4aa,direct:0xffba6a,sun:0xffeb92,sunYaw:-.291,sunY:.207,night:.37,
  planetA:0xdc7443,planetB:0x844047,orb:[.37,.46,.065,.31],rings:0,deep:0x663747,shallows:0xdb7c49,foam:0xffdf9e},
 {name:'The Infinite Library',id:'library',water:-64,
  zenith:0x0c0d36,sky:0x343073,horizon:0xd2766c,haze:0x704472,cloudLow:0x393453,cloudHigh:0xffd0ae,
  ambient:0xac94bb,direct:0xffce77,sun:0xffeaad,sunYaw:-.27,sunY:.39,night:.91,
  planetA:0x1e2a5b,planetB:0xe8815d,orb:[.39,.42,.062,.45],rings:.47,deep:0x1f1c42,shallows:0xa0584e,foam:0xfcc265},
 {name:'The Mural Engine',id:'magitech',water:-90,
  zenith:0x140e37,sky:0x252168,horizon:0xf0719c,haze:0x4a407a,cloudLow:0x153266,cloudHigh:0xffb378,
  ambient:0xb9c4dd,direct:0xffce92,sun:0xffea99,sunYaw:.29,sunY:.39,night:.82,
  planetA:0x13cce7,planetB:0x3b3581,orb:[.44,.39,.092,-.54],rings:.71,deep:0x090d32,shallows:0x007383,foam:0xdbfffd},
 {name:'Mount Larkspur',id:'mountain',water:-31,
  zenith:0x0c4087,sky:0x369edf,horizon:0xffe5c0,haze:0x9bc9e5,cloudLow:0x8fa9d5,cloudHigh:0xfff6e2,
  ambient:0xa3b4cf,direct:0xffe1ac,sun:0xffedbb,sunYaw:2.12,sunY:.79,night:.035,
  planetA:0x1c4d89,planetB:0xfff1d6,orb:[-.56,.59,.08,-.49],rings:.12,deep:0x065175,shallows:0x28c2b5,foam:0xe3ffee},
 {name:'Quarter Moon Arcade',id:'arcade',water:-118,
  zenith:0x090522,sky:0x221445,horizon:0x923873,haze:0x28175d,cloudLow:0x25205a,cloudHigh:0x71c9ef,
  ambient:0xa790e6,direct:0xffb65b,sun:0xff538b,sunYaw:.29,sunY:.35,night:.98,
  planetA:0x362db1,planetB:0xff4d83,orb:[.4,.216,.143,-.66],rings:.62,deep:0x0b0a2d,shallows:0x2d38b7,foam:0xcdfaff},
 {name:'Cloudback Crossing',id:'skywhale',water:-192,
  zenith:0x144588,sky:0x428edb,horizon:0xffcb83,haze:0x8cbce6,cloudLow:0x777fc0,cloudHigh:0xfff0d3,
  ambient:0xa3b4ce,direct:0xffdfa8,sun:0xffe9ad,sunYaw:-1.435,sunY:.178,night:.017,
  planetA:0x5059b0,planetB:0xffcc99,orb:[-2.06,.379,.171,-.26],rings:.32,deep:0x104788,shallows:0x4fbfc7,foam:0xeaffff},
 {name:'A Thousand Lanterns',id:'lanterns',water:-6.8,
  zenith:0x080838,sky:0x17236a,horizon:0xde6281,haze:0x272063,cloudLow:0x4f407d,cloudHigh:0xf2a373,
  ambient:0x4b4983,direct:0x79b9ff,sun:0xffdf98,sunYaw:-.594,sunY:.237,night:.958,
  planetA:0x1894bd,planetB:0xffad37,orb:[.32,.39,.12,-.26],rings:.59,deep:0x07133e,shallows:0x057889,foam:0xffbc4a},
 {name:'Petri Passage',id:'petri',water:-16,
  zenith:0x050923,sky:0x07335d,horizon:0x23808e,haze:0x073349,cloudLow:0x0b3760,cloudHigh:0x8fffea,
  ambient:0x70889f,direct:0xa5e7fc,sun:0xc6ffff,sunYaw:-.394,sunY:.66,night:.882,
  planetA:0x13b6c2,planetB:0x5ae68f,orb:[.2,.51,.082,.56],rings:.2,deep:0x031729,shallows:0x38f7df,foam:0xfecc55},
 {name:'Grand Canyon',id:'canyon',water:-34,
  zenith:0x0a427e,sky:0x3384cc,horizon:0xffe3c7,haze:0x9cb6d6,cloudLow:0x8998c2,cloudHigh:0xfff8e3,
  ambient:0x8995b5,direct:0xffdfa6,sun:0xffecbe,sunYaw:2.849,sunY:.632,night:.016,
  planetA:0x894429,planetB:0xe99650,orb:[.16,.37,.07,.49],rings:0,deep:0x0c494c,shallows:0x459581,foam:0xf6f4dd}
];
const space={
 zenith:0x060824,sky:0x141042,horizon:0x3c2b70,haze:0x463c7c,ambient:0x767dce,direct:0xffc6ac,
 cloudLow:0x464593,cloudHigh:0xf984d9,sun:0xb69aff,
 planetA:0x3972fc,planetB:0x70ebde,deep:0x17214f,shallows:0x44386d,foam:0xbcd9f4,
 night:1
};
// These are second-visit skies. For example, Bellamar becomes a sunset
// harbor, and the lanterns of Hanamori light a moonlit orchard.
const lateSkies=[
 {zenith:0x2b215b,sky:0x9972af,horizon:0xffc466,haze:0xf49181,cloudLow:0x83518e,cloudHigh:0xffcca7,
  ambient:0x857fa7,direct:0xffab58,sun:0xffd686,sunYaw:-.54,sunY:.148,orb:[.17,.218,.164,.46],
  planetA:0xf98484,planetB:0xffe2b2,deep:0x343577,shallows:0xcd7395,night:.33},
 {zenith:0x112642,sky:0x51b7b9,horizon:0xffebbf,haze:0xdeb286,cloudLow:0x91a7b4,cloudHigh:0xfff0b9,
  ambient:0xa28f97,direct:0xffeca7,sun:0xffeaad,sunYaw:-1.041,sunY:.283,orb:[-.32,.203,.101,-.53],
  planetA:0x3296ab,planetB:0xc8ede6,rings:1,night:.062},
 {zenith:0x0c0735,sky:0x393369,horizon:0x4ef7d6,haze:0x174a6e,cloudLow:0x154d6e,cloudHigh:0x94b9da,
  ambient:0x5f5f9a,direct:0x72e8ea,sun:0x62eedd,sunYaw:.06,sunY:.27,orb:[-.75,.179,.131,.132],
  planetA:0x0cb690,planetB:0xadffe4,deep:0x0d1347,shallows:0x087581,rings:.38,night:1},
 {zenith:0x07103a,sky:0x2d397d,horizon:0xaabef7,haze:0x516da5,cloudLow:0x2c4383,cloudHigh:0x97b3fd,
  ambient:0x5969ab,direct:0x91bdff,sun:0xc2deff,sunYaw:.221,sunY:.23,orb:[-.43,.245,.136,-.19],
  planetA:0x9e7ada,planetB:0xffede4,deep:0x101849,shallows:0x3c5aba,rings:.74,night:.927},
 {zenith:0x101233,sky:0x514179,horizon:0xfe997e,haze:0x995981,cloudLow:0x41245f,cloudHigh:0xff9596,
  ambient:0x6d638d,direct:0xf4959e,sun:0xff9e70,sunYaw:-1.061,sunY:.27,orb:[-.441,.243,.102,.15],
  planetA:0xff9169,planetB:0xffefb2,deep:0x222355,shallows:0xc0556a,night:.811},
 {zenith:0x271735,sky:0x8d3733,horizon:0xffad4d,haze:0xd96e41,cloudLow:0x713747,cloudHigh:0xff9f39,
  ambient:0x956361,direct:0xffd482,sun:0xff952f,sunYaw:-.23,sunY:.28,orb:[-.23,.28,.144,-.13],
  night:.425},
 ...secondLight,
 {zenith:0x170e35,sky:0x512255,horizon:0xc86fa0,haze:0x613964,
  cloudLow:0x211630,cloudHigh:0xc179a2,ambient:0x78578a,direct:0xff9da1,
  planetA:0x18d5c2,planetB:0xf2fdff,sun:0xde5381,orb:[.244,.31,.194,-.33]},
 {zenith:0x101f54,sky:0x3c5d95,horizon:0xb2b8e9,haze:0x8699cd,
  cloudLow:0x364572,cloudHigh:0xc8e2ff,ambient:0x677bb0,direct:0xa2c8fb,
  sun:0x9bd3ff,sunYaw:.142,sunY:.23,planetA:0x78def9,planetB:0xf3e9ff,
  night:.92,orb:[-.45,.206,.182,-.06]},
 {zenith:0x091337,sky:0x163b68,horizon:0x5d80ab,haze:0x416386,cloudLow:0x192953,cloudHigh:0xa5dcff,ambient:0x6578a2,direct:0xa2e1ff,sun:0xc4efff,night:.899,sunYaw:-1.286,sunY:.174},
 {zenith:0x180f38,sky:0x37396b,horizon:0xff8d5a,haze:0x775060,cloudLow:0x452345,cloudHigh:0xffac66,
  ambient:0x77668c,direct:0xff9c5b,sun:0xffad62,sunYaw:-.82,sunY:.159,night:.874,orb:[-.18,.364,.106,.31]},
 {zenith:0x0d122d,sky:0x283957,horizon:0x7887a2,haze:0x365068,cloudLow:0x243158,cloudHigh:0xbdcaf5,
  ambient:0x657da1,direct:0xc1d9ff,sun:0xe9f3fd,night:.94,orb:[-.511,.264,.167,.611],sunYaw:-1.31,sunY:.32},
 {zenith:0x070e29,sky:0x0c2451,horizon:0xb25650,haze:0x463452,cloudLow:0x32204b,cloudHigh:0xfa8f5c,ambient:0x546186,direct:0xf6a362,sun:0xffc27a,sunY:.074,night:.962,orb:[.445,.175,.175,-.24]},
 {sky:0x1d436d,horizon:0xf97e94,haze:0x7273a5,ambient:0x84adcf,direct:0xffaa8a,cloudHigh:0xb687db,night:.942,planetA:0x12baf8,planetB:0x96fafa},
 {zenith:0x162047,sky:0x433970,horizon:0xc2ace9,haze:0x8c71a7,cloudLow:0x262857,cloudHigh:0xf1c0df,
  ambient:0xa690bb,direct:0xafd9ff,sun:0xffbdaa,sunYaw:-.78,sunY:.183,night:.876},
 {zenith:0x2a1c68,sky:0x9661b4,horizon:0xffbb63,haze:0xe999ae,cloudLow:0x7161a1,cloudHigh:0xffcdb9,
  ambient:0x967daf,direct:0xffaa5c,sun:0xffd665,sunYaw:-.256,sunY:.232,night:.452},
 {zenith:0x83cfff,sky:0x4274d9,horizon:0x1c448f,haze:0x182e6b,cloudLow:0x23317c,cloudHigh:0x83defa,
  ambient:0x655c9c,direct:0x9dd5ff,sun:0xc0ffff,sunYaw:-.37,sunY:.49,night:.95,deep:0x090f3d,shallows:0x00dacc},
 {zenith:0x08143a,sky:0x163c8d,horizon:0x7dfbe7,haze:0x2a829e,cloudLow:0x171f54,cloudHigh:0x8bfcdd,
  ambient:0x506d91,direct:0xfed5ac,sun:0xe5f8ff,night:1,planetA:0x323ea1,planetB:0x71ffdf,orb:[.14,.331,.17,.16]},
 {zenith:0x160737,sky:0x692389,horizon:0xffbb67,haze:0xde617d,cloudLow:0x5e398a,cloudHigh:0xff9296,
  ambient:0x8676b2,direct:0xffc682,sun:0xffdc80,sunYaw:-.25,sunY:.2,night:.71,
  planetA:0x1166cd,planetB:0x48ffdc,orb:[-.41,.296,.19,-.35]},
 {zenith:0x080422,sky:0x221442,horizon:0x9e7591,haze:0x483264,cloudLow:0x170e2c,cloudHigh:0x6d467f,
  ambient:0x736398,direct:0xc1acff,sun:0xffdec1,planetA:0xff7655,planetB:0x7141b8},
 {zenith:0x393b90,sky:0xb789b8,horizon:0xffba76,haze:0xf19972,cloudLow:0x99699a,cloudHigh:0xffd398,
  ambient:0x9191b4,direct:0xffb367,sun:0xffe6a8,sunYaw:-.66,sunY:.21,night:.354,deep:0x194b6b,shallows:0xd99a71},
 {zenith:0x07040e,sky:0x171628,horizon:0x746371,haze:0x423949,cloudLow:0x100c18,cloudHigh:0x605568,
  ambient:0x272337,direct:0x43374c,planetA:0x854335,planetB:0x52414b},
 {sky:0xfb7718,ambient:0xa34357,horizon:0xffee8c,direct:0xffddaa,sunYaw:.58},
 {ambient:0x4c598f,direct:0xffd2b1,sunYaw:-1.98,sunY:.38,orb:[-.179,.235,.17,-.32],night:.93},
 {ambient:0x9a85c4,direct:0xffebd6,night:.978,planetA:0x3035af,planetB:0x88fbff,orb:[-.648,.312,.157,.278],
  haze:0x6e4881,deep:0x512199,shallows:0xff8a75,foam:0xffe6c4},
 {sky:0x574967,horizon:0xf2bc8a,haze:0x997f90,ambient:0xc2a2b1,direct:0xffe5c0},
 {sky:0xf1b77e,horizon:0xffdfa0,zenith:0x5a88a0,haze:0xc0ae90,cloudHigh:0xffe8b3,
  ambient:0x9c999f,direct:0xffc06b,sun:0xffd289,sunY:.26,deep:0x103e3d,shallows:0x84986c},
 {haze:0x271b42,cloudLow:0x382148,cloudHigh:0x7b83bf,ambient:0x746184,direct:0xffb797,
  planetA:0x2b3474,planetB:0xed7871,deep:0x0f0a21,shallows:0x24455c},
 {zenith:0x212350,sky:0x52628e,horizon:0xff9160,haze:0xbd7473,cloudLow:0x704358,cloudHigh:0xffb768,
  ambient:0xa998c1,direct:0xff9157,sun:0xffd581,night:.65,sunYaw:.32,sunY:.15},
 {zenith:0x130736,sky:0x203c70,horizon:0x76aeaf,haze:0x42658e,cloudHigh:0xe3c5ff,
  ambient:0x9a86c7,direct:0xffb46d,planetA:0x3c2161,planetB:0x6dc9d3,orb:[-.47,.32,.072,-.51]},
 {zenith:0x180f33,sky:0x154568,horizon:0xff9956,haze:0x304659,cloudLow:0x1e656b,cloudHigh:0xff6764,
  ambient:0xa3c9f2,direct:0xffbe6e,planetA:0xffd14e,planetB:0x612d69,orb:[-.32,.26,.093,.52]},
 {zenith:0x202860,sky:0x825e9d,horizon:0xffbd79,haze:0xc89eb3,cloudLow:0x957091,cloudHigh:0xffd7a6,
  ambient:0xa292bf,direct:0xffa15f,sun:0xffd877,sunYaw:-.89,sunY:.217,night:.34,
  deep:0x1f4072,shallows:0x39a9a3,planetB:0xfdd29c},
 {sky:0x062151,horizon:0xb12980,haze:0x102743,planetA:0x0dd4ce,planetB:0xff9d39,orb:[-.48,.26,.159,.55]},
 {zenith:0x090f41,sky:0x212867,horizon:0xf78774,haze:0x5c5194,cloudLow:0x34468d,cloudHigh:0xcbb9ef,
  ambient:0x7c80ba,direct:0xffb599,sun:0xffdaaa,sunYaw:-1.394,sunY:.146,night:.89,
  planetA:0x4289d9,planetB:0x9cffef,deep:0x132554,shallows:0x226289},
 {zenith:0x201459,sky:0x6e3987,horizon:0xffb764,haze:0x9c537f,cloudLow:0xb65377,cloudHigh:0xffc779,
  ambient:0x9f7eab,direct:0xffbd82,sun:0xffedc6,sunYaw:-.195,sunY:.249,night:.683,
  planetA:0xda843b,planetB:0x5448b4,deep:0x22144c,shallows:0x246787},
 {zenith:0x0d083a,sky:0x39256f,horizon:0x8472c3,haze:0x281754,cloudLow:0x291456,cloudHigh:0xffb8e4,
  ambient:0x8676b3,direct:0xffceb1,sun:0xffd5b3,night:.93,deep:0x140934,shallows:0xff8e95,foam:0x87f7ff},
 {zenith:0x264170,sky:0x6d83c0,horizon:0xffce8d,haze:0xc49ca6,cloudLow:0xb27891,cloudHigh:0xffdf99,
  ambient:0x807795,direct:0xffbd6e,sun:0xffc46a,sunYaw:2.818,sunY:.393,night:.34,
  deep:0x153747,shallows:0x578c86,foam:0xffdec0}
].map((over,i)=>({...worlds[i],...over}));
export function planetFor(i){
 return (Math.floor(i/circuit)%2===0?worlds:lateSkies)[biomeAt(i)];
}
// Distinct flybys on each line. The orbital bearings are shared with the
// star shader so that a planet actually eclipses the backdrop as it passes.
const orbits=[
 // band colours, tilt, rings, diameter, surface, start and end longitude,
 // path height, declination and the perspective sweep of the companion.
 [0x823363,0xffcb79,-.284,.947,1.04,0,   -.164,-1.389,.674,-.836, .419, .168,-.22],
 [0x17328c,0x46c7e1,.493,0,.914,1,        .009,.67,.566,-.61,   -.449,.174,-.426],
 [0x203380,0x65d9f9,.498,.493,.839,1,    -.483,-1.261,.414,-.372, .219,.213,-.856],
 [0xc33a68,0xffc57c,-.811,0,1.076,0,       -.276,-1.458,.511,-.949,.245,.372,-.439],
 [0xff3526,0xffc449,-.255,0,.96,2,      -.143,-.814,.361,-.611, .427,.311,-.59],
 [0x3c409a,0xa77df8,.306,0,.789,1,      .043,.829,.584,-.505, -.781,.162,-.292],
 [0x232768,0x8e6cfd,.081,.938,1.202,0,     .029,.882,.516,-.687, -.431,.34,-.734],
 [0x302a92,0xff78a7,.92,.11,1.339,1,      -.238,-1.372,.651,-.894,.275,.067,-.242],
 [0x67299a,0xff917a,-.28,.98,.951,0,      -.412,-1.328,.846,-1.114,.611,.267,-.34],
 [0x2c3c90,0xff9667,-.438,.98,1.12,0,    -.12,-.969,.673,-.923, .34,.17,-.503],
 [0x5b2864,0xffa35e,.245,.0,.565,0,       .304,.86,.632,-.994, -1.07,.335,-.416]
];
export const value=x=>({value:x});
const colorKeys=['zenith','sky','horizon','haze','ambient','direct','cloudLow','cloudHigh','sun','planetA','planetB','deep','shallows','foam'];
export async function makeUniforms(){
 const image=new Image();
 image.src=atlas;
 await image.decode();
 const tex=new T.Texture(image);tex.needsUpdate=true;
 const u={
   grain:value(noiseTile()),vapor:value(tex),now:value(0),night:value(0),space:value(0),high:value(0),mist:value(0),stratus:value(0),altitude:value(0),phase:value(0),winter:value(new T.Vector4()),vault:value(new T.Vector4()),
   squall:value(new T.Vector4()),thunder:value(new T.Vector4()),funnel:value(new T.Vector4()),gale:value(new T.Vector4()),stormMap:value(null),
   flux:value(new T.Vector4()),ping:value(new T.Vector4()),echoCenter:value(v()),remitter:value(v()),
   solar:value(new T.Vector4()),flare:value(new T.Vector3()),boilLight:value(new T.Vector4(0,0,0,0)),
   junction:value(new T.Vector4()),
   earthMap:value(null),lunar:value(new T.Vector2()),engineLight:value(new T.Vector4()),
   culture:value(new T.Vector4()),
   lanterns:value(new T.Vector4()),fanous:value(Array.from({length:6},()=>new T.Vector4(0,0,0,0))),
   whale:value(new T.Vector4()),arcade:value(new T.Vector4()),dynamo:value(new T.Vector4()),folio:value(new T.Vector4()),oil:value(new T.Vector4()),vigil:value(new T.Vector4()),lamps:value(Array.from({length:lamps},()=>new T.Vector4())),
   lampTint:value(Array.from({length:lamps},()=>v())),
   ashes:value(new T.Vector4()),hearths:value(Array.from({length:fireCount},()=>new T.Vector4())),
   hems:value(Array.from({length:fireCount*perFire},()=>new T.Vector4())),
   maw:value(new T.Vector4()),pearl:value(new T.Vector4()),mill:value(new T.Vector4()),kilns:value(Array.from({length:4},()=>new T.Vector4(0,-55,0,0))),
   meridian:value(new T.Vector4()),canal:value(new T.Vector4()),barge:value(new T.Vector4()),ducklings:value(Array.from({length:4},()=>new T.Vector2())),brakeLamp:value(new T.Vector4()),
   soundings:value(new T.Vector4()),lampRoom:value(v()),beaconDir:value(v()),boresA:value(new T.Vector4()),boresB:value(new T.Vector4()),boresC:value(new T.Vector4()),
   keeperLamp:value(new T.Vector4()),den:value(v()),snowBeam:value(new T.Vector4()),snowTail:value(new T.Vector4()),
   bores:value(new T.Vector4()),sea:value(-10),sunDir:value(v()),lightDir:value(v()),orbDir:value(v()),orbData:value(v()),biome:value(0),mirrorPass:value(0),
   flyDir:value(v()),flyData:value(v()),moonDir:value(v()),moonData:value(v()),flyA:value(v()),flyB:value(v()),flyPattern:value(0),flightTime:value(0),sector:value(0),passTime:value(0),cosmicSeed:value(0),
   coma:value(new T.Vector4()),voidInk:value(v()),veilA:value(v()),veilB:value(v()),cold:value(v()),hot:value(v()),port:value(0),tunnel:value(0),
   arrival:value(v()),ocean:value(v()),glint:value(v()),leg:value(0),eye:value(v()),distantTex:value(null),distantMatrix:value(new T.Matrix4()),shadowTex:value(null),shadowMatrix:value(new T.Matrix4()),pixel:value(1/2048),
   reflection:value(null),reflectionMatrix:value(new T.Matrix4()),resolution:value(new T.Vector2()),useMirror:value(0)
 };
 u.stormViewport=u.resolution;
 for(let k of colorKeys)u[k]=value(v());
 return u;
}
export function setWeather(u,state,camera){
 const {world,s,space:air,sec}=state,w=planetFor(world),[yaw,el,r,tilt]=w.orb;
 const h=camera.position.y;
 for(let k of colorKeys)u[k].value.copy(rgb(w[k])).lerp(rgb(space[k]),air);
 // Reset each local GPU clock only while its effects are out of sight.
 u.now.value=(world%100)*36+state.age;
 u.flightTime.value=(state.t+24)%3600-24;
 u.night.value=mix(w.night,1,air);
 u.space.value=air;u.high.value=state.high;u.sea.value=w.water;u.altitude.value=h;
 u.phase.value=state.raw;
 u.tunnel.value=state.tunnel;
 const num=state.flight+1,next=planetFor(num);
 u.passTime.value=state.sec-30;
 u.coma.value.w=0;
 u.port.value=biomeAt(num);
 u.arrival.value.copy(rgb(next.sky));u.ocean.value.copy(rgb(next.deep));u.glint.value.copy(rgb(next.cloudHigh));u.leg.value=biomeAt(num)+Math.floor(num/circuit)%11*.63;
 if(state.high>0){
   const sector=u.sector.value=encounter(state.flight);
   const [voidInk,one,two,ice,source,bounce]=palettes[sector];
   const seed=u.cosmicSeed.value=state.flight<tourLength?0:((state.flight*3.74159)%5.211);
   u.voidInk.value.copy(rgb(voidInk));u.veilA.value.copy(rgb(one));u.veilB.value.copy(rgb(two));
   u.cold.value.copy(rgb(ice));u.hot.value.copy(rgb(source));
   u.ambient.value.lerp(rgb(bounce),air*.74);
   u.direct.value.lerp(u.hot.value,air*.82);
   u.haze.value.lerp(u.veilA.value,air*.46);
   const [dark,bright,tilt,rings,size,pattern,start,end,alt,down,xm,ym,dy]=orbits[sector];
   const a=smooth(506,1117,state.raw),p=smooth(0,.48,seed);
   const aim=(dir,yaw,height)=>dir.set(sin(yaw)*cos(height),sin(height),-cos(yaw)*cos(height));
   const offset=.162*sin(seed*4.19);
   aim(u.flyDir.value,mix(start,end,a)+offset,alt+down*a+.17*sin(seed*1.27));
   u.flyData.value.set((.227+.253*a)*size*(1+.18*sin(3.71*seed)),tilt+.393*sin(2.09*seed),rings);
   aim(u.moonDir.value,xm+(xm>0?.621:-.639)*a-offset,ym+dy*a);
   u.moonData.value.set((sector===2?.124:.077)+a*.106,-tilt*.916,sector===5?.828:0);
   u.flyA.value.copy(rgb(dark)).lerp(u.ocean.value,.123+.286*p);
   u.flyB.value.copy(rgb(bright)).lerp(u.glint.value,.094+.268*p);
   u.flyPattern.value=pattern;
 }
 u.biome.value=biomeAt(world);
 // Cross the high stratus layer as the sky gives way to the actual landscape.
 const fromComet=state.high>0&&u.sector.value===greatComet&&u.biome.value<12;
 u.stratus.value=state.submerged?smooth(-4.47,-3.79,state.age)*smooth(-3.07,-3.62,state.age):u.biome.value>=14||fromComet?
   smooth(-4.469,-3.773,state.age)*(1-smooth(-3.482,-2.615,state.age)):0;
 if(u.biome.value===13)u.winter.value.set(gust(state.age),cover(state.age),s,state.age);
 else u.winter.value.set(0,0,0,0);
 if(u.biome.value===16)u.canal.value.set(state.age,s,0,0);
 u.eye.value.copy(camera.position);
 u.sunDir.value.set(sin(w.sunYaw),w.sunY,-cos(w.sunYaw)).normalize();
 u.lightDir.value.set(.65+air*.27,.84-air*.35,.33-air*.71).normalize();
 if(u.biome.value===33)u.lightDir.value.lerp(derrickSun(world),1-state.high).normalize();
 if(u.biome.value===29)u.lightDir.value.lerp(junctionSun(world),1-state.high).normalize();
 if(u.biome.value===28)u.lightDir.value.lerp(lunarSun(world),1-state.high).normalize();
 if(u.biome.value===25)u.lightDir.value.lerp(v(.36,.86,.72).normalize(),1-state.high).normalize();
 if(u.biome.value===15)u.lightDir.value.lerp(v(-.8,.76,-.482).normalize(),1-state.high).normalize();
 if(u.biome.value===14)u.lightDir.value.lerp(v(-.794,.643,.342).normalize(),1-state.high).normalize();
 u.orbDir.value.set(sin(yaw),el,-cos(yaw)).normalize();
 u.orbData.value.set(r,tilt,w.rings);
 if(u.biome.value===19){
   u.squall.value.set(state.age,0.,0.,0.);u.thunder.value.set(0,0,-420,0);
   u.gale.value.set(s,0.,0.,0.);u.funnel.value.set(0,0,0,0);
 }
 if(u.biome.value===18)twinOrbit(u,state);
 u.mist.value=(1-smooth(0,41,Math.abs(h-64)))*(.64+.2*smooth(650,950,state.raw));
 if(u.biome.value===41){
   u.mist.value=0;
   u.stratus.value=windowed(-4.87,-4.15,-3.82,-3.012,state.age);
   u.lightDir.value.lerp(canyonSun(world),1-state.high).normalize();
 }
 if(u.biome.value===40){
   u.mist.value=0;
   u.stratus.value=smooth(-4.96,-4.37,state.age)*smooth(-2.95,-3.85,state.age);
   const wave=inDrop(state.age-state.wave)?state.wave:Infinity;
   u.culture.value.set(state.age,s,Math.floor(world/circuit)%2,clamp(wave,0,12));
 }
 if(u.biome.value===39){
   u.mist.value=0;
   // Cover the edge of the dunes before the terrain comes into view.
   u.stratus.value=smooth(-4.94,-4.37,state.age)*smooth(-3.12,-3.81,state.age);
   u.lanterns.value.set(state.age,s,Math.floor(world/circuit)%2,clamp(state.wave??Infinity,0,4));
 }
 if(state.ferry){
   u.mist.value=0;
   u.stratus.value=smooth(-4.61,-4.03,state.age)*smooth(-3.12,-3.81,state.age);
   u.whale.value.set(state.age,state.ferry.center,Math.floor(world/circuit)%2,
     clamp(state.wave??Infinity,0,replyTime));
 }
 if(u.biome.value===37){
   u.mist.value=u.stratus.value=0;
   u.arcade.value.set(state.age,s,Math.floor(world/circuit)%2,
     windowed(0,.09,.52,1.56,state.wave??Infinity));
 }
 if(u.biome.value===36){
   u.lightDir.value.lerp(alpineSun(world),1-state.high).normalize();
   u.mist.value=0;
   u.stratus.value=smooth(-4.54,-4.08,state.age)*smooth(-3.29,-3.94,state.age);
 }
 if(u.biome.value===35){
   u.mist.value=0;
   u.dynamo.value.set(state.age,s,Math.floor(world/circuit)%2,
     windowed(0,.38,1.15,2.64,state.wave??Infinity));
 }
 if(u.biome.value===30)u.mist.value=u.stratus.value=0;
 if(u.biome.value===34){
   u.mist.value=0;
   u.stratus.value=libraryCloud(state.age);
 }
 if(u.biome.value===33)u.mist.value*=smooth(-2.51,-3.49,state.age)+smooth(24.7,26.6,state.age);
 if(u.biome.value===32)u.mist.value=0;
 if(u.biome.value===29){
   u.mist.value=u.stratus.value=0;
   u.junction.value.set(state.age,Math.floor(world/circuit)%2,0,s);
 }
 if(u.biome.value===28){
   u.mist.value=u.stratus.value=0;
   u.lunar.value.set(state.age,Math.floor(world/circuit)%2);
 }
 if(u.biome.value===27){
   u.mist.value=u.stratus.value=0;
   u.solar.value.set(state.age,0,0,0);
 }
 // Leave the high mist behind on descent so the distant gate is visible.
 if(u.biome.value===25)u.mist.value*=1-smooth(-3.42,-2.69,state.age)*smooth(24.81,24,state.age);
}
import {valeFog} from './voxel-light.js';
export const atmosphere=`
 uniform vec3 zenith,sky,horizon,haze,ambient,direct,sun,cloudLow,cloudHigh,planetA,planetB,deep,shallows,foam;
 uniform vec3 lightDir,sunDir,orbDir,orbData,eye,arrival,ocean,glint;
 uniform vec3 flyDir,flyData,moonDir,moonData,flyA,flyB;
 uniform float leg,flyPattern,flightTime;
 uniform float sector,passTime,cosmicSeed,port,tunnel;
 const float GREAT_COMET=${greatComet}.;
 uniform vec4 coma,pearl,maw,ashes,solar,boilLight,engineLight;
 uniform vec2 lunar;
 uniform vec4 junction,folio,dynamo,arcade,whale,lanterns,culture,fanous[6];
 uniform vec3 voidInk,veilA,veilB,cold,hot;
 uniform float now,night,space,high,altitude,sea,phase,biome,mirrorPass,mist,stratus;
 #ifdef ON_LAND
   #define biome ON_LAND
 #endif
 #ifdef LAND_SKY
   #define high 0.0
 #endif
 uniform sampler2D grain;
 uniform vec2 stormViewport;
 uniform sampler2D stormMap;
 uniform vec4 squall,thunder,funnel,gale;
 uniform vec4 flux,ping;
 uniform vec3 echoCenter;
 uniform vec4 mill,kilns[4];
 uniform vec4 meridian,brakeLamp,canal,barge;
 uniform vec4 bores,winter,vault,snowBeam,snowTail,keeperLamp;
 uniform vec3 den;
 float underIce(vec3 p){
   float z=-p.z;
   return smoothstep(vault.x-4.,vault.x+3.,z)*(1.-smoothstep(vault.y-3.,vault.y+6.,z))+
          smoothstep(vault.z-4.,vault.z+3.,z)*(1.-smoothstep(vault.w-3.,vault.w+6.,z));
 }
 float underRoof(float z){
   float fz=-z;
   vec2 covered=smoothstep(bores.xz-1.2,bores.xz+.8,vec2(fz))*(1.-smoothstep(bores.yw-.8,bores.yw+1.2,vec2(fz)));
   return covered.x+covered.y;
 }
 float sat(float t){return clamp(t,0.,1.);}
 ${reefWater}
 // The two curbs have different lamps. Their reflected streaks sweep across
 // the roof and the brass trim as the engine passes the sign pylons.
 vec3 cityShine(vec3 p,vec3 n,vec3 e,float gloss,float rim){
   vec3 ref=reflect(-e,n);
   float roof=underRoof(p.z);
   float warm=step(bores.z,-p.z);
   float left=.5+.5*sin(.136*p.z+.8+ref.x*.615);
   float right=.5+.5*cos(.165*p.z-.8+ref.y*.93);
   vec3 cyan=vec3(.02,.694,1.);
   vec3 rose=vec3(1.,.051,.339);
   vec3 orange=vec3(1.,.213,.057);
   vec3 tubes=mix(cyan,orange,warm);
   vec3 neon=mix(cyan,rose,left);
   float bands=abs(fract((p.z-1.6*ref.y-1.27*ref.x)*.188)-.5);
   float top=.58+.42*max(.0,n.y);
   float flick=.5+.5*cos(p.z*(warm>.5?1.285:1.197));
   vec3 billboards=rose*(.14+.38*left)*(.69+.31*ref.y-.51*n.x);
   billboards+=cyan*(.13+.41*right)*(.76+.46*ref.x+.23*n.x);
   vec3 street=mix(billboards,tubes*(.42+.56*flick),roof);
   vec3 bevel=mix(neon,tubes,roof)*smoothstep(.283,.93,rim);
   float hot=pow(sat(.38+.61*abs(ref.x)+.22*ref.y),8.);
   float strip=exp(-bands*24.)*.56+exp(-bands*69.)*.74;
   vec3 sparkle=mix(neon*1.12,vec3(.68,.903,1.),.36)*top*(.52+strip)*hot;
   sparkle+=street*strip*(.23+.61*max(0.,ref.y));
   return street*(.112+.499*gloss+.37*rim)+bevel*(.16+.31*gloss)+sparkle*gloss;
 }

 float sq(float x){return x*x;}
 ${seaLight}
 vec3 gradientSky(vec3 rd){
   float y=sat(rd.y+.035);
   float a=pow(y,.65);
   vec3 col=mix(horizon,sky,smoothstep(0.,.44,a));
   col=mix(col,zenith,smoothstep(.30,.95,a));
   float g=max(0.,dot(rd,sunDir));
   col=mix(col,sun,pow(g,11.)*.4*(1.-space));
   return col;
 }
 // At orbital altitude the pass emerges through a moving cloud front.
 // The same ray samples the same ice fog on either side of the skyline.
 float incomingSnow(){
   return smoothstep(-4.604,-3.795,winter.w)*(1.-smoothstep(-3.554,-2.641,winter.w));
 }
 vec3 cloudFront(vec3 ray){
   float age=winter.w+3.86;
   vec2 sheet=vec2(ray.x+.267*ray.z,ray.y-.119*ray.z);
   sheet=sheet*(.317+.14*age)+vec2(.156+.122*age,.568+.019*age);
   vec4 x=texture2D(grain,sheet);
   vec4 y=texture2D(grain,sheet*2.419+x.ra*.108);
   vec4 z=texture2D(grain,sheet*6.574+x.ar*.191);
   float band=smoothstep(.151,.846,.493*x.r+.179*x.a+.24*y.r+.088*z.g);
   float w=smoothstep(.239,.714,.62*y.r+.38*z.a);
   vec3 ice=mix(vec3(.245,.376,.64),vec3(.674,.811,.952),band);
   vec3 light=mix(vec3(.67,.728,.896),vec3(1.,.903,.973),w);
   return mix(ice,light,.21+.369*band)+.174*max(0.,ray.y+.576);
 }
 ${stratusShader}
 ${moonFromSpace}
 vec3 fogged(vec3 light,vec3 p){
   vec3 vEye=p-cameraPosition;
   float d=length(vEye);
   float amount=1.-exp(-max(0.,d-13.)*(.00128+.0000092*d));
   amount=mix(amount,1.,smoothstep(265.,550.,d));
   vec3 fog=mix(haze,horizon,.23*smoothstep(80.,380.,d));
   amount*=1.-.21*smoothstep(8.,38.,p.y)*(1.-high);
   fog=mix(fog,sun,.36*pow(max(dot(normalize(vEye),sunDir),0.),7.)*(1.-space));
   if(biome==12.&&space<.99){
     float rain=1.-high;
     float blocks=max(0.,d-8.);
     float loss=1.-exp(-blocks*(.0061+.000021*blocks));
     float depth=smoothstep(5.,185.,d);
     vec3 nightFog=mix(haze*.61,haze+.11*sky,depth);
     nightFog+=vec3(.064,.135,.155)*depth*smoothstep(-23.,41.,p.y);
     nightFog+=vec3(.147,.016,.078)*exp(-abs(p.y+9.)*.052)*(.51+.45*sin(.037*p.x-.041*p.z));
     amount=mix(amount,loss,rain);
     fog=mix(fog,nightFog,rain);
   }
   if(biome==13.&&high<.998){
     float g=winter.x;
     vec3 dir=vEye/max(.01,d);
     float fall=max(0.,d-13.);
     float bank=1.-exp(-fall*(.0036+.0058*g+.000047*fall));
     bank=mix(bank,1.,smoothstep(146.,201.,d));
     float veil=smoothstep(.0,.27,dir.y);
     float glare=pow(max(0.,dot(dir,sunDir)),5.);
     vec3 storm=mix(haze,horizon,.32*g+.19*glare);
     storm+=vec3(.043,.034,.021)*glare;
     storm=mix(storm,sky,veil*.3);
     storm=mix(storm,vec3(.078,.421,.732),underIce(p)*.775);
     amount=mix(amount,bank,1.-high);
     fog=mix(fog,storm,1.-high);
   }
   if(biome==14.&&high<.998){
     float gold=pow(sat(dot(vEye/max(d,.001),sunDir)),7.);
     float h=smoothstep(-8.,31.,p.y);
     float deep=1.-exp(-max(0.,d-17.)*(.00219+.0000089*d)*mix(1.355,.832,h));
     float horizonLight=smoothstep(104.,474.,d);
     vec3 damp=mix(haze,horizon,.14+horizonLight*.515);
     damp=mix(damp,cloudHigh,gold*(.189+.276*horizonLight));
     damp+=vec3(.067,.037,.021)*gold;
     float wet=1.-high;
     fog=mix(fog,damp,wet);
     amount=mix(amount,mix(deep,1.,smoothstep(277.,632.,d)),wet);
   }
   ${stationFog}
   ${sewerFog}
   ${worksFog}
   ${dusk}
   ${squallFog}
   ${valeFog}
   ${reefFog}
   ${pianoFog}
   ${rumbleFog}
   ${mawFog}
   ${castleFog}
   ${emberFog}
   ${lunarFog}
   ${junctionFog}
   ${jungleFog}
   ${caveFog}
   ${basinFog}
   ${inkFog}
   ${engineFog}
   ${mountainFog}
   ${arcadeFog}
   ${whaleFog}
   ${nightFog}
   ${dishFog}
   ${canyonFog}
   float layer=1.-exp(-d*mist*.015);
   float down=1.-smoothstep(-12.,170.,p.y);
   float rise=biome==29.||biome==32.||biome==34.||biome==35.||biome==36.||biome==37.||biome==38.||biome==39.||biome==40.||biome==41.?0.:down*smoothstep(50.,143.,altitude);
   amount=mix(amount,1.,sat(layer+rise));
   fog=mix(fog,cloudHigh,.84*max(mist,rise));
   vec3 result=mix(light,fog,amount);
   if(biome==28.&&phase>1010.&&high>.65&&d>40.){
     result=mix(result,lunarApproach(vEye/d),smoothstep(40.,73.,d)*smoothstep(.65,.994,high));
   }
   if(biome==13.&&winter.w< -2.64&&d>23.){
     result=mix(result,cloudFront(vEye/d),incomingSnow()*smoothstep(23.,54.,d));
   }
   if(stratus>0.){
     float veil=biome==34.||biome==35.?smoothstep(29.,48.,d):smoothstep(37.,69.,d);
     #ifdef ROCK
       // The cave mouth wraps right around the coaches. Let it emerge
       // through the descending vapour without covering the nearer train.
       if(biome==32.)veil=1.;
     #endif
     if(veil>0.)result=mix(result,reentryCloud(vEye/max(.01,d)),stratus*veil);
   }
   return result;
 }
`;


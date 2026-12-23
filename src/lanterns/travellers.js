import {v,PI,sin,cos,clamp,smooth,windowed} from '../math.js';
import {heightAt} from './silk.js';
import {Shape} from '../shape.js';
import {gold,cream,honey,lapis,rose,teal,mint,wood,bronze,lamp} from './tile.js';

const skin=0xd8793e,hair=0x27152d,scarf=0xff9e18,coat=0x04a497,lining=0x114484;
const soft=0xffe596;
function seated(){
 const b=new Shape();
 // Slippers tucked under the opposite knee.
 b.orb(v(0,.127),.81,.157,.671,0x8d1841,18,7,.11,true,.66);
 b.cyl(v(0,.861),.559,.865,coat,18,.18,.412);
 b.orb(v(0,.576),.636,.36,.546,lining,16,6,.072);
 b.cyl(v(0,.814),.528,.184,scarf,16,.23,.506);
 b.cyl(v(0,.745),.541,.046,gold,16,.61);
 b.orb(v(0,.823,.533),.134,.138,.043,gold,9,6,.73);
 b.orb(v(0,.823,.569),.073,.083,.047,rose,8,6,.48);
 b.orb(v(0,1.167),.564,.257,.439,teal,16,7,.08);
 b.cyl(v(0,1.385),.22,.245,skin,12,.08);
 for(const s of [-1,1]){
   b.rod(v(s*.324,.482),v(.615*s,.31,.52),.237,lining,10,.21,.205);
   b.orb(v(.609*s,.325,.513),.244,.196,.213,lining,10,7,.12);
   b.rod(v(.618*s,.34,.554),v(-.226*s,.223,.685),.176,lining,10,.12,.133);
   b.orb(v(-.273*s,.202,.74),.262,.125,.157,honey,10,5,.38);
   b.rod(v(-.398*s,.188,.77),v(-.629*s,.315,.811),.108,gold,7,.37,.023);
   b.rod(v(s*.224,1.289,.339),v(0,.951,.51),.035,gold,6,.629,.04);
 }
 b.orb(v(0,1.362),.42,.113,.424,0xf36525,16,7,.2);
 b.orb(v(.026,1.308,.066),.421,.096,.447,gold,18,6,.58);
 b.orb(v(0,1.266,.457),.13,.105,.07,rose,9,5,.3);
 // The left hand holds the ring at the top of a little brass lantern.
 b.rod(v(.416,1.188,.025),v(.76,.976,.262),.217,coat,10,.19,.186);
 b.rod(v(.744,.97,.262),v(.982,1.26,.53),.217,teal,10,.21,.15);
 b.rod(v(.929,1.191,.467),v(1.002,1.28,.55),.174,gold,10,.72,.157);
 b.orb(v(1.014,1.318,.611),.157,.162,.154,skin,10,6,.08);
 return b;
}
function hood(){
 const b=new Shape();
 b.orb(v(0,.04,-.069),.531,.583,.497,hair,18,11);
 b.orb(v(),.482,.509,.463,skin,20,14,.06,true,.9);
 for(const s of [-1,1]){
   b.orb(v(.46*s,-.059,-.005),.089,.112,.077,skin,10,6);
   b.orb(v(.475*s,-.186,.029),.044,.082,.059,gold,8,6,.69);
   b.orb(v(.49*s,-.241,.027),.068,.079,.047,cream,7,5,-.33);
   b.orb(v(s*.296,-.124,.341),.084,.039,.02,0xe7583f,10,5);
   b.rod(v(s*.103,.119,.441),v(s*.279,.164,.356),.037,hair,7,.12,.025);
   b.orb(v(s*.31,.288,.246),.157,.103,.148,hair,10,6);
 }
 b.orb(v(0,-.099,.451),.066,.059,.076,0xe4894b,8,5);
 b.orb(v(0,-.202,.414),.145,.077,.025,0x661934,14,6);
 b.orb(v(0,-.236,.408),.079,.031,.031,0xff6658,9,5);
 b.orb(v(0,-.188,.431),.118,.031,.024,0xffecd4,10,5);
 // Draped cream and saffron cotton, a jewelled clasp and one curled plume.
 b.orb(v(0,.516,-.062),.619,.449,.596,soft,20,12,.13);
 for(let i=0;i<4;i++){
   const a=.141-i*.144;
   b.hoop(v(0,.59+a,-.026),v(i%2?-.226:.2,1,.133),i===0?.462:.514,i===0?.159:.136,i===1?scarf:soft,22,8,.17);
 }
 b.hoop(v(0,.425,-.02),v(.184,1,.137),.617,.029,gold,24,4,.73);
 b.orb(v(-.029,.455,.564),.148,.188,.074,gold,10,6,.58);
 b.orb(v(-.029,.452,.617),.086,.117,.056,mint,10,6,-.39);
 b.rod(v(-.062,.498,.542),v(-.387,1.208,.162),.032,teal,6,.31,.073);
 b.rod(v(-.124,.66,.37),v(-.326,1.169,.178),.162,teal,8,.21,.069);
 b.orb(v(-.343,1.118,.213),.145,.166,.066,mint,12,7,.31);
 b.orb(v(-.333,1.091,.274),.103,.119,.043,lapis,10,6,.31);
 b.orb(v(-.328,1.083,.306),.059,.074,.04,gold,8,5,.68);
 return b;
}
function eyes(){
 const b=new Shape();
 for(const s of [-1,1]){
   b.orb(v(.206*s,0,.426),.073,.103,.042,hair,12,8,.081);
   b.orb(v(.214*s,.033,.464),.021,.023,.011,0xffffe9,8,5,-.63);
 }
 return b;
}
function waveArm(){
 const b=new Shape();
 b.rod(v(),v(-.39,.199,.132),.196,coat,10,.11,.162);
 b.orb(v(-.375,.195,.119),.171,.167,.152,coat,9,6,.06);
 b.rod(v(-.387,.181,.119),v(-.5,.595,.244),.167,teal,10,.06,.184);
 b.rod(v(-.473,.486,.208),v(-.509,.614,.261),.178,gold,10,.58,.167);
 b.orb(v(-.524,.699,.274),.144,.169,.089,skin,12,7);
 for(let j=-1;j<=1;j++){
   b.rod(v(-.531+.081*j,.739,.278),v(-.58+.127*j,.938-.042*j*j,.305),.046,skin,8,.08,.035);
 }
 b.orb(v(-.366,.764,.264),.063,.089,.048,skin,7,4);
 return b;
}

function fox(){
 const b=new Shape(),fur=0xff9f45;
 b.orb(v(0,.36,-.08),.29,.434,.344,fur,12,8,.056);
 b.orb(v(0,.387,.138),.216,.316,.164,cream,12,6);
 b.orb(v(0,.82,.099),.391,.341,.345,fur,16,8,.076);
 b.orb(v(0,.734,.33),.263,.148,.192,cream,14,7);
 b.orb(v(0,.759,.508),.071,.055,.049,hair,8,5,.19);
 for(let s of [-1,1]){
   b.orb(v(.156*s,.119,.145),.112,.124,.185,cream,8,5);
   b.rod(v(s*.209,1.01,.034),v(.433*s,1.49,-.061),.173,fur,8,.05,.017);
   b.tri(v(.126*s,1.076,.177),v(.38*s,1.024,.173),v(.425*s,1.439,.009),0xe76457);
   b.orb(v(.183*s,.867,.39),.063,.084,.043,hair,10,6);
   b.orb(v(.185*s,.892,.424),.023,.022,.016,cream,7,4,-.54);
 }
 b.hoop(v(0,.56),v(0,1),.304,.066,teal,13,5,.28);
 b.orb(v(0,.512,.346),.068,.082,.049,gold,8,5,.65);
 b.rod(v(0,.25,-.25),v(-.286,.25,-.701),.091,fur,10,.04,.164);
 b.rod(v(-.286,.25,-.701),v(-.317,.539,-1.006),.164,cream,9,.045,.035);
 return b;
}

export function guide(company,glints){
 const clothes=company.piece(seated),head=company.piece(hood),arm=company.piece(waveArm);
 const look=company.piece(eyes),pet=company.piece(fox),light=company.piece(lamp);
 return (frame,t,reply,face)=>{
   const torso=company.pose(v(0,.031,-.112),face,1.203,-.136,-.054*cos(t*2.2),frame).clone();
   company.put(clothes,torso);
   const eye=company.land.view.camera.position.clone().applyMatrix4(torso.clone().invert());
   const turn=.154*sin(.78*t)+.56*clamp(Math.atan2(eye.x,eye.z),-.84,.84)-.14*reply;
   const nod=clamp(Math.atan2(eye.y-1.84,Math.hypot(eye.x,eye.z)),-.32,.584);
   const gaze=company.pose(v(0,1.846,.05),turn,1,-nod-.062+.055*sin(t*2.81),.093*sin(t*2)+.165*reply,torso).clone();
   company.put(head,gaze);
   const blink=1-.954*smooth(.978,.996,cos(2.36*t));
   company.stamp(look,gaze,v(),0,v(1,blink,1));
   const wave=Math.max(reply,.686*windowed(-.72,.32,1.45,2.31,t));
   company.stamp(arm,torso,v(-.42,1.169,.013),0,1,.12,1.867*(1-wave)+.1+wave*.38*sin(t*11));
   const ring=company.pose(v(1.027,1.256,.624),0,.706,.118+.16*sin(t*4.2),.184*sin(t*3.18),torso).clone();
   const lantern=company.pose(v(0,-.737),0,1,0,0,ring);
   company.put(light,lantern);
   const p=v().setFromMatrixPosition(lantern);
   glints.add(p,1.74+reply,0xff9117,.65);
   glints.add(p,.408+reply*.54,0xffed87,.93,1.07);
   const y=heightAt(-1.11,1.177,t*5.213);
   company.stamp(pet,frame,v(-1.11,y,1.177),face+.29+.373*sin(t*1.736),1.173,-.14+.056*sin(t*3),.126*cos(t*3));
   return p;
 };
}

// Neighbours bring their own things to market, from a lute and a
// brass telescope to two baskets piled high with fruit.
export function passenger(kind){
 const b=new Shape(),c=[rose,0x563398,0x0e9196,0xca5437][kind%4];
 const face=[0x9f4b30,0xac5337,0xe59052,0x7c3926][kind%4];
 const wrap=kind%2?0xffbc56:0x51d3cd;
 b.orb(v(0,.304),.701,.294,.539,c,11,6);
 b.cyl(v(0,.813),.522,.928,c,11,.15,.38);
 b.cyl(v(0,.68),.489,.161,gold,10,.48);
 b.orb(v(0,1.574),.391,.462,.397,face,12,8);
 b.orb(v(0,1.883,-.126),.507,.394,.484,wrap,14,7,.11);
 b.hoop(v(0,1.888,.029),v(.172,1,.243),.453,.103,kind%2?cream:gold,14,6,.37);
 if(kind===0)b.orb(v(0,1.316,.127),.391,.432,.31,hair,9,6);
 else b.orb(v(-.223,1.56,-.38),.294,.783,.201,wrap,10,7);
 for(const k of [-1,1]){
   b.orb(v(.158*k,1.59,.361),.044,.061,.048,hair,7,5,.19);
   const reach=kind===1?v(.57*k,1.57,.55):v(.54*k,.651,.621);
   b.rod(v(.331*k,1.179,.019),reach,.172,c,8,.092,.141);
   b.orb(reach,.134,.133,.144,face,8,5);
 }
 if(kind===1){
   const a=v(.182,1.619,.442),d=v(.553,1.741,1.493);
   b.rod(a,d,.104,wood,8,.39,.154);
   b.rod(v(.442,1.716,1.187),d,.174,gold,8,.65,.221);
   b.orb(d,.182,.166,.132,mint,8,5,.71);
 }
 if(kind===2){
   b.orb(v(-.106,.763,.628),.618,.394,.242,0xa34527,13,7,.31);
   b.orb(v(-.118,.763,.831),.481,.349,.085,cream,11,7,.23);
   b.rod(v(.141,.749,.755),v(1.123,1.426,.711),.123,wood,7,.276,.075);
   b.orb(v(-.011,.793,.918),.13,.131,.023,bronze,10,5);
 }
 return b;
}

export function cargo(){
 const b=new Shape();
 for(const s of [-1,1]){
   b.cyl(v(s*.63,.41),.287,.847,0xb96d31,10,.09,.46);
   for(let j=0;j<4;j++)b.cyl(v(s*.63,.218+.193*j),.358+.04*j,.075,gold,10,.22);
   for(let j=0;j<6;j++)b.orb(v(s*.63+.217*sin(j*PI/3),.881,.218*cos(j*PI/3)),.147,.163,.147,s>0?honey:rose,7,5);
   b.orb(v(s*.63,1.012),.197,.167,.204,s>0?gold:rose,8,5);
 }
 return b;
}

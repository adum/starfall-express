import {v,sin,cos,PI,TAU,mix,min,clamp,mod,place,turn,axisX,axisY,axisZ,blend,tint} from './math.js';
import {Shape} from './shape.js';
import {piers} from './stock.js';
import {curve} from './astronomy.js';
import {ball,cream,umber,ink,coal,teal,deep,lemon,chalk,gold,bronze,navy,sun,silk,ivory,red,cherry,wine,aqua} from './puppets.js';
const walnut=0x652b23,maple=0xb95a30,panel=0x371d2d,peacock=0x0d5470,velour=0xbd2f43;
const sides=[-1,1];

// The seats face back at an angle so the people can turn to watch the view.
function chair(b,x,z,angle,color,scale=1){
 const seat=new Shape();
 const dark=tint(color,.589);
 seat.block(v(0,.004,0),.786,.126,.672,dark,.232);
 seat.block(v(0,.298,-.319),.812,.599,.146,dark,.203);
 ball(seat,0,.563,-.302,.408,.138,.09,color,.11,11,6);
 ball(seat,0,.422,-.26,.39,.26,.094,color,.126,11,7);
 ball(seat,0,.079,.04,.405,.078,.352,color,.098,11,6);
 for(let k of sides){
   seat.rod(v(k*.39,.034,-.309),v(k*.39,.532,-.309),.024,bronze,6,.66);
   seat.rod(v(k*.39,.051,.212),v(k*.39,.251,.212),.024,gold,7,.55);
   seat.rod(v(k*.39,.243,-.313),v(k*.39,.243,.26),.046,walnut,7,.32);
   ball(seat,k*.386,.536,-.307,.046,.057,.047,gold,.56,7,4);
   ball(seat,k*.172,.466,-.17,.027,.027,.022,sun,.552,6,4);
 }
 curve(seat,u=>v(.387*cos(PI*u),.553+.136*sin(PI*u),-.284),12,.017,sun,.56,5);
 b.add(seat,v(x,2.133,z),scale,angle);
}
export const stools=[
 [[.883,2.313,1.058,2.473],[.898,.201,1.076],[.926,-1.728,1.012],[-.937,-.392,-.13],[-.914,-2.323,-.162]],
 [[.859,2.226,.797],[.941,.156,.843],[.966,-1.834,.935],[-.904,1.332,1.117],[-.968,-.757,-.133],[-.96,-2.64,-.218]]
];
function valance(rig,root,x,z,shade,side){
 // Bell folds are gathered by a brass tie. Each panel has a little slack
 // below the knot, so the fabric can stir as the train banks.
 const c=new Shape();
 let row;
 for(let i=0;i<=8;i++){
   let u=i/8,w=.053+(.137+.106*u)*Math.pow(Math.abs(u-.417),1.29)*1.64;
   let next=[];
   for(let j=0;j<=9;j++){
     let r=j/9;
     let a=v(.046*sin(j*2.432)*(.6+u*.39),1.532*(u-1)-.024*cos(j*1.57)*(1-u),side*(.011+w*r));
     next.push(a);
     if(i&&j)c.quad(row[j-1],row[j],a,next[j-1],i===4?gold:j%3?shade:tint(shade,.658),.189);
   }
   row=next;
 }
 ball(c,.018,-.875,side*.081,.048,.055,.041,gold,.56,6,4);
 const o=rig.part(root,c,x,3.742,z);
 rig.act((t,s,eye,turn)=>{
   o.rotation.set(.019*sin(2.78*t+z)+turn*.082+.038*s.fire,.017*sin(t*.997+z),.02*cos(t*2.41+x+z)+.077*turn);
 });
}
function lantern(rig,root,x,y,z,scale=1){
 let lantern=new Shape();
 lantern.cyl(v(0,-.116),.018,.276,bronze,7,.654);
 lantern.cyl(v(0,-.216),.076,.074,gold,10,.653,.036);
 lantern.cyl(v(0,-.286),.178,.126,0xffab3f,12,-.795,.091);
 lantern.cyl(v(0,-.348),.184,.037,gold,12,.493);
 ball(lantern,0,-.326,0,.141,.136,.141,0xffeb96,-.97,11,6);
 ball(lantern,0,-.46,0,.039,.044,.039,gold,.554,8,5);
 const o=rig.part(root,lantern,x,y,z);
 o.scale.setScalar(scale);
 rig.light(o,v(0,-.381,.043),1.34*scale,0xff922c,.56,.092);
 rig.light(o,v(0,-.398,.064),.736*scale,0xffcb58,.57,.177);
 rig.act((t,s,eye,curve)=>{
   o.rotation.x=.068*sin(t*3.178+z)+s.boost*.103+.116*(s.sec<30?-1:1)*(s.high-s.space);
   o.rotation.z=.116*sin(t*2.76+z*1.274)+clamp(curve,-.2,.2)*.98;
 });
}
function luggage(b,x,y,z,angle,scale,col){
 const casework=new Shape();
 casework.block(v(0,.179),.79,.343,.433,col,.298);
 casework.block(v(0,.273),.804,.038,.446,umber,.19);
 for(let s of sides){
   casework.block(v(s*.222,.189),.071,.358,.453,walnut,.232);
   casework.block(v(s*.222,.222,.231),.091,.091,.024,gold,.71);
   casework.block(v(s*.222,.232,.246),.046,.056,.019,bronze,.615);
 }
 casework.hoop(v(0,.353),axisZ,.091,.019,umber,10,5,.226,0,PI);
 casework.block(v(.067,.16,.225),.114,.139,.01,cream,.17);
 casework.block(v(.067,.172,.234),.092,.041,.01,teal,.32);
 b.add(casework,v(x,y,z),scale,angle);
}
function flowers(b,x,y,z){
 b.cyl(v(x,y+.112,z),.097,.224,peacock,10,.452,.147);
 b.cyl(v(x,y+.223,z),.152,.051,sun,10,.52);
 b.cyl(v(x,y+.248,z),.132,.027,walnut,10,.375);
 for(let j=0;j<9;j++){
   let turn=j*2.457,h=.351+.217*cos(j*.614)**2,s=sin(turn),c=cos(turn),q=v(x+.168*s,y+h,z+.168*c);
   let stem=v(x+.055*s,y+.226,z+.055*c);
   b.rod(stem,q,.016,0x367550,5,.21);
   b.rod(place(stem,0,.048,0),place(q,s*.086,-.051,c*.088),.052,j%2?0x137568:0x689f3b,6,.097,.006);
   if(j%2)ball(b,q.x,q.y,q.z,.062,.07,.064,j===1?cherry:lemon,-.31,7,4);
 }
}


function sideTable(rig,b,root,x,z,plant=false){
 b.cyl(v(x,2.289,z),.051,.33,bronze,9,.541);
 b.cyl(v(x,2.44,z),.311,.064,maple,14,.284);
 b.cyl(v(x,2.459,z),.322,.029,gold,14,.523);
 b.cyl(v(x,2.481,z),.281,.022,walnut,14,.442);
 if(plant){
   flowers(b,x,2.497,z);
 }else{
   b.cyl(v(x,2.549,z),.142,.099,bronze,10,.567,.045);
   b.cyl(v(x,2.731,z),.028,.371,gold,7,.62);
   b.cyl(v(x,2.962,z),.21,.264,0xffae39,12,-.94,.116);
   b.cyl(v(x,2.836,z),.217,.027,gold,12,.637);
   b.cyl(v(x,3.099,z),.117,.027,sun,12,.61);
   ball(b,x,3.124,z,.046,.052,.047,gold,.5,7,5);
   rig.light(root,v(x,2.955,z),1.34,0xff8b27,.697,.065);
   rig.light(root,v(x+.067,2.906,z+.061),.671,0xffb532,.51,.127);
 }
}
function paneling(b,z,direction){
 // Inlaid compartment door with a frosted arch.
 const w=new Shape();
 w.block(v(0,2.987),2.856,1.644,.06,walnut,.32);
 w.block(v(0,2.964,.053),1.222,1.668,.064,maple,.32);
 w.block(v(0,3.014,.11),1.111,1.608,.042,panel,.31);
 w.block(v(0,3.311,.143),.848,.683,.019,0xfd963e,-.425);
 w.block(v(0,3.315,.167),.054,.711,.031,bronze,.56);
 w.block(v(0,3.227,.167),.864,.036,.031,bronze,.46);
 for(const k of sides){
   w.block(v(.542*k,2.952,.103),.043,1.641,.077,gold,.461);
   w.block(v(.928*k,2.956,.072),.447,1.406,.064,bronze,.42);
   w.block(v(.928*k,2.972,.108),.398,1.347,.027,panel,.247);
 }
 ball(w,.423,2.794,.122,.063,.065,.081,gold,.71,7,5);
 b.add(w,v(0,0,z),1,direction*PI);
}
export function furnish(rig,root,i){
 const b=new Shape(),velvet=i?peacock:velour;
 const deck=i?1.692:2.144;
 for(let j=0;j<11;j++){
   if(i&&j>=4&&j<=6)continue;
   b.block(v((j-5)*.264,2.129,0),.261,.012,8.724,j%2?walnut:0x55232a,.197);
 }
 b.block(v(0,deck,0),i?.816:1.074,.025,8.523,i?0x791d32:navy,.022);
 for(let k of sides){
   b.block(v(k*(i?.321:.476),deck+.014,0),.021,.015,8.523,lemon,.146);
   if(i){
     b.block(v(k*.421,1.907,0),.065,.451,8.526,walnut,.196);
     b.block(v(k*.421,2.117,0),.081,.049,8.526,bronze,.419);
     b.block(v(0,1.892,k*4.183),.819,.477,.137,walnut,.124);
     for(let j=0;j<3;j++)b.block(v(0,1.774+j*.121,k*(3.734+j*.171)),.805,.147,.177,maple,.123);
   }
   b.block(v(k*1.351,3.777,0),.248,.031,8.131,walnut,.317);
   for(let j=0;j<4;j++){
     const a=piers[j],d=piers[j+1];
     let fabric=i?0x9b213a:0x9b1c32;
     for(const s of sides)valance(rig,root,k*1.421,s>0?a+.037:d-.037,fabric,s);
     b.block(v(k*1.495,2.175,(a+d)/2),.111,.06,d-a,walnut,.353);
     b.block(v(k*1.465,3.694,(a+d)/2),.055,.093,d-a,0xffba52,-.815);
   }
   for(let z of i?[-.6,1.853]:[.711,1.919]){
     b.rod(v(k*1.31,3.794,z),v(0,4.241,z),.036,bronze,7,.539);
   }
 }
 paneling(b,-4.37,0);
 if(i)paneling(b,4.37,1);
 for(let [j,[x,z,a]] of stools[i].entries())chair(b,x,z,a,j%2===1?velvet:peacock,.976);
 const light=(x,z,base=4.206,scale=1)=>lantern(rig,root,x,base,z,scale);
 if(i===0){
   // Baggage alcove and the narrow passage onto the observation deck.
   b.block(v(-.919,2.83,1.926),.963,1.362,.094,walnut,.313);
   b.block(v(-.94,2.902,1.985),.869,1.114,.042,panel,.144);
   b.block(v(-.919,3.561,1.926),1.044,.118,.129,bronze,.453);
   b.block(v(-.408,2.91,1.951),.074,1.528,.096,brass,.572);
   b.block(v(-.94,2.192,2.334),.87,.078,.642,bronze,.37);
   luggage(b,-.925,2.232,2.421,-.242,.948,maple);
   luggage(b,-.963,2.573,2.39,.062,.777,teal);
   sideTable(rig,b,root,-1.072,1.011);
   sideTable(rig,b,root,.977,1.354,true);
   sideTable(rig,b,root,1.063,-3.281);
   light(-.657,1.927,4.099,.887);
   light(.012,.709,4.248,1.02);
   light(.093,-1.929,3.838,.836);
   luggage(b,-.95,2.146,-3.529,.44,.916,0x77572c);
   luggage(b,-.91,2.472,-3.562,.26,.848,cherry);
 }else{
   sideTable(rig,b,root,1.015,3.494);
   sideTable(rig,b,root,.971,-3.479,true);
   sideTable(rig,b,root,-1.068,2.966,true);
   light(.698,1.884,4.113,.803);
   light(-.044,-.604,4.224);
   light(.127,-3.389,3.946,.917);
   luggage(b,-.942,2.159,-3.612,.182,1.031,0xa53029);
 }
 rig.bind(root,b);
}
const brass=0xcc8338;


import {v,PI,TAU,cos,sin,place,lerp,blend} from '../math.js';
import {Shape,Company} from '../shape.js';
import {street} from './line.js';
import {minaret} from './city.js';
import {plaster,teal,lapis,honey,gold,rose,cream,pearl,ink,wood,clay,bronze,dome,lamp,jewel,windowLight} from './tile.js';

const textiles=[0xca1742,0x147f7c,0x6e2998,0xed651e,0x22479c];
const brass=0xd98931;
const lights=[0xff9216,0xffca48,0xef403d,0x35d7bc];

// The timber latticework of the projecting upper rooms looks right down
// onto the stalls. Each room has its own hanging rugs and shutters.
function facade(style){
 const b=new Shape(),c=[0xc3835c,0xbf6053,0xe6a574,0x945363][style];
 const h=style===2?17.664:14.642;
 b.block(v(0,h*.5),14.832,h,8.93,c,plaster);
 b.block(v(0,h-.33),15.41,.934,9.1,lapis,.29);
 b.block(v(0,h+.121),15.65,.204,9.52,cream,.3);
 for(let j=-1;j<2;j++){
   windowLight(b,(x,y,z)=>v(4.531*j+x,y+.282,4.485+z),3.44,4.68,j?ink:honey,2);
   if(style===2)windowLight(b,(x,y,z)=>v(4.531*j+x,y+12.238,4.485+z),1.732,3.76,honey,1);
 }
 b.block(v(0,6.934,4.92),14.14,.644,1.197,wood);
 b.block(v(0,7.289,4.99),14.828,.192,1.284,gold,.51);
 for(let j=-2;j<=2;j++){
   const x=2.537*j;
   const z=style===1&&j%2?5.87:5.3;
   b.block(v(x,9.343,z-.591),2.506,4.097,1.279,wood);
   b.block(v(x,9.481,z+.061),2.136,3.272,.064,j%3===0?0xe58326:0xc74c21,-.788);
   for(let i=-2;i<=2;i++)b.block(v(x+i*.391,9.52,z+.117),.081,3.462,.114,wood);
   for(let i=-2;i<=2;i++)b.block(v(x,9.496+i*.574,z+.134),2.304,.117,.137,bronze);
   b.block(v(x,11.468,z-.116),2.721,.203,1.225,gold,.32);
   b.block(v(x,7.703,z+.12),2.56,.366,.482,teal,.23);
   if(!(j%2))continue;
   // Fringed rugs falling over the sill.
   const a=textiles[(j+2+style)%5],p=(u,y,k)=>v(x+u,6.673+y,z+.426+k);
   b.quad(p(-1,-1.452,0),p(1,-1.452,0),p(1,1.293,0),p(-1,1.293,0),a,.161);
   jewel(b,p,.794,gold,lapis,-.13);
   for(const e of [-1,1]){
     b.block(p(e*.891,-.05,.012),.127,2.7,.044,cream);
     b.block(p(0,1.088*e,.012),1.958,.11,.042,gold);
   }
   for(let i=-7;i<=7;i++)b.block(p(i*.13,-1.564,0),.052,.241,.043,cream);
 }
 if(style===0||style===3)dome(b,h+.26,4.421,4.393,style?teal:0xde7244,1,false);
 else for(let i=-3;i<=3;i++)b.block(v(i*2.093,h+.731,3.96),1.393,1.341,1.063,pearl);
 return b;
}

function stall(k){
 const b=new Shape(),a=textiles[k],edge=blend(a,gold,.41);
 for(let s of [-1,1]){
   b.cyl(v(4.652*s,2.383,2.71),.133,4.89,wood,8,.143);
   b.cyl(v(4.652*s,4.754,2.71),.21,.292,gold,8,.48);
   b.orb(v(4.652*s,5.014,2.71),.191,.206,.191,brass,8,5,.57);
   b.rod(v(4.652*s,4.772,2.71),v(4.652*s,6.01,-3.247),.11,wood,6);
 }
 b.rod(v(-5.14,4.628,3.089),v(5.14,4.628,3.089),.152,wood);
 for(let j=0;j<13;j++){
   const hue=j%2?cream:a;
   const x=(j-6)*.801;
   const point=(s,k)=>{
     const d=k/6;
     return v(x+s*.401,6.136-1.573*d-.531*sin(PI*d),-3.89+7.091*d);
   };
   for(let i=0;i<6;i++)b.quad(point(-1,i),point(-1,i+1),point(1,i+1),point(1,i),hue,.103);
   b.quad(point(-1,6),point(1,6),v(x+.402,4.098,3.262),v(x-.402,4.098,3.262),hue);
   b.tri(v(x-.401,4.105,3.261),v(x+.401,4.105,3.261),v(x,3.759,3.249),hue);
   b.orb(v(x,3.722,3.249),.079,.127,.079,gold,5,4,-.35);
 }
 b.block(v(0,1.161,2),8.431,.221,1.481,wood);
 b.block(v(0,.537,2),8.194,1.091,1.29,a);
 b.block(v(0,1.029,2),8.548,.104,1.59,gold,.571);
 for(let i=-5;i<=5;i++){
   const x=.727*i;
   b.quad(v(x,.909,2.666),v(x+.352,.547,2.666),v(x,.182,2.666),v(x-.352,.547,2.666),i%2?edge:cream,.22);
 }
 return b;
}

function merchantGoods(n){
 const b=new Shape();
 if(n===0){
   // Dyed bolts of cloth and upright rolls.
   for(let i=0;i<7;i++){
     const c=textiles[i%5],p=v((i%3-1)*.836,.176+.36*Math.floor(i/3));
     b.block(p,.851,.316,1.4,c);
     b.block(place(p,0,.023,.04),.867,.082,1.371,cream);
   }
 }else if(n===1){
   for(let j=-1;j<=1;j++){
     const x=j*.838;
     b.cyl(v(x,.108),.352,.218,brass,10,.62,.428);
     b.cyl(v(x,.463),.405,.536,j<0?honey:j?0xb91d28:gold,11,.128,.012);
   }
 }else if(n===2){
   for(let j=-1;j<=1;j++){
     const x=j*.856;
     b.cyl(v(x,.114),.292,.231,bronze,8,.63,.411);
     b.cyl(v(x,.249),.429,.08,gold,9,.68);
     for(let i=0;i<7;i++)b.orb(v(x+.264*cos(i*TAU/7),.319,.264*sin(i*TAU/7)),.14,.161,.14,j>0?honey:j?0xdb324a:0x97b62d,7,4,.21);
     b.orb(v(x,.447),.236,.198,.236,j>0?gold:j?rose:0x96b244,8,5);
   }
 }else{
   for(let j=-1;j<=1;j++){
     const x=.817*j,c=j?brass:teal;
     b.orb(v(x,.418),.37,.457,.372,c,10,7,.55);
     b.cyl(v(x,.906),.174,.402,c,9,.43,.127);
     b.cyl(v(x,1.092),.206,.071,gold,9,.61);
     b.hoop(v(x+.247,.786),v(0,0,1),.184,.039,gold,11,4);
     b.cyl(v(x,.338),.379,.073,gold,10,.59);
   }
 }
 return b;
}

function local(k){
 const b=new Shape(),coat=textiles[k],scarf=k%2?0xf1bd69:0x2f9390;
 const face=[0xb0593d,0xc66b41,0x8c3e2e,0xe4844e,0x864029][k];
 b.cyl(v(0,.688),.383,1.129,coat,9,.184,.293);
 b.cyl(v(0,.811),.379,.144,gold,9,.51,.329);
 b.orb(v(0,1.269),.406,.303,.33,coat,10,6);
 b.orb(v(0,1.704),.303,.387,.303,face,11,7);
 b.orb(v(0,1.912,-.065),.423,.33,.401,scarf,12,6);
 b.hoop(v(0,1.924,.015),v(.177,1,.188),.381,.068,k%2?rose:cream,12,4);
 if(k%2)b.orb(v(0,1.477,.137),.261,.269,.207,ink,9,6);
 else b.orb(v(-.119,1.579,-.246),.348,.566,.164,scarf,8,5);
 for(const s of [-1,1]){
   b.orb(v(s*.139,1.722,.275),.043,.059,.037,ink,6,4);
   b.orb(v(s*.226,.126,.061),.146,.121,.271,wood,8,5);
 }
 b.rod(v(.282,1.249),v(.503,.88,.198),.144,coat,7,.157,.132);
 b.orb(v(.499,.873,.216),.122,.141,.125,face,7,4);
 return b;
}
function arm(){
 const b=new Shape();
 b.rod(v(),v(-.173,.254),.143,cream,6,.24,.092);
 b.rod(v(-.173,.254),v(-.224,.492,.043),.108,gold,6,.364,.089);
 b.orb(v(-.242,.576,.052),.11,.148,.109,0xb46032,7,4);
 return b;
}

function hang(land,k,p,r){
 const g=land.model('street lantern'+k,()=>lamp(lights[k],false));
 g.userData.ranges={shadow:[0,0],mirror:[0,85]};
 land.props.put(g,p,r);
}

function string(land,lamps,s,span,shoulder,drop){
 const road=street(land.route,s),wire=new Shape();
 const point=u=>road.at(u*span,road.h+shoulder-drop*(1-u*u),u*3.75);
 for(const side of [-1,1]){
   const top=point(side);
   wire.rod(place(top,0,-9,0),place(top,0,.39,0),.129,wood,7,.28,.093);
   wire.orb(place(top,0,.39,0),.211,.276,.211,gold,7,5,.52);
 }
 const n=16;
 for(let i=-n;i<n;i++){
   const a=point(i/n),d=point((i+1)/n);
   wire.rod(a,d,.044,wood,4,.23,.042,true,false);
   const p=place(a,0,-(i%2?.663:1.203),0);
   const k=(i+n)%4,r=i%2?.446:.739;
   wire.rod(a,p,.029,gold,4,.39,.029,true,false);
   hang(land,k,p,r);
   if(i%2===0)lamps.push({p,s,color:lights[k],power:i===0?1.71:0,r:3.14});
   if(i%2){
     const end=place(lerp(a,d,.5),0,-.834,0);
     wire.tri(place(a,.18,-.05,0),place(d,-.18,-.05,0),end,textiles[(i+n)%5],.18);
   }
 }
 wire.mesh(land.view.surface,land.ground);
}

export function* market(land,lamps){
 const {route,rand}=land;
 const company=new Company(land);
 const residents=textiles.map((_,i)=>company.piece(()=>local(i),100));
 const sleeve=company.piece(arm,100),people=[];
 const count=6;
 for(const side of [-1,1]){
   const terrace=new Shape();
   for(let j=0;j<count;j++){
     const s=88+j*14.2+(side>0?2:0);
     const {at,h,yaw}=street(route,s);
     const height=h-1.33;
     const width=side<0?6.384:11.86;
     const turn=yaw-side*PI*.5;
     // The balcony is set well back on the camera side of the canal.
     const x=width+4.64,kind=rand.int(0,4),style=(j+side+3)%4;
     terrace.block(at(side*(width+10),height-6.18),20,12.336,16.99,clay,.127,yaw);
     terrace.block(at(side*(width+9.92),height-.52),20.32,1.042,16.9,pearl,.21,yaw);
     terrace.block(at(side*(width+9.92),height-.691),20.431,.24,16.94,teal,.33,yaw);
     land.put('facade'+style,()=>facade(style),at((x+7.492)*side,height),1,turn);
     land.put('awning'+kind,()=>stall(kind),at(side*x,height),1,turn);
     for(let u=-1;u<=1;u++){
       const ware=(kind+u+1)%4;
       const goods=land.model('merchandise'+ware,()=>merchantGoods(ware));
       // The quay hides everything on the counter from the water.
       goods.userData.cull=[0,86];
       goods.userData.ranges={mirror:[0,0],shadow:[0,44]};
       land.props.put(goods,at(side*(x-2.01),height+1.271,u*2.751),1,turn);
     }
     for(let i=-1;i<=1;i++){
       const p=at(side*(x-2.38),height+3.392,4.359*i),color=i?0:1;
       hang(land,color,p,.718);
       lamps.push({p,s:s+i*4.359,power:i?0:2.4,r:3.199});
     }
     for(let i=0;i<6;i++){
       const merchant=i<2,walking=i>=4;
       const p=at(side*(x-(merchant?1:walking?4.104:3.556)),height,rand(-4.83,4.83));
       people.push({p,walking,s,angle:turn+(merchant?0:walking?(i%2?PI*.5:-PI*.5):PI)+rand(-.28,.28),
         size:rand(.847,1.168),type:rand.int(0,4),phase:rand(0,TAU)});
     }
     yield;
   }
   terrace.mesh(land.view.surface,land.ground);
   for(const s of [103,158]){
     const {at,h}=street(route,s);
     minaret(land,at(side*27,h+4),rand(.89,1.237),s===103?1:0);
   }
 }
 for(const s of [94,118,143]){
   string(land,lamps,s,21,18.86,s===118?6.31:4.416);
   yield;
 }
 company.callbacks.push(({age,s,wave})=>{
   for(const person of people){
     const {p,walking,s:local,angle,size,type,phase}=person;
     if(local<s-26||local>s+97)continue;
     const n=phase+age;
     const stride=walking?2.051*sin(n*.697):0;
     const a=angle+(walking&&cos(n*.697)<0?PI:0)+.206*sin(n*1.369);
     const center=place(p,stride*sin(angle),walking?.061*(1+sin(n*8)):0,stride*cos(angle));
     const frame=company.pose(center,a,size,0,.059*sin(n*3.48)).clone();
     company.put(residents[type],frame);
     const hello=type===0||type===2||wave<2;
     company.stamp(sleeve,frame,v(-.303,1.22,.143),0,1,.267,hello?.426+.41*sin(n*9):2.18+.484*sin(n*4.56));
   }
 });
 land.updaters.push(state=>company.update(state));
}

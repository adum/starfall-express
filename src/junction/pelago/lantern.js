import {v,PI,sin,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,lathe,tube,arc,steps,terrace,roundRect,tile,pose,join} from '../form.js';
import {emblem} from '../symbols.js';
import {letters} from '../type.js';
import {ceramic,marine,ocean,ink,copper,gold,honey,lemon,coral,aqua,ice,turquoise} from '../kit.js';

const blue=0x076bbd,teal=0x02aebf;
export const hook=v(0,14.881,9.537);

// A telescoping antenna, crossed by the copper feed to the lamp.
export function stalk(b){
 const c=arc(v(0,11.38,4.51),v(0,17.961,4.573),v(0,18.862,9.341),hook);
 tube(b,steps(27,c),t=>.437-.217*t,marine,.497,11);
 for(let j=0;j<4;j++){
   const t=.119+.202*j;
   b.rod(c(t-.021),c(t+.021),.471-.207*t,gold,10,.763);
 }
 tube(b,steps(23,t=>place(c(t),.385-.238*t,0,0)),.106,turquoise,-.896,6);
 tube(b,steps(23,t=>place(c(t),-.385+.238*t,0,0)),.106,gold,.56,6);
 lathe(b,v(0,11.11,4.51),[
   [-.77,1.33],[.81,1.15,ocean],[1.039,1.052,gold],[1.16,.587,marine],[1.49,.517,aqua,-.761]
 ],20);
 b.rod(place(hook,-.483,0,0),place(hook,.483,0,0),.391,gold,12,.679);
}
export function light(){
 const b=new Shape();
 lathe(b,v(),[
   [-1.19,1.006],[-.936,1.171,gold],[-.801,1.174,marine],[-.724,.862,copper],
   [-.446,.327,gold],[-.068,.243,ocean]
 ],20);
 b.orb(v(0,-1.921),1.101,1.121,1.101,0xff9429,20,12,-.817);
 b.orb(v(0,-1.945,.106),.991,.987,1.107,honey,18,12,-.963);
 b.orb(v(0,-1.97,.385),.862,.899,.931,lemon,18,10,-.861);
 for(const side of both){
   tube(b,steps(13,t=>v(side*(.871+.307*sin(t*PI)),-1.064-t*1.878,0)),.108,copper,.577,7);
 }
 b.cyl(v(0,-2.924),.813,.213,gold,16,.723,.973);
 b.cyl(v(0,-3.055),.447,.188,marine,14,.476,.819);
 b.orb(v(0,-3.228),.244,.293,.244,ice,9,5,-.773);
 return b;
}

export const shoulder=j=>v(j*5.338,6.486,.37);
export function flipper(j){
 const b=new Shape();
 const lead=arc(v(),v(4.139*j,2.741,.893),v(6.183*j,1.709,-2.716),v(5.795*j,1.862,-7.179));
 const tail=arc(v(.313*j,-1.117,-1.784),v(2.104*j,-.902,-5.767),
   v(5.106*j,.349,-4.515),lead(1));
 for(let i=0;i<5;i++){
   const path=t=>{
     const u=i/4;
     return lead(t).lerp(tail(t),u).add(v(.371*j*sin(u*PI)*sin(PI*t),0,0));
   };
   const prev=t=>{
     const u=(i+1)/4;
     return lead(t).lerp(tail(t),u).add(v(.371*j*sin(u*PI)*sin(PI*t),0,0));
   };
   if(i<4)b.band(steps(21,path),steps(21,prev),[teal,blue,blue,ocean][i],.584,false);
   const r=i===0?.294:i===4?.174:.07;
   tube(b,steps(21,path),t=>.049+r*(1-.826*t),i===0?turquoise:i===4?gold:aqua,i===4?.57:-.513,7,true);
 }
 b.orb(v(.482*j,-.118,-1.376),.934,1.186,1.498,ocean,14,8,.617);
 return b;
}

// The whale is mounted above a shallow articulated chassis. A cutaway
// pilot house sits between the end of the fairing and the first aquarium.
function cradle(b){
 const p=v(0,0,-.372);
 terrace(b,p,7.971,17.89,3.727,[
   [1.126,1.45,ink],[1.372,.719,marine],[1.473,.22,gold],[1.66,.094,ceramic],
   [1.851,0,ocean],[2.365,0,blue],[2.581,.046,turquoise,-.838],[2.731,.259,marine],
   [2.822,.584,gold],[3.12,1.318,marine]
 ],9);
 for(const j of both){
   const yaw=j*PI*.5;
   tile(b,v(j*4.138,2.037,-1.447),9.161,1.361,.661,.571,marine,.612,yaw,5);
   tile(b,v(j*4.273,2.083,-1.484),8.813,1.011,.266,.387,blue,.554,yaw);
   tile(b,v(j*4.382,2.141,-2.171),6.139,.719,.248,.264,ink,.63,yaw);
   tile(b,v(j*4.422,2.166,-2.178),5.621,.138,.164,.062,ice,-.939,yaw);
   for(let i=0;i<3;i++){
     const p=v(j*4.423,2.079,1.367+.511*i);
     b.rod(p,place(p,j*.051,0,0),.183,i===1?honey:aqua,9,-.743);
   }
   b.rod(v(j*1.774,1.996,6.537),v(j*1.774,1.996,8.794),.43,ocean,12,.647,.682);
   b.rod(v(j*1.774,1.996,8.729),v(j*1.774,1.996,9.247),.691,copper,14,.643,.817);
   b.rod(v(j*1.774,1.996,9.247),v(j*1.774,1.996,9.351),.724,gold,14,.549,.674);
   b.rod(v(j*1.774,1.996,9.351),v(j*1.774,1.996,9.484),.559,ink,14,.638,.476);
   b.orb(v(j*1.774,1.996,9.506),.407,.413,.186,lemon,12,7,-.917);
 }
 tile(b,v(0,1.977,9.023),3.146,1.511,1.361,.627,marine,.587);
 letters(b,(x,y)=>v(x,y+1.974,9.116),'01',.947,ice);
}

// Small throttle and a six-armed pilot in the glass deck.
function pilot(b,p){
 const coralRed=0xe74641;
 b.cyl(place(p,0,-.991,0),.726,.574,marine,11,.42,.571);
 b.orb(p,.784,.899,.746,coral,14,9,.391);
 for(const side of both){
   const eye=place(p,.277*side,.115,.654);
   b.orb(eye,.214,.308,.131,marine,9,6,.548);
   b.orb(place(eye,-.054,.072,.122),.073,.097,.071,ice,7,4,-.91);
   for(let j=0;j<3;j++){
     const root=place(p,.451*side,-.5,-.237+j*.172),tip=place(p,(.624+.159*j)*side,j===2?.297:-.77,1.029-.711*j);
     tube(b,steps(6,arc(root,place(root,.423*side,-.392,0),place(tip,.458*side,-.22,0),tip)),t=>.163-.071*t,j===0?coralRed:coral,.41,6,true);
   }
 }
 b.cyl(place(p,0,.864,0),.691,.415,marine,12,.564,.816);
 b.cyl(place(p,0,.737,0),.721,.13,gold,12,.634);
 b.orb(place(p,0,.667,.375),.711,.097,.658,ocean,12,5,.642);
 b.hoop(place(p,0,-.727,1.086),v(0,.7,.71),.641,.096,gold,14,5,.682);
}

export function windshield(){
 const b=new Shape();
 let row;
 for(const [h,w,d] of [[6.013,7.949,5.696],[7.852,8.172,5.857],[8.915,7.907,5.702]]){
   const next=roundRect(0,0,w,d,2.167,7).map(([x,z])=>v(x,h,-6.376-z));
   if(row)b.band(row,next,0x229bbd,.152);
   row=next;
 }
 return b;
}
export function tender(){
 const b=new Shape();
 cradle(b);
 const p=v(0,0,-6.376);
 terrace(b,p,8.311,5.904,2.241,[
   [1.941,.791,ocean],[2.859,.05,marine],[3.138,0,gold],[3.514,.168,ceramic],
   [5.307,.317,blue],[5.712,.023,ocean],[5.896,.046,aqua,-.769],[6.069,.174,marine]
 ]);
 terrace(b,p,8.861,6.517,2.33,[
   [8.778,.513,marine],[9.031,.147,gold],[9.434,.073,ceramic],
   [9.714,.421,blue],[9.861,1.323,marine],[9.989,1.541,ice,-.67]
 ]);
 for(const j of both){
   const post=place(p,3.671*j,5.993,-1.584);
   b.rod(post,place(post,0,3.279,0),.228,ceramic,9,.511,.298);
   b.rod(place(post,-1.11*j,0,-.751),place(post,-1.11*j,3.279,-.751),.195,gold,9,.511,.214);
   const at=place(p,3.823*j,4.317,-.181);
   b.rod(at,place(at,.172*j,0,0),.977,gold,16,.577,.901);
   b.rod(place(at,.161*j,0,0),place(at,.248*j,0,0),.837,marine,16,.63);
   const mark=new Shape();
   emblem(mark,'tide',v(),.667);
   join(b,mark,pose(place(at,.277*j,0,0),j*PI*.5));
   const crew=new Shape();
   pilot(crew,v());
   join(b,crew,pose(place(p,j*2.766,7.238,-.427),j*1.364));
 }
 return b;
}

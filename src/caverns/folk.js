import {T,v,axisX,axisY,axisZ,dir,place,turn,lerp,tint,TAU,sin,cos,sqrt,max,mix,abs,mod,windowed} from '../math.js';
import {Shape} from '../shape.js';
import {lathe,site,iron,brass,wick} from './kit.js';
import {bell} from './caps.js';

const ivory=0xf6d092,bark=0xab724e,velvet=0x231337,braid=0xffbc53;
const kinds=[
 // cap, gills, jacket, skirt, tips, width, rise
 [0xee4b2b,0xffbf6d,0x268f85,0x165262,0xe1ffe5,2.045,1.529],
 [0xff9323,0xffe789,0x974a32,0x412843,0x7cfff2,1.836,1.964],
 [0x944bd7,0xff98da,0x932753,0x321446,0xffcf77,1.979,2.54],
 [0x3588b9,0x8dfff4,0x62519c,0x351755,0xc0fffe,1.726,1.614]
];

function head(i){
 const [color,lit,,,,w,h]=kinds[i];
 const b=new Shape();
 lathe(b,v(),[
   [-.684,.511,bark],[-.493,.743,ivory],[-.12,.905,ivory],[.53,.924,0xffe2a9],
   [.836,.739,lit],[1.217,.49,tint(lit,.7)]
 ],19,.031,.936);
 // A velvety hollow under the cap, bright whisker dots at its corners.
 b.orb(v(0,.079,.633),.829,.584,.403,velvet,18,10,.08);
 for(const side of [-1,1]){
   b.orb(v(side*.842,.011,.376),.168,.268,.153,ivory,8,6);
   for(let j=0;j<3;j++){
     const x=side*(.464+j*.074),z=.946-j*.03;
     b.orb(v(x,-.079-j*.037,z),.042,.049,.038,lit,5,3,-.75);
   }
   // Silken cords hang from the rolled edge, threaded with luminous dew.
   const a=v(side*w*.875,.706,.23);
   const d=place(a,side*.062,-(i===2?1.661:.714),.138);
   b.rod(a,d,.037,i===2?braid:ivory,5,.27,.021);
   b.orb(d,.132,.228,.126,lit,9,6,-.93);
   if(i===1){
     const p=v(.362*side,.168,.981);
     b.hoop(p,axisZ,.304,.093,iron,14,5,.42);
     b.hoop(place(p,0,0,.077),axisZ,.279,.056,brass,16,5,.69);
     b.rod(place(p,side*.321,.026,.003),v(side*.86,.278,.399),.088,iron,7,.38);
   }else if(i===2){
     b.hoop(v(side*.923,-.155,.388),axisZ,.232,.046,brass,13,4,.64);
     b.orb(v(side*.915,-.495,.383),.097,.185,.094,wick,7,5,-.75);
   }
 }
 bell(b,v(0,1.177,0),w,h,color,lit,i,2,[-.071,.059,.007,.118][i]);
 if(i===1){
   // Headlamp inside a cage of bent metal.
   b.orb(v(0,1.867,1.397),.49,.492,.293,iron,14,7,.55);
   b.hoop(v(0,1.872,1.61),axisZ,.369,.092,brass,16,6,.73);
   b.orb(v(0,1.872,1.636),.311,.32,.173,0xbafff2,13,6,-.971);
 }else if(i===2){
   const top=3.703;
   b.cyl(v(0,top-.068),.192,.392,brass,11,.54,.13);
   b.hoop(v(0,top+.503),axisZ,.418,.064,brass,22,6,.648);
   b.orb(v(0,top+.502),.154,.249,.15,wick,10,6,-.936);
   for(let j=-3;j<=3;j++){
     const x=j*.393;
     const y=2.824-abs(j)*.286;
     b.rod(v(x*.911,y-.476,.426),v(x*1.4,y+.499,.355),.058,brass,6,.481);
     b.orb(v(x*1.4,y+.533,.355),.129,.224,.129,wick,8,5,-.856);
   }
 }else if(i===0){
   // Little paired shoots break through older caps.
   for(let j=0;j<2;j++){
     const x=-.91-j*.32,y=2.318-j*.195;
     b.rod(v(x+.191,y-.162),v(x-.088,y+.57),.121,ivory,8,.104,.073);
     b.orb(v(x-.088,y+.532),.204,.239,.216,j?lit:0xf86832,10,6,-.429);
   }
 }
 return b;
}

function smock(i){
 const [,lit,coat,skirt]=kinds[i];
 const b=new Shape();
 const prayer=i===2||i===3;
 lathe(b,v(),[
   [.473,prayer?1.148:.84,skirt,.1],[.66,prayer?1.128:.899,coat,.13],
   [1.21,.875,skirt,.18],[1.472,.786,coat,.21],[1.911,.73,coat,.21],
   [2.237,.891,coat],[2.495,.448,lit,-.18],[2.68,.425,bark]
 ],16,.066,.844);
 b.hoop(v(0,1.338,0),axisY,.799,.098,0x50253a,16,5,.22);
 b.block(v(0,1.364,.804),.401,.26,.117,brass,.52);
 for(let j=0;j<17;j++){
   const a=j*TAU/17,k=prayer?1.131:.884;
   const under=(x,y,r)=>v(x*cos(a)+r*sin(a),y,-x*sin(a)+r*cos(a));
   const p=under(0,.54,k),t=under(0,1.225,.852);
   b.tri(p,under(.158,.93,(k+.866)*.491),t,j%2?coat:tint(coat,.681));
   if(prayer)b.orb(p,.043,.12,.043,lit,6,4,-.539);
 }
 if(i===1){
   b.block(v(0,1.878,.724),1.163,.754,.131,0x6e3020,.23);
   b.block(v(0,1.764,.829),.73,.221,.132,0xb47744);
   for(let j=-1;j<=1;j++)b.rod(v(j*.226,1.762,.84),v(j*.288,2.056,.857),.06,j?iron:brass,6,.53);
 }
 // Pleated collar, lapels and the little three-seed insignia.
 for(let j=0;j<16;j++){
   const a=j*TAU/16;
   const p=turn(v(.846,2.316),a);
   b.orb(p,.197,.126,.185,i===2?brass:ivory,7,4,-.12);
 }
 for(const k of [-1,1]){
   const w=prayer?.388:.134;
   b.bar(v(k*.691,2.353,.48),v(k*.183,1.381,.811),w,.088,prayer?0xf79b32:0xd59e64,.228,axisZ);
   b.orb(v(.164*k,1.957,.897),.067,.112,.066,lit,6,5,-.945);
 }
 b.orb(v(0,2.083,.911),.106,.144,.103,lit,8,6,-.893);
 return b;
}

function hands(){
 const b=new Shape();
 b.orb(v(),.215,.196,.232,ivory,9,6,.311);
 for(let i=0;i<3;i++){
   const x=(i-1)*.14;
   b.orb(v(x,.02,.193),.089,.123,.121,0xffe2ab,7,4,.25);
 }
 return b;
}
function stalk(c,r,w){
 const b=new Shape();
 b.rod(v(),axisZ,r,c,8,.314,w,true);
 b.rod(v(0,0,.787),v(0,0,.916),w*1.253,braid,8,.52,w*1.171);
 return b;
}
function eye(c){
 const b=new Shape();
 b.orb(v(),.125,.193,.067,c,9,7,-.836);
 b.orb(v(-.037,.087,.056),.058,.058,.037,0xfffdeb,6,5,-1);
 return b;
}
function shoe(){
 const b=new Shape();
 b.orb(v(0,.236,.066),.366,.251,.471,0x492439,10,6,.29);
 b.orb(v(0,.21,.274),.391,.211,.393,0x955235,12,6,.372);
 b.rod(v(0,.192,0),v(0,.967,0),.202,0x936038,8,.3,.164);
 return b;
}

export function* troupe(land){
 const cast=land.cast;
 const boots=cast.piece(shoe(),96);
 const palm=cast.piece(hands(),192);
 const twig=cast.piece(stalk(ivory,.154,.116),192);
 const lips=new Shape();
 lips.orb(v(),.127,.133,.048,0xff925c,8,6,-.682);
 const mouth=cast.piece(lips,48,false);
 const wardrobe=[];
 for(let i=0;i<kinds.length;i++){
   const [,,coat,,c]=kinds[i];
   const body=cast.piece(smock(i),28);
   const face=cast.piece(head(i),28);
   const sleeve=cast.piece(stalk(coat,.267,.164),112);
   const pupil=cast.piece(eye(c),56);
   wardrobe.push({body,face,sleeve,pupil});
   yield;
 }

 // Aim each of the four palms at its prop. A two-segment stalk bends
 // outwards at the elbow so that grips follow a wheel, staff or pitcher.
 const arm=(frame,a,d,k,sleeve,size)=>{
   const elbow=lerp(a,d,.494);
   const reach=a.distanceTo(d);
   const bend=sqrt(max(.009,(.837*size)**2-.25*reach*reach));
   const axis=dir(a,d),offset=v(.933*k,-.727,-.44);
   offset.addScaledVector(axis,-offset.dot(axis)).normalize();
   elbow.addScaledVector(offset,bend);
   cast.span(sleeve,frame,a,elbow,size);
   cast.span(twig,frame,elbow,d,size);
   cast.stamp(palm,frame,d,0,size);
 };
 land.inhabitant=(s,x,y,style,angle,scale,act,grounded=true)=>{
   const {p,yaw}=site(land,s,x,y,angle);
   const {body,face,sleeve,pupil}=wardrobe[style];
   if(grounded)land.shade(p,yaw,1.687*scale,1.355*scale);
   const phase=s*.472+x*.729;
   const node=new T.Object3D();
   land.atmos.add(node);
   const contact={node,radius:2.03*scale};
   const base=new T.Matrix4(),torso=new T.Matrix4(),skull=new T.Matrix4();
   const q=v();
   const player={p,yaw,s};
   cast.callbacks.push(state=>{
     const t=state.age,delta=player.s-state.s;
     if(delta< -34||delta>136)return;
     const wave=state.wave-.00291*abs(delta);
     const greet=windowed(.027,.341,1.219,1.887,wave);
     const bob=sin(t*2.71+phase);
     const a={
       t,greet,base,lower:0,tilt:.034*bob,lean:.046,
       look:.155*sin(t*.947+phase),nod:.047*bob-.071-.18*greet,
       sing:0,show:1,
       left:v(-1.087,1.552,.713),right:v(1.087,1.551,.713),
       extraL:v(-.71,1.248,.802),extraR:v(.71,1.247,.802)
     };
     base.copy(cast.pose(player.p,player.yaw,scale));
     act(a,state);
     if(!a.show)return;
     // Keep working with both main hands while a smaller hand waves.
     if(greet>0){
       a.extraR.lerp(v(1.62+.314*sin(wave*17),2.431+.116*cos(wave*12),.882),greet);
       a.look=mix(a.look,-angle*.71,greet);
     }
     const rise=.044*bob-a.lower+.099*greet;
     const h=v(0,1.174+rise,0);
     torso.copy(cast.pose(h,0,1,a.lean,a.tilt,base)).multiply(shift);
     cast.put(body,torso);
     skull.copy(cast.pose(v(0,2.94+.024*bob,0),a.look,1,a.nod,-a.tilt*.38,torso));
     cast.put(face,skull);
     const blink=1-.956*windowed(0,.059,.1,.179,mod(t+.34*phase,2.94));
     const size=v(1+.116*greet,blink*(1+.14*greet),1);
     for(const k of [-1,1]){
       cast.stamp(pupil,skull,v(k*.346,.151,1.03),0,size);
       cast.stamp(boots,base,v(.434*k,.04,0),.136*k);
     }
     cast.stamp(mouth,skull,v(0,-.181,1.029),0,v(1,.24+.792*a.sing,1));
     q.setFromMatrixPosition(skull);
     if(delta<94){
       node.position.copy(q);
       land.targets.push(contact);
     }
     for(const k of [-1,1]){
       const shoulder=(x,y,z)=>v(k*x,y-1.174,z).applyAxisAngle(axisZ,a.tilt).applyAxisAngle(axisX,a.lean).add(h);
       arm(base,shoulder(.719,2.218,.02),k<0?a.left:a.right,k,sleeve,1);
       arm(base,shoulder(.724,1.68,.042),k<0?a.extraL:a.extraR,k,sleeve,.723);
     }
   });
   return player;
 };
}
const shift=new T.Matrix4().makeTranslation(0,-1.174,0);

import {v,place,sin,cos,PI,TAU,clamp,blend,tint,rng} from './math.js';
import {Shape} from './shape.js';
import {outcrop} from './reef-garden.js';

// Gorgonians grow in broad, shallow fans across the current. Each fork
// turns into the gap between its neighbours. A trail of tiny polyps on
// the youngest branches catches the light from the surface.
function fan(kind,distant){
 const b=new Shape(),r=rng(2278+kind*46);
 const [base,middle,tip]=[
   [0x981447,0xff385e,0xffc495],[0x962455,0xf86319,0xffdd57],
   [0x461d82,0xcb56fa,0xffbcfb],[0x0c4f83,0x00d3ca,0xfff3b0]
 ][kind];
 function limb(p,a,w,h,d,depth){
   let prev=p;
   const twist=r(-.26,.26),shade=blend(base,middle,clamp(1-depth*.184));
   const width=w*r(.72,.83);
   for(let step=1;step<=2;step++){
     const phi=a+twist*step;
     const q=place(prev,.5*h*sin(phi),.5*h*cos(phi),d*h);
     const c=depth>1?shade:blend(middle,tip,step*.23-.19*depth);
     if(distant){
       // Keep exactly the same branches in silhouette. Each ribbon
       // replaces two pentagonal tubes once the fan is far enough away.
       if(step===2){
         const X=w*cos(phi),Y=-w*sin(phi);
         b.quad(place(p,X,Y,0),place(p,-X,-Y,0),place(q,-X,-Y,0),place(q,X,Y,0),c,-.21,null,depth?c:tip);
       }
     }else b.rod(prev,q,w,c,depth>1?5:3,depth>1?.16:-.33,width,true,false);
     prev=q;
   }
   if(!depth){
     if(!distant)b.rod(prev,place(prev,0,.018,0),.014,tip,4,-.64,.003,false,false);
     return;
   }
   const reach=r(.66,.89);
   const split=r(.32,.63);
   limb(prev,a*.76-split,width,h*reach,d*.81+r(-.086,.086),depth-1);
   limb(prev,a*.76+split,width,h*r(.63,.89),d*.81+r(-.086,.086),depth-1);
   if(depth===2&&r()<.49)limb(prev,a*.63,.56*w,h*.86,-d,0);
 }
 b.rod(v(0,-.25),v(0,.134),.119,base,7,.19,.082);
 for(let i=-3;i<=3;i++){
   const a=i*.496+r(-.083,.083);
   const p=v(.057*i,.067-.017*Math.abs(i),r(-.09,.09));
   b.rod(v(0,-.091),p,.076,base,6,.14,.052,true,false);
   limb(p,a,r(.037,.058),r(.226,.331),r(-.126,.14),4);
 }
 return b;
}

// The stack has a shaded underside and a thin fluorescent rim. Its broad
// shelves form gardens at several heights above the sand.
function table(kind){
 const b=new Shape(),r=rng(724+kind),n=26;
 const [low,c,edge]=[[0x602558,0xfd5e54,0xffbd6c],[0x343073,0x8863f5,0xfc92ec],[0x134c57,0x25c8a5,0xa6ffcf]][kind];
 for(let j=0;j<5;j++){
   const a=j*2.4;
   const p=v(cos(a)*.392,.186+.134*j,sin(a)*.391),w=r(.436,.656);
   b.rod(v(.26*p.x,-.14,.26*p.z),p,.113,low,8,.21,.061);
   let last;
   for(const [width,height,ink] of [[.051,-.12,low],[.57,-.066,low],[1,.066,c],[.988,.096,edge],[.94,.094,edge],[.67,.062,c],[.44,.027,c],[.12,.018,low]]){
     const row=[];
     for(let i=0;i<n;i++){
       const phi=i*TAU/n;
       const ridge=.18*sin(3*phi+j)+.078*sin(7*phi+j)+.053*sin(13*phi+j);
       const x=width*w*(1+ridge);
       row.push(place(p,x*cos(phi),height+width*(.051*sin(4*phi+j)+.039*sin(7*phi)),x*sin(phi)));
     }
     if(last){
       for(let i=0;i<n;i++){
         const k=(i+1)%n;
         b.quad(last[i],last[k],row[k],row[i],i%3===1?tint(ink,.83):ink,ink===edge?-.46:.18);
       }
     }
     last=row;
   }
   b.cap(last,c,.19);
 }
 return b;
}

export function* grove(land,bed,g){
 const r=rng(19622),{route}=land;
 function put(key,build,p,scale,a,tilt,near=0,far=157){
   const geo=land.model(key,build);
   geo.userData.ranges={eye:[near,far],shadow:[0,near?0:41],bake:[1,157]};
   land.props.put(geo,p,scale,a,tilt);
 }
 const seaFan=(p,h,c,a,b=0)=>{
   put('gorgonia'+c,()=>fan(c,false),p,h,a,b,0,69);
   put('distantFan'+c,()=>fan(c,true),p,h,a,b,69,178);
 };
 const plates=(p,h,c)=>put('shelf'+c,()=>table(c),p,h,r(-PI,PI),r(-.21,.21));
 // Choose areas where a canopy can grow without crossing the right of
 // way or the whales' migration path. Keep the view into the den open.
 const groves=[
   [-44,-26,11],[-23,27,16],[-1,-23,17],[20,24,13],[37,-26,9],[45,38,18],
   [66,-33,7],[85,36,11],[111,-26,16],[117,28,19],[144,-33,17],[141,25,15],
   [171,28,10],[189,-37,13],[184,46,16],[216,38,14],[247,-62,22],
   [246,49,12],[255,23,8],[280,-59,13],[301,29,16],[312,-57,20],[332,31,15],
   [363,-31,18],[356,26,11],[381,39,18],[387,-48,22],[412,-38,13],
   [420,33,14],[449,-33,13],[459,39,10],[491,-39,19],[509,34,21]
 ];
 for(const [s,x,h] of groves){
   const home=route.at(s),p=place(home,x,0,0);
   p.y=bed(p.x,p.z);
   const w=.71*h,draw=land.model('atoll',()=>outcrop(6));
   land.props.put(draw,p,v(w,h,w*.91),r(0,TAU));
   const k=Math.sign(x),kind=r.int(0,2),shade=r.int(0,3);
   for(let j=0;j<3;j++){
     const q=place(p,-k*(.41+.17*j)*w,h*(.8-j*.214),r(-2.6,2.6));
     plates(q,h*(.364+.061*j),j%2?kind:(kind+1)%3);
   }
   seaFan(place(p,0,h*.84,0),h*.93,shade,-k*.61,r(-.25,.25));
   seaFan(place(p,-k*.564*w,h*.67,2.11),h*.53,(shade+1)%4,-k*1.05,.29*k);
   for(let j=0;j<6;j++){
     const q=place(p,r(-.43,.43)*w,h*.88,r(-.39,.39)*w);
     if(j===1)g.kelp(q,h*1.035);
     else g.coral(q,h*r(.12,.36));
   }
   yield;
 }
 // Corals growing on the old natural bridge.
 const at=route.frame(133).xyz;
 for(let k of [-1,1]){
   for(let i=0;i<4;i++){
     const q=at((23.67-i*3.06)*k,2.6+4.98*i,-3.75);
     seaFan(q,7+i,(i+(k>0?0:1))%4,-k*.47,k*(1.23-i*.229));
     plates(q,5.24,i%3);
   }
 }
 for(const [s,side,h,c] of [[-21,-1,6,0],[2,1,5,3],[18,-1,7,2],[29,-1,4,1],[82,-1,5,0],[108,1,6,2],
   [125,-1,6,3],[147,1,5,1],[156,-1,5,0],[174,1,7,2],[190,-1,5,1],[208,1,6,0],[237,1,6,2],
   [268,-1,5,0],[296,1,7,2],[312,-1,4,3],[344,-1,7,0],[385,1,6,1],[397,-1,8,0],[441,-1,7,2]]){
   const p=route.frame(s).xyz(side*(side>0?17.42:12.83));
   p.y=bed(p.x,p.z);
   g.rock(p,3.51,3.08,3.26);
   seaFan(place(p,0,2.58,0),h,c,-side*.672);
 }
}

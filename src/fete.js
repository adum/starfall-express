import {T,v,TAU,sin,cos,place,lerp,rng,max,abs,ceil,floor,windowed,smooth} from './math.js';
import {Shape} from './shape.js';
import {skinTones} from './puppets.js';
import {quay,sea,ink,gold,red,brass,lemon,pearl,blue,banner} from './bellavia.js';

// Individual pieces of the crowd share the same draw, including their
// waving arms and hand flags, in every shadow, mirror and main pass.
export function players(land,shape,n,root=land.ground){
 const part=new T.InstancedMesh(shape.geometry(),land.view.surface,n);
 part.userData.mobile=true;part.frustumCulled=false;
 part.instanceMatrix.setUsage(T.DynamicDrawUsage);
 root.add(part);
 return part;
}
function local(i,arm){
 const b=new Shape(),skin=skinTones[(i*3+2)%7],shirt=banner[i],coat=i%3===2?sea:i%2===0?pearl:blue;
 const hair=[0x4a2524,0x74331a,0xf79c2c,0x271526,0xf0c08b,0x48273b][i];
 const ball=(x,y,z,r,c,w=1,h=1)=>b.orb(v(x,y,z),r*w,r*h,r,c,7,4,-.136);
 if(arm){
   b.rod(v(),v(-.138,.338,0),.12,shirt,7,-.094,.096);
   b.rod(v(-.138,.292,0),v(-.187,.629,.128),.086,skin,6,-.09,.069);
   ball(-.184,.667,.131,.113,skin);
   if(i%2===0){
     b.rod(v(-.191,.528,.118),v(-.296,1.468,.136),.027,brass,5);
     b.tri(v(-.29,1.458,.138),v(-.938,1.29,.215),v(-.257,1.066,.127),banner[5-i],-.223);
     b.tri(v(-.264,1.053,.13),v(-.922,.967,.167),v(-.234,.866,.139),gold,-.26);
   }
   return b;
 }
 b.cyl(v(0,.877),.365,.597,shirt,9,-.166,.258);
 b.cyl(v(0,1.147),.27,.168,pearl,8,-.151,.229);
 b.cyl(v(0,.643),.36,.151,coat,9,-.13,.379);
 b.rod(v(.229,1.01,.021),v(.358,.674,.086),.112,shirt,6,0,.088);
 ball(.364,.651,.077,.114,skin);
 if(i%2)b.cyl(v(0,.489),.418,.378,coat,9,-.087,.31);
 for(let k of [-1,1]){
   b.cyl(v(.148*k,.342),.129,.603,i%2?skin:coat,6);
   ball(.144*k,.106,.09,.186,ink,.792,.545);
 }
 b.orb(v(0,1.482),.368,.384,.364,skin,11,6,-.181);
 ball(0,1.593,-.082,.357,hair,1.053,.97);
 for(let k of [-1,1]){
   ball(.344*k,1.456,0,.081,skin);
   ball(.149*k,1.47,.322,.046,0x231325,1,1.33);
   ball(.181*k,1.73,.153,.146,hair);
   b.rod(v(.079*k,1.325,.349),v(0,1.288,.332),.023,0x862422,5);
 }
 const hat=i%3===2?pearl:i%3===1?gold:shirt;
 b.cyl(v(0,1.743),i%3===1?.511:.42,.065,hat,13,-.152);
 b.cyl(v(0,1.858),.339,.196,hat,11,-.128,.263);
 b.cyl(v(0,1.835),.338,.082,i%3===1?red:coat,11,-.084);
 if(i%3===2)ball(0,2.006,0,.119,red);
 return b;
}
export function* market(land){
 const r=rng(542+land.seed),root=new T.Group(),layers=[],pose=new T.Object3D(),arm=new T.Matrix4(),offset=new T.Matrix4().makeTranslation(-.226,1.054,.041);
 root.userData.mobile=true;
 land.ground.add(root);
 for(let i=0;i<6;i++){
   let folks=[];
   for(let [s,x,y,k] of land.crowd){
     let a=quay(land.route,s);
     const p=a.point(x);p.y=y;
     let idx=abs(floor(s*3.768)+(k===1?3:0))%6;
     if(i!==idx)continue;
     folks.push({p,yaw:a.yaw-k*1.224,scale:r(.843,1.354),s,key:r(0,TAU)});
   }
   if(!folks.length)continue;
   let body=players(land,local(i,false),folks.length,root),hand=players(land,local(i,true),folks.length,root);
   layers.push({body,hand,folks});yield;
 }
 land.updaters.push(({s,age,wave})=>{
   root.visible=s> -46&&s<217;
   if(!root.visible)return;
   let hello=windowed(.069,.331,1.447,2.08,wave);
   for(let {body,hand,folks} of layers){
     let index=0;
     for(let {p,yaw,scale,s:mark,key} of folks){
       let gap=mark-s;
       if(gap< -33||gap>123)continue;
       const phase=key+age*(8.341+.78*cos(key));
       const excitement=windowed(-23,-2,39,72,gap);
       const jump=max(0,sin(phase*.77))**2*excitement;
       pose.position.copy(p);pose.position.y+=jump*(.127+.294*hello);
       pose.rotation.set(-.105,yaw+.087*cos(phase*.421),.078*sin(phase*.513),'YXZ');
       pose.scale.setScalar(scale);pose.updateMatrix();
       body.setMatrixAt(index,pose.matrix);
       arm.makeRotationZ(.464+.241*hello+(.356+.409*excitement)*sin(phase));
       arm.premultiply(offset).premultiply(pose.matrix);
       hand.setMatrixAt(index++,arm);
     }
     for(let m of [body,hand]){m.count=index;m.visible=index>0;m.instanceMatrix.needsUpdate=true}
   }
 });
}
// The halyard hangs on a shallow curve. Every loose end has its own
// phase, with a travelling gust in the direction of the harbour mouth.
function rig(land,cables,start,end){
 const b=new Shape(),sail=new Shape(),points=[];
 let m=0;
 for(let [A,B,sag,size] of cables){
   const line=t=>place(lerp(A,B,t),0,-sag*4*t*(1-t),0);
   let n=max(2,floor(A.distanceTo(B)/(1.412*size)));
   let last=A;
   for(let j=0;j<=n;j++){
     const p=line(j/n);
     if(j)b.rod(last,p,.032*size,ink,4,.16,.032*size,false,false);
     last=p;
     if(j===0||j===n)continue;
     const a=line((j-.409)/n),c=line((j+.409)/n),idx=(m*5+(m>>2))%6;
     const d=place(p,.13*size,-1.328*size,.216*size);
     let l=lerp(a,d,.436),r=lerp(c,d,.436);
     sail.quad(a,c,r,l,banner[idx],-.273);
     sail.tri(l,r,d,banner[idx],-.302);
     if(j%4===0)b.orb(p,.093*size,.171*size,.096*size,lemon,5,3,-.781);
     points.push({d,l,r,k:7*m++,phase:d.x*.487-d.z*.574,size});
   }
 }
 const group=new T.Group();
 b.mesh(land.view.surface,group);
 const cloth=sail.mesh(land.view.surface,group);
 cloth.userData.mobile=true;
 const verts=cloth.geometry.attributes.position;
 verts.setUsage(T.DynamicDrawUsage);
 land.ground.add(group);
 land.updaters.push(({age,s})=>{
   group.visible=s>=start&&s<end;
   if(!group.visible)return;
   for(let {d,l,r,k,phase,size} of points){
     let a=phase+age*5.69,y=cos(a*.736);
     let wind=size*(.27+.266*sin(a)+.163*y);
     let tip=size*(.39+.468*sin(a-1.196)+.156*y);
     verts.setXYZ(k+2,r.x+.124*wind,r.y+wind*.21,r.z-wind*.27);
     verts.setXYZ(k+3,l.x+.11*wind,l.y+wind*.17,l.z-wind*.24);
     verts.setXYZ(k+4,l.x+.11*wind,l.y+wind*.17,l.z-wind*.24);
     verts.setXYZ(k+5,r.x+.124*wind,r.y+wind*.21,r.z-wind*.27);
     verts.setXYZ(k+6,d.x+.48*tip,d.y+.32*tip,d.z-.694*tip);
   }
   verts.needsUpdate=true;
 });
}
export function* fete(land){
 const {route}=land;
 let L=v(-46.4,16.435,-33.1);
 const street=(s,k,y)=>{let p=quay(route,s).point(k);p.y=y;return p};
 let hooks=[[L,v(-26.227,3.197,-6.26),4.492,1.12],
            [L,v(-67.38,12.395,-97),8.793,1.637],
            [v(-62.56,10.99,-84.361),v(-32.228,9.681,-88.448),4.809,1.164]];
 let posts=new Shape();
 let tie=(a,b)=>{posts.rod(a,b,.116,ink,7,.33,.068);posts.orb(b,.229,.231,.221,gold,8,5,.543)};
 tie(v(-26.227,-6.397,-6.26),hooks[0][1]);
 rig(land,hooks,-182,115);yield;
 const streetCables=[];
 for(let [s,s2,y,h,d] of [[89,98,14.78,15.21,2.136],[122,125,14.51,15.922,1.994],[142,150,15.137,16.908,2.653],[155,161,15.832,14.981,2.229],[169,176,14.693,16.02,2.208]]){
   let a=street(s,-7.194,y),c=street(s2,14.334,h);
   tie(street(s,-7.194,-.65),a);tie(street(s2,14.334,-.65),c);
   streetCables.push([a,c,d,.976]);
 }
 rig(land,streetCables,-67,202);
 posts.mesh(land.view.surface,land.ground);
 yield;
 // Flags in the spandrels, below the guard rail and clear of the train.
 for(let base of [0,96,288,360]){
   let spans=[];
   for(let s=base;s<base+(base===0?96:72);s+=24){
     for(let k of [-1,1]){
       const point=(a,h)=>quay(route,a).point(k*2.462,h);
       for(let n=0;n<2;n++){
         spans.push([point(s+n*12,-.386),point(s+(n+1)*12,-.386),1.027,.671]);
       }
     }
   }
   rig(land,spans,base-143,base+126);
   yield;
 }
}
export function confetti(land){
 const r=rng(5137),bits=[],pose=new T.Object3D(),sets=[];
 for(let mark of [96,121,148,171]){
   let a=quay(land.route,mark);
   for(let i=0;i<(land.view.tile?64:157);i++){
     let k=r.sign(),fly=r(1.66,2.87),bias=r();
     bits.push({x:k<0?-6.875:14.357,y:r(0,1.4),a,fly,at:mark/18-3.019+r(-.271,.202),
       h:r(5.688,12.411),spin:r(4.662,10.944),z:r(-9,16),side:-k*r(4.492,20.319),start:bias*TAU,w:r(.097,.204),col:r.int(0,2)});
   }
 }
 for(let j=0;j<3;j++){
   const b=new Shape();
   b.quad(v(-.41,-.794,0),v(.41,-.794,0),v(.41,.794,0),v(-.41,.794,0),[0xffba19,0xf82c46,0x39e6dc][j],-.542);
   sets.push(players(land,b,Math.ceil(bits.length/2),land.atmos));
 }
 land.updaters.push(({age})=>{
   const n=[0,0,0];
   if(age>1.81&&age<10)for(let {a,x,y,z,at,fly,h,start,side,spin,w,col} of bits){
     let t=(age-at)/fly;
     if(t<=0||t>=1)continue;
     const bend=sin(t*spin+start);
     pose.position.copy(a.p).addScaledVector(a.r,x+t*side+.66*bend);
     pose.position.x+=a.r.z*(t*z-.86*bend);
     pose.position.z-=a.r.x*(t*z-.86*bend);
     pose.position.y+=y+h*4.03*t*(1-t)+.267*bend;
     pose.rotation.set(spin*age,start+4*bend,start+t*7.1);pose.scale.setScalar(w*smooth(1,.78,t));pose.updateMatrix();
     sets[col].setMatrixAt(n[col]++,pose.matrix);
   }
   for(let i=0;i<3;i++){
     let m=sets[i];m.visible=n[i]>0;m.count=n[i];m.instanceMatrix.needsUpdate=true;
   }
 });
}

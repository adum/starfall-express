import {T,v,place,lerp,sin,windowed,smooth} from './math.js';
import {Shape} from './shape.js';
import {blade,swath} from './drifts.js';
const red=0xde301d,dark=0x173152,scarlet=0xfc4e28,gold=0xffbf47,steel=0x7aadc8;
const edge=blade-31.456;
function wing(k){
 const b=new Shape();
 // Each mouldboard curls away from the running edge and flares at the top.
 const lip=(x,t,z=0)=>v(k*(x+.135*t*x/swath),.036+(1.958+.895*x/swath)*t,
   x*.833+(.49+.16*x)*sin(2.81*t)+.27*t+z);
 const run=[0,.068,.214,.374,.515,.644,.804,.899,.957,1];
 for(let i=1;i<run.length;i++){
   let a=run[i-1],c=run[i];
   for(let j=0;j<4;j++){
     const l=j*swath*.25,h=l+swath*.25;
     b.quad(lip(l,a),lip(h,a),lip(h,c),lip(l,c),i===1?steel:i===9?gold:i===8?dark:scarlet,.426);
     b.quad(lip(l,a,.115),lip(h,a,.115),lip(h,c,.115),lip(l,c,.115),i===1?dark:i===9?gold:i===8?dark:red,.362);
     if(i===8)b.quad(lip(l+.08,a,.127),lip(l+.39,a,.127),lip(l+.693,c,.127),lip(l+.392,c,.127),0xffe7aa,-.32);
   }
   for(let x of [0,.83,1.66,2.49,swath]){
     b.bar(lip(x,a,.14),lip(x,c,.14),.094,.133,x===swath?gold:dark,.631);
   }
 }
 b.bar(lip(0,1),lip(swath,1),.172,.145,gold,.61);
 b.bar(lip(0,.067),lip(swath,.067),.18,.117,steel,.71);
 // Ridged hydraulic rams brace the back of each blade.
 for(let h of [.17,.68]){
   const root=v(k*.212,.654+h*.83,2.18),tip=lip(2.437,h,.192);
   b.rod(root,tip,.076,steel,7,.55);
   b.rod(root,lerp(root,tip,.563),.147,dark,8,.47);
   b.rod(lerp(root,tip,.523),lerp(root,tip,.617),.167,gold,8,.72);
   b.orb(tip,.173,.161,.17,gold,7,4,.6);
 }
 const p=lip(swath-.107,1,.053);
 for(let i=0;i<4;i++)b.cyl(place(p,0,.09+.15*i,0),.07,.16,i%2?dark:gold,7,.457);
 b.cyl(place(p,0,.687,0),.186,.147,dark,10,.47);
 b.cyl(place(p,0,.86,0),.155,.256,0xffad28,10,-.91,.127);
 b.cyl(place(p,0,1.014,0),.149,.058,gold,10,.4);
 return [b,place(p,0,.862,.096)];
}
export function snowPlow(land){
 const root=new T.Group();
 root.userData.mobile=true;
 land.ground.add(root);
 const b=new Shape();
 b.block(v(0,1.145,-6.259),.494,.449,2.263,dark,.48);
 b.cyl(v(0,1.096,-7.361),.167,1.84,dark,12,.462);
 for(let y of [.226,.81,1.394,1.923])b.cyl(v(0,y,-7.362),.204,.173,gold,12,.61);
 b.mesh(land.view.surface,root);
 const arms=[-1,1].map(k=>{
   const [form,lamp]=wing(k);
   const plate=form.mesh(land.view.surface,root);
   plate.position.z=-edge;
   return {plate,lamp,k};
 });
 let open=0,flash=0;
 land.plowLights=lights=>{
   if(open<.06)return;
   for(const {plate,lamp,k} of arms){
     let p=plate.localToWorld(lamp.clone());
     lights.add(p,3.154,3.154,0xff6006,open*(.564+.283*k*flash),.233);
     lights.add(p,1.412,1.412,0xffa039,open*(.744+.306*k*flash),.384);
   }
 };
 return (stock,state)=>{
   let nose=state.s+blade;
   open=windowed(-148,-60,437,503,nose);
   root.visible=open>0;
   if(!root.visible)return;
   flash=sin(state.t*7.94);
   const car=stock.groups[3];
   root.position.copy(car.position);root.quaternion.copy(car.quaternion);
   const slide=1-smooth(0,.58,open);
   root.position.add(v(0,.124*slide,2.847*slide).applyQuaternion(root.quaternion));
   root.scale.y=1-.59*slide;
   for(const {plate,k} of arms)plate.rotation.y=-k*.559*(1-smooth(.32,1,open));
 };
}

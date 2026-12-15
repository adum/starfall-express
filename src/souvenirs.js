import {v,sin,cos,lerp,place,mix,axisZ,TAU,PI,clamp,smooth,mod} from './math.js';
import {Shape} from './shape.js';
import {ball,link,teal,deep,lemon,cream,cherry,navy,silk,sun,gold,bronze} from './puppets.js';

// A star from the luggage tag, hung on a chain. Its weight trails the motion
// of the hand. The tabby tracks the pendant and swipes at it with one paw.
export function charm(rig,root){
 const star=new Shape(),line=new Shape();
 const p=(j,z=0)=>v((j%2?.081:.18)*sin(j*PI*.2),(j%2?.081:.18)*cos(j*PI*.2),z);
 for(let i=0;i<10;i++){
   const a=p(i),b=p(i+1);
   star.tri(a,b,v(0,0,.064),i%2?lemon:0xffe784,i%2?.641:-.621);
   star.tri(a,b,v(0,0,-.048),i%2?gold:lemon,.561);
   star.rod(a,b,.008,sun,5,-.528);
 }
 ball(star,0,0,.056,.047,.047,.035,0x22cddb,.698,10,6);
 star.hoop(v(0,.179,0),axisZ,.041,.009,gold,8,4,.541);
 line.rod(v(),v(0,1),.009,bronze,5,.676);
 const toy=rig.part(root,star),cord=rig.part(root,line);
 const glow=rig.light(toy,v(0,.003,.08),.977,0xff9727,0,.32);
 return (t,raised)=>{
   let cycle=t*4.081,reach=smooth(.045,.816,raised);
   const at=v(.194+.071*cos(cycle+.866),3.107+.043*sin(t*2.69),4.243);
   const grasp=lerp(v(.068,2.015,4.213),at,raised);
   const phi=.246*cos(cycle)+.1+.087*sin(t*1.83);
   const end=place(grasp,.489*sin(phi),-.489*cos(phi),.089+.051*cos(t*4.1));
   toy.position.copy(end);toy.rotation.set(-.129+.175*sin(t*2.81),.215+.534*cos(t*3.261),phi+.139*sin(t*4.011),'YXZ');
   glow.alpha=.46*raised;
   link(cord,grasp,v(0,.197).applyQuaternion(toy.quaternion).add(end));
   return {reach,grasp,end};
 };
}

// A triptych with an illustrated route on the outside and a brass binding
// at both folds. The handholds are transformed with the two outer leaves.
export function chart(rig,root){
 const book=rig.pivot(root);
 const leaves=[];
 const span=.347,h=.482;
 for(let j=-1;j<=1;j++){
   const b=new Shape();
   b.block(v(),span,.48,.025,0xffe7ac,.197);
   b.block(v(0,.011,.018),span-.032,h-.076,.015,j?0x155282:0x113a68,.11);
   for(let i=0;i<19;i++){
     const x=.131*sin(i*6.851+.42*j),y=.184*cos(i*4.162-.291*j);
     if(x*x+y*y>.013)ball(b,x,y,.028,.008,.009,.006,sun,-.83,5,3);
   }
   const edge=(k)=>v(k*span*.5,.061*cos(4.929*(j+k*.5)),.034);
   for(let k of [-1,1]){
     b.rod(v(k*.156,-.14,.033),v(k*.156,.171,.033),.005,gold,5,.5);
     b.bar(v(),edge(k),.011,.01,cream,.295,axisZ);
     b.rod(v(k*.162,-.241,0),v(k*.162,.241,0),.008,bronze,5,.361);
     // Lines on the passenger's side of the paper.
     for(let m=0;m<5;m++)b.block(v(.068*k,.14-.076*m,-.014),.114,.012,.002,m?bronze:cherry,.156);
   }
   const c=j<0?0x36cfff:j>0?0xff8c39:0xef4768;
   ball(b,0,.028,.04,.081,.08,.022,c,.32,13,6);
   b.bar(v(-.141,-.016,.061),v(.131,.077,.061),.031,.01,gold,.498,axisZ);
   b.bar(v(-.141,-.016,.068),v(.131,.077,.068),.011,.01,cream,.263,axisZ);
   const hinge=rig.pivot(book,j*span*.5);
   rig.part(hinge,b,j*span*.5);
   leaves.push(hinge);
 }
 return (t,x,u)=>{
   const open=smooth(.11,.938,u);
   book.position.set(x+.026*cos(t*1.939),mix(1.659,2.476+.026*sin(t*3.721),u),4.409-.17*(1-u));
   book.rotation.set(.29*open+.044*cos(t*1.82),.087*sin(t*1.316),.074*sin(t*2.78),'YXZ');
   for(let k of [-1,1]){
     const node=leaves[k+1];
     node.rotation.y=k*mix(1.518,.379+.106*sin(t*2.14+k),open);
   }
   const edge=k=>{
     let hinge=leaves[k+1],grip=v(k*.291,-.092,.022);
     grip.applyQuaternion(hinge.quaternion).add(hinge.position);
     return grip.applyQuaternion(book.quaternion).add(book.position);
   };
   return {open,edge};
 };
}

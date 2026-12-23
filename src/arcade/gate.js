import {v,sin,place,smooth,windowed} from '../math.js';
import {Shape} from '../shape.js';
import {keyTime} from './round.js';
import {burst} from './prizes.js';
import {palette,pink,blue,sun,white,gold,cyan,ink} from './art.js';
import {relief,icon} from './pixels.js';

const latch=icon(`
 .....wwwwwww.....
 ...wwcccccccww...
 ..wcttnnnnnttcw..
 .wctn.......ntcw.
 .wctn.......ntcw.
 .wctn.......ntcw.
 .wctn.......ntcw.
 .wctn.......ntcw.
 .wctn.......ntcw.
 lyyyyyyyyyyyyyyyl
 yaaaaaaaaaaaaaaay
 yayyyyyyyyyyyyyay
 yayyyyykkkyyyyyay
 yayyyykkkkkyyyyay
 yayyyykkkkkyyyyay
 yaayyyykkkyyyyaay
 yaaaaaakkkaaaaaay
 yaaaaakkkkkaaaaay
 aooooookkkooooooa
 aoaaaaaaaaaaaaaoa
 .oaoooooooooooao.
 ..rrrrrrrrrrrrr..
`,palette).outline(ink,true);

function halfGate(k){
 const b=new Shape();
 const block=(x,y,w,h,d,z,c,f=-.951)=>b.block(v(x*k,y,z),w,h,d,c,f);
 const edge=k>0?pink:cyan;
 block(8.16,5.984,16.28,11.93,2.12,-1.12,0x131237);
 block(8.01,5.994,15.8,10.65,.46,.14,0x31236e);
 for(let j=0;j<2;j++){
   const y=.45+j*11;
   block(8.16,y,15.72,.433,.51,.13,blue);
   block(8.16,y+.338,15.72,.203,.513,.348,cyan);
 }
 for(let j=0;j<3;j++){
   const x=6.46+j*2.435;
   for(let i=-3;i<=3;i++){
     block(x-.737*Math.abs(i),5.817+i*1.057,1.456,1.057,.54,.622,j%2?0x574aff:edge);
   }
 }
 block(14.694,6.008,3.136,16.741,4.39,-.554,ink);
 block(14.694,6.081,2.37,15.723,.391,1.868,edge);
 for(let j=0;j<8;j++){
   block(14.694,j*1.881-.479,1.713,1.26,.475,2.163,j%2?0x243672:ink);
 }
 block(14.694,13.456,3.763,1.782,4.82,-.51,white);
 block(14.694,14.64,2.442,.67,3.8,-.51,edge);
 return b;
}

export function lockAt(route){
 return place(route.at(167),0,7.76,1.96);
}

export function turnstile(land){
 const {route,cast,sprites}=land;
 const base=route.at(167);
 const plates=[-1,1].map(k=>cast.piece(halfGate(k),1,false));
 const lock=cast.piece(relief(latch,2),1,false);
 const center=lockAt(route);
 cast.callbacks.push(({age})=>{
   if(age< -1.667||age>8.36)return;
   const t=age-keyTime;
   const open=smooth(.138,.597,t);
   const sink=smooth(.353,.858,t);
   const dist=16.77*open;
   for(let j=0;j<2;j++){
     const k=j*2-1;
     const at=place(base,k*dist,-1.531-26.8*sink,0);
     const size=1-sink;
     if(size>0)cast.put(plates[j],cast.pose(at,0,size,0,-k*.19*sink));
   }
   const size=1-smooth(.091,.312,t);
   if(size>0){
     const p=place(center,0,.381*sin(age*5.8)+5.233*(1-size),0);
     cast.put(lock,cast.pose(p,0,.671*size*(1+.243*windowed(0,.081,.131,.242,t)),0,-.235*(1-size)));
   }
   if(t>.134){
     burst(sprites,center,t-.136,.886,14.93,[white,gold,cyan,sun,pink],28);
     for(let i=0;i<12;i++){
       const q=t-.136-.026*i;
       if(q<0||q>.967)continue;
       const point=place(center,(i%2?1:-1)*q*(11+i),q*(17+2*(i%4)-34*q),5.4*q);
       sprites.put('medal',point,.172*windowed(0,.098,.626,.967,q),i+6*q);
     }
   }
 });
}

import {T,v,axisY,axisX,axisZ,sin,cos,TAU,PI,sqrt,abs,max,min,mix,clamp,smooth,lerp,place,turn,blend,tint,rng,hash,noise,fbm,cross,dir,floor,ceil,mod} from './math.js';
import {Shape} from './shape.js';
import {paint} from './stock.js';

const {gold,navy,red,dark,bronze,steel,ivory}=paint;
const sides=[-1,1];

// The dry valley uses timber bents. The glacier and foundry use riveted spans.
export function truss(b,route,start,id,r,strip){
 const k=id,timber=k===1,ice=k===3,hot=k===5;
 const steelBlue=0x2b425f,side=timber?0x71362a:ice?0xb3252d:0x622e31;
 const bright=timber?0xb26b39:ice?0xe54631:0xcc6330;
 const edge=timber?0x492835:ice?0x7c282f:0x3c2436;
 const oak=timber?0x5a342a:ice?0xbcbccb:0x493145;
 const length=timber?8:12;
 for(let q=0;q<24;q+=length){
   const u=start+q,F=route.frame(u),G=route.frame(u+length);
   const A=F.xyz,B=G.xyz;
   const depth=timber?16:5.3;
   const block=(x,y,w,h,l,c,fn=.22)=>b.box(A(x,y),F.r.clone().multiplyScalar(w*.5),F.u.clone().multiplyScalar(h*.5),F.f.clone().multiplyScalar(l*.5),c,fn);
   for(let d=0;d<length;d+=2){
     const f=route.frame(u+d),g=route.frame(u+d+2);
     strip(b,f,g,0,-.624,4.15,.381,oak);
     for(let k of sides){
       strip(b,f,g,k*1.299,-.942,.411,.576,edge);
       strip(b,f,g,k*2.055,-.737,.199,.612,side);
       strip(b,f,g,k*2.09,-.399,.263,.138,ice?0xfcfcff:bright);
       strip(b,f,g,k*2.093,-1.09,.269,.129,bright);
       if(hot)strip(b,f,g,k*2.151,-.634,.088,.077,0xff6e12,-.917);
       if(ice||hot)strip(b,f,g,k*2.024,-depth,.374,.337,side);
       if(d%4===0||ice){
         b.bar(f.xyz(k*2.049,-.531),f.xyz(k*2.049,.284),.094,.104,edge,.31);
         b.orb(f.xyz(k*2.049,.326),.069,.056,.07,ice?0xfff6ff:gold,5,3,.51);
       }
       strip(b,f,g,k*2.049,.285,.069,.082,ice?snowColor:edge);
     }
   }
   block(0,-1.287,4.744,.413,.691,bright);
   block(0,-1.649,4.541,.266,.556,edge);
   for(let k of sides){
     const x=k*1.937;
     if(timber){
       // Flared, cross-braced frames continue below the variable sand level.
       b.bar(A(x,-.974),A(x*1.697,-29.1),.515,.486,oak);
       b.bar(A(.49*k,-.91),A(.49*k,-29.3),.462,.476,edge);
       for(let m=0;m<3;m++){
         let top=-m*7.2-1.776,low=top-7.2;
         const dist=y=>x*(1.-y*.024);
         b.bar(A(dist(top),top,.28),A(-dist(low),low,.28),.287,.263,bright);
         b.bar(A(dist(top),top),B(dist(low),low),.278,.293,side);
         b.bar(A(dist(low),low),B(dist(top),top),.23,.234,side);
         b.bar(A(dist(low),low),B(dist(low),low),.421,.373,edge);
         if(k<0)block(0,low,abs(dist(low))*2+.58,.348,.56,bright);
       }
     }else{
       b.bar(A(x,-1.26),A(x,-depth),.344,.343,side);
       const half=route.frame(u+length*.5);
       b.bar(A(x,-1.255),half.xyz(x,-depth),.356,.328,bright);
       b.bar(half.xyz(x,-depth),B(x,-1.289),.34,.326,bright);
       b.bar(half.xyz(x,-1.12),half.xyz(x,-depth),.213,.211,side);
       for(let d of [0,1,2]){
         const y=d===1?-depth:-1.437;
         const p=route.frame(u+d*length*.5);
         b.rod(p.xyz(k*2.026,y),p.xyz(k*2.169,y),.229,ice?0x733142:gold,8,.48);
       }
     }
     if(k===1)continue;
     if(!timber&&q===0){
       block(0,-5.741,5.092,.847,3.266,edge);
       block(0,-6.31,4.657,.378,3,bright);
       block(0,-15.23,3.916,18.484,2.69,ice?0x8492af:0x291f31);
       block(0,-8.372,4.19,.369,2.917,ice?0xe8edf6:0x852c20);
       block(0,-8.97,4.071,.169,2.883,ice?0x566983:0xf56a11,ice?.37:-.837);
     }
   }
   // Recessed corner shoes and two glass markers at the turning joints.
   for(let k of sides){
     block(k*2.079,-.686,.276,.774,.394,bright);
     b.rod(A(k*2.068,-.448),A(k*2.068,.167),.098,navy,7,.38);
     b.rod(A(k*2.068,.085),A(k*2.068,.352),.092,hot?0xff8423:0xffc044,8,-.879);
     b.orb(A(k*2.068,.391),.142,.076,.132,navy,6,4,.41);
   }
 }
}
const snowColor=0xe7ecfe;
export function filigree(b,route,s,kind){
 const rose=kind===4;
 const F=route.frame(s);
 if(s>=48&&s<=360){
   // A short bracket on the outside of the passenger windows, clear of the pods.
   const p=F.xyz(-2.587,-.52),P=(x,h,z=0)=>place(p,x,h,z);
   b.rod(P(0,0),P(0,3.592),.084,rose?0xb62620:navy,8,.49);
   b.rod(P(0,3.48),P(-1.118,3.48),.073,rose?0x912924:gold,8,.48);
   b.rod(P(0,2.871),P(-.62,3.48),.048,bronze,7,.39);
   b.rod(P(-.893,3.46),P(-.893,2.978),.042,gold,6,.62);
   const light=rose?0xff5925:0x4dffed;
   b.orb(P(-.893,2.726),.306,.392,.306,light,10,7,-.961);
   for(let y of [2.389,3.058])b.cyl(P(-.893,y),.211,.105,gold,8,.67);
   b.cyl(P(-.893,2.216),.031,.273,rose?red:gold,6);
 }
 for(let i=0;i<24;i+=2)for(let k of sides){
   let a=route.frame(s+i),c=route.frame(s+i+2);
   let y=rose?.336:-.569;
   b.bar(a.xyz(2.221*k,y),c.xyz(2.221*k,y),.094,.081,rose?0xd62829:0x56c8ff,rose?.41:-.841);
   if(rose){
     b.rod(a.xyz(k*2.21,-.419),a.xyz(k*2.21,.462),.085,red,8,.43);
     b.orb(a.xyz(2.21*k,.504),.119,.092,.12,gold,7,4,.672);
   }
 }
}

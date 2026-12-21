import {v,axisZ,place,lerp,sin,cos} from '../math.js';
import {Shape} from '../shape.js';
import {Figure} from './figure.js';
import {eyes,blink,gem,plume} from './ornament.js';
import {cog,star,ice,teal,jade,mint,ivory,cream,gold,brass,pink} from './kit.js';

const sapphire=0x2659c9,lapis=0x32218c,lagoon=0x0697b4,malachite=0x10dd9c,azurite=0x123e84;
function ocellus(b,p,r,edge=gold){
 const gem=(d,w,h,color,f)=>b.orb(place(p,0,0,d*r),r*w,r*h,r*.219,color,11,6,f);
 gem(0,1,1.16,edge,.58);
 gem(.095,.86,.98,malachite,.407);
 gem(.177,.689,.72,sapphire,.322);
 gem(.263,.417,.443,lapis,.286);
 star(b,place(p,0,0,.524*r),.49*r,mint,4,-.576);
}
function body(){
 const b=new Shape();
 b.orb(v(-.131,-.394),1.941,1.15,1.043,sapphire,21,15,.386,true,.755);
 b.orb(v(1.034,-.044),1.236,1.369,1.013,malachite,17,12,.352);
 b.orb(v(.771,-.792),1.13,.68,.873,cream,17,10,.241);
 for(const k of [-1,1]){
   const hip=v(.164,-1.122,k*.461),heel=v(-.712,-1.904,.427*k);
   b.orb(hip,.421,.366,.412,teal,11,6,.195);
   b.rod(hip,heel,.118,brass,8,.52,.082);
   for(let i=0;i<3;i++){
     const toe=place(heel,-.537,.146-.167*i,(i-1)*.209);
     b.rod(heel,toe,.094,gold,7,.437,.034);
   }
   for(let i=0;i<6;i++){
     const root=v(1.516-i*.267,.233,.748*k);
     const tip=place(root,-.45-i*.267,-1.487+.126*i,.148*k);
     plume(b,[root,place(root,-.192,-.681,.572*k),tip],.317,.113,i%2?malachite:lagoon,cream);
   }
 }
 return b;
}
function head(){
 const b=new Shape();
 b.orb(v(2.021,.441),1.16,1.098,1.027,jade,22,13,.247,true,.817);
 b.orb(v(2.118,.881),1.026,.751,.969,lagoon,19,11,.311);
 b.orb(v(2.498,.195),.651,.531,.782,ivory,19,11,.144);
 b.rod(v(2.896,.422),v(5.673,.857),.264,gold,12,.445,.031);
 b.rod(v(2.924,.312),v(5.302,.745),.176,brass,9,.53,.012);
 for(const k of [-1,1]){
   for(let i=0;i<4;i++){
     const root=v(2.113,.391-.166*i,.873*k);
     plume(b,[root,place(root,-.42,.151,.13*k),place(root,-.981,-.42-.158*i,.017*k)],.246,.093,
       [sapphire,ivory,teal,mint][i],gold);
   }
   const brow=v(2.615,1.001,.817*k);
   plume(b,[brow,place(brow,-.217,.391,.083*k),place(brow,-1.241,.21,-.148*k)],.161,.097,lapis,cream);
 }
 for(let i=-1;i<=1;i++){
   const p=v(1.941+.207*i,1.32,.189*i),tip=v(1.271+.722*i,2.282+.207*i,.423*i);
   plume(b,[p,place(p,-.526,.744,.089*i),tip],.198,.112,malachite,brass);
   ocellus(b,tip,.193);
 }
 return b;
}

function pinions(side){
 const b=new Shape();
 for(let i=0;i<11;i++){
   const a=.139+i*.151;
   const p=v(.207-.113*i,.138,side*(.854+.014*i));
   const span=4.042-.776*sin(i*.427-2.127)**2+.061*i;
   const q=v(.641-span*sin(a),.231+span*cos(a),side*(1.612-.058*i));
   const mid=lerp(p,q,.52).add(v(.463,.551,side*.153));
   const ink=side===1?[malachite,lagoon,sapphire][i%3]:[teal,azurite,lapis][i%3];
   plume(b,[p,mid,q],.492,.132,ink,gold,axisZ,.487);
   if(i%2===0&&side===1){
     const spot=lerp(lerp(p,mid,.855),lerp(mid,q,.855),.855);
     ocellus(b,place(spot,0,0,.078),.179);
   }
 }
 for(let i=0;i<6;i++){
   const a=.081+i*.289;
   const p=v(-.034,.249,1.056*side);
   const q=v(.046-2.469*sin(a),.072+2.535*cos(a),1.583*side);
   plume(b,[p,lerp(p,q,.621).add(v(.373,.219,.221*side)),q],.449,.198,
     i%2?sapphire:lapis,cream,axisZ,.353);
 }
 return b;
}
function streamer(i){
 const b=new Shape(),edge=i%2===0;
 const p=v(-1.115,-.438,.178*(i-2)),q=v(-5.611+.44*i,-.739-.793*i,.497*i-.829);
 const u=v(-3.156,-.813-.768*i,-.375*i),w=v(-3.791,.45-.617*i,.723*i-1.051);
 plume(b,[p,u,w,q],edge?.481:.287,.113,edge?lagoon:malachite,gold,axisZ,.315,17);
 if(edge)ocellus(b,q,.413,cream);
 else b.orb(q,.144,.157,.132,mint,9,6,-.713);
 return b;
}
export function bird(){
 const fig=new Figure(0x24ffce);
 const root=fig.part(body());
 const face=fig.part(head(),v(1.301,.296),root);
 const eye=eyes(fig,face,v(2.379,.669,.918),.412,lapis,1.062);
 const wings=[-1,1].map(k=>fig.part(pinions(k),v(.296,.25,k*.844),root));
 const wheel=new Shape(),axle=v(.053,.026,1.411);
 wheel.add(cog(16,brass),axle,.733);
 gem(wheel,place(axle,0,0,.117),.24,pink);
 const bearing=fig.part(wheel,axle,root);
 const tail=Array.from({length:5},(_,i)=>fig.part(streamer(i),v(-1.137,-.531,(i-2)*.191),root));
 for(const i of [0,2,4])fig.trail(tail[i],v(-5.611+.44*i,-.739-.793*i,.497*i-.829),[ice,gold,mint][i/2]);
 fig.animate=({age,stride,hello,leave})=>{
   const t=stride*3.748;
   fig.move(root,.146*sin(t*.294),.103*sin(t*.358),.101*cos(t*.543),0,.206*sin(t-.731));
   fig.move(face,-.287-.556*hello,.172*hello,.108*cos(t*.42)+.116*hello);
   fig.move(eye,0,0,0,0,0,0,blink(age,.417));
   fig.move(bearing,0,0,-3.3*fig.elapsed);
   const flap=.853+.963*cos(t)+.097*hello;
   for(let i=0;i<2;i++){
     const k=i?1:-1;
     fig.move(wings[i],k*(.23+.174*sin(t)),k*flap*(1-.494*leave),.092*sin(t));
   }
   for(let i=0;i<tail.length;i++){
     fig.move(tail[i],.327*sin(t*.371-.369*i),.098*cos(t),.222*cos(t*.47-.338*i)-.149*hello);
   }
 };
 return fig;
}

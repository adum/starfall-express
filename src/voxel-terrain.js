import {T,v,axisY,hash,noise,fbm,abs,sin,cos,mix,smooth,clamp,max,min,round,floor,blend,tint,windowed} from './math.js';
import {Shape} from './shape.js';

export const unit=1.5,river=-10.5;
export const sites=[
 // x, distance, elevation, scale, roof tiles, facing
 [-3.75,306.75,4.5,1.07,0xe6381a,.48],[-12.75,314.25,12,1.03,0x116e8a,.66],
 [5.25,316.5,1.5,.819,0xe17324,.68],[-4.5,326.25,6,1.214,0xd93c22,1.15],
 [-16.5,327.75,18,1.187,0xb12b31,.927],[5.25,331.5,3,.714,0x117683,.93],
 [6.75,359.25,4.5,1.377,0xe44217,.22],[-7.5,356.25,21,.856,0x187c83,.69],
 [-10.5,343.5,19.5,1.171,0xc03a28,1.362],[-24.75,308.25,30,.967,0xbc3428,.817]
];

export function foundation(x,d,h){
 for(const [cx,cz,y,size] of sites){
   if(abs(x-cx)>8||abs(d-cz)>8)continue;
   const dist=max(abs(x-cx),abs(d-cz))/size;
   if(dist<=4.14)return y;
   if(dist<=5.38)return min(h,y-1.5);
 }
 // Keep the wheel well open all the way to the tailrace.
 if(x>0&&x<=15&&d>=338&&d<353.57)return river;
 return h;
}
export function nearCabin(x,d){
 if(d<293||d>372)return false;
 if(x> -6&&x<18&&d>=335&&d<363)return true;
 return sites.some(([a,b,h,k])=>abs(x-a)<6.515*k&&abs(d-b)<6.373*k);
}

// The lip of each cascade sits on a cell boundary. Positive d points
// down the valley. The shelf, plunge pool and moving water share a cut.
export const spills=[
 [-33,-21,19.5,12],[-18,24,25.5,10.5],[31.5,33,13.5,9],
 [-7.5,73.5,33,12],[-13.5,85.5,21,7.5],[49.5,94.5,30,12],
 [-4.5,192,22.5,10.5],[-49.5,231,36,16.5],[-43.5,249,24,12],
 [27,213,18,9],[34.5,270,28.5,13.5],[-19.5,291,34.5,10.5],
 [-1.5,349.5,18,12],[52.5,372,19.5,10.5],[-48,409.5,33,16.5],
 [-61.5,430.5,46.5,10.5]
];
// The bridge is nearly level in the lowlands. Make the river cross
// beneath it, cutting deep pools between the raised finger terraces.
function elevation(x,d,r,k){
 const side=x<r.x?-1:1,dx=abs(x-r.x);
 const cut=dx-(side===1?13.8:6.7);
 const core=fbm(x*.025+.66,d*.023,k);
 const shelf=noise(x*.063,d*.07,k+6);
 const coarse=fbm(x*.013+97,d*.011,k+13);
 const rock=noise(x*.196+17.4,d*.167,k+18);
 const channel=abs(x-r.x+7.4*sin(.051*d)+3.9*cos(.088*d));
 const shore=channel+6.5*(shelf-.5)-15.1-4.84*sin(.101*d);
 const bank=smooth(-5.2,4.3,shore);
 const hill=clamp((core-.361)*2.37)*smooth(2,23,cut);
 const plateau=max(0,coarse-.241)*smooth(9,39,cut);
 let h=-14.7+bank*(11+4.26*shelf+1.97*rock)+hill*18+plateau*29;
 h+=smooth(27,56,cut)*(1.41+18.5*shelf+9.9*rock)*smooth(.26,.797,core);
 h+=smooth(26,72,cut)*(19.6*coarse+19.2*core);
 h+=3.96*(rock-.5)+1.81*sin(.087*x+.146*d);
 // Bands of harder material erode into plains with sheer, squared edges.
 if(h>2)h=mix(h,4.5*floor((h+1.2)/4.5),.721);
 // Enter the geode through a cut in a transverse ridge.
 let cave=smooth(94,108,d)*smooth(180,162,d);
 if(cave>0){
   const wall=dx-(side===1?17.81:11.68)-4.47*sin(.115*d+side)*(.58+rock);
   const base=-10.67+smooth(-12,-2,wall)*(8+5*rock);
   const ridge=base+smooth(-1,6,wall)*(25+10*rock+13*shelf+13*core)+22*smooth(6,17,wall);
   h=mix(h,ridge,cave);
 }
 // Open the hanging gardens, the den and the last sheer drop.
 h=mix(h,min(h,1.1+6*rock+9*shelf),windowed(183,203,262,294,d)*smooth(61,30,dx));
 h=mix(h,min(h,2+2.6*rock),windowed(266,296,332,359,d)*smooth(56,21,dx));
 h=mix(h,min(h,6*rock),smooth(379,412,d)*smooth(78,25,dx));
 for(const [lip,center,top,width] of spills){
   const z=abs(d-center);
   if(z>width*.5+17)continue;
   const out=(x-lip)*Math.sign(lip-r.x);
   if(out>34||out< -27)continue;
   const ed=z-width*.5;
   if(out>=0){
     let bank=max(ed,0)*.59+max(out-10,0)*.348;
     const margin=smooth(15,0,bank+2*(shelf-.5));
     const w=top+min(5,bank*.37)*(1.22*rock+.62)-max(ed-8,0)*1.53;
     h=mix(h,max(h,w),margin);
     if(ed<1.04&&out<14)h=top;
     if(out<2.63&&ed>0&&ed<3.6)h=max(h,top+1.5);
   }else{
     const c=smooth(8.4,0,ed+1.21*(rock-.51))*smooth(-27,-10,out);
     h=mix(h,river-2.1,c);
   }
 }
 // A low, flat promontory wide enough for Maple and her striped tail.
 const den=max(abs(x+20.25)-10.48,abs(d-246)-6.654);
 if(den<11)h=mix(h,-1.5-min(9.31,max(0,den)*1.87),smooth(10.86,.2,den));
 if(x<r.x&&d>200&&d<241){
   const near=smooth(205,220,d)*smooth(241,236,d)*smooth(37,18,dx);
   h=mix(h,min(h,-5.6+2.87*rock),near);
 }
 // Two necks hold up the window rocks on the high line.
 for(const [c,left,right] of [[49.5,-15,27],[393,-18,37.5]]){
   const reach=min(abs(x-left),abs(x-right));
   const weight=smooth(12,5,reach)*smooth(16,3,abs(d-c));
   h=max(h,mix(-14,12.5+6*shelf,weight));
 }
 if(d>288&&d<372&&x<17)h=foundation(x,d,h);
 if(cut<1.1)h=min(h,r.y-2.947);
 else if(cut<4.2)h=min(h,r.y+1.3+cut*2.47);
 return max(river,round(h/unit)*unit);
}

function turf(x,d,h,seed){
 const ground=noise(x*.067,d*.078,seed+21);
 const n=hash(x*2,d*2,seed);
 if(d>103.5&&d<166.5&&h<16.5)return blend(0x232454,0x5265aa,n*.66+.34*ground);
 if(h<=river+3)return blend(0xb3946b,0xf9e491,.58*ground+.42*n);
 if(h>40.5+ground*12)return blend(0x9bd4db,0xf9fbf2,n*.5+.5*ground);
 let col=blend(0x10745f,0x73bf3e,clamp(ground*1.21+n*.36-.23));
 col=blend(col,0xdae844,smooth(.57,.84,ground+.113*n));
 return tint(col,.86+.216*n);
}
function cliff(x,d,y,seed){
 let t=y+3.1*sin(x*.106+d*.053)+3.63*noise(x*.033,d*.035,seed+41);
 let c=t< -3?0x1d576e:t<1.53?0x28536c:t<6.13?0x4f6579:t<8.26?0x9c7365:t<13.5?0xc2895f:t<17?0x844b50:t<20.52?0x945957:t<28?0x5f6774:t<30?0x93afa8:0x55778a;
 if(d>102&&d<168&&y<23)c=blend(0x211840,0x694098,.264+.254*sin(.659*t)+.32*noise(x*.14,d*.284,seed+39));
 return tint(c,.797+.32*hash((x-y)*2,(d+y)*2,seed+1));
}
// All terrain vertices are on an exact quarter-metre lattice. A single
// compact vertex format keeps the high relief inexpensive in gallery grids.
class Terrace extends Shape {
 mesh(mat,parent){
   const g=new T.BufferGeometry();
   const pos=new Int16Array(this.pos.length),n=new Int8Array(this.norm.length);
   for(let i=0;i<pos.length;i++){pos[i]=this.pos[i]*4;n[i]=this.norm[i]*127}
   g.setAttribute('position',new T.BufferAttribute(pos,3));
   g.setAttribute('normal',new T.BufferAttribute(n,3,true));
   g.setAttribute('ink',new T.Uint8BufferAttribute(this.ink,4,true));
   g.setIndex(this.idx);g.computeBoundingSphere();
   const node=new T.Mesh(g,mat);
   node.scale.setScalar(.25);parent.add(node);
   return node;
 }
}
const west=-56,east=72,low=-58,high=333,span=east-west+3;
const corners=[[-1,-1],[-1,1],[1,1],[1,-1]];
const dirs=[[-1,0],[0,1],[1,0],[0,-1]];
const normals=dirs.map(([a,b])=>v(a,0,b));

// Mesh only exposed faces, in strips small enough for both cameras to
// reject. Occlusion at the four corners makes even single steps legible.
export function* terraces(land){
 const {route,seed:k}=land;
 const H=new Float32Array(span*(high-low+3));
 const at=(i,j)=>(j-low+1)*span+i-west+1;
 const get=(i,j)=>H[at(i,j)];
 for(let j=low-1;j<=high+1;j++){
   const d=(j+.5)*unit,r=route.atZ(-d);
   for(let i=west-1;i<=east+1;i++)H[at(i,j)]=elevation((i+.5)*unit,d,r,k);
   if((j&3)===0)yield;
 }
 land.floor=(x,d)=>get(floor(x/unit),floor(d/unit));
 land.verges=[];
 for(let row=low;row<=high;row+=24)for(let col=west;col<=east;col+=44){
   const b=new Terrace();
   for(let j=row;j<min(row+24,high+1);j++){
     const d=(j+.5)*unit,r=route.atZ(-d);
     for(let i=col;i<min(col+44,east+1);i++){
       const x=(i+.5)*unit,h=get(i,j);
       if(h<=river)continue;
       const c=turf(x,d,h,k),index=b.count;
       const a=[];
       for(let [u,w] of corners){
         const p=v(x+u*unit*.5,h,-d+w*unit*.5);
         const oc=(get(i+u,j)>h)+(get(i,j-w)>h)+.5*(get(i+u,j-w)>h);
         b.vert(p,axisY,tint(c,1-.134*oc));a.push(p);
       }
       b.idx.push(index,index+1,index+2,index,index+2,index+3);
       for(let face=0;face<4;face++){
         const [u,w]=dirs[face],base=get(i+u,j-w);
         if(base>=h)continue;
         const A=a[face],B=a[(face+1)%4];
         const coarse=abs(x-r.x)>48||d>476||d< -42;
         for(let y=h;y>base;){
           const bottom=max(base,y-(coarse&&y!==h?unit*3:unit));
           const grass=y===h&&h>river+3&&!(d>103&&d<167&&h<17);
           const col=grass?tint(c,.815,.816,.783):cliff(x,d,y,k);
           const under=tint(col,bottom===base?.66:.912);
           b.quad(v(A.x,bottom,A.z),v(B.x,bottom,B.z),v(B.x,y,B.z),v(A.x,y,A.z),under,0,normals[face],col);
           y=bottom;
         }
       }
       if(h>river+1.5&&!nearCabin(x,d)&&abs(x-r.x)>(x>r.x?14.6:6.81)&&!(d>99&&d<172)
          &&max(abs(x+20)/13,abs(d-246)/9)>1&&h<47){
         land.verges.push({x,d,h,i,j,c,dx:abs(r.x-x)});
       }
     }
     if((j&3)===0)yield;
   }
   if(b.count)b.mesh(land.view.surface,land.ground);
   yield;
 }
}

import {v,sin,min,mix,lerp,tint,rng,blend} from './math.js';
import {Shape} from './shape.js';
import {iceSpans,cavern} from './drifts.js';
import {pendant} from './glacier.js';

const snow=0xedfcff,sapphire=0x144d9b,blue=0x0c82cb,faint=0x8cddfb;
function* gate(land,start,end,seed,deep){
 const b=new Shape(),r=rng(seed);
 // Asymmetric vault, cut higher on the side where the trailing camera
 // passes. The inside and outside share their rough end faces.
 const inside=[[-6.48,-4],[-6.77,3],[-6.826,7.26],[-5.45,10.753],[-4.328,13.164],[-1.449,15.405],[2.394,16.923],[6.814,17.531],[10.87,16.729],[14.42,14.86],[16.253,11.26],[17.178,7],[17.614,2.7],[17.815,-4]];
 const outside=[[-27,-5],[-27,5],[-24,14],[-21,20],[-16,23],[-9,25],[-1,26.6],[9,27.39],[17,26],[23,23],[25,20],[27,16],[32,7],[34,-5]];
 const count=deep?28:5;
 const rows=[],tops=[];
 for(let i=0;i<=count;i++){
   const q=i/count,d=mix(start,end,q);
   const f=land.route.frame(d);
   const xyz=(x,h,z=0)=>v(f.p.x+x*f.r.x+z*f.f.x,f.p.y+h,f.p.z+x*f.r.z+z*f.f.z);
   const row=[],top=[];
   let twist=1.48*sin(.247*d);
   for(let j=0;j<inside.length;j++){
     let [x,y]=inside[j], [X,Y]=outside[j];
     if(deep&&j<10){
       const width=cavern(d);
       x-=width*[16.8,17.1,16.8,16.24,13.4,9.65,3.5,0,0,0][j];
       y+=width*[0,0,1,2,3.32,3.27,2.1,1.9,1.08,.4][j];
       X-=width*[9,9,9,9,8,6,2,0,0,0][j];
       Y+=width*(j>1?1.418:0);
     }
     const striation=sin(j*.948+d*.503+.613*sin(i*2.6-j*.576));
     const tilt=twist*(.82+.27*sin(j*1.67));
     const along=.551*striation+sin(1.297*j+q*2.15)*1.1;
     let v=deep?1:1.19;
     let h=y*v+.541*striation+r(-.326,.327)+tilt*.41;
     row.push(xyz(x+sin(i*.44+j)*.392+r(-.167,.167),h,along));
     let height=(Y+(deep?2.306:0))*v+sin(j*.443)*2.12+striation*1.27+tilt;
     top.push(xyz(X+r(-.854,1.462),height,along*1.69+r(-.474,.468)));
   }
   if(i){
     const prior=rows[i-1],cap=tops[i-1];
     for(let j=1;j<row.length;j++){
       const c=blend(0x021d5b,0x109dd8,.127+.216*r()+.36*(1+sin(3.13*j+.661*i)));
       const lo=tint(c,r(.466,.94));
       b.tri(row[j-1],prior[j-1],row[j],c,.843);
       b.tri(row[j],prior[j-1],prior[j],lo,.814);
       const frosted=j>2&&j<12;
       b.quad(cap[j-1],top[j-1],top[j],cap[j],frosted?snow:0x2499d3,frosted?.132:.827);
       if(r()<.417&&j>2&&j<12&&deep){
         let p=lerp(row[j],prior[j],r(.07,.91));
         let h=r(.682,3.211);
         if(inside[j][0]<-4.76||inside[j][0]>15.645)h+=r(1,5.46);
         if(j>=4&&j<=7)h=min(h,p.y-f.p.y-14.99);
         if(h<.33)continue;
         pendant(b,r,p,r(.244,.561),h);
         pendant(b,r,lerp(row[j],prior[j],r(.1,.97)),r(.117,.24),h*r(.42,.839));
       }
     }
   }
   rows.push(row);tops.push(top);
 }
 yield;
 // Split face. Shallow setback, blue ice strata, broken snow rim.
 for(let k of [-1,1]){
   const i=k<0?0:count,f=land.route.frame(k<0?start:end);
   const lip=rows[i],rock=tops[i];
   let prev=lip;
   for(let [reach,forward,c,d,ice] of [
     [.123,1.162,0x196ab4,0x369fd5,true],
     [.472,1.734,0x1989c1,0x164696,true],
     [.821,1.281,sapphire,0x3a9fca,true],
     [.841,2.421,0x318bcc,faint,true],
     [.938,2.352,0x99dcf4,snow,false],
     [1,0,snow,snow,false]]){
     const next=rock.map((p,j)=>{
       if(reach===1)return p;
       return lerp(lip[j],p,reach).addScaledVector(f.f,k*forward*(.83+.214*sin(6.8*j)+r(-.236,.217)));
     });
     for(let j=1;j<next.length;j++){
       const factor=r(.66,1.136);
       b.quad(prev[j-1],prev[j],next[j],next[j-1],tint(c,factor),ice?.797:.14,null,tint(d,factor));
       if((reach===.123||reach===.841)&&j>1&&j<next.length-1){
         const low=reach<.2;
         let l=next[j-1].distanceTo(next[j]);
         const n=Math.ceil(l/(low?.579:.846));
         for(let w=0;w<n;w++){
           const u=(w+r(0,.972))/n;
           let p=lerp(next[j-1],next[j],u);
           const x=mix(inside[j-1][0],inside[j][0],u);
           const edge=x< -4.6||x>15.11;
           let span=edge?8.351:low?4.6:5.058;
           if(!low&&edge)span=10.63;
           let h=.776+r()**1.44*span;
           if(!edge&&x>-.9)h=min(h,p.y-f.p.y-12.573);
           if(deep&&k<0&&j>=5&&j<=8)h=min(h,p.y-f.p.y-13.38);
           if(h>.4)pendant(b,r,p,min(.605,h*r(.088,.153)),h);
         }
       }
     }
     prev=next;
   }
   yield;
 }
 b.mesh(land.view.terrain,land.ground);
}
export function* crossings(land){
 const spans=iceSpans;
 const z=spans.map(s=>-land.route.at(s).z);
 land.updaters.push(()=>land.view.u.vault.value.set(...z));
 yield* gate(land,spans[0],spans[1],land.seed+141,true);
 yield* gate(land,spans[2],spans[3],land.seed+642,false);
}

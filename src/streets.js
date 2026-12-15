import {v,place,dir,lerp,PI,sin,cos,hash,max,min,round,mix} from './math.js';
import {Block,black,panel,steel,silver,hot,gold,volt,mint,lilac,stop,palette} from './blocks.js';

import {crown} from './crown.js';
const signs=[-1,1];
const wide={
 0:[19,15],5:[12.13,13.51],6:[9,12.3],10:[9,11.62],11:[15,5.3],12:[8.1,11.37],14:[13.7,6.39],15:[10.19,7.56]
};
// The side of the track, frontage interval, roofline, main display and shop blade.
const parcels=[
 [-91,-66,46,10,13],[-62,-31,79,12,4],[-24,4,33,15,8],[8,31,62,11,9],[35,62,45,5,3],
 [67,91,118,14,4],[94,111,36,6,13],[113,139,103,0,8],
 [191,214,66,10,9],[219,239,39,12,13],[243,269,104,15,3],[273,297,78,5,4],
 [352,375,54,6,8],[378,402,109,0,9],[406,425,46,11,13],[430,456,68,10,4],
 [464,494,91,12,8],[510,535,126,14,9],[556,592,116,6,8]
];
function parcel(group,k,index){
 const {land,rand:r,b,f}=group;
 const [from,to,height,main,blade]=parcels[index],route=land.route;
 const a=route.at(from),c=route.at(to),z=(a.z+c.z)*.5,d=a.z-c.z;
 let edge=-1e6;
 for(let t=from-2;t<to+3;t+=2)edge=max(edge,k*route.at(t).x);
 const inner=k*(edge+(k<0?r(15,21):r(21,26)));
 const w=r(17,31),x=inner+k*w*.5,top=height*(k===1?r(.633,1.4):r(.83,1.087));
 const colour=r.pick(palette);
 const uplink=k<0&&index===17,roof=uplink?23:top;
 group.tower(x,z,w,d,roof,0,(index+(k===1?1:0))%5,-29,uplink?hot:colour);
 if(uplink)crown(group,x,z,roof,1,hot);
 if(index===0&&k<0)crown(group,x,z,roof,.684,volt);
 const pos=(out,y,shift=0)=>v(inner-k*out,y,z+shift);
 const tall=from>442||to<-34;
 // Alternating retail, offices and chimney stacks directly over the canal.
 for(let j=0;j<3;j++){
   const y=-17+j*6.442;
   b.block(pos(.98,y),2.463,1.031,d*.894,steel,.51);
   b.block(pos(2.28,y),.18,.166,d*.896,j%2?colour:volt,-.72);
   b.block(pos(1.24,y-2.72),2.61,4.52,d*.831,black,.41);
   f.side(pos(2.65,y-2.64),d*.74,2.91,-k*PI*.5,j===1?0xffac54:volt,0,r(.16,121));
   for(let i=0;i<4;i++){
     b.block(pos(2.59,y-2.64,(i-1.5)*d*.244),.781,4.53,.66,panel,.64);
   }
 }
 if(tall)return;
 const right=[5,12,15,14,10,12,11,6,5,15,14,6,10,15,12,6,5,10,14];
 const id=k<0?(index===9?10:main):right[index];
 const size=wide[id],width=min(d*.861,size[0]),h=size[1]*(width/size[0]);
 let y=id===0?10.58:6+r(-2,7);
 if(k<0&&index===10)y=25.5;
 if(k<0&&index===9)y=-7.97;
 const angle=-k*(k===-1?1.042:1.224);
 const out=width*cos(angle)*.5+1.2;
 for(const u of signs){
   const p=pos(.1,y+u*h*.339);
   b.bar(p,place(p,-k*out,0,0),.55,.61,panel,.49);
 }
 group.ad(pos(out,y),width,h,angle,id,.42);
 // Blades project beyond the edge of a roof. The right-hand service lane
 // stays clear of the entire swept circle of the rear camera.
 let bladeId=k<0?blade:parcels[(index+3)%parcels.length][4];
 const shift=d*.39,reach=k===1?3.27:4.22;
 const up=y+9.27+r(-5,7);
 const height2=r(13.4,19),w2=height2*(bladeId===9?.37:.248);
 const bladePos=pos(reach,up,shift);
 if(k>0||index!==9&&index!==10){
   for(let j of signs){
     const p=place(bladePos,0,j*height2*.364,0);
     b.bar(p,place(p,k*reach,0,0),.352,.349,steel,.41);
   }
   group.ad(bladePos,w2,height2,-k*.104,bladeId,.69);
 }
 if(index%4===2&&index!==10){
   group.ad(v(x-k*w*.087,r(3.8,14),z+d*.5+.861),w*.526,4.8,0,k<0?11:14);
 }
 if(index%3!==0&&index!==10){
   const h0=y+14.72;
   group.ad(pos(1.25,h0),d*.821,2.19,-k*PI*.5,7,.367,false);
 }
 const gate=pos(2.14,-.2,shift);
 b.block(gate,4.672,.412,4.117,panel,.32);
 b.block(place(gate,0,.22,1.89),4.721,.126,.238,gold,-.71);
 for(const j of signs){
   const vent=place(gate,-k*.3,.551,j*.87);
   b.cyl(vent,.694,.806,black,10,.67);
   b.cyl(place(vent,0,.451,0),.751,.177,silver,10,.78);
   if(j===1&&index%2===0)land.vents.push(place(vent,0,.82,0));
 }
}
export function* streets(land){
 const {route,rand:r}=land;
 for(let i=0;i<parcels.length;i++){
   const g=new Block(land,true);
   for(let k of signs)parcel(g,k,i);
   g.place();yield;
 }
 // Rooftop trams, pipeline bridges and the electrical grid over the expressway.
 const bridges=new Block(land,true);
 for(const [s,h,d,closed] of [[-39,32,4,1],[23,25,3,0],[69,16.75,3,1],[107,29,6,1],[215,18.56,4,0],[251,28,3,1],[368,18.89,4,0],[417,19.7,5,1]]){
   const q=route.at(s);
   bridges.walk(q.x-40,q.z-4,q.x+41,q.z+5,h,d,4.1,r.pick(palette),!!closed);
 }
 for(let [s,y] of [[10,18],[55,18],[88,20],[129,23],[200,20],[233,18],[268,23],[286,18],[392,16.8],[430,22]]){
   const p=route.at(s),spread=r(-11,9);
   for(let j=0;j<4;j++){
     bridges.wire(place(p,-32,y+j*.48,-spread+j*.36),place(p,38,y+r(-2,3),spread),r(3.15,6.37),r(.054,.124));
   }
 }
 bridges.place();yield;
 // Successive layers of blocks in the rain. Streets between buildings
 // expose distant spires from different viewpoints as the train bends.
 for(let k of signs)for(let tier=1;tier<=5;tier++){
   for(let z=175;z>-741;){
     const block=new Block(land);
     for(let j=0;j<5;j++){
       const d=r(17,41);
       const at=route.atZ(z);
       const w=r(18,35);
       const x=at.x+k*(37.55+(tier-1)*42.25+w*.5+r(6,11));
       const top=r(30,111)+(tier-1)*9+(r()<.166?r(30,110):0);
       block.tower(x,z,w,d,top,tier);
       if(tier<3){
         const y=min(top-12,r(3,43)),id=r.pick([4,8,9,12,13]);
         block.ad(v(x-w*.251,y,z+d*.5+.552),id===12?11.6:6.5,22.6,0,id,.4,false);
       }
       z-=d+r(4,14);
     }
     block.place();yield;
   }
 }
 // Block off the vanishing point without intersecting the ascending rail.
 for(let k of signs){
   const end=new Block(land);
   for(let i=0;i<10;i++){
     const x=route.at(558+i*23).x+r(-14,14);
     const depth=k>0?680+i*36:-185-i*31;
     end.tower(x,-depth,30,r(18,31),k<0?r(55,119):r(51,169),2);
   }
   end.place();yield;
 }
}

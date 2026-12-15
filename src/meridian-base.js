import {v,axisY,PI,TAU,sin,cos,sqrt,max,min,tint,lerp,mix,turn,place,smooth,windowed,hash} from './math.js';
export const edge=-24,end=408,bay=18,aisle=31.5,span=38.2;
export const clockZ=183,overpass=289;
// The roof is set out in its own ironwork pattern, independent of the
// people, platforms, passage of the clock and working train clearance.
export const order=3.4,plinth=15.8,outer=59.5*order,rise=plinth+13.8*order,
  vault=span*order+plinth, pier=aisle*order, ribStep=2*bay;
export function roofPoint(p){
 p.x*=order;p.y=plinth+order*p.y;return p;
}
export function vaultAt(x,inset=0){
 return rise+order*(24.4-inset)*sqrt(max(0,1-(x/((aisle-inset)*order))**2));
}
export const black=0x121b25,deep=0x132b32,iron=0x1c3b3d,green=0x225451,leaf=0x387469,sea=0x509486,
 gold=0xe99f3b,gilt=0xffd67d,bronze=0x9f5626,brass=0xcf8037,copper=0xba5736,rust=0x763024,
 red=0xac2927,wine=0x641e24,terra=0x9b4634,brick=0x823629,clay=0xba6348,sand=0xc38f5a,honey=0xeabb7e,cream=0xf9dda3,chalk=0xfff1ce,
 soot=0x292730,stone=0x6c6262,slate=0x39404b,navy=0x15324c,blue=0x2f6c82,sky=0x489da4,cyan=0x61e7ee,
 light=0xffc265,shine=0xffebad,lemon=0xffdc77,fire=0xff8431;
export const world=(x,y,d)=>v(x,y,-d);
export const loc=(land,s,x=0,y=0)=>{const a=land.route.atZ(-s);return v(a.x+x,y,-s)};
export function hallTurn(s,world){
 const d=world===15?0:.278*sin(world*1.275);
 return .111*sin((s-51)*.035+d)+.048*cos((s+30)*.057+d);
}
// Broad bends through the platforms, a moment to look up at the clock,
// and a clear, level run out over the viaduct before ignition.
export const timeInHall=t=>windowed(-4.38,-1.112,23.34,26.041,t);
export function hallShift(t){
 return 10.178*windowed(1.72,4.68,5.104,8.383,t)-10.685*windowed(5.397,8.641,8.991,13.051,t);
}
export function hallSpeed(t){
 return 18+(hallShift(t+.002)-hallShift(t-.002))*250;
}
export const beamAxes=[-.8,.76,-.482];
export const archAt=(a,h=0)=>[cos(a)*(aisle+h),13.8+sin(a)*(24.4+h)];


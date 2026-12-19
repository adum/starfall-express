import {T} from '../math.js';

// The three primary inks on an outfit are dye channels. All other
// colours, including badges, footwear and the eyes, keep their artwork.
// Multiplying a channel by a shade also works for stripes and cuffs.
export const hide=0xff0000,coat=0x00ff00,trim=0x0000ff;
export const dyes=`
 #ifdef TAILORED
   attribute vec3 palette;
   vec3 swatch(float code){
     vec3 bytes=floor(code*vec3(1./65536.,1./256.,1.));
     return mod(bytes,256.)/255.;
   }
   vec3 tailor(vec3 c){
     if(c.g+c.b==0.)return c.r*swatch(palette.x);
     if(c.b+c.r==0.)return c.g*swatch(palette.y);
     if(c.r+c.g==0.)return c.b*swatch(palette.z);
     return c;
   }
 #endif
`;

// One 24-bit RGB value fits exactly in a float. The same palette is
// shared by all the parts of an actor and follows its matrix through
// the separate culling passes for the eye and the reflected platform.
export function wardrobe(g,count){
 const choices=new Array(count);
 const attr=new T.InstancedBufferAttribute(new Float32Array(count*3),3);
 attr.setUsage(T.DynamicDrawUsage);
 g.setAttribute('palette',attr);
 return {
   assign(i,colors){choices[i]=colors},
   select(i,j){
     const colors=choices[i];
     attr.setXYZ(j,colors[0],colors[1],colors[2]);
   },
   show(n){
     attr.clearUpdateRanges();
     attr.addUpdateRange(0,n*3);
     attr.needsUpdate=true;
   }
 };
}

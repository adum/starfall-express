import {T,sin,cos,hash,smooth} from '../math.js';

// A valley on the vector display. The bright paths follow real mesh
// edges. Integral UVs mean the grid never slides against the crests.
export const latticeProgram={
 vs:`
   varying vec2 cell;
   varying vec3 world;
   void main(){
     cell=uv;
     world=(modelMatrix*vec4(position,1.)).xyz;
     gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
   }
 `,
 fs:`
   varying vec2 cell;
   varying vec3 world;
   uniform vec4 arcade;
   void main(){
     float d=distance(world,cameraPosition);
     float slope=smoothstep(3.5,9.5,abs(cell.x));
     vec3 grid=vec3(cell,cell.x+cell.y);
     vec3 dx=max(fwidth(grid),vec3(.00001));
     vec3 gap=abs(fract(grid+.5)-.5)/dx;
     float m=min(gap.x,gap.y);
     m=min(m,gap.z+.861*(1.-slope));
     float pulse=pow(.5+.5*cos(.093*world.z+arcade.x*2.07),5.);
     float core=1.-smoothstep(.039,1.31,m);
     float glow=exp(-m*.599);
     float border=(1.-smoothstep(.02,.17,abs(abs(cell.x)-2.)))*.64;
     vec3 normal=normalize(cross(dFdx(world),dFdy(world)));
     float lit=max(0.,dot(normal,normalize(vec3(-.4,.3,-.67))));
     vec3 base=mix(vec3(.056,.018,.142),vec3(.137,.024,.235),slope);
     base+=lit*vec3(.095,.019,.114);
     float front=smoothstep(.1,.8,normal.z);
     base+=front*vec3(.049,.031,.068);
     vec3 sky=mix(vec3(.071,.036,.177),vec3(.247,.054,.344),smoothstep(-9.,16.,world.y));
     vec3 hot=mix(vec3(.976,.049,.64),vec3(.302,.227,1.),arcade.z);
     vec3 cool=mix(vec3(.0,.658,.99),vec3(.018,.938,.615),arcade.z);
     vec3 edge=mix(cool,hot,smoothstep(1.07,6.9,abs(cell.x)));
     vec3 c=base+edge*(.168*glow+.657*core+border*.326)*(.844+.366*pulse);
     c+=arcade.w*.25*glow;
     float haze=smoothstep(46.,188.,d);
     c=mix(c,sky,.835*haze);
     float fade=(1.-smoothstep(147.,217.,d))*smoothstep(250.,292.,-world.z);
     fade*=smoothstep(13.632,15.75,arcade.x)*(1.-smoothstep(24.,26.74,arcade.x));
     if(fade<=.001)discard;
     gl_FragColor=vec4(c,fade);
   }
 `,
 options:{transparent:true,side:T.FrontSide}
};

export function lattice(land){
 const positions=[],uv=[],index=[];
 const columns=32,rows=62,unit=7.16;
 const seed=land.seed%1547;
 for(let j=0;j<=rows;j++){
   for(let i=-columns;i<=columns;i++){
     const x=unit*i,z=-245-j*unit;
     const hill=smooth(3.61,12.63,Math.abs(i));
     const u=i+j*.63;
     const a=sin(i*1.32+seed)*.23+cos(.71*u)*.245+.57*hash(i,j,seed);
     const y=-9.63+hill*(12.55+25.3*a)+1.13*sin(.44*j+.6*i);
     if(j&&i>-columns){
       const b=positions.length/3,c=b-2*columns-1;
       index.push(c-1,c,b-1,b-1,c,b);
     }
     positions.push(x,y,z);uv.push(i,j);
   }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(index);
 const mesh=new T.Mesh(g,land.view.arcadeFX.lattice);
 mesh.renderOrder=-10;
 land.atmos.add(mesh);
 land.updaters.push(({age:t})=>{
   mesh.visible=t>=13.63&&t<26.749;
   const lift=smooth(13.313,15.7,t),fall=smooth(23.4,26.51,t);
   mesh.position.y=-66*(1-lift)-65*fall;
 });
}

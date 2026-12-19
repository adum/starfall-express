// Single outer skin. The far side of a sphere must not lay a second
// reflection over the plants, which are ordinary opaque garden geometry.
export const greenhouseV=`
 varying vec3 point,facets,sphere;
 void main(){
   point=(modelMatrix*vec4(position,1.)).xyz;
   sphere=mat3(modelMatrix)*(position*vec3(1.,1.18147,1.));
   facets=mat3(modelMatrix)*normal;
   gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
 }
`;
export const greenhouseF=`
 uniform vec3 lightDir,orbDir;
 uniform vec4 orbData;
 uniform float high;
 uniform sampler2D grain;
 varying vec3 point,facets,sphere;
 void main(){
   vec3 v=normalize(cameraPosition-point);
   vec3 n=normalize(mix(normalize(sphere),normalize(facets),.186));
   vec3 ray=reflect(-v,n);
   float rim=pow(1.-max(0.,dot(n,v)),3.1);
   float sky=smoothstep(-.1,.09,ray.y);
   vec4 a=texture2D(grain,ray.xz*.623+.384);
   float hills=1.-smoothstep(.006,.047,abs(ray.y-.052-.137*(a.r-.342)));
   vec3 c=mix(vec3(.371,.634,.73),vec3(.022,.236,.467),sky);
   c+=vec3(.315,.459,.536)*hills;
   c+=vec3(.121,.58,.774)*rim;
   float world=length(orbDir-ray)/max(.031,orbData.x);
   float earth=1.-smoothstep(.836,1.07,world);
   c+=vec3(.235,.742,1.)*earth*(.768+.422*a.r);
   float spec=pow(max(0.,dot(lightDir,ray)),218.);
   float band=abs(.63*ray.x+.626*ray.y-.24);
   float streak=1.-smoothstep(.014,.068,band);
   c+=vec3(.517,.685,.756)*streak+spec*vec3(1.487,1.524,1.372);
   float alpha=.168+.519*rim+.256*earth+.221*hills+.496*spec+.237*streak;
   gl_FragColor=vec4(c,min(.908,alpha)*(1.-high));
 }
`;

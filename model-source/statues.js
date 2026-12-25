import * as T from 'three';
import {carve} from './carve.mjs';
import {occlusion} from './occlusion.js';
const vault=new Map(),materials=new Map();
function stone(kind,large){
 const k=kind+Number(large);
 if(!vault.has(k)){
  const g=carve(kind,large);
  const bytes=Uint8Array.from(atob(occlusion[k]),c=>c.charCodeAt(0));
  if(bytes.length!==g.attributes.position.count)throw Error('Mesh bake out of date');
  g.setAttribute('shade',new T.Uint8BufferAttribute(bytes,1,true));
  vault.set(k,g);
 }
 return vault.get(k);
}
const vertexShader=`
 attribute float finish,shade;
 varying vec3 N,P;
 varying float oc,metal;
 void main(){
  oc=shade;metal=finish;
  P=position;N=normalMatrix*normal;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`;
const fragmentShader=`
 varying vec3 N,P;
 varying float oc,metal;
 uniform float ivory,phase,leaving,rank;
 float bell(float t){return exp(-t*t);}
 float grain(vec3 p){
   p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
 }
 void main(){
  float d=2.;
  if(phase<1.){
   float v=(P.y+.09*sin(P.x*25.+sin(P.z*35.))+.038*sin(P.z*39.+P.y*18.)+.072*(grain(floor(P*108.))-.5))/1.26;
   d=(phase*1.38-.20)-v;
   if((d<0.)!=(leaving>.5))discard;
  }
  vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
  vec3 r=reflect(vec3(0.,0.,-1.),n);
  float x=dot(n,normalize(vec3(-.62,.78,.61)));
  float y=dot(n,normalize(vec3(.56,.46,.45)));
  float rim=pow(max(0.,1.-abs(n.z)),2.);
  float strip=bell((r.x+.77)/.21)*bell((r.y-.14)/.94)*smoothstep(-.66,.18,r.z);
  float edge=bell((r.x-.85)/.14)*bell((r.y-.25)/.94)*smoothstep(-.62,.07,r.z);
  float sky=bell((r.y-.74)/.34)*smoothstep(-.51,.09,r.z);
  float glint=pow(max(0.,dot(n,normalize(vec3(-.36,.54,.78)))),21.);
  float ao=clamp(oc,0.,1.);
  float reflected=.56*strip+.58*edge+.48*sky+.6*glint;
  float tone=clamp(.47+.37*x+.2*max(y,0.)+.07*n.y,0.,1.);
  vec3 silk=vec3(.95,.98,1.);
  vec3 dark=mix(vec3(.037,.032,.038),vec3(.245,.247,.268),tone)+silk*(.46*reflected+.19*rim);
  vec3 pale=mix(vec3(.41,.357,.314),vec3(1.,.964,.884),tone)+vec3(.23*reflected+rim*.08);
  vec3 base=mix(dark,pale,ivory);
  if(metal>.5&&metal<1.5){
    base=mix(vec3(.29,.15,.049),vec3(.91,.71,.36),tone)+vec3(1.,.934,.77)*(.55*reflected+rim*.18);
  }else if(metal>1.5&&metal<2.5){
    base*=.23;
  }else if(metal>2.5&&metal<3.5){
    base=mix(vec3(.038,.27,.255),vec3(.595,.062,.03),step(.5,rank)*step(rank,1.5))*(.68+1.42*max(0.,x))+vec3(reflected*.63);
  }else if(metal>3.5){
    base*=mix(vec3(.85,.9,.96),vec3(.891,.878,.863),ivory);
  }
  #ifdef DETAIL
   float patina=grain(floor(P*741.))-.5;
   float s=P.x*.5+P.y*.28+P.z*.79;
   float vein=sin(47.*s+.59*sin(P.x*23.+P.z*41.)+1.23*sin(P.y*19.+P.x*16.)+.19*sin(P.y*94.));
   base+=(.029*patina-.038*bell(vein*13.))*step(1.6,abs(metal-2.));
  #endif
  base*=1.-mix(.72,.66,ivory)*pow(ao,.9);
  base+=vec3(.058,.038,.018)*ao*ivory;
  #ifndef DETAIL
    // A narrow silver bounce separates dark feathers from black stone.
    float flare=pow(max(0.,1.-abs(n.z)),1.45);
    vec3 bounce=vec3(.64,.74,.88)*(.055+.119*tone+.135*flare+.125*reflected);
    base+=(1.-ivory)*bounce*(1.-.54*ao);
    if(metal>.5&&metal<1.5)base+=vec3(.088,.068,.027);
  #endif
  base+=vec3(1.,.59,.13)*bell(d*28.)*.82;
  gl_FragColor=vec4(base,1.);
 }`;
function coat(kind,white,large){
 const k=[kind,white,!!large].join('/');
 if(!materials.has(k))materials.set(k,new T.ShaderMaterial({
  side:T.DoubleSide,defines:large?{DETAIL:1}:{},
  uniforms:{ivory:{value:white?1:0},rank:{value:['angel','devil','arch'].indexOf(kind)},phase:{value:1},leaving:{value:0}},
  vertexShader,fragmentShader
 }));
 return materials.get(k)
}
export function adorn(mesh,kind,white,large=false){
 mesh.geometry=stone(kind,large);mesh.material=coat(kind,white,large);
}
export function createStatue(kind,white,large=false){
 const m=new T.Mesh(stone(kind,large),coat(kind,white,large));
 m.castShadow=true;return m;
}

// Each effect is anchored to its statue. An irregular front travels up the
// actual meshes as a bank of smoke rises and sheds tiny flecks of gold.
const mistGeometry=new T.PlaneGeometry(2.16,2.16);
const mistVertex=`
 varying vec2 xy;
 void main(){
  xy=uv-.5;
  vec4 pos=modelViewMatrix*vec4(0.,.67,0.,1.);
  pos.xy+=position.xy*length(modelViewMatrix[0].xyz);
  gl_Position=projectionMatrix*pos;
 }`;
const mistFragment=`
 uniform float time,light;
 varying vec2 xy;
 float rnd(vec2 p){
  vec3 v=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
  v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);
 }
 uniform sampler2D vapour;
 float cloud(vec2 p){return texture2D(vapour,p*.125).r;}
 void main(){
  float t=time;
  vec2 p=xy-vec2(0.,mix(-.19,.23,t));
  p.x+=.028*sin(17.*p.y-6.*t);
  float rad=length(p*vec2(1.,.87));
  float radius=.06+.23*(1.-exp(-7.*t))+.12*t;
  float soft=smoothstep(.0,.17,t)*(1.-smoothstep(.45,1.,t));
  vec2 v=p*7.-vec2(.56*t,1.55*t);
  vec2 drift=vec2(cloud(v+2.9*t),cloud(v.yx+.8*t+23.8))-.5;
  vec2 q=v+drift*2.36;
  float billow=cloud(q);
  float mist=billow*.7+cloud(q*2.46-vec2(2.*t,-t))*.3;
  float edge=smoothstep(.015,.165,abs(mist-.54));
  float w=(1.-smoothstep(.21,1.,rad/radius))*(1.-smoothstep(.35,.49,max(abs(xy.x),abs(xy.y))));
  float a=smoothstep(.08,.73,(mist+.15)*w)*(.56+.39*mist);
  vec3 ember=mix(vec3(1.,.51,.156),vec3(1.,.905,.57),light);
  float density=smoothstep(.24,.72,mist);
  vec3 fog=mix(mix(vec3(.435,.398,.475),vec3(.042,.026,.058),density),mix(vec3(.59,.42,.23),vec3(1.,.986,.857),density),light);
  fog+=(1.-edge)*vec3(.155,.117,.094);
  float fire=exp(-38.*rad*rad)*(.21+.46*mist)*(1.-smoothstep(.26,.58,t));
  vec2 g=(xy-vec2(.03*sin(t*8.+xy.y*13.),t*.37))*20.;
  float spark=step(.879,rnd(floor(g)))*(1.-smoothstep(.01,.145,length((fract(g)-.5)*vec2(1.5,.74))));
  spark*=1.-smoothstep(.19,.42,rad);
  gl_FragColor=vec4(mix(fog,ember,fire)+ember*spark,min(1.,(a*.97+fire*.67+spark)*soft));
 }`;
// Tiled turbulence, computed once for all twenty pieces. Three texture
// reads per fragment keep the effect inexpensive even in the gallery.
let smokeTex;
function turbulence(){
 if(smokeTex)return smokeTex;
 const n=128,ink=new Uint8Array(n*n*4);
 let seed=95432;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const smooth=v=>v*v*(3-2*v),mix=(a,b,t)=>a+(b-a)*t;
 const layers=[8,16,32,64,128].map(k=>{
   const r=Array.from({length:k*k},random);
   const get=(x,y)=>r[(x%k)+k*(y%k)];
   return (u,v)=>{
     const x=u*k,y=v*k,i=x|0,j=y|0,a=smooth(x-i),b=smooth(y-j);
     return mix(mix(get(i,j),get(i+1,j),a),mix(get(i,j+1),get(i+1,j+1),a),b);
   }
 });
 for(let i=0;i<n*n;i++){
   let d=0;for(let j=0;j<5;j++)d+=layers[j]((i%n)/n,(i/n|0)/n)*(.52*(.51**j));
   ink[i*4]=Math.round(Math.min(1,d)*255);ink[i*4+3]=255;
 }
 const map=smokeTex=new T.DataTexture(ink,n,n);
 map.minFilter=map.magFilter=T.LinearFilter;map.wrapS=map.wrapT=T.RepeatWrapping;
 map.needsUpdate=true;return map;
}
export function dissolve(shell,t){
 let fx=shell.userData.fx;
 if(t>=1){
   if(fx&&fx.active){
     shell.material=fx.clean;fx.old.visible=fx.plume.visible=fx.active=false;
   }
   return;
 }
 if(!fx){
  const old=new T.Mesh(shell.geometry,shell.material.clone());
  const plume=new T.Mesh(mistGeometry,new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,
    uniforms:{vapour:{value:turbulence()},time:{value:0},light:{value:0}},vertexShader:mistVertex,fragmentShader:mistFragment}));
  plume.renderOrder=4;plume.frustumCulled=false;
  shell.add(old,plume);fx=shell.userData.fx={old,plume,fresh:shell.material.clone()};
 }
 if(shell.material!==fx.fresh){
   fx.clean=shell.material;
   const u=fx.clean.uniforms,white=!!u.ivory.value;
   const source=stone('angel',!!fx.clean.defines.DETAIL);
   fx.old.geometry=source;
   fx.old.material.uniforms.ivory.value=fx.fresh.uniforms.ivory.value=+white;
   fx.old.material.uniforms.rank.value=0;
   fx.fresh.uniforms.rank.value=u.rank.value;
   fx.plume.material.uniforms.light.value=+(u.rank.value===2);
   shell.material=fx.fresh;
 }
 const progress=T.MathUtils.smootherstep(t,.08,.77);
 fx.active=fx.plume.visible=true;
 fx.plume.material.uniforms.time.value=t;
 fx.old.visible=progress<1;
 fx.old.material.uniforms.leaving.value=1;
 fx.old.material.uniforms.phase.value=fx.fresh.uniforms.phase.value=progress;
}



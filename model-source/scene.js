import * as T from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
// Units are squares. Camera and the accessible grid use the same projection.
// Artwork in fixed coordinates. The small signs never use a platform font.
// Digits have a 70 x 100 em, the Roman capitals a 100 x 100 em.
const engraving={
 '0':'M35 0C58 0 69 18 69 50S58 100 35 100 1 82 1 50 12 0 35 0Z M35 11C25 11 23 26 23 50S25 89 35 89 47 74 47 50 45 11 35 11Z',
 '1':'M6 17L37 1H47V80Q47 88 64 88V98H7V88Q25 88 25 80V22L8 27Z',
 '2':'M3 98V86Q23 65 34 50C42 38 44 31 43 24 41 13 29 10 22 15C16 19 23 22 22 29A10 10 0 0 1 2 27C2 10 17 0 35 0 56 0 68 11 67 27 66 46 50 57 21 78H49Q56 78 59 67H69L66 98Z',
 '3':'M5 19C8 5 26 0 37 0 56 0 67 10 66 24 66 37 56 44 45 47 61 50 69 58 69 72 69 91 51 100 33 100 11 100 0 90 1 78A10 10 0 0 1 21 78C21 83 17 84 21 87 33 94 46 87 46 72Q46 54 20 54V43Q44 43 44 25C44 11 33 7 23 12 18 15 24 17 24 23A10 10 0 0 1 5 19Z',
 '4':'M1 64L39 1H57V62H70V76H57V82Q57 89 67 89V98H21V89Q35 89 35 82V76H1Z M35 62V25L13 62Z',
 '5':'M13 2H65L62 20H23L20 38C41 30 69 37 69 66 69 89 51 100 32 100 14 100 2 92 1 80A10 10 0 0 1 21 78C22 85 16 86 24 89 39 93 47 83 47 68 47 50 33 43 14 52L6 48Z',
 '6':'M23 46C37 32 68 36 69 67 70 87 55 100 36 100 13 100 1 82 1 54 1 20 18 0 41 0 57 0 67 8 67 18A10 10 0 0 1 47 18C47 14 50 11 43 10 30 9 24 23 23 46Z M23 60C23 81 27 90 36 90S48 81 48 69 44 49 35 49Q28 49 23 55Z',
 '7':'M4 2H69V13C49 41 41 66 41 86Q41 100 28 100C17 100 14 91 18 79 22 63 36 41 53 21H23Q14 21 11 34H1Z',
 '8':'M18 49C-11 29 4 0 36 0 67 0 78 27 54 45 85 66 67 100 34 100 1 100-12 68 18 49Z M43 40C56 23 47 10 35 10 20 10 15 27 43 40Z M27 55C13 68 17 90 35 90 53 90 56 69 27 55Z',
 '9':'M47 54C33 68 2 64 1 33 0 13 15 0 34 0 57 0 69 18 69 46 69 80 52 100 29 100 13 100 3 92 3 82A10 10 0 0 1 23 82C23 86 20 89 27 90 40 91 46 77 47 54Z M47 40C47 19 43 10 34 10S22 19 22 31 26 51 35 51Q42 51 47 45Z',
 'D':'M2 1H45C81 1 98 19 98 50S81 99 45 99H2V89H13V11H2Z M37 12V88H46C65 88 73 77 73 50S65 12 46 12Z',
 'E':'M5 1H92V29H81L75 12H40V43H60L64 31H74V67H64L60 54H40V88H76L84 69H95L93 99H5V89H16V11H5Z',
 'A':'M0 99V89H9L44 1H59L93 89H100V99H53V89H65L58 70H29L22 89H34V99Z M33 59H54L44 29Z',
 'T':'M2 1H98V31H87L80 12H62V89H76V99H24V89H38V12H20L13 31H2Z',
 'H':'M0 1H45V11H34V42H66V11H55V1H100V11H90V89H100V99H55V89H66V54H34V89H45V99H0V89H10V11H0Z',
 '?':'M39 66C37 48 44 41 54 33C72 16 51 3 33 12C27 16 36 17 36 24A11 11 0 0 1 14 23C14 8 29 0 51 0C72 0 85 9 85 24 85 44 55 44 55 66Z M48 75A12.3 12.3 0 1 0 48 99.6 12.3 12.3 0 1 0 48 75Z'
};
function mark(g,v,x,y,w,h,ink,stroke,weight=0){
 const width=/^[0-9]$/.test(v)?70:100,p=new Path2D(engraving[v]);
 g.save();g.translate(x-w/2,y-h/2);g.scale(w/width,h/100);
 if(weight){g.strokeStyle=stroke;g.lineJoin='round';g.lineWidth=weight;g.stroke(p)}
 g.fillStyle=ink;g.fill(p,'evenodd');g.restore();
}
function faceArt(g,o,white){
 const ink=white?'#171710':'#fffcf1',rim=white?'#8c6933':'#e1be79';
 // The plaque runs from 0 to 256. The cradled bottom corners stay clear.
 const type=o.kind,arch=type==='arch',unknown=type==='hidden'&&!o.letter;
 mark(g,o.letter||'?',128,unknown?124:75,arch?106:116,unknown?134:108,ink);
 if(unknown)return;
 g.beginPath();g.lineWidth=16;g.strokeStyle=g.fillStyle=ink;
 if(type==='angel'||arch){
  g.ellipse(128,188,60,28,0,0,2*Math.PI);g.stroke();
  if(arch){
   g.beginPath();g.ellipse(128,188,30,11,0,0,2*Math.PI);g.lineWidth=10;g.stroke();
   for(const sign of [1,-1]){
    g.save();g.translate(128,188);g.scale(sign,1);
    g.beginPath();g.moveTo(63,-12);g.lineTo(112,-33);g.lineTo(99,9);g.lineTo(65,15);g.fill();
    g.fillStyle=rim;g.fillRect(90,-160,15,115);g.restore();
   }
  }
 }else if(type==='devil'){
  g.moveTo(49,153);g.lineTo(128,192);g.lineTo(207,153);
  g.lineTo(173,213);g.lineTo(128,232);g.lineTo(83,213);g.closePath();g.fill();
 }else mark(g,'?',128,190,70,74,ink);
}
function numberArt(g,n,white){
 const ink=white?'#161713':'#fffef6',ring=white?'#fff7e9':'#0e0f0e';
 if(+n===10){
  mark(g,'1',69,80,96,126,ink,ring,10);
  mark(g,'0',174,80,94,126,ink,ring,10);
 }else mark(g,String(n),128,80,104,134,ink,ring,11);
}
export function makeTable(canvas,marble,fail){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:false});
 renderer.setClearColor(0,0);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(10,1,30,60);
 const mesh=(geo,mat,parent,x=0,y=0,z=0)=>{
   const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m;
 };
 const phong=(color,specular=0x363636,shininess=35)=>new T.MeshPhongMaterial({color,specular,shininess});
 scene.add(new T.HemisphereLight(0xfffcf6,0xb1b0a9,1.69));
 function light(color,power,x,y,z){const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l)}
 light(0xfff9ef,1.75,-5,-3,8);light(0xe0eaff,1.04,4,6,4);light(0xfff9ee,.45,4,-5,2);
 const gold=phong(0xc6a05b,0xffefc0,18),bronze=phong(0x8a673e,0xeaca92,26),frame=phong(0x242922,0x666967);
 const round=(w,h,d,r)=>new RoundedBoxGeometry(w,h,d,2,r);
 for(const [size,d,z,mat] of [[.29,.16,-.215,frame],[.295,.033,-.145,gold],[.31,.13,-.075,frame],[.245,.02,-.009,bronze],[.21,.02,-.003,frame],[.075,.014,.006,gold],[.035,.012,.009,frame]]){
   mesh(round(7+size,8+size,d,Math.min(.033,d/2)),mat,scene,0,0,z);
 }
 function texture(c){
   const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t;
 }
 const stone=marble.map(c=>new T.MeshPhongMaterial({map:texture(c),specular:0x181814,shininess:32}));
 const tiles=[[],[]],corners=[];
 for(let r=0;r<8;r++)for(let c=0;c<7;c++){
    const box=round(.997,.997,.072,.017),uv=box.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)+(c*5+r*7)%3)/3,(uv.getY(i)+(r*5+c*2)%3)/3);
    box.translate(c-3,3.5-r,-.017);
    if((r===0||r===7)&&(c===0||c===6))corners.push(mesh(box,stone[r%2],scene));
    else tiles[(r+c)%2].push(box);
 }
 tiles.forEach((arr,i)=>mesh(mergeGeometries(arr),stone[i],scene));
 // The shape follows the two original title pieces. Units are proportions of
 // a full statuette, with Y along the turned shaft and +Z towards the player.
 const lathe=list=>new T.LatheGeometry(list.map(p=>new T.Vector2(...p)),48).toNonIndexed();
 const foot=lathe([
  [0,0],[.277,0],[.301,.003],[.321,.01],[.329,.018],[.33,.029],[.33,.081],
  [.328,.092],[.323,.104],[.311,.116],[.299,.121],[.254,.127],[.241,.13],
  [.231,.138],[.224,.146],[.224,.151],[.211,.156],[.211,.163],[.195,.17],
  [.179,.184],[.163,.203],[.147,.231],[.138,.264],[.136,.284],[.139,.316],
  [.148,.335],[.161,.345],[.169,.35],[.17,.36],[.186,.364],[.196,.373],
  [.199,.386],[.193,.399],[.175,.412],[.134,.423],[0,.423]
 ]);
 const plaque=round(.53,.596,.145,.035).translate(0,.702,0);
 // Rolled porcelain / obsidian cradle. The little turned-up tips overlap
 // the two front corners, leaving a pocket around the plaque.
 const cradlePath=new T.CurvePath();
 const v=(x,y,z)=>new T.Vector3(x,y,z);
 cradlePath.add(new T.CubicBezierCurve3(v(-.261,.515,.053),v(-.26,.456,.061),v(-.248,.42,.061),v(-.191,.42,.061)));
 cradlePath.add(new T.LineCurve3(v(-.191,.42,.061),v(.191,.42,.061)));
 cradlePath.add(new T.CubicBezierCurve3(v(.191,.42,.061),v(.248,.42,.061),v(.26,.456,.061),v(.261,.515,.053)));
 const cradle=new T.TubeGeometry(cradlePath,48,.037,14,false).toNonIndexed();
 const tips=[-1,1].map(side=>new T.SphereGeometry(.037,16,10).translate(side*.261,.515,.053).toNonIndexed());
 const statue=mergeGeometries([foot,plaque,cradle,...tips]);
 // Polished studio lighting: two tall softboxes, edges and contact tones.
 const material=porcelain=>new T.ShaderMaterial({
   uniforms:{ivory:{value:porcelain?1:0}},
   vertexShader:`
     varying vec3 N;
     varying vec3 P;
     void main(){
       N=normalize(normalMatrix*normal);
       P=position;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`
     uniform float ivory;
     varying vec3 N;
     varying vec3 P;
     float bell(float t) { return exp(-t*t); }
     void main(){
       vec3 n=normalize(N);
       float l=dot(n,normalize(vec3(-.53,.83,.75)));
       vec3 r=reflect(vec3(0.,0.,-1.),n);
       float rim=pow(1.-max(n.z,0.),3.);
       float strip=bell((r.x+.79)/.19)*bell((r.y-.10)/.78)*smoothstep(-.5,.12,r.z);
       float silk=bell((r.x-.86)/.125)*bell((r.y-.22)/.83)*smoothstep(-.3,.25,r.z);
       float top=bell((r.y-.84)/.22)*smoothstep(-.25,.32,r.z)*(.44+.55*max(-r.x,0.));
       float glint=pow(max(0.,dot(n,normalize(vec3(-.38,.63,.77)))),31.);
       float amb=clamp(dot(n,normalize(vec3(.1,.95,.28)))*.36+.63,0.,1.);
       float contact=.17*bell((P.y-.378)/.046)+.15*bell((P.y-.146)/.016);
       float plane=smoothstep(.43,.55,P.y)*smoothstep(.9,.995,n.z);
       float gradient=.4+P.y*.40-P.x*.64;
       vec3 alabaster=vec3(.965,.928,.86)*(.70+.21*max(l,0.)+.17*amb-contact);
       vec3 onyx=vec3(.076,.075,.078)*(.57+amb+.18*l-contact*2.);
       vec3 glaze=mix(onyx,alabaster,ivory);
       vec3 field=mix(vec3(.051,.049,.051)+vec3(.076,.078,.086)*gradient,vec3(.836,.799,.74)+.098*gradient,ivory);
       glaze=mix(glaze,field,plane);
       vec3 shine=vec3(.97,.985,1.)*(strip*.39+silk*.275+glint*.54+top*.48+rim*.16);
       float edges=1.-smoothstep(.52,.96,n.z);
       float neck=smoothstep(.16,.22,P.y)*(1.-smoothstep(.32,.365,P.y));
       glaze=mix(glaze,mix(vec3(.066,.064,.064),vec3(.942,.906,.836),ivory),neck*.72);
       glaze+=shine*mix(1.13,.48,ivory)*(1.-neck*.83);
       glaze+=mix(vec3(.178,.18,.191),vec3(-.19,-.19,-.18),ivory)*edges*(.45+.52*plane+.21*amb);
       glaze+=mix(vec3(.17),vec3(-.10),ivory)*rim;
       gl_FragColor=vec4(glaze,1.);
     }`
 });
 const finishes=[material(true),material(false)];
 // Use independent, bounded decals. The footprint of 10 is wider, its
 // vertical padding is preserved. Nothing is printed below a font baseline.
 function decal(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const ctx=c.getContext('2d');paint(ctx);
  const map=texture(c);map.anisotropy=1;
  // Keep the edge of each numeral legible when it is only a few pixels high.
  const ink=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
  ink.onBeforeCompile=program=>{
    program.fragmentShader=program.fragmentShader.replace('#include <map_fragment>',`
       vec4 markTexel=texture2D(map,vMapUv,-.45);
       diffuseColor*=vec4(markTexel.rgb,smoothstep(.04,.96,markTexel.a));`);
  };
  return ink;
 }
 const faces=new Map(),numbers=new Map();
 function face(p,white){
  const k=[white,p.kind,p.letter].join('/');
  if(!faces.has(k))faces.set(k,decal(256,256,g=>faceArt(g,p,white)));
  return faces.get(k);
 }
 function number(p,white){
  const k=p.num+(white?'w':'b');
  if(!numbers.has(k))numbers.set(k,decal(256,256,g=>{g.scale(1,1.6);numberArt(g,p.num,white)}));
  return numbers.get(k);
 }
 const faceGeo=new T.PlaneGeometry(.498,.524),numGeo=new T.PlaneGeometry(.418,.251);
 const silhouette=new T.Scene(),front=new T.OrthographicCamera(-4,4,4,-4,.1,60);
 front.position.set(0,0,25);
 renderer.autoClear=false;
 const shade=document.createElement('canvas');shade.width=shade.height=128;
 const g=shade.getContext('2d'),grad=g.createRadialGradient(64,64,0,64,64,64);
 for(const [at,a] of [[0,.92],[.45,.72],[.65,.37],[.85,.10],[1,0]])grad.addColorStop(at,'rgba(14,10,6,'+a+')');
 g.fillStyle=grad;g.fillRect(0,0,128,128);
 const shadowMat=new T.MeshBasicMaterial({map:texture(shade),transparent:true,depthWrite:false}),shadowGeo=new T.PlaneGeometry(.89,.355);
 const pieces=Array.from({length:20},()=>{
   const holder=new T.Group(),base=new T.Group();silhouette.add(holder);holder.add(base);
   const shadow=mesh(shadowGeo,shadowMat,scene);
   const shell=mesh(statue,finishes[0],base);
   const faceMesh=mesh(faceGeo,finishes[0],base,0,.703,.075);
   const numberMesh=mesh(numGeo,finishes[0],base,0,.272,.213);
   return {holder,base,shadow,shell,faceMesh,numberMesh};
 });
 let raf=0,size='',dead=false;
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=true;cancelAnimationFrame(raf);fail()});
 canvas.addEventListener('webglcontextrestored',()=>{dead=false});
 function draw(data){
  if(dead)throw Error('WebGL context unavailable');
  cancelAnimationFrame(raf);
  const {angle,unit,w,h,items,motion,black}=data,a=angle*Math.PI/180;
  const tag=[unit,w,h,devicePixelRatio,angle].join('/');
  if(size!==tag){
   const ratio=Math.min(3,Math.max(2.9,devicePixelRatio),1680/(unit*h));
   renderer.setSize(Math.round(unit*w*ratio),Math.round(unit*h*ratio),false);
   camera.aspect=w/h;camera.fov=360/Math.PI*Math.atan(h/88);
   camera.position.set(0,-44*Math.sin(a),44*Math.cos(a));camera.lookAt(0,0,0);camera.updateProjectionMatrix();
   camera.updateMatrixWorld();
   front.left=-w/2;front.right=w/2;front.top=h/2;front.bottom=-h/2;front.updateProjectionMatrix();
   size=tag;
  }
  corners.forEach((q,i)=>q.material=stone[+(i<2?!black:black)]);
  // The square determines the projected position, dimensions and contact point.
  // A separate shallow view of the actual meshes preserves the title profile
  // on the steep board. Occupied neighbours keep distinct silhouettes.
  const tilt=(angle-27)/10, pitch=(7+tilt*5)*Math.PI/180;
  const projected=new T.Vector3();
  function place(m,p,x,y,lift=0,arcing=false){
    const pos=(y)=>projected.set(x,y,.019).project(camera);
    const top=pos(y+.5).y*h/2,bottom=pos(y-.5).y*h/2;
    const span=top-bottom,sx=pos(y).x*w/2;
    const scale=span*.944/(Math.cos(pitch)+.39*Math.sin(pitch));
    m.holder.position.set(sx,bottom+span*.029+scale*.33*Math.sin(pitch)+lift*span,arcing?7:-y);
    m.holder.scale.set(scale*(1.055+.081*tilt),scale,scale);
    m.base.rotation.set(pitch+.11*lift,Math.atan2(-x,44),0,'XYZ');
    m.shadow.position.set(x+.035,y-.36,.024);m.shadow.scale.setScalar(1-lift*.91);
  }
  let moving;
  pieces.forEach((m,i)=>{
    const p=items[i];m.holder.visible=m.shadow.visible=!!p;if(!p)return;
    const white=p.side==='white';
    m.shell.material=finishes[white?0:1];m.faceMesh.material=face(p,white);m.numberMesh.material=number(p,white);
    if(motion&&p.id===motion.id)moving={p,m};
    else place(m,p,p.x,p.y,p.selected?.034:0);
  });
  function frame(){
    if(moving){
      const {p,m}=moving,t=Math.min(1,Math.max(0,(Date.now()-motion.at)/motion.duration)),k=t*t*(3-2*t);
      place(m,p,p.x+(1-k)*motion.dx,p.y+(1-k)*motion.dy,.165*Math.sin(t*Math.PI),true);
      if(t<1)raf=requestAnimationFrame(frame);
    }
    renderer.clear();
    renderer.render(scene,camera);
    renderer.clearDepth();
    renderer.render(silhouette,front);
  }
  frame();
 }
 // Detail view reuses exactly the same geometry and the current public decals.
 // Its very small drawing buffer is allocated on the first long press only.
 let study;
 function inspect(p,output,yaw){
   if(!study){
     const painter=new T.WebGLRenderer({canvas:output,alpha:true,antialias:true,powerPreference:'low-power'});
     painter.setSize(288,360,false);
     const room=new T.Scene(),lens=new T.OrthographicCamera(-.46,.46,1.053,-.097,.1,15);
     lens.position.z=6;
     const form=new T.Group();room.add(form);
     const body=mesh(statue,finishes[0],form);
     const sign=mesh(faceGeo,finishes[0],form,0,.703,.075);
     // A turned, round base can be viewed independently of the plaque.
     // Keep a readable number centred on its neck even when inspecting from the side.
     const dial=new T.Group();room.add(dial);
     const num=mesh(numGeo,finishes[0],dial,0,.272,.213);
     study={painter,room,lens,form,body,sign,dial,num};
   }
   const {painter,room,lens,form,body,sign,dial,num}=study;
   if(painter.getContext().isContextLost())return false;
   const white=p.side==='white';
   form.rotation.set(.121,yaw,0,'XYZ');
   dial.rotation.set(.121,yaw*(+p.num===10 ? .035:.4),0,'XYZ');
   num.scale.x=+p.num===10 ? .89:1;
   body.material=finishes[white?0:1];
   sign.material=face(p,white);num.material=number(p,white);
   painter.render(room,lens);return true;
 }
 return {draw,inspect,stop:()=>cancelAnimationFrame(raf)};
}

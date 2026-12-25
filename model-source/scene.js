import {adorn,dissolve} from './statues.js';
export {createGallery} from './gallery.js';
import * as T from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
// World units use the width of a tile. One camera projects the entire board.
const PITCH=1.26,HEIGHT=.985,D=29;
const radians=deg=>deg*Math.PI/180;
export function view(angle,azimuth,figures=false){
  const a=radians(angle),b=radians(azimuth),cs=Math.cos(a),sn=Math.sin(a),c=Math.cos(b),s=Math.sin(b);
  let left=Infinity,right=-Infinity,top=-Infinity,bottom=Infinity;
  function include(x,y,z){
    const v=y*c-x*s,k=D/(D+v*sn-z*cs);
    const X=(x*c+y*s)*k,Y=(cs*v+sn*z)*k;
    left=Math.min(left,X);right=Math.max(right,X);
    bottom=Math.min(bottom,Y);top=Math.max(top,Y);
  }
  for(const r of [1,-1])for(const t of [-1,1]){
    for(const z of [-.38,0])include(r*3.66,t*4.16*PITCH,z);
    for(const h of [0,figures?1.36:HEIGHT+.19])include(r*(figures?3.46:3.34),t*(3.5*PITCH+(figures? .24:.12)),h);
  }
  return {angle,azimuth,pitch:PITCH,distance:D,cx:(left+right)/2,cy:(bottom+top)/2,w:right-left+.11,h:top-bottom+.14};
}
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
 mark(g,o.letter||'?',128,unknown?127:78,arch?123:144,unknown?155:131,ink);
 if(unknown)return;
 g.beginPath();g.lineWidth=16;g.strokeStyle=g.fillStyle=ink;
 if(type==='angel'||arch){
  g.ellipse(128,197,68,32,0,0,2*Math.PI);g.stroke();
  if(arch){
   g.beginPath();g.ellipse(128,195,33,12,0,0,2*Math.PI);g.lineWidth=10;g.stroke();
   for(const sign of [1,-1]){
    g.save();g.translate(128,195);g.scale(sign,1);
    g.beginPath();g.moveTo(63,-12);g.lineTo(112,-33);g.lineTo(99,9);g.lineTo(65,15);g.fill();
    g.fillStyle=rim;g.fillRect(89,-174,15,132);g.restore();
   }
  }
 }else if(type==='devil'){
  g.moveTo(40,154);g.lineTo(128,192);g.lineTo(216,154);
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
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(20,1,5,55);
 camera.up.set(0,0,1);
 // The board lies on XY. The polished playing surface is the z=0 plane.
 const board=new T.Group();scene.add(board);board.scale.y=PITCH;board.position.z=-.019;
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=T.PCFSoftShadowMap;
 const mesh=(geo,mat,parent,x=0,y=0,z=0)=>{
   const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m;
 };
 const phong=(color,specular=0x363636,shininess=35)=>new T.MeshPhongMaterial({color,specular,shininess});
 scene.add(new T.HemisphereLight(0xfffcf6,0xb1b0a9,1.69));
 function light(color,power,x,y,z){const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l);return l}
 const sun=light(0xfff9ef,1.75,-4.5,-3,8);
 sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-6.5,right:6.5,top:6.5,bottom:-6.5,near:1,far:21});
 sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0003;sun.shadow.normalBias=.009;
 light(0xe0eaff,1.04,4,6,4);light(0xfff9ee,.45,4,-5,2);
 const gold=phong(0xc6a05b,0xffefc0,18),bronze=phong(0x8a673e,0xeaca92,26),frame=phong(0x242922,0x666967);
 const round=(w,h,d,r)=>new RoundedBoxGeometry(w,h,d,2,r);
 for(const [size,d,z,mat] of [[.29,.16,-.215,frame],[.295,.033,-.145,gold],[.31,.13,-.075,frame],[.245,.02,-.009,bronze],[.21,.02,-.003,frame],[.075,.014,.006,gold],[.035,.012,.009,frame]]){
   mesh(round(7+size,8+size,d,Math.min(.033,d/2)),mat,board,0,0,z);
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
    if((r===0||r===7)&&(c===0||c===6))corners.push(mesh(box,stone[r%2],board));
    else tiles[(r+c)%2].push(box);
 }
 tiles.forEach((arr,i)=>mesh(mergeGeometries(arr),stone[i],board));

 board.children.forEach(m=>m.receiveShadow=true);
 // The shape follows the two original title pieces. Units are proportions of
 // a full statuette, with Y along the turned shaft and +Z towards the player.
 const lathe=list=>new T.LatheGeometry(list.map(p=>new T.Vector2(...p)),48).toNonIndexed();
 const foot=new T.LatheGeometry([
  [0,0],[.277,0],[.301,.003],[.321,.01],[.329,.018],[.33,.029],[.33,.081],
  [.328,.092],[.323,.104],[.311,.116],[.299,.121],[.254,.127],[.241,.13],
  [.231,.138],[.224,.146],[.224,.151],[.211,.156],[.211,.163],[.195,.17],
  [.179,.184],[.163,.203],[.147,.231],[.138,.264],[.136,.284],[.139,.316],
  [.148,.335],[.161,.345],[.169,.35],[.17,.36],[.186,.364],[.196,.373],
  [.199,.386],[.193,.399],[.175,.412],[.134,.423],[0,.423]
 ].map(q=>new T.Vector2(...q)),80);
 const plaque=round(.568,.596,.111,.028).translate(0,.702,.0195);
 // Rolled porcelain / obsidian cradle. The little turned-up tips overlap
 // the two front corners, leaving a pocket around the plaque.
 const cradlePath=new T.CurvePath();
 const v=(x,y,z)=>new T.Vector3(x,y,z);
 cradlePath.add(new T.CubicBezierCurve3(v(-.261,.515,.053),v(-.26,.456,.061),v(-.248,.42,.061),v(-.191,.42,.061)));
 cradlePath.add(new T.LineCurve3(v(-.191,.42,.061),v(.191,.42,.061)));
 cradlePath.add(new T.CubicBezierCurve3(v(.191,.42,.061),v(.248,.42,.061),v(.26,.456,.061),v(.261,.515,.053)));
 const cradle=new T.TubeGeometry(cradlePath,48,.037,14,false).toNonIndexed();
 const tips=[-1,1].map(side=>new T.SphereGeometry(.037,16,10).translate(side*.261,.515,.053).toNonIndexed());
 // The number follows the turned surface rather than being carried on
 // a separate card. A wider waist supports the two digits of 10.
 const sweep=(a,b,x)=>{const u=Math.min(1,Math.max(0,(x-a)/(b-a)));return u*u*(3-2*u)};
 function relief(x,y){return .211-.49*(y-.245)-1.34*x*x}
 function turned(double){
   const geo=foot.clone();
   const pos=geo.attributes.position;
   for(let i=0;i<pos.count;i++){
     const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),r=Math.hypot(x,z);
     if(y<.12||y>.397||r===0)continue;
     const k=sweep(.121,.157,y)*(1-sweep(.342,.393,y));
     const side=(double ? .188 : .14)+2.2*(y-.268)*(y-.268);
     const X=x*(1+k*Math.max(0,side/r-1));
     const front=sweep(.02,.413,z/r);
     const blend=sweep(.119,.137,y)*(1-sweep(.343,.382,y))*front;
     const Z=z+(relief(X,y)-z)*blend;
     pos.setXYZ(i,X,y,Z);
   }
   geo.computeVertexNormals();
   return mergeGeometries([geo.toNonIndexed(),plaque,cradle,...tips]);
 }
 const forms=[turned(false),turned(true)];
 const band=lathe([[.3298,.038],[.331,.04],[.331,.051],[.3298,.053]]);
 const trim=new T.MeshStandardMaterial({color:0xbb9956,metalness:.38,roughness:.3});
 // Polished studio lighting: two tall softboxes, edges and contact tones.
 const material=porcelain=>new T.ShaderMaterial({
   uniforms:{ivory:{value:porcelain?1:0}},
   vertexShader:`
     varying vec3 N;
     varying vec3 raw;
     varying vec3 P;
     void main(){
       N=normalize(normalMatrix*normal);
       P=position;raw=normal;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`
     uniform float ivory;
     varying vec3 N;
     varying vec3 raw;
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
       float plane=smoothstep(.43,.55,P.y)*smoothstep(.9,.995,raw.z);
       float gradient=.4+P.y*.40-P.x*.64;
       vec3 alabaster=vec3(.965,.928,.86)*(.645+.22*max(l,0.)+.15*amb-contact);
       vec3 onyx=vec3(.076,.075,.078)*(.57+amb+.18*l-contact*2.);
       vec3 glaze=mix(onyx,alabaster,ivory);
       vec3 field=mix(vec3(.051,.049,.051)+vec3(.076,.078,.086)*gradient,vec3(.836,.799,.74)+.098*gradient,ivory);
       glaze=mix(glaze,field,plane);
       vec3 shine=vec3(.97,.985,1.)*(strip*.39+silk*.275+glint*.54+top*.48+rim*.16);
       float edges=1.-smoothstep(.49,.96,n.z);
       float neck=smoothstep(.16,.22,P.y)*(1.-smoothstep(.32,.365,P.y));
       glaze=mix(glaze,mix(vec3(.066,.064,.064),vec3(.942,.906,.836),ivory),neck*.72);
       glaze+=shine*mix(1.13,.42,ivory)*(1.-neck*.83);
       glaze+=mix(vec3(.178,.18,.191),vec3(-.19,-.19,-.18),ivory)*edges*(.45+.52*plane+.21*amb);
       glaze+=mix(vec3(.17),vec3(-.10),ivory)*rim;
       float faceMask=smoothstep(.89,.999,raw.z)*smoothstep(.46,.53,P.y);
       glaze=mix(glaze,field,faceMask*.85);
       float bed=smoothstep(.135,.182,P.y)*(1.-smoothstep(.309,.354,P.y))*smoothstep(.67,.861,raw.z);
       glaze=mix(glaze,mix(vec3(.077,.076,.08),vec3(.956,.925,.852),ivory),bed*.87);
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
 const faceGeo=new T.PlaneGeometry(.529,.532),numGeo=new T.PlaneGeometry(.395,.195,28,10);
 const np=numGeo.attributes.position;
 for(let i=0;i<np.count;i++){
   const x=np.getX(i),y=np.getY(i)+.249;
   np.setXYZ(i,x,y,relief(x,y)+.0033);
 }
 // A floating cartouche is projected at the foot of a statue. Its text is
 // screen-aligned for every camera angle, including the lowest preset.
 const nameplates=new Map(),labelGeo=new T.PlaneGeometry(.738,.285);
 function nameplate(p){
  const white=p.side==='white',k=p.kind,key=[p.side,k,p.letter,p.num].join('-');
  if(!nameplates.has(key)){
   const label=decal(288,112,g=>{
    const ink=white?'#12140e':'#fff8e6',rim=white?'#917241':'#dbb877';
    const panel=(x,ink)=>{
      const s=12,a=288-x,b=112-x;
      g.fillStyle=ink;g.beginPath();g.moveTo(x+s,x);g.lineTo(a-s,x);
      g.lineTo(a,x+s);g.lineTo(a,b-s);g.lineTo(a-s,b);g.lineTo(x+s,b);
      g.lineTo(x,b-s);g.lineTo(x,x+s);g.closePath();g.fill()
    };
    panel(1,white?'#514026':'#10100e');panel(5,white?'#b09a69':'#dcc08d');
    const fill=g.createLinearGradient(0,0,0,112);
    fill.addColorStop(0,white?'#fff9e9':'#353639');
    fill.addColorStop(1,white?'#f6efde':'#111114');panel(10,fill);
    const two=p.num===10,known=k!=='hidden'||p.letter;
    mark(g,p.letter||'?',known?65:75,56,known?82:90,74,ink);
    if(known){
      g.save();g.translate(two?136:148,55);
      g.strokeStyle=g.fillStyle=ink;
      if(k==='angel'||k==='arch'){
        g.lineWidth=10;g.beginPath();g.ellipse(0,0,24,14,0,0,2*Math.PI);g.stroke();
        if(k==='arch'){
         g.strokeStyle=rim;g.lineWidth=10;g.beginPath();g.moveTo(-20,-29);g.lineTo(20,-29);g.stroke();
        }
      }else if(k==='devil'){
        g.beginPath();g.moveTo(-29,-19);g.lineTo(0,-5);g.lineTo(29,-19);
        g.lineTo(17,10);g.lineTo(0,22);g.lineTo(-17,10);g.fill()
      }else mark(g,'?',0,0,44,56,ink);
      g.restore();
    }else{
      g.fillStyle=rim;g.save();g.translate(142,56);g.rotate(.785);g.fillRect(-7,-7,14,14);g.restore();
    }
    if(two){mark(g,'1',196,56,46,72,ink);mark(g,'0',241,56,46,72,ink)}
    else mark(g,''+p.num,224,56,58,74,ink)
   });
   label.depthTest=false;nameplates.set(key,label);
   if(nameplates.size>80){
     const k=nameplates.keys().next().value,expired=nameplates.get(k);
     expired.map.dispose();expired.dispose();nameplates.delete(k)
   }
  }
  return nameplates.get(key);
 }
 function caption(m,p){
   m.label.visible=!!p?.statue;
   if(!m.label.visible)return;
   m.label.material=nameplate(p);
   m.label.scale.setScalar(plaqueSize);
   m.label.quaternion.copy(camera.quaternion);m.label.userData.id=p.id;
 }
 function follow(m,x,y,z){
   if(!m.label.visible)return;
   const front=.14+(1-plaqueSize)*.22;
   m.label.position.set(x+Math.sin(bAngle)*front,y*PITCH-Math.cos(bAngle)*front,z+.143*plaqueSize);
 }
 let bAngle=0,plaqueSize=1;


 function statuette(parent){
    const root=new T.Group();parent.add(root);
    const shell=mesh(forms[0],finishes[0],root);shell.castShadow=true;
    const stripe=mesh(band,trim,root);
    const faceMesh=mesh(faceGeo,finishes[0],root,0,.703,.0765);
    const numberMesh=mesh(numGeo,finishes[0],root);
    return {root,shell,stripe,faceMesh,numberMesh};
 }
 function decorate(m,p,inspect=false){
    dissolve(m.shell,1);
    m.stripe.visible=m.faceMesh.visible=m.numberMesh.visible=!p.statue;
    if(p.statue){
      adorn(m.shell,p.statue,p.side==='white',inspect);
      return;
    }
    const white=p.side==='white';
    m.shell.geometry=forms[+(+p.num===10)];
    m.shell.material=finishes[white?0:1];
    m.faceMesh.material=face(p,white);
    m.numberMesh.material=number(p,white);
 }
 const shade=document.createElement('canvas');shade.width=shade.height=128;
 const g=shade.getContext('2d'),grad=g.createRadialGradient(64,64,0,64,64,64);
 for(const [at,a] of [[0,.95],[.48,.87],[.57,.65],[.69,.25],[.83,.055],[1,0]])grad.addColorStop(at,'rgba(24,17,9,'+a+')');
 g.fillStyle=grad;g.fillRect(0,0,128,128);
 const shadowMat=new T.MeshBasicMaterial({map:texture(shade),transparent:true,depthWrite:false}),shadowGeo=new T.PlaneGeometry(1.13,1.13);
 // Tile-local coordinates, independent of the camera. Both ends of a
 // forbidden edge remain inside the occupied tile, even on adjacent bans.
 const token=document.createElement('canvas');token.width=token.height=128;
 const pen=token.getContext('2d');
 for(const [r,tint] of [[63,'#8a142a'],[56,'#fffaf0'],[44,'#d01932']]){
    pen.beginPath();pen.arc(64,64,r,0,Math.PI*2);pen.fillStyle=tint;pen.fill();
 }
 pen.strokeStyle='#fffef5';pen.lineWidth=17;pen.lineCap='round';
 pen.beginPath();pen.moveTo(37,64);pen.lineTo(91,64);pen.stroke();
 const disc=new T.MeshBasicMaterial({map:texture(token),transparent:true,depthWrite:false,depthTest:false});
 const bar=new T.MeshBasicMaterial({color:0xc32438,transparent:true,depthWrite:false,opacity:.82});
 const insetX=.393,insetY=PITCH/2-.142;
 function pair(dx,dy){
   const pins=mergeGeometries([-1,1].map(s=>new T.PlaneGeometry(.186,.223).translate(dx*s,dy*s,.001)));
   const bridge=new T.PlaneGeometry(dx?dx*2:.024,dy?dy*2:.029);
   return {pins,bridge};
 }
 const across=pair(insetX,0),along=pair(0,insetY);
 const edges={up:[0,insetY,across],down:[0,-insetY,across],left:[-insetX,0,along],right:[insetX,0,along]};
 const pieces=Array.from({length:20},()=>{
    const m=statuette(scene);
    m.root.rotation.x=Math.PI/2;
    m.faceMesh.renderOrder=m.numberMesh.renderOrder=3;
    m.root.scale.setScalar(HEIGHT);
    m.label=mesh(labelGeo,finishes[0],scene);m.label.visible=false;m.label.renderOrder=6;
    m.shadow=mesh(shadowGeo,shadowMat,scene);
    m.ban=new T.Group();scene.add(m.ban);
    m.bridge=mesh(across.bridge,bar,m.ban);m.bridge.renderOrder=1;
    m.pins=mesh(across.pins,disc,m.ban);m.pins.renderOrder=2;
    return m;
 });
 // Tile frames are inlaid on the actual playing surface, and depth tested.
 // The ordinary DOM grid above it stays available to screen readers.
 const floorArt=document.createElement('canvas');
 const cellPx=144;
 floorArt.width=7*cellPx;floorArt.height=8*cellPx;
 const ctx=floorArt.getContext('2d'),pattern=texture(floorArt);
 const foil=new T.MeshBasicMaterial({map:pattern,transparent:true,depthWrite:false});
 const inlay=mesh(new T.PlaneGeometry(7,8*PITCH),foil,scene,0,0,.001);
 inlay.renderOrder=-3;
 const gate=new Path2D('M3 7h34v4H3zM6 11v22M10 11v22M30 11v22M34 11v22M4 34h8v3H4zM28 34h8v3h-8zM12 14l6 4v16l-6-3zM28 14l-6 4v16l6-3zM14.5 17v13M25.5 17v13M16 24h.2M24 24h-.2M15 5h10');
 let stamp='';
 function lay(cells,eng){
   const k=JSON.stringify(cells)+eng;
   if(k===stamp)return;
   stamp=k;
   const g=ctx;
   g.clearRect(0,0,floorArt.width,floorArt.height);
   function frame(ink,inset,thick){g.lineWidth=thick;g.strokeStyle=ink;g.strokeRect(inset,inset/1.2,100-2*inset,100-2*inset/1.2)}
   function wash(tint){g.fillStyle=tint;g.fillRect(1,1,98,98)}
   function spot(x,y,r,ink){g.fillStyle=ink;g.beginPath();g.ellipse(x,y,r,r*.94,0,0,Math.PI*2);g.fill()}
   for(const q of cells){
     const {i,cls,empty}=q;
     const has=name=>cls.split(' ').includes(name);
     g.save();g.translate((i%7)*cellPx,Math.floor(i/7)*cellPx);g.scale(cellPx/100,cellPx/100);
     g.lineCap='round';g.lineJoin='round';
     if(has('sanctuary')){
       const col=has('blackSan')?'#d8dbbd':'#505f48';
       frame('#a48b57',3,5);frame('#eee0ad8c',7,1.5);
       if(empty){
         g.save();g.translate(21,11);g.scale(1.45,1.29);g.strokeStyle=col;g.lineWidth=2;g.stroke(gate);g.restore();
         g.fillStyle=col;g.textAlign='center';g.font='bold '+(eng?13.5:16)+'px serif';
         g.fillText(eng?'Sanctuary':'聖 域',50,84,83);
       }
     }
     if(has('lastFrom')||has('lastTo')){
       wash(has('lastTo')?'#e5bd501a':'#ecc86535');
       frame(has('lastTo')?'#daa848':'#c6a359',3.2,5);frame('#ffecb3bf',6.6,1.8);
     }
     if(has('selCell')||has('capture')){
       wash('#529d7638');frame('#275341',5,9);frame('#a8f7d2',5,5);frame('#3b8868',5,2.5);
     }
     if(has('special')||has('swapPick')){
       frame('#946928',8.5,7);frame('#ffe194',8.5,4);
     }
     if(has('legal')&&empty){
       spot(50,50,16,'#182e2766');spot(50,49,14,'#f2ffeb');spot(50,49,10.2,'#327c60');
     }
     g.restore();
   }
   pattern.needsUpdate=true;
 }
 let prev,raf=0,size='',dead=false;
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=true;cancelAnimationFrame(raf);fail()});
 canvas.addEventListener('webglcontextrestored',()=>{dead=false;size=''});
 function draw(data){
  if(dead)throw Error('WebGL context unavailable');
  cancelAnimationFrame(raf);
  const {angle,azimuth,unit,w,h,items,motion,black,cx,cy}=data,a=radians(angle),b=radians(azimuth);
  bAngle=b;lay(data.cells,data.eng);
  const tag=[unit,w,h,devicePixelRatio,angle,azimuth,data.turning].join('/');
  if(size!==tag){
   const ratio=Math.min(3,Math.max(2.7,devicePixelRatio),1700/(unit*Math.max(h,w)));
   if(data.turning){
     if(canvas.width!==640||canvas.height!==640)renderer.setSize(640,640,false);
   }else renderer.setSize(Math.round(unit*w*ratio),Math.round(unit*h*ratio),false);
   camera.aspect=w/h;camera.fov=360/Math.PI*Math.atan(h/(2*D));
   camera.position.set(D*Math.sin(a)*Math.sin(b),-D*Math.sin(a)*Math.cos(b),D*Math.cos(a));
   camera.lookAt(0,0,0);
   camera.updateMatrixWorld();
   size=tag;
  }
  // Zoom in the projection itself. Keep the framebuffer the size of the
  // viewport and apply the same off-centre projection to the picking ray.
  const {zoom,panX,panY}=data;
  camera.zoom=zoom;
  camera.updateProjectionMatrix();
  camera.projectionMatrix.elements[8]=2*(cx*zoom/w-panX);
  camera.projectionMatrix.elements[9]=2*(cy*zoom/h+panY);
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  const detail=zoom>=1.72&&!data.turning;
  // Leave room for the folds of the robe and the base at close range.
  plaqueSize=Math.max(.58,zoom**(-.42));
  corners.forEach((q,i)=>q.material=stone[+(i<2?!black:black)]);
  function edge(m,p){
    m.ban.visible=!!p?.ban;
    if(!m.ban.visible)return;
    const [dx,dy,geo]=edges[p.ban];
    m.pins.geometry=geo.pins;m.bridge.geometry=geo.bridge;
    // At a diagonal, the nearer corner of a plaque projects over a pin.
    // Allow a small inset along the rank, keeping both ends aligned. The
    // engraved letters and digits are painted last and remain readable.
    const slant=sweep(6,25,Math.abs(azimuth));
    const span=1-(dy<0?.10:.225)*slant;
    m.ban.scale.y=span;
    m.ban.position.set(p.x+dx,p.y*PITCH+dy*span,.004);
  }
  function place(m,x,y,z=0){
    follow(m,x,y,z);
    m.root.position.set(x,y*PITCH,z);
    m.shadow.position.set(x+.012,y*PITCH+.009,.002);
    m.shadow.scale.setScalar(HEIGHT*(1-z*.78));
  }
  // A statue turns on its plinth. The plaque and no-return edge are separate.
  const facing=p=>p.statue?p.heading+(data.flipped?Math.PI:0):0;
  let moving,taken;const changes=[];
  pieces.forEach((m,i)=>{
    const p=items[i];edge(m,p);caption(m,p);m.root.visible=m.shadow.visible=!!p;if(!p)return;
    m.root.scale.setScalar(p.statue? .938:HEIGHT);
    m.shell.userData.id=p.id;
    m.root.rotation.y=facing(p);
    decorate(m,p,detail);
    if(p.statue&&p.changed&&Date.now()-p.changed<850)changes.push([m.shell,p.changed]);
    if(motion&&p.id===motion.id)moving={p,m};
    else place(m,p.x,p.y);
  });
  // Once captured, the identity is public. Use the vacant model slot
  // for its brief departure, without laying a flat sprite on the board.
  if(moving&&motion.capture&&items.length<pieces.length){
    taken=pieces[items.length];
    taken.shell.userData.id=null;decorate(taken,motion.capture,detail);
    taken.root.rotation.y=facing(motion.capture);
  }
  function frame(){
    let again=false;
    for(const [shell,at] of changes){
      const f=Math.max(0,(Date.now()-at)/850);dissolve(shell,f);
      if(f<1)again=true;
    }
    if(moving){
      const {p,m}=moving,t=Math.min(1,Math.max(0,(Date.now()-motion.at)/motion.duration)),k=t*t*(3-2*t);
      if(p.statue){
        // Pivot by the shorter arc as the statue lifts.
        const delta=p.heading-motion.fromHeading;
        const arc=Math.atan2(Math.sin(delta),Math.cos(delta));
        m.root.rotation.y=facing(p)-arc*(1-sweep(0,.55,t));
      }
      place(m,p.x+(1-k)*motion.dx,p.y+(1-k)*motion.dy,.18*Math.sin(t*Math.PI));
      m.ban.visible=!!p.ban&&t>.78;
      if(taken){
        const fraction=1-sweep(.04,.54,t);
        taken.root.visible=taken.shadow.visible=fraction>0;
        if(fraction>0){
          place(taken,p.x,p.y,.07*Math.sin(Math.PI*fraction));
          taken.root.scale.setScalar((motion.capture.statue? .938:HEIGHT)*fraction);
          taken.shadow.scale.multiplyScalar(fraction);
        }
      }
      if(t<1)again=true;
    }
    if(again)raf=requestAnimationFrame(frame);
    renderer.shadowMap.autoUpdate=false;
    renderer.shadowMap.needsUpdate=!!moving||prev!==items;
    prev=items;
    renderer.render(scene,camera);
  }
  frame();
 }
 const ray=new T.Raycaster();
 function pick(clientX,clientY){
   if(dead)return null;
   const r=canvas.getBoundingClientRect();
   if(!r.width||!r.height)return null;
   ray.setFromCamera({x:2*(clientX-r.left)/r.width-1,y:1-2*(clientY-r.top)/r.height},camera);
   const label=ray.intersectObjects(pieces.filter(m=>m.label.visible).map(m=>m.label),false)[0];
   if(label)return label.object.userData.id;
   const hit=ray.intersectObjects(pieces.filter(m=>m.root.visible&&m.shell.userData.id).map(m=>m.shell),false)[0];
   return hit?.object.userData.id||null;
 }
 // Independent close-up only while the player holds a piece.
 let study;
 function inspect(p,output,yaw){
   if(!study){
     const painter=new T.WebGLRenderer({canvas:output,alpha:true,antialias:true,powerPreference:'low-power'});
     painter.setSize(416,520,false);
     const room=new T.Scene(),lens=new T.PerspectiveCamera(14.2,.8,.1,12);
     lens.position.set(0,1.9,4.56);lens.lookAt(0,.465,0);
     room.add(new T.HemisphereLight(0xfffffc,0xfde5cb,1.8));
     const key=new T.DirectionalLight(0xfffcf6,2.1);key.position.set(-3,4,4);room.add(key);
     study={painter,room,lens,figure:statuette(room)};
   }
   const {painter,room,lens,figure}=study;
   if(painter.getContext().isContextLost())return false;
   figure.root.rotation.y=yaw;decorate(figure,p,true);
   figure.root.scale.setScalar(p.statue? .817:1);
   if(p.statue)lens.position.set(0,1.33,4.87);else lens.position.set(0,1.9,4.56);
   lens.lookAt(0,p.statue? .494:.465,0);
   painter.render(room,lens);return true;
 }
 return {draw,inspect,pick,stop:()=>cancelAnimationFrame(raf)};
}

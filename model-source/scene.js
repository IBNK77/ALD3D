import * as T from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
// Units are squares. Camera and the accessible grid use the same projection.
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
 // Lathed pedestal, gilt foot, beveled enamel plaque and engraved face.
 const body=[phong(0xfaf7f0,0xeee9da,22),phong(0x11131b,0xb3c2d3,28)];
 const lathe=points=>new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),48).rotateX(Math.PI/2);
 const pedestal=lathe([[0,0],[.27,0],[.293,.011],[.306,.028],[.306,.055],[.299,.067],[.271,.084],[.266,.1],[.25,.115],[.182,.127],[.154,.135],[.128,.155],[.106,.19],[.111,.203],[.12,.21],[0,.21]]);
 const foot=lathe([[.303,.03],[.309,.036],[.309,.046],[.303,.052]]);
 const collar=lathe([[.157,.13],[.162,.14],[.157,.152],[.13,.154]]);
 const backing=round(.614,.716,.108,.044),rim=round(.581,.692,.045,.021),enamel=round(.556,.667,.048,.021);
 const label=new T.PlaneGeometry(.545,.658);
 const faces=new Map();
 function paint(o){
  const k=[o.side,o.letter,o.kind,o.num].join('/');if(faces.has(k))return faces.get(k);
  const c=document.createElement('canvas');c.width=265;c.height=320;
  const g=c.getContext('2d'),white=o.side==='white',ink=white?'#141914':'#fffaf0',gold=white?'#94703d':'#ebce8f';
  const sheen=g.createLinearGradient(0,0,265,260);
  for(const [pos,alpha] of [[0,.32],[.25,.07],[.55,0],[.56,.05],[1,0]])sheen.addColorStop(pos,'rgba(255,255,255,'+(white?alpha*1.45:alpha*.6)+')');
  g.fillStyle=sheen;g.fillRect(0,0,265,320);
  g.fillStyle=ink;g.strokeStyle=ink;g.textAlign='center';g.lineJoin='round';
  const text=(v,y,size)=>{g.font='bold '+size+'px Georgia, "Times New Roman", serif';g.fillText(v,132.5,y,230);g.lineWidth=2.8;g.strokeText(v,132.5,y,230)};
  text(o.letter||'?',128,162);
  g.lineWidth=17;
  if(o.kind==='devil'){
   g.beginPath();g.moveTo(51,148);g.lineTo(132,187);g.lineTo(214,148);g.lineTo(185,201);g.lineTo(132,212);g.lineTo(80,201);g.closePath();g.fill();
  }else if(o.kind==='angel'||o.kind==='arch'){
   const ring=(rx,ry)=>{g.beginPath();g.ellipse(132,184,rx,ry,0,0,Math.PI*2);g.stroke()};
   ring(60,26);
   if(o.kind==='arch'){
    g.lineWidth=10;ring(30,10);
    for(const d of [1,-1]){g.beginPath();g.moveTo(132+d*67,171);g.lineTo(132+d*125,141);g.lineTo(132+d*104,198);g.lineTo(132+d*66,207);g.fill();
    g.fillStyle=gold;g.fillRect(d===1?238:10,16,15,110);g.fillStyle=ink}
   }
  }else if(o.letter)text('?',214,83);
  else {g.fillStyle=gold;g.fillRect(71,180,123,5);g.translate(132,182);g.rotate(Math.PI/4);g.fillRect(-10,-10,20,20);g.resetTransform();g.fillStyle=ink}
  text(o.num,308,125);
  const m=new T.MeshBasicMaterial({map:texture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  faces.set(k,m);return m;
 }
 const shade=document.createElement('canvas');shade.width=shade.height=128;
 const g=shade.getContext('2d'),grad=g.createRadialGradient(64,64,0,64,64,64);
 for(const [at,a] of [[0,.92],[.45,.71],[.65,.37],[.85,.10],[1,0]])grad.addColorStop(at,'rgba(14,10,6,'+a+')');
 g.fillStyle=grad;g.fillRect(0,0,128,128);
 const shadowMat=new T.MeshBasicMaterial({map:texture(shade),transparent:true,depthWrite:false}),shadowGeo=new T.PlaneGeometry(1.02,.82);
 const pieces=Array.from({length:20},()=>{
  const holder=new T.Group(),base=new T.Group(),card=new T.Group();scene.add(holder);holder.add(base);base.add(card);
  const shadow=mesh(shadowGeo,shadowMat,holder,.065,-.085,.026);
  const stand=mesh(pedestal,body[0],base);mesh(foot,gold,base);mesh(collar,gold,base);
  card.rotation.x=.94;card.position.set(0,.107,.449);
  const plate=mesh(backing,body[0],card);
  const edge=mesh(rim,gold,card,0,0,.045);
  const front=mesh(enamel,body[0],card,0,0,.055);
  const face=mesh(label,body[0],card,0,0,.081);
  holder.visible=false;
  return {holder,base,stand,plate,edge,front,face,shadow};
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
   const ratio=Math.min(2.75,Math.max(2,devicePixelRatio),1550/(unit*h));
   renderer.setSize(Math.round(unit*w*ratio),Math.round(unit*h*ratio),false);
   camera.aspect=w/h;camera.fov=360/Math.PI*Math.atan(h/88);
   camera.position.set(0,-44*Math.sin(a),44*Math.cos(a));camera.lookAt(0,0,0);camera.updateProjectionMatrix();size=tag;
  }
  corners.forEach((q,i)=>q.material=stone[+(i<2?!black:black)]);
  let moving;
  pieces.forEach((m,i)=>{
    const p=items[i];m.holder.visible=!!p;if(!p)return;
    const side=+(p.side==='black');
    m.stand.material=m.plate.material=m.front.material=body[side];
    m.edge.material=p.kind==='arch'||p.selected?gold:side?gold:bronze;
    m.face.material=paint(p);
    m.holder.position.set(p.x,p.y-.211,.019);m.base.position.z=p.selected?.028:0;
    m.base.rotation.set(0,0,0);m.base.scale.set(1,angle>30?.828:.948,angle>30?.819:.959);m.shadow.scale.setScalar(1);
    if(motion&&p.id===motion.id)moving={p,m};
  });
  if(faces.size>50){
    const active=new Set(pieces.filter(m=>m.holder.visible).map(m=>m.face.material));
    for(const [key,mat] of faces){
      if(!active.has(mat)){mat.map.dispose();mat.dispose();faces.delete(key)}
    }
  }
  function frame(){
    if(moving){
      const {p,m}=moving,t=Math.min(1,Math.max(0,(Date.now()-motion.at)/motion.duration)),k=t*t*(3-2*t);
      m.holder.position.set(p.x+(1-k)*motion.dx,p.y-.211+(1-k)*motion.dy,.019);
      m.base.position.z=.24*Math.sin(t*Math.PI);m.base.rotation.x=.095*Math.sin(t*2*Math.PI);
      m.shadow.scale.setScalar(1-.24*Math.sin(t*Math.PI));
      if(t<1)raf=requestAnimationFrame(frame);
    }
    renderer.render(scene,camera);
  }
  frame();
 }
 return {draw,stop:()=>cancelAnimationFrame(raf)};
}

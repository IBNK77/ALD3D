import * as T from 'three';
import {createStatue,adorn,dissolve} from './statues.js';
// Model viewer isolated from game state, sharing the same geometry and materials.
export function createGallery(canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 const scene=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,.1,20);
 lens.position.set(0,.58,6);lens.lookAt(0,0,0);
 const kinds=['angel','devil','arch'],models=[];
 let detail;
 function setup(){
  if(models.length)return;
  for(let i=0;i<6;i++){
   const m=createStatue(kinds[i%3],i<3,true);
   m.rotation.y=[.27,0,-.27][i%3];scene.add(m);models.push(m);
  }
  detail=createStatue('angel',true,true);scene.add(detail);
 }
 let last='';
 function draw(index,yaw=0,t=1,drag=false){
  if(renderer.getContext().isContextLost())throw Error('WebGL');
  setup();
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const key=[w,h,drag,t<1].join('-');
  if(key!==last){
    const res=Math.min(drag?1.45:Math.max(2.45,devicePixelRatio),(t<1?820:1700)/Math.max(w,h));
    renderer.setSize(Math.round(w*res),Math.round(h*res),false);
    lens.left=-w/h;lens.right=w/h;lens.top=1;lens.bottom=-1;
    lens.updateProjectionMatrix();last=key
  }
  const all=index<0;
  for(let i=0;i<models.length;i++){
    const m=models[i];m.visible=all;
    if(!all)continue;
    m.scale.setScalar(Math.min(.595,.581*w/h));
    m.position.set((i%3-1)*2*w/h/3,i<3?.205:-.795,0);
  }
  detail.visible=!all;
  if(!all){
    const k=kinds[index%3],white=index<3;
    if(detail.userData.index!==index){
      dissolve(detail,1);adorn(detail,k,white,true);
      detail.userData.index=index;
    }
    detail.scale.setScalar(Math.min(1.267,w/h*1.68));
    detail.position.y=-.635*detail.scale.x;
    detail.rotation.y=yaw;
    dissolve(detail,t);
  }
  renderer.render(scene,lens);
 }
 return {draw};
}

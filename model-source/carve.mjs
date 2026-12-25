// ALD / The Vigil. All dimensions are in board-square units.
// A single indexed mesh per statue. The two resolutions share all profiles.
import {BufferGeometry,Float32BufferAttribute,Vector3} from 'three';
const pi=Math.PI,tau=2*pi,{sin,cos,exp,sqrt,abs,pow}=Math,clamp=x=>Math.max(0,Math.min(1,x)),bell=x=>exp(-x*x),mix=(a,b,t)=>a+t*(b-a);
function curve(keys,t){
 const u=clamp(t)*(keys.length-1),i=Math.min(keys.length-2,Math.floor(u)),f=u-i;
 const a=keys[Math.max(0,i-1)],b=keys[i],c=keys[i+1],d=keys[Math.min(keys.length-1,i+2)];
 return b.map((y,k)=>y+.5*f*((c[k]-a[k])+f*((2*a[k]-5*y+4*c[k]-d[k])+f*(-a[k]+3*y-3*c[k]+d[k]))));
}
export function carve(kind,hi=false){
 const arch=kind==='arch',fiend=kind==='devil',plain=!arch&&!fiend;
 const pos=[],ind=[],metal=[],Q=(l,h)=>hi?h:l;
 // 0 marble, 1 gilt, 2 deep incision, 3 jewel, 4 secondary stone.
 function grid(n,m,fn,id=0,loop=true,rev=false){
   const a=pos.length/3,step=n+ +!loop;
   for(let j=0;j<=m;j++)for(let i=0;i<step;i++){
     const t=j/m,u=i/n,p=fn(u,t,i,j);
     pos.push(...p);metal.push(typeof id==='function'?id(u,t):id);
     if(i===n||j===m)continue;
     const v=a+step*j+i,w=a+step*j+(i+1)%step;
     if(!rev)ind.push(v,w,v+step,w,w+step,v+step);
     else ind.push(v,v+step,w,w,v+step,w+step);
   }
 }
 function lathe(keys,id=0,n=Q(32,80)){
   grid(n,keys.length-1,(u,t,i,j)=>[sin(u*tau)*keys[j][0],keys[j][1],cos(u*tau)*keys[j][0]],id);
 }
 function oval(x,y,z,w,h,d,id=0,n=Q(9,18),m=Q(6,12),roll=0){
   grid(n,m,(u,v)=>{
    const a=(v-.5)*(pi-.001),X=sin(u*tau)*cos(a)*w,Y=sin(a)*h;
    return [x+X*cos(roll)-Y*sin(roll),y+X*sin(roll)+Y*cos(roll),z+cos(u*tau)*cos(a)*d]
   },id);
 }
 // Sweep a smoothly varying elliptical section along a spline.
 function tube(keys,id=0,n=Q(6,10),m=Q(keys.length-1,(keys.length-1)*3),up=[0,0,1],warp){
  let c,r,f;
  grid(n,m,(u,t,i)=>{
   if(!i){
    c=curve(keys,t);
    const dir=new Vector3().fromArray(curve(keys,t+.0002)).sub(new Vector3().fromArray(curve(keys,t-.0002))).normalize();
    r=new Vector3().crossVectors(dir,new Vector3(...up)).normalize();
    f=new Vector3().crossVectors(r,dir);
   }
   const k=warp?warp(u,t):1,R=k*sin(tau*u)*Math.max(.00003,c[3]),F=k*cos(tau*u)*Math.max(.00003,c[4]??c[3]);
   return [c[0]+R*r.x+F*f.x,c[1]+R*r.y+F*f.y,c[2]+R*r.z+F*f.z]
  },id)
 }
 function ring(x,y,z,r,w,id=1,tilt=0,n=Q(28,64)){
   grid(n,Q(5,10),(u,v)=>{
     const a=u*tau,b=v*tau,l=r+w*cos(b);
     return [x+sin(a)*l,y+sin(b)*w*cos(tilt)-cos(a)*l*sin(tilt),z+cos(a)*l*cos(tilt)+sin(b)*w*sin(tilt)];
   },id);
 }
 function jewel(x,y,z,r,type=3){
  oval(x,y,z,r*.84,r*1.16,r*.63,1,8,5);
  oval(x,y,z+r*.28,r*.62,r*.92,r*.55,type,7,4);
 }
 const sides=[-1,1];
 // Stepped, reeded plinth with two fine metal inlays and a cavetto.
 lathe([[0,0],[.288,0],[.314,.005],[.325,.018],[.325,.033],[.319,.04],[.308,.046],[.302,.053],[.302,.082],[.305,.089],[.3,.094],[.286,.098],[.282,.105],[.266,.11],[.25,.126],[.243,.133],[.241,.14],[.225,.147],[0,.148]]);
 lathe([[.323,.032],[.326,.035],[.326,.042],[.322,.045],[.31,.045]],1);
 lathe([[.304,.080],[.307,.083],[.307,.09],[.304,.093],[.292,.094]],1);
 ring(0,.131,0,.244,.004);
 if(hi){
   grid(256,4,(u,v)=>{
    const r=.302+.0035*cos(64*tau*u)*sin(v*pi);
    return [r*sin(u*tau),.049+.033*v,r*cos(u*tau)]
   },4);
   for(let i=0;i<16;i++){
    const a=i*pi/8;
    oval(.304*sin(a),.066,.304*cos(a),.006,.009,.006,1,5,4)
   }
 }
 // A slightly turned, weight-bearing leg under the long surplice, and the
 // changing radii of folds from the hem to the waist and collar.
 const robe=[[.137,.212,.185,0,0],[.156,.207,.174,0,0],[.211,.184,.151,-.002,-.006],[.304,.153,.121,-.007,-.012],[.423,.134,.109,-.009,0],[.532,.116,.084,-.004,0],[.594,.099,.078,0,.002],[.651,.102,.077,0,.002],[.72,.133,.096,0,.006],[.774,.154,.09,0,0],[.818,.143,.071,0,0],[.845,.059,.054,0,0]];
 function dress(a,t,h=0){
   let [y,w,d,x,z]=curve(robe,t),low=clamp(1.4-t*1.9);
   const q=a+.23*sin(a*3+t*5)*low+.24*sin(t*4)+.16*t;
   const fold=.084*cos(12*q)+.052*sin(7*q+.35)+.023*sin(24*q-.6);
   const k=1+fold*(.34+low*.83);
   const knee=bell((a-.54)/.39)*bell((y-.373)/.134);
   return [x+(w*k+h)*sin(a),y+.012*(1-t)**2*(1+sin(a*5+.8)),z+(d*k+h)*cos(a)+.036*knee]
 }
 grid(Q(42,104),Q(13,36),(u,t)=>dress((u-.5)*tau,t));
 // Overmantle, open at front and catching at the shoulder.
 function cloak(u,t,extra=0){
  const e=mix(.64,.29,t)+.11*sin(t*5.2+.28),a=(u-.5)*(tau-2*e)+pi;
  const k=curve([[.145,.212,.193],[.255,.195,.161],[.46,.16,.134],[.603,.149,.117],[.774,.173,.105],[.829,.134,.086],[.86,.064,.053]],t);
  const fold=.019*cos(16*pi*u+.72*sin(6*t))+.011*cos(32*pi*u+.32*sin(7*t));
  const w=k[1]+fold*(1.2-t)+extra;
  return [sin(a)*w,k[0]+(.012*cos(8*pi*u)+.012*pow(abs(2*u-1),4))*pow(1-t,2)+.009*sin(a)*t,cos(a)*(w-k[1]+k[2])-.022+.052*pow(abs(u*2-1),7)];
 }
 grid(Q(32,84),Q(10,26),(u,t)=>cloak(u,t),4,false);
 if(hi)tube(Array.from({length:65},(_,i)=>[...cloak(i/64,0,.002),.004]),1,6,84,[0,1,0]);
 for(const side of sides){
   const rim=Array.from({length:Q(9,17)},(_,i)=>[...cloak(+(side<0),i/Q(8,16),.003),.0065]);
   tube(rim,1);
   if(hi)tube(rim.map(([x,y,z,r])=>[x+.011*side,y,z-.005,.003]),0,6);
 }
 // A small gilded clasp follows the folds between the wings. Its design
 // is shared by all veiled pieces, irrespective of their hidden identity.
 const trace=(u,t,w)=>[...cloak(.5+u,t,.008),w];
 for(const s of sides){
   tube([trace(s*.117,.681,.001),trace(s*.076,.625,.005),
         trace(s*.031,.57,.0045),trace(0,.546,.007)],1,6,Q(7,16));
   tube([trace(0,.598,.003),trace(s*.017,.55,.006),
         trace(s*.033,.533,.007),trace(s*.011,.499,.005),
         trace(0,.414,.001)],1,6,Q(7,18));
 }
 const [cx,cy,cz]=cloak(.5,.534,.009);
 oval(cx,cy,cz-.004,.018,.024,.009,1,10,8);
 if(!plain)oval(cx,cy,cz-.011,.011,.017,.008,3,9,6);
 if(hi)tube([trace(0,.513,.003),trace(0,.42,.003),trace(0,.347,.0003)],1,5,9);
 // Diagonal sashes, edged at their hems.
 function swag(s,t,u){
   const x=s*(.126-.228*t),y=.64-.115*sin(t*pi*.82)-.061*t-.07*u+.018*sin(2*pi*t);
   return [x,y,.029+.084*sqrt(clamp(1-x*x/.022))+.012*sin(u*4.7*pi)-.015*s+.01*(1-t)]
 }
 for(const s of sides){
  grid(Q(7,15),Q(9,20),(u,t)=>swag(s,t,u),0,false,s>0);
  tube(Array.from({length:9},(_,i)=>[...swag(s,i/8,.95),.004]),1,5);
 }
 tube([[0,.801,0,.068,.057],[0,.86,.003,.05,.046],[0,.93,.02,.049,.043]],0,14);
 // Turned collar of draped cloth.
 for(let i=0;i<3;i++){
   grid(Q(15,30),Q(4,9),(u,t)=>{
     const a=(u-.5)*3.94,r=.071+.063*t+i*.013;
     return [sin(a)*r,.85-.063*t*pow(cos(a/1.6),2)-.027*i-.011*sin(pi*2*t),.014+cos(a)*(.064+.04*t+.008*i)]
   },i===2?4:0,false,true)
 }
 // A continuous, blank marble mask. The gentle pear-shaped profile and
 // the bow of the head are shared by the board and close-up sculptures.
 const firstHead=pos.length;
 const mask=[[.844,.001,.002,.053],[.851,.024,.029,.045],
             [.872,.045,.055,.025],[.913,.063,.075,.010],
             [.953,.068,.079,.002],[.986,.065,.071,.000],
             [1.014,.042,.051,-.002],[1.029,.001,.001,0]];
 grid(Q(20,44),Q(12,29),(u,t)=>{
   const [y,w,d,z]=curve(mask,t),a=(u-.5)*tau;
   const x=sin(a),front=cos(a);
   return [w*x,y,z+d*front*(1+.105*x*x*clamp(front))];
 });
 // Carved locks descending from the temples.
 oval(0,.947,-.024,.078,.096,.088,4,15,11);
 for(const s of sides)for(let i=0;i<Q(3,7);i++){
   const q=i/Q(3,7);
   if(plain&&i>=Q(1,3))continue;
   tube([[s*.007,.998,.057,.015],[s*(.046+.015*q),.984,.056-.048*q,.023],[s*(.066+.017*q),.95,.039-.068*q,.018],[s*(.065+.024*q),.898,.053-.09*q,.015],[s*((plain? .078:.087)+.009*q),.851,.044-.072*q,.017],[s*(.073+.029*q),.792,.057-.089*q,.001]],4,Q(5,8));
 }
 // Locks resting on the nape, under the circlet or the horns.
 if(!plain){
  const count=Q(7,13);
  for(let i=0;i<count;i++){
   const u=(2*i/(count-1)-1),v=u*u,bend=.008*sin(i*3.67),r=Q(.019,.0125);
   tube([[u*.038,1.010,-.046,.008],
         [u*.058,.984,-.081+v*.027,r],
         [u*.068+bend,.943,-.109+v*.034,r],
         [u*.074-bend,.897,-.104+v*.032,r*1.11],
         [u*.086+bend,.844,-.115+v*.037,r*.9],
         [u*.092,.767+.041*v,-.143+v*.04,.0004]],4,Q(6,9),Q(6,16));
  }
 }
 // The bow of the statue stays fixed in its local frame.
 for(let i=firstHead;i<pos.length;i+=3){
   const y=pos[i+1]-.9,z=pos[i+2],a=plain? .22:fiend? .09:.025;
   pos[i+1]=.921+y*cos(a)-z*sin(a);
   pos[i+2]=.042+z*cos(a)+y*sin(a);
 }

 if(plain){
   // A single veil over the head, drawn down to the shoulders. The rim
   // projects beyond the brow, with a narrow gold braid.
   const hood=[[.699,.166,.115,.022,.72],[.766,.184,.131,.028,.64],[.835,.144,.133,.015,.69],[.916,.1,.112,.009,.83],[.983,.099,.133,.013,.68],[1.032,.084,.122,.029,.44],[1.066,.052,.086,.032,.21],[1.078,.001,.001,.029,0]];
   function veil(u,t,d=0){
     const [y,w,h,z,e]=curve(hood,t),a=e+u*(tau-2*e),r=.008*cos(tau*u*7+.8*sin(8*t))*pow(1-t,1.4)+d;
     return [sin(a)*(w+r),y+.01*cos(4*a)*(1-t),z+cos(a)*(h+r)+.044*pow(abs(2*u-1),6)]
   }
   grid(Q(26,54),Q(11,23),(u,t)=>veil(u,t),0,false);
   for(let i=0;i<2;i++){
    const edge=(d,w)=>Array.from({length:14},(_,j)=>[...veil(i,j/13,d),w*(1-.52*j/13)]);
    tube(edge(0,.012),0,8,20,[1,0,0]);
    tube(edge(.009,.0048),1,6,20,[1,0,0]);
   }
   ring(0,1.101,.02,.099,.009,1,-.08);
 }else if(arch){
   // An open, chased coronet backed by a multi-ring sunburst.
   ring(0,.979,-.082,.179,.009,1,pi/2);
   ring(0,.979,-.082,.153,.004,1,pi/2);
   for(let i=-8;i<=8;i++){
    const a=i*pi/11,r=i%2? .192:(i%4? .218:.237);
    const spike=(k,w)=>[k*sin(a),.979+k*cos(a),-.081,w];
    tube([spike(.15,.003),spike(.177,.009),spike(r,.0003)],1,5,3)
   }
   // Follow the full oval of the head, including the nape. Every tooth
   // emerges from the same band, even when viewed from behind.
   const circlet=(a,y,scale,r)=>[.086*sin(a)*scale,y,.018+.107*cos(a)*scale,r];
   for(const [y,scale,r] of [[.999,1,.011],[1.017,.94,.005]]){
    const keys=Array.from({length:33},(_,i)=>circlet(i*tau/32,y,scale,r));
    tube(keys,1,Q(6,10),Q(32,64),[0,1,0]);
   }
   for(let i=0;i<11;i++){
    const a=i*tau/11,k=i===0? .079:i%2? .048:.061;
    tube([circlet(a,.995,1,.014),circlet(a,1.01,.975,.018),circlet(a,1.004+k,1.21,.0005)],1,6,4);
   }
   jewel(0,.998,.124,.015);
 }else{
   // Forked ram horns, raised fluting along the spine and brass ferrules.
   for(const s of sides){
    const horns=[[s*.044,.997,.01,.044],[s*.092,1.008,.011,.049],[s*.145,1.048,.006,.039],[s*.154,1.106,-.018,.031],[s*.127,1.157,-.013,.019],[s*.111,1.206,.029,.008],[s*.132,1.242,.047,0]];
    tube(horns,4,Q(9,16),Q(13,51),[0,0,1],(u,t)=>1+.067*sin(t*27*pi)+.06*sin(5*tau*u+t*3));
    for(const t of [.15,.207,.61]){
     tube([t-.016,t,t+.016].map((v,i)=>{
       const q=curve(horns,v);q[3]*=i===1?1.19:1.06;return q
     }),1,10,4)
    }
    // An open headdress leaves the same unmarked stone plane as the angels.
    tube([[s*.056,.923,.034,.023],[s*.089,.952,.013,.02],[s*.132,.97,-.026,0]],0,7,5);
    tube([[s*.019,.859,.097,.001],[s*.053,.894,.098,.012],[s*.07,.94,.086,.019],[s*.08,.988,.065,.015],[s*.11,1.042,.034,.0004]],4,8,12);
    tube([[s*.02,.861,.101,.0006],[s*.052,.901,.111,.0035],[s*.064,.944,.104,.004],[s*.066,.978,.094,.006],[s*.018,1.002,.118,.01],[0,1.009,.117,.005]],1,7,15);
   }
   tube([[0,.975,.124,.0008,.002],[0,1,.121,.018,.011],[0,1.038,.09,.018,.016],[0,1.092,.039,0,0]],1,7);
   jewel(0,1.004,.13,.013);
 }
 // Rounded sleeves over the arms, weighted cloth falling from the forearms.
 for(const s of sides){
   const h=plain? .722:arch? .662-.021*s:.65+.036*s;
   const elbow=[s*.156,.616,.067,.055,.055],wrist=[s*(plain? .054:.044),h,.165,.033,.033];
   tube([[s*.119,.8,.002,.053,.055],[s*.149,.767,.021,.058,.06],[s*.167,.699,.044,.054,.053],elbow,[s*.119,.619,.116,.056,.052],wrist],0,Q(10,24),Q(8,19),[0,0,1],(u,t)=>1+.087*sin(u*6*tau+.82*sin(t*11)));
   tube([[s*.146,.336,.051,.004,.016],[s*.153,.42,.05,.045,.05],[s*.152,.515,.063,.052,.084],[s*.145,.626,.1,.065,.06],[s*.115,.665,.09,.04,.04]],4,Q(10,24),Q(6,18),[0,0,1],(u,t)=>1+.17*sin(5*tau*u+t*3.4));
   const sleeve=[[s*.163,.605,.089,.051],[s*.125,.622,.118,.063],[s*.094,mix(h,.61,.45),.145,.044],[...wrist.slice(0,3),.037]];
   tube(sleeve,0,Q(9,20),Q(5,13));
   for(const t of [.72,.92]){
    const band=[t-.05,t,t+.05].map((v,i)=>{const q=curve(sleeve,v);q[3]+=(i===1? .006:.002);return q});
    tube(band,1,10,3)
   }
   if(plain){
    tube([[s*.051,h,.164,.026,.028],[s*.024,.753,.182,.022,.036],[s*.014,.789,.188,.013,.026],[s*.008,.832,.177,.004,.009]],0,9,7);
    if(hi)for(let j=0;j<4;j++)
      tube([[s*.016,.763,.166+j*.014,.008],[s*.012,.803,.164+j*.014,.0074],[s*.006,.835+j*.005,.153+j*.014,.0056],[s*.005,.842+j*.005,.151+j*.014,0]],0,7,8);
    tube([[s*.036,.744,.184,.014],[s*.019,.767,.213,.011],[s*.01,.802,.211,.003]],0,7);
   }else{
    const z=.177;
    oval(s*.021,h,z,.04,.034,.036,0,10,6);
    for(let j=0;j<4;j++)
      tube([[s*.039,h+.019-.012*j,z,.009],[s*.02,h+.02-.012*j,z+.033,.009],[s*-.008,h+.014-.012*j,z+.026,.008]],0,6,4);
    tube([[s*.04,h+.008,z+.016,.013],[s*.018,h+.036,z+.023,.012],[s*-.006,h+.024,z+.013,.008]],0,7);
   }
   // Layered repoussé plates.
   if(!plain)for(let i=0;i<3;i++){
     const x=s*(.146-i*.01),y=.728+.033*i;
     oval(x,y,.015,.082,.042,.099,i===2?1:4,14,7,-s*.24);
     tube([[x-s*.075,y+.008,.048,.002],[x-s*.025,y-.01,.114,.007],[x+s*.035,y-.03,.093,.006],[x+s*(fiend? .103:.08),y+(fiend? .02:-.014),.018,.001]],1,6);
     if(fiend)tube([[x,y,.035,.025],[x+s*.048,y+.017,.05,.023],[x+s*.089,y+.076,.033,0]],4,6);
   }
   jewel(s*.126,.789,.102,.02,plain?1:3)
 }
 if(plain){
  // An eight-pointed votive star suspended from the clasp.
  for(let i=0;i<2;i++){
   const s=2*i-1;
   tube([[s*.127,.789,.103,.004],[s*.095,.717,.134,.004],[s*.025,.579,.143,.0035],[0,.554,.142,.003]],1,5);
  }
  jewel(0,.537,.142,.021,1);
  tube([[0,.466,.141,0],[0,.53,.142,.01],[0,.563,.142,.003]],1,5);
  tube([[-.046,.538,.142,0],[0,.538,.142,.01],[.046,.538,.142,0]],1,5,3);
 }else if(arch){
   // Downturned four-faced blade, a swept crossguard and cabochon.
   tube([[0,.171,.204,0,0],[0,.276,.201,.033,.011],[0,.518,.19,.039,.015],[0,.589,.19,.044,.014]],4,4,5);
   tube([[0,.197,.204,.0005],[0,.396,.213,.003],[0,.603,.205,.006]],1,5);
   tube([[0,.566,.186,.016],[0,.7,.178,.014],[0,.775,.16,.013]],1,9);
   jewel(0,.776,.163,.026);
   for(const s of sides){
     tube([[0,.584,.186,.02],[s*.052,.571,.187,.013],[s*.105,.581,.181,.016],[s*.154,.618,.177,0]],1,7);
     tube([[s*.053,.573,.19,.004],[s*.101,.56,.186,.009],[s*.138,.571,.185,0]],1,6);
   }
   jewel(0,.58,.2,.024);
 }else{
   // A polearm with a hooked double crescent.
   tube([[0,.155,.211,.015],[0,.456,.186,.012],[0,.68,.179,.013],[0,.799,.19,.012]],1,9);
   for(const s of sides){
     tube([[0,.744,.186,.013],[s*.049,.727,.185,.011],[s*.09,.758,.174,.01],[s*.069,.81,.184,0]],1,6);
     tube([[s*.05,.727,.184,.008],[s*.092,.753,.175,.012],[s*.121,.74,.168,0]],4,6)
   }
   tube([[0,.747,.19,.01,.009],[0,.799,.186,.027,.012],[0,.864,.169,0,0]],1,4);
   jewel(0,.747,.2,.02);
 }

 // Sculpted wings. Separate flights of shafted plumes, lapped coverts,
 // and a chamfered leading edge. The Archangel has a second, lower pair.
 for(const s of sides){
  if(!fiend){
    function fan(low){
     function line(x,y,z,r,d=r){
       if(low)return [s*(x*.98+.012),.646-(y-.61)*.68,z+.119,r*.88,d*.85];
       return [s*x*(arch?1.07:1),y+(arch? .04:0),z,r,d]
     }
     const root=[[.073,.736,-.063,.052],[.156,.738,-.095,.061],[.198,.811,-.099,.052],[.212,.929,-.098,.04],[.265,1.029,-.091,.028],[.345,1.088,-.117,.002]];
     tube(root.map(k=>line(...k)),0,9,12);
     tube(root.map(([x,y,z,r])=>line(x-.008,y+.019,z+r-.009,.007)),arch?1:4,6,10);
     // Endpoints follow the silhouette, from the long tip to the lowest covert.
     const tips=[[.408,1.214,-.164],[.412,1.031,-.134],[.416,.887,-.087],[.397,.728,-.056],[.348,.556,-.037],[.258,.402,.009]];
     const layers=low?2:3;
     for(let j=0;j<layers;j++){
      const count=(low?9:13)-j*2;
      for(let i=count-1;i>=0;i--){
       const t=i/(count-1),[x,y,z]=curve(tips,t);
       const rootX=.237-.135*t,rootY=.931-.208*t;
       const reach=j===0?1:j===1? .7:.419;
       const tx=mix(rootX,x,reach),ty=mix(rootY,y,reach),tz=z*(.45+reach*.55)+j*.018;
       const width=(j===0? .047:j===1? .043: .038)*(.92+.16*sin(t*pi));
       const midZ=-.093+j*.039+(.08+tz)*.3;
       const path=[line(rootX-.027,rootY,-.11+j*.031,width*.56,.014),
         line(mix(rootX,tx,.52)+.027,mix(rootY,ty,.48)-.024,midZ,width,.018),
         line(mix(rootX,tx,.821)+.017,mix(rootY,ty,.71)-.016,mix(midZ,tz,.25),width*.64,.013),line(tx,ty,tz,.0004,.0004)];
       tube(path,0,Q(7,14),Q(5,12),[0,0,1],(u,v)=>1-.105*bell((abs(sin(tau*u))-.55)*6)+.045*sin(39*v+13*abs(sin(u*tau))));
       if(hi){
        const rib=Array.from({length:9},(_,h)=>{
          const [x,y,z,w,d]=curve(path,h/8);
          return [x,y,z+d*.95,h===8? .0002: .0029]});
        tube(rib,arch&&j===2?1:0,5,10);
       }
      }
     }
    }
    fan(false);if(arch)fan(true);
  }else{
    const start=[s*.244,1.024,-.102];
    const ribs=[
     [[.155,.742,-.118],[.186,.888,-.174],[.244,1.024,-.102]],
     [[.28,.409,.044],[.284,.698,-.038],[.244,1.024,-.102]],
     [[.383,.52,.082],[.346,.793,-.015],[.244,1.024,-.102]],
     [[.467,.701,.073],[.4,.942,-.044],[.244,1.024,-.102]],
     [[.475,.954,.061],[.414,1.074,-.019],[.244,1.024,-.102]]];
    const web=(i,u,v)=>{
     const a=curve(ribs[i],v),b=curve(ribs[i+1],v),k=sin(pi*u)*(1-v);
     return [s*mix(a[0],b[0],u),mix(a[1],b[1],u)+k*.119,mix(a[2],b[2],u)-.066*k+.004*sin(8*pi*u)*sin(pi*v)]
    };
    for(let i=0;i<4;i++){
      grid(Q(6,18),Q(6,18),(u,v)=>web(i,u,v),4,false,s<0);
      tube(Array.from({length:9},(_,k)=>[...web(i,k/8,0),.006]),0,5,9);
    }
    ribs.forEach((rib,i)=>{
     tube(rib.map(([x,y,z],j)=>[x*s,y,z,(j===0? .002:j===1? .015:.025)*(i===4?1.2:1)]),0,Q(7,12),Q(7,15));
     if(i)tube([[start[0],start[1],start[2],.02],[s*(.241+.041*i),1.014+.015*i,-.096,.013],[s*(.226+.069*i),1.022+.028*i,-.104,.001]],1,6);
    });
    tube([[s*.082,.716,-.08,.029],[s*.159,.757,-.112,.047],[s*.192,.931,-.159,.029],[s*.245,1.022,-.103,.041],[s*.273,1.128,-.139,.014],[s*.252,1.192,-.098,.001]],0,10,17);
    jewel(...start,.026);
  }
 }
 const mesh=new BufferGeometry();
 mesh.setAttribute('position',new Float32BufferAttribute(pos,3));mesh.setIndex(ind);
 mesh.setAttribute('finish',new Float32BufferAttribute(metal,1));
 mesh.computeVertexNormals();mesh.computeBoundingBox();return mesh;
}


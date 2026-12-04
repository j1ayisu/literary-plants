import * as THREE from './assets/three.module.js';

// Act 4, scene 5: six offered plants and the conspicuous absence of violets.
// Only rosemary and pansy receive explicit symbolic meanings in the speech.
export const opheliaFlowers=[
 {name:'Rosemary',reading:'Remembrance',note:'Ophelia names this meaning herself.'},
 {name:'Pansies',reading:'Thoughts',note:'Ophelia names this meaning herself.'},
 {name:'Fennel',reading:'A flower offered',note:'The speech names the plant; its meaning is left open.'},
 {name:'Columbines',reading:'A flower offered',note:'Who receives it is left to the performance.'},
 {name:'Rue',reading:'Herb of grace',note:'She keeps some for herself and offers some away.'},
 {name:'Daisy',reading:'A flower named',note:'No symbolic meaning is explained in this speech.'},
 {name:'Violets',reading:'An absence',note:'She says they all withered when her father died.'},
];
const TAU=Math.PI*2;
const paper=color=>new THREE.MeshStandardMaterial({color,roughness:1,side:THREE.DoubleSide,envMapIntensity:.13});
const green=paper(0x526d58),sage=paper(0xa5ad89),stem=paper(0x657350),ivory=paper(0xece7d9),edge=paper(0xb8bd9c);
const purple=paper(0x5a426f),lavender=paper(0xb8a1ba),plum=paper(0x94647a),gold=paper(0xc8a45b),white=paper(0xf4efdf);
const printedPaper=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide,envMapIntensity:.12,emissive:0xe7ddd4,emissiveIntensity:.07});
function mesh(parent,geometry,material,at=[0,0,0]){
 const m=new THREE.Mesh(geometry,material);m.position.set(...at);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function line(parent,points,r=.009,mat=stem){
 return mesh(parent,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),20,r,5,false),mat);
}
function cut(parent,shape,mat,at=[0,0,0],depth=.018){return mesh(parent,new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:32}),mat,at);}
function canvasTexture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
function label(parent,title,subtitle,at,width=1.1){
 const map=canvasTexture(768,220,(c,w,h)=>{
  c.fillStyle='#e9e6d9';c.fillRect(0,0,w,h);c.strokeStyle='#adb6a6';c.strokeRect(10,10,w-20,h-20);
  c.textAlign='center';c.fillStyle='#4f635c';c.font='48px Georgia';c.fillText(title,w/2,91);
  c.font='22px Courier New';c.fillText(subtitle,w/2,158);
 });
 const m=mesh(parent,new THREE.PlaneGeometry(width,width*220/768),new THREE.MeshBasicMaterial({map,side:THREE.DoubleSide,toneMapped:false}),at);m.rotation.x=-Math.PI/2;return m;
}
// One creased strip, with width and curvature changing along its length.
function leaf(parent,at,length,width,angle,mat=sage,lobed=false){
 const g=new THREE.PlaneGeometry(1,1,4,14),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const t=p.getY(i)+.5,u=p.getX(i)*2;
  const w=width*Math.pow(Math.sin(Math.PI*t),.72)*(lobed?.8+.20*Math.cos(t*Math.PI*6):1);
  p.setXYZ(i,u*w,t*length,.06*Math.sin(t*Math.PI)-Math.abs(u)*.055);
 }
 g.computeVertexNormals();const m=mesh(parent,g,mat,at);m.rotation.z=angle;return m;
}
// Rounded, gently cupped petal edges, with ink-like colour and fine radial folds.
function petal(parent,length,width,angle,mat,cup=.045){
 const g=new THREE.PlaneGeometry(1,1,10,18),p=g.attributes.position,colors=[];
 const ink=mat.color.clone(),rim=ink.clone().lerp(new THREE.Color(0xfff5e4),.32);
 for(let i=0;i<p.count;i++){
  const t=p.getY(i)+.5,u=p.getX(i)*2;
  const w=width*Math.pow(Math.sin(Math.PI*t),.48)*(1+.045*Math.sin(t*24+u*4));
  p.setXYZ(i,u*w,.014+t*length,cup*t*t+.024*u*u*Math.sin(t*Math.PI)+.008*Math.sin(u*11)*t);
  const c=ink.clone().lerp(rim,t*.73+Math.abs(u)*.20);
  c.multiplyScalar(1-.07*Math.pow(Math.max(0,Math.cos(u*23+t*3)),16)*(1-t));colors.push(c.r,c.g,c.b);
 }
 g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 const m=mesh(parent,g,printedPaper);m.rotation.z=angle;return m;
}
function daisy(parent,at,scale=1){
 const g=new THREE.Group();g.position.set(...at);g.scale.setScalar(scale);g.rotation.x=-.24;parent.add(g);
 for(let k=0;k<18;k++)petal(g,.21,.027,k*TAU/18,white,.035);
 const disk=mesh(g,new THREE.SphereGeometry(.072,18,10),gold,[0,0,.032]);disk.scale.z=.38;
 for(let k=0;k<15;k++){const a=k*2.39996,r=.014*Math.sqrt(k);mesh(g,new THREE.SphereGeometry(.008,5,4),gold,[Math.cos(a)*r,Math.sin(a)*r,.062]);}
 return g;
}
function pansy(parent,at,scale=1){
 const g=new THREE.Group();g.position.set(...at);g.scale.setScalar(scale);g.rotation.x=-.14;parent.add(g);
 const petals=[[-.53,.28,.175,purple],[.53,.28,.175,purple],[-1.72,.26,.16,white],[1.72,.26,.16,white],[Math.PI,.30,.19,gold]];
 for(const [i,[a,l,w,m]]of petals.entries()){
  const p=petal(g,l,w,a,m,.065);p.position.z=i*.007;
  for(const bend of [-.33,-.13,.13,.33]){
   const ink=line(g,[[0,.022,.07],[bend*.13,.09,.085],[bend*.35,.17,.09]],.003,purple);
   ink.rotation.z=a;ink.position.z=i*.007;
  }
 }
 const center=mesh(g,new THREE.SphereGeometry(.025,12,8),gold,[0,0,.12]);center.scale.z=.5;return g;
}
function rosemary(parent){
 for(let j=0;j<5;j++){
  const x=(j-2)*.10,h=1.54-Math.abs(j-2)*.15,lean=(j-2)*.18;
  const path=new THREE.CatmullRomCurve3([[x,0,0],[x+lean*.20,h*.48,0],[x+lean,h,.04]].map(p=>new THREE.Vector3(...p)));
  mesh(parent,new THREE.TubeGeometry(path,24,.009,5,false),stem);
  for(let k=1;k<11;k++){
   const t=k/12,pt=path.getPoint(t);
   for(const sign of [-1,1]){
    const l=leaf(parent,pt.toArray(),.14+(k%3)*.025,.015,sign*(.64+(k%2)*.17),k%2?green:sage);l.rotation.y=j*.27;
    if(k>6&&j%2===0){const f=new THREE.Group();f.position.copy(pt).add(new THREE.Vector3(sign*.037,.01,.03));parent.add(f);petal(f,.058,.028,sign*.6,lavender,.015);petal(f,.042,.023,Math.PI,white,.014);}
   }
  }
 }
}
function fennel(parent){
 for(const [x,y]of [[-.22,1.29],[.02,1.73],[.29,1.42]]){
  line(parent,[[0,0,0],[x*.6,y*.65,0],[x,y,0]],.012);
  for(let k=0;k<8;k++){
   const a=k*TAU/8,tip=[x+Math.cos(a)*.29,y+.13+Math.sin(a)*.08,Math.sin(a)*.10];
   line(parent,[[x,y,0],tip],.0045);
   for(let n=0;n<5;n++){const b=n*TAU/5;mesh(parent,new THREE.SphereGeometry(.025,7,5),gold,[tip[0]+Math.cos(b)*.055,tip[1]+.035,tip[2]+Math.sin(b)*.045]);}
  }
  for(let k=0;k<4;k++)for(const sign of [-1,1]){
   const sy=.25+k*.19,sx=x*sy/y;
   const twig=[sx+sign*.21,sy+.16,.01];line(parent,[[sx,sy,0],twig],.004);
   for(let n=1;n<5;n++){const t=n/5;line(parent,[[sx+sign*.21*t,sy+.16*t,.01],[sx+sign*(.21*t+.065),sy+.16*t+.095,.02]],.0025);}
  }
 }
}
function columbine(parent){
 for(const [j,[x,y,size]]of [[-.30,1.15,.91],[.13,1.53,1.08],[.43,.94,.76]].entries()){
  line(parent,[[0,0,0],[x*.45,y*.70,-.05],[x-.07,y+.18,-.05],[x,y,.02]],.009);
  const f=new THREE.Group();f.position.set(x,y,.04);f.scale.setScalar(size);f.rotation.set(-.27+(j%2)*.10,j===0?-.22:.15,.10);parent.add(f);
  for(let k=0;k<5;k++){
   const a=k*TAU/5,dx=-Math.sin(a),dy=Math.cos(a);
   const outer=petal(f,.29,.082,a,plum,.072);outer.position.set(dx*.025,dy*.025,0);
   const inner=petal(f,.17,.066,a+Math.PI/5,white,.11);inner.position.z=.035;
   line(f,[[dx*.08,dy*.08,-.018],[dx*.13,dy*.13,-.15],[dx*.08,dy*.08,-.26],[dx*.035,dy*.035,-.24]],.008,plum);
  }
  for(let k=0;k<9;k++){
   const a=k*TAU/9,dx=Math.cos(a)*.027,dy=Math.sin(a)*.027;
   line(f,[[dx,dy,.035],[dx*1.5,dy*1.5,.15]],.0025,gold);
   mesh(f,new THREE.SphereGeometry(.006,5,4),gold,[dx*1.5,dy*1.5,.15]);
  }
 }
 for(const [x,y,a]of [[0,.25,1],[-.02,.42,-1],[.06,.64,.8]])for(let i=-1;i<=1;i++)leaf(parent,[x,y,0],.27,.06,a+i*.5,sage,true);
}
function rue(parent){
 for(let j=0;j<3;j++){
  const x=(j-1)*.25,h=1.05+(j%2)*.24;line(parent,[[0,0,0],[x,h*.7,0],[x,h,0]],.013);
  for(let k=1;k<5;k++)for(const sign of [-1,1])leaf(parent,[x*k/5,h*k/6,.01],.20,.065,sign*1.0,sage,true);
  for(let k=0;k<3;k++){
   const f=new THREE.Group();f.position.set(x+(k-1)*.10,h+(k%2)*.10,.025);parent.add(f);
   for(let n=0;n<4;n++)petal(f,.075,.045,n*TAU/4,gold,.025);
   mesh(f,new THREE.SphereGeometry(.018,8,5),green,[0,0,.03]);
  }
 }
}
function shortFlowers(parent,type){
 const positions=type==='pansy'?[[-.36,.82,.92],[.04,1.16,1.1],[.42,.70,.85],[-.05,.43,.67]]:[[-.38,1.15,.91],[.10,1.42,1.1],[.44,.84,.74],[-.13,.65,.66]];
 for(const [j,[x,h,s]]of positions.entries()){
  line(parent,[[0,0,0],[x*.15,h*.45,-.03],[x,h,0]],.009);
  const f=type==='pansy'?pansy(parent,[x,h,.035],s):daisy(parent,[x,h,.035],s);
  f.rotation.y=(j%2?-.23:.16);f.rotation.z=(j-1.5)*.14;
  leaf(parent,[x*.15,h*.22,0],.28,type==='pansy'?.09:.032,-.85,green,type==='pansy');
  leaf(parent,[x*.35,h*.40,0],.25,type==='pansy'?.08:.03,.85,sage,type==='pansy');
 }
}
// Shallow paper terrain, with a contour that leaves the printed page visible.
function island(parent,x,z,w,d,color,angle=0){
 const shape=new THREE.Shape();
 shape.moveTo(-.5,0);shape.bezierCurveTo(-.52,.30,-.18,.53,.13,.40);
 shape.bezierCurveTo(.43,.31,.58,.03,.42,-.23);shape.bezierCurveTo(.28,-.42,-.11,-.42,-.39,-.20);shape.closePath();
 const m=cut(parent,shape,paper(color),[x,.018,z],.018);m.rotation.x=-Math.PI/2;m.rotation.z=angle;m.scale.set(w,d,1);return m;
}
// Curved, tapered branches are cut from card, rather than assembled from tubes.
function paperBranch(parent,points,width,mat){
 const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),a=[],b=[];
 for(let i=0;i<=36;i++){
  const t=i/36,p=curve.getPoint(t),v=curve.getTangent(t),w=width*Math.pow(1-t,.75)+.003;
  a.push(new THREE.Vector2(p.x-v.y*w,p.y+v.x*w));b.push(new THREE.Vector2(p.x+v.y*w,p.y-v.x*w));
 }
 cut(parent,new THREE.Shape([...a,...b.reverse()]),mat,[0,0,points[0][2]],.012);return curve;
}
function paperBower(parent){
 const g=new THREE.Group();g.name='Open botanical paper bower';g.position.set(-.10,.01,-1.10);parent.add(g);
 const paths=[
  [[-1.72,0,0],[-1.83,1.0,0],[-1.54,2.13,0],[-.91,3.05,0],[.12,3.55,0],[1.04,3.46,0]],
  [[-1.64,.1,0],[-1.93,1.15,0],[-1.91,2.01,0],[-1.55,2.82,0]],
  [[-1.61,.1,0],[-1.30,1.17,0],[-.83,1.79,0],[-.46,2.22,0]],
  [[1.73,0,0],[1.88,.72,0],[1.65,1.42,0],[1.10,1.93,0]],
 ];
 for(const [j,path]of paths.entries()){
  const branch=paperBranch(g,path,j===0?.042:.022,sage);
  const n=j===0?15:8;
  for(let i=1;i<n;i++){
   const t=.12+i/n*.81;
   for(const sign of [-1,1]){
    const tt=Math.min(.98,t+sign*.012),pt=branch.getPoint(tt),v=branch.getTangent(tt),a=Math.atan2(-v.x,v.y);
    const length=(.23+.12*Math.sin(i*2.4+j))*(j===0?1:.85),width=.038+.009*(i%3);
    const l=leaf(g,[pt.x,pt.y,.025+j*.015],length,width,a+sign*(.62+.18*Math.sin(i*1.7)),i%3?sage:green);
    l.rotation.y=sign*(.12+.18*Math.sin(i));
   }
  }
 }
 // Three low, scalloped sheets obscure the support while keeping the face open.
 for(const [x,z,w,h,col]of [[-.78,.20,1.16,.63,0xb8bea0],[.90,.08,1.12,.56,0xcbd0b5],[-1.44,.48,.72,.37,0xd9d9be]]){
  const s=new THREE.Shape();s.moveTo(-w/2,0);s.quadraticCurveTo(-w*.57,h*.4,-w*.27,h*.75);s.quadraticCurveTo(0,h*1.1,w*.14,h*.8);s.quadraticCurveTo(w*.58,h*.7,w/2,0);s.closePath();
  const panel=cut(g,s,paper(col),[x,0,z]);panel.rotation.y=x*.13;
 }
}
function undergrowth(parent,spots){
 for(const [x,z,scale,angle]of spots){
  const g=new THREE.Group();g.position.set(x,.04,z);g.rotation.y=angle;g.scale.setScalar(scale);parent.add(g);
  for(let j=0;j<3;j++){
   const curve=paperBranch(g,[[0,0,0],[(j-1)*.18,.30,0],[(j-1)*.48,.65+(.12*(j%2)),0]],.011,j%2?sage:green);
   for(let k=1;k<5;k++){
    const t=k/5,p=curve.getPoint(t),v=curve.getTangent(t),a=Math.atan2(-v.x,v.y);
    for(const sign of [-1,1])leaf(g,[p.x,p.y,.013],.17,.044,a+sign*.85,k%2?sage:green);
   }
  }
 }
}
function keepsake(parent){
 const g=new THREE.Group();g.position.set(-.42,.047,1.66);g.rotation.y=-.10;parent.add(g);
 const map=canvasTexture(1024,310,(c,w,h)=>{
  c.fillStyle='#eee9db';c.fillRect(0,0,w,h);c.fillStyle='#5d6856';c.font='italic 50px Georgia';c.textAlign='center';
  c.fillText('Pray you, love, remember.',w/2,145);c.font='24px Courier New';c.fillText('OPHELIA · HAMLET IV.V',w/2,220);
 });
 const card=mesh(g,new THREE.PlaneGeometry(2.95,.89,20,1),new THREE.MeshBasicMaterial({map,side:THREE.DoubleSide,toneMapped:false}));
 card.rotation.x=-Math.PI/2;const p=card.geometry.attributes.position;
 for(let i=0;i<p.count;i++)p.setZ(i,.025*Math.sin((p.getX(i)/2.95+.5)*Math.PI));card.geometry.computeVertexNormals();
 return g;
}
function ribbon(parent){
 const path=new THREE.CatmullRomCurve3([[-1.45,.055,.98],[-.85,.055,1.23],[-.17,.09,1.03],[.56,.11,.55],[1.11,.065,.40],[1.67,.065,.57]].map(p=>new THREE.Vector3(...p)));
 const pos=[],indices=[];
 for(let i=0;i<=56;i++){
  const t=i/56,p=path.getPoint(t),v=path.getTangent(t),n=new THREE.Vector3(-v.z,0,v.x).normalize();
  for(const sign of [-1,1]){const q=p.clone().addScaledVector(n,sign*.075);q.y+=Math.sin(t*Math.PI*5)*.018*sign;pos.push(q.x,q.y,q.z);}
  if(i<56){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(indices);geo.computeVertexNormals();mesh(parent,geo,paper(0xd6c3a1));
}
function portrait(parent){
 // Coordinates refer to the complete 1644 × 2800 public-domain reproduction.
 // Generous facial margin protects nose, lips, fingers and the hair flowers.
 const points=[[1070,357],[1164,359],[1240,389],[1286,438],[1303,495],[1300,563],[1284,626],[1318,653],[1355,657],[1363,692],[1328,715],[1331,791],[1342,918],[1346,1084],[1345,1260],[1347,1454],[1329,1616],[1300,1742],[1279,1796],[1182,1851],[1098,1893],[1016,1950],[987,2016],[997,2145],[1040,2261],[1035,2309],[974,2325],[930,2380],[896,2486],[866,2602],[802,2704],[664,2782],[542,2790],[462,2722],[361,2670],[301,2581],[269,2535],[176,2494],[120,2466],[139,2390],[145,2290],[157,2170],[164,2044],[177,1906],[184,1775],[199,1691],[229,1651],[323,1603],[434,1560],[533,1524],[621,1512],[684,1471],[727,1462],[748,1484],[789,1469],[830,1475],[815,1404],[831,1333],[867,1241],[883,1166],[835,1143],[800,1109],[785,1057],[799,982],[833,902],[882,833],[916,803],[842,816],[754,830],[674,830],[616,804],[574,774],[563,746],[577,715],[621,673],[676,636],[737,611],[795,587],[841,565],[883,546],[907,536],[922,527],[907,515],[900,502],[908,490],[941,477],[970,457],[981,418],[1003,386],[1034,369]];
 const unit=3.12/(2790-357),cx=795,bottom=2790;
 const s=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2((x-cx)*unit,(bottom-y)*unit)));
 const geo=new THREE.ShapeGeometry(s),p=geo.attributes.position,uv=geo.attributes.uv;
 for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)/unit+cx)/1644,1-(bottom-p.getY(i)/unit)/2800);
 let finish;const ready=new Promise(resolve=>{finish=resolve;});
 const map=new THREE.TextureLoader().load('./assets/ophelia-waterhouse-1894.jpg',()=>{document.getElementById('scene').dataset.opheliaIllustration='loaded';finish();},undefined,()=>{document.getElementById('scene').dataset.opheliaIllustration='failed';finish();});
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 const g=new THREE.Group();g.position.set(.12,.035,.05);g.rotation.y=.05;parent.add(g);
 const figure=mesh(g,geo,new THREE.MeshBasicMaterial({map,side:THREE.DoubleSide,toneMapped:false}));figure.receiveShadow=false;
 const tab=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(.23,0),new THREE.Vector2(0,.45)]);
 const foot=cut(g,tab,ivory,[.08,0,-.10]);foot.rotation.y=-Math.PI/2;
 // A concealed fold holds the seated silhouette; the source painting retains its seat.
 return {ready,figure};
}
export function createOpheliaSpread(left,right){
 const lp=new THREE.Group(),rp=new THREE.Group();lp.position.set(-2.30,.10,0);rp.position.set(2.30,.10,0);left.add(lp);right.add(rp);
 island(lp,-.15,-.22,3.80,3.20,0xd8d8bf,-.12);island(lp,-.28,.05,3.28,2.40,0xe3e0c8,.15);
 paperBower(lp);const figure=portrait(lp);
 undergrowth(lp,[[-1.48,.72,.90,-.2],[1.16,.34,.80,.25],[-1.70,-.25,.64,.1]]);keepsake(lp);
 // A loose, asymmetrical gathering: tall umbels behind larger blossoms.
 // The page remains open around the flowers; there are no separate display plinths.
 island(rp,.04,-.18,3.95,3.85,0xdbdcc2,-.15);island(rp,-.13,-.12,3.34,3.08,0xe7e4cc,.2);
 const specs=[
  {x:-1.15,z:-.83,scale:1.35,angle:.16,build:rosemary},
  {x:-.94,z:.64,scale:1.23,angle:-.14,build:g=>shortFlowers(g,'pansy')},
  {x:-.12,z:-1.32,scale:1.54,angle:.03,build:fennel},
  {x:.59,z:-.27,scale:1.54,angle:-.18,build:columbine},
  {x:1.35,z:-.94,scale:1.13,angle:-.06,build:rue},
  {x:.85,z:.82,scale:1.16,angle:-.10,build:g=>shortFlowers(g,'daisy')},
 ];
 const plots=[],hitTargets=[],targetIndices=new Map();
 for(const [i,spec]of specs.entries()){
  const root=new THREE.Group();root.position.set(spec.x,.045,spec.z);root.rotation.z=spec.angle;root.scale.setScalar(spec.scale);rp.add(root);spec.build(root);
  const target=mesh(root,new THREE.BoxGeometry(.93,1.45,.43),new THREE.MeshBasicMaterial({visible:false}),[0,.91,.055]);
  hitTargets.push(target);targetIndices.set(target,i);
  root.traverse(child=>{if(child.isMesh&&child!==target){hitTargets.push(child);targetIndices.set(child,i);}});
  const tab=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(.20,0),new THREE.Vector2(0,.35)]);
  const fold=cut(root,tab,ivory,[-.03,0,-.035]);fold.rotation.y=-Math.PI/2;
  plots.push({root,baseScale:spec.scale,baseAngle:spec.angle,progress:0});
 }
 undergrowth(rp,[[-1.64,-.06,.53,.10],[1.55,.47,.51,.3]]);ribbon(rp);
 const violet=new THREE.Group();violet.position.set(.12,.055,1.93);violet.rotation.y=-.06;rp.add(violet);
 const violetCard=label(violet,'Violets','THEY WITHERED ALL',[0,.025,0],1.66);
 const emptyStem=line(violet,[[-.62,.035,.02],[-.69,.035,-.12],[-.62,.035,-.25]],.005,edge);
 hitTargets.push(violetCard,emptyStem);targetIndices.set(violetCard,6);targetIndices.set(emptyStem,6);
 plots.push({root:violet,progress:0});
 let selected=0;
 function select(index){selected=((index%7)+7)%7;return selected;}
 function next(){return select(selected+1);}
 function update(dt,reduced=false,visible=true){
  if(!visible)return;
  for(let i=0;i<plots.length;i++){
   const slot=plots[i],target=i===selected?1:0;
   slot.progress=reduced?target:THREE.MathUtils.damp(slot.progress,target,5,dt);
   if(Math.abs(slot.progress-target)<.001)slot.progress=target;
   if(i<6){slot.root.scale.setScalar(slot.baseScale*(1+slot.progress*.055));slot.root.rotation.z=slot.baseAngle+slot.progress*.025;}
   else {violet.rotation.x=-slot.progress*.22;}
  }
 }
 return {left:lp,right:rp,anchor:violet,ready:figure.ready,hitTargets,selected:()=>selected,next,select,update,
  activateHit(object){let o=object;while(o){if(targetIndices.has(o)){select(targetIndices.get(o));return true;}o=o.parent;}return false;}
 };
}

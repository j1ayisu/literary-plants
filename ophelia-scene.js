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
const green=paper(0x657b70),sage=paper(0x9eae96),stem=paper(0x657769),ivory=paper(0xe7e4d5),edge=paper(0xaeb9af);
const purple=paper(0x65567e),lavender=paper(0xa496bf),plum=paper(0x8d627f),gold=paper(0xd1b35f),white=paper(0xf4eee0);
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
function petal(parent,length,width,angle,mat,cup=.045){
 const g=new THREE.PlaneGeometry(1,1,6,12),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const t=p.getY(i)+.5,u=p.getX(i)*2,w=width*Math.pow(Math.sin(Math.PI*t),.65);
  p.setXYZ(i,u*w,.014+t*length,cup*t*t+.02*u*u*Math.sin(t*Math.PI));
 }
 g.computeVertexNormals();const m=mesh(parent,g,mat);m.rotation.z=angle;return m;
}
function daisy(parent,at,scale=1){
 const g=new THREE.Group();g.position.set(...at);g.scale.setScalar(scale);g.rotation.x=-.24;parent.add(g);
 for(let k=0;k<18;k++)petal(g,.21,.027,k*TAU/18,white,.035);
 const disk=mesh(g,new THREE.SphereGeometry(.072,18,10),gold,[0,0,.032]);disk.scale.z=.38;
 for(let k=0;k<15;k++){const a=k*2.39996,r=.014*Math.sqrt(k);mesh(g,new THREE.SphereGeometry(.008,5,4),gold,[Math.cos(a)*r,Math.sin(a)*r,.062]);}
 return g;
}
function pansy(parent,at,scale=1){
 const g=new THREE.Group();g.position.set(...at);g.scale.setScalar(scale);parent.add(g);
 for(const [a,l,w,m]of [[-.52,.23,.13,purple],[.52,.23,.13,purple],[-1.7,.22,.12,lavender],[1.7,.22,.12,lavender],[Math.PI,.25,.15,gold]]){
  petal(g,l,w,a,m,.025);
  for(const bend of [-.24,0,.24])line(g,[[0,0,.035],[Math.sin(-a+bend)*.08,Math.cos(a-bend)*.08,.04],[Math.sin(-a+bend)*.15,Math.cos(a-bend)*.15,.04]],.0035,purple);
 }
 const center=mesh(g,new THREE.SphereGeometry(.024,12,8),gold,[0,0,.05]);center.scale.z=.5;return g;
}
function rosemary(parent){
 for(let j=0;j<3;j++){
  const x=(j-1)*.17,h=1.38-Math.abs(j-1)*.19,lean=(j-1)*.21;
  line(parent,[[x,0,0],[x+lean*.5,h*.6,0],[x+lean,h,0]],.011);
  for(let k=1;k<9;k++){
   const y=h*k/10,sx=x+lean*k/10;
   leaf(parent,[sx,y,0],.21,.018,-1.05,green);leaf(parent,[sx,y,.012],.21,.018,1.05,sage);
   if(k>4)for(const sign of [-1,1]){const f=new THREE.Group();f.position.set(sx+sign*.045,y+.025,.045);parent.add(f);petal(f,.065,.037,sign*.6,lavender,.014);petal(f,.048,.026,Math.PI,white,.014);}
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
 for(const [x,y,s]of [[-.25,1.15,.85],[.17,1.43,1],[.40,.90,.7]]){
  line(parent,[[0,0,0],[x*.55,y*.75,0],[x,y+.13,.02],[x+.07,y,.05]],.011);
  const f=new THREE.Group();f.position.set(x+.07,y,.06);f.scale.setScalar(s);parent.add(f);
  for(let k=0;k<5;k++){
   const a=k*TAU/5,xx=Math.sin(a)*.115,zz=Math.cos(a)*.075;
   const cup=petal(f,.29,.07,Math.PI+Math.sin(a)*.65,k%2?plum:lavender,.10);cup.position.set(xx,0,zz);cup.rotation.y=a;
   line(f,[[xx,-.06,zz],[xx*1.2,.12,zz-.04],[xx*.70,.20,zz-.06]],.009,plum);
   line(f,[[xx*.35,-.13,zz+.03],[xx*.40,-.31,zz+.05]],.0035,gold);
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
 for(const [x,h,s]of type==='pansy'?[[-.23,.59,.72],[.10,.82,.90],[.33,.43,.65]]:[[-.26,.74,.8],[.12,1.05,1],[.35,.65,.68]]){
  line(parent,[[0,0,0],[x*.6,h*.5,0],[x,h,0]],.012);
  if(type==='pansy')pansy(parent,[x,h,.035],s);else daisy(parent,[x,h,.035],s);
  leaf(parent,[x*.35,h*.25,0],.26,type==='pansy'?.075:.045,-1.0,green,type==='pansy');
  leaf(parent,[x*.6,h*.48,0],.23,.055,.9,sage,type==='pansy');
 }
}
function pointedArch(w,h,y=0){
 const s=new THREE.Shape();s.moveTo(-w/2,y);s.lineTo(-w/2,y+h*.55);s.bezierCurveTo(-w/2,y+h*.76,-w*.16,y+h*.94,0,y+h);s.bezierCurveTo(w*.16,y+h*.94,w/2,y+h*.76,w/2,y+h*.55);s.lineTo(w/2,y);s.closePath();return s;
}
function court(parent){
 const g=new THREE.Group();g.name='Layered paper court';g.position.set(-.08,.025,-1.52);parent.add(g);
 for(const [x,w,h,z]of [[-1.42,1.18,2.61,.03],[0,1.69,3.20,0],[1.39,1.08,2.70,.10]]){
  const wall=pointedArch(w,h),hole=pointedArch(w-.20,h-.30,.11);
  wall.holes.push(hole);const arch=cut(g,wall,paper(0x9faea5),[x,0,z],.045);arch.rotation.y=x*.035;
  for(const sign of [-1,1]){
   mesh(g,new THREE.BoxGeometry(.17,.11,.12),edge,[x+sign*(w/2-.055),.08,z+.015]);
   mesh(g,new THREE.BoxGeometry(.17,.075,.09),ivory,[x+sign*(w/2-.055),h*.54,z+.035]);
  }
 }
 // Low side returns suggest a shallow theatre, with open sky between arches.
 const floor=mesh(g,new THREE.BoxGeometry(4.12,.035,.62),paper(0xcbd1c5),[0,.018,.30]);floor.receiveShadow=true;
 for(const x of [-1.92,1.92]){
  const tab=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(.45,0),new THREE.Vector2(0,.72)]);
  const t=cut(g,tab,ivory,[x,0,-.06]);t.rotation.y=-Math.PI/2;
 }
}
function portrait(parent){
 // Coordinates refer to the complete 1644 × 2800 public-domain reproduction.
 // Generous facial margin protects nose, lips, fingers and the hair flowers.
 const points=[[1070,357],[1164,359],[1240,389],[1286,438],[1303,495],[1300,563],[1284,626],[1318,653],[1355,657],[1363,692],[1328,715],[1331,791],[1342,918],[1346,1084],[1345,1260],[1347,1454],[1329,1616],[1300,1742],[1279,1796],[1182,1851],[1098,1893],[1016,1950],[987,2016],[997,2145],[1040,2261],[1035,2309],[974,2325],[930,2380],[896,2486],[866,2602],[802,2704],[664,2782],[542,2790],[462,2722],[361,2670],[301,2581],[269,2535],[176,2494],[120,2466],[139,2390],[145,2290],[157,2170],[164,2044],[177,1906],[184,1775],[199,1691],[229,1651],[323,1603],[434,1560],[533,1524],[621,1512],[684,1471],[727,1462],[748,1484],[789,1469],[830,1475],[815,1404],[831,1333],[867,1241],[883,1166],[835,1143],[800,1109],[785,1057],[799,982],[833,902],[882,833],[916,803],[842,816],[754,830],[674,830],[616,804],[574,774],[563,746],[577,715],[621,673],[676,636],[737,611],[795,587],[841,565],[883,546],[907,536],[922,527],[907,515],[900,502],[908,490],[941,477],[970,457],[981,418],[1003,386],[1034,369]];
 const unit=2.95/(2790-357),cx=795,bottom=2790;
 const s=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2((x-cx)*unit,(bottom-y)*unit)));
 const geo=new THREE.ShapeGeometry(s),p=geo.attributes.position,uv=geo.attributes.uv;
 for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)/unit+cx)/1644,1-(bottom-p.getY(i)/unit)/2800);
 let finish;const ready=new Promise(resolve=>{finish=resolve;});
 const map=new THREE.TextureLoader().load('./assets/ophelia-waterhouse-1894.jpg',()=>{document.getElementById('scene').dataset.opheliaIllustration='loaded';finish();},undefined,()=>{document.getElementById('scene').dataset.opheliaIllustration='failed';finish();});
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 const g=new THREE.Group();g.position.set(.12,.035,.18);g.rotation.y=.05;parent.add(g);
 const figure=mesh(g,geo,new THREE.MeshBasicMaterial({map,side:THREE.DoubleSide,toneMapped:false}));figure.receiveShadow=false;
 const tab=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(.45,0),new THREE.Vector2(0,.9)]);
 const foot=cut(g,tab,ivory,[.13,0,-.04]);foot.rotation.y=-Math.PI/2;
 // A folded bench grounds the seated figure without covering the painting.
 mesh(parent,new THREE.BoxGeometry(1.76,.08,.50),edge,[.10,1.23,-.14]);
 for(const x of [-.62,.75])mesh(parent,new THREE.BoxGeometry(.12,1.2,.39),ivory,[x,.61,-.14]);
 return {ready,figure};
}
function lowFoliage(parent){
 for(const [x,z,s]of [[-1.54,.22,1],[1.38,-.47,.8],[-1.71,1.17,.7]]){
  for(let k=0;k<6;k++){const l=leaf(parent,[x,.05,z+(k%2)*.04],(.56+(k%3)*.14)*s,.048,(k-2.5)*.43,k%2?green:sage);l.rotation.y=(k-2)*.24;}
 }
}
export function createOpheliaSpread(left,right){
 const lp=new THREE.Group(),rp=new THREE.Group();lp.position.set(-2.30,.10,0);rp.position.set(2.30,.10,0);left.add(lp);right.add(rp);
 court(lp);const figure=portrait(lp);lowFoliage(lp);
 label(lp,'Ophelia','HAMLET · ACT IV, SCENE V',[0,.055,2.10],2.45);
 // Back row: tall herbs; front row: individual blossoms. The last space is empty.
 const specs=[[-1.37,-1.07,rosemary],[-1.37,.55,g=>shortFlowers(g,'pansy')],[0,-1.18,fennel],[0,.45,columbine],[1.37,-1.02,rue],[1.37,.60,g=>shortFlowers(g,'daisy')]];
 const plots=[],hitTargets=[];
 for(const [i,[x,z,build]]of specs.entries()){
  const root=new THREE.Group();root.position.set(x,.04,z);rp.add(root);
  const base=mesh(root,new THREE.BoxGeometry(1.08,.022,.88),ivory,[0,.011,.02]);
  const plant=new THREE.Group();plant.position.y=.04;root.add(plant);build(plant);
  const name=label(root,opheliaFlowers[i].name,'',[0,.035,.48],.98);
  const border=mesh(root,new THREE.BoxGeometry(1.08,.018,.025),edge,[0,.025,-.42]);
  const target=mesh(root,new THREE.BoxGeometry(1.12,1.75,.95),new THREE.MeshBasicMaterial({visible:false}),[0,.84,.04]);
  hitTargets.push(target);plots.push({root,plant,border,base,name,progress:0});
 }
 const violet=new THREE.Group();violet.position.set(.15,.04,1.70);rp.add(violet);
 const violetCard=label(violet,'Violets','THEY WITHERED ALL',[0,.02,0],1.62);
 // A tiny, unfilled stem outline marks an absent specimen on the folded card.
 line(violet,[[-.62,.035,-.03],[-.67,.035,-.15],[-.62,.035,-.26]],.005,edge);
 hitTargets.push(violetCard);plots.push({root:violet,plant:null,progress:0});
 let selected=0;
 function select(index){selected=((index%7)+7)%7;return selected;}
 function next(){return select(selected+1);}
 function update(dt,reduced=false,visible=true){
  if(!visible)return;
  for(let i=0;i<plots.length;i++){
   const slot=plots[i],target=i===selected?1:0;
   slot.progress=reduced?target:THREE.MathUtils.damp(slot.progress,target,5,dt);
   if(Math.abs(slot.progress-target)<.001)slot.progress=target;
   if(slot.plant){slot.root.position.y=.04+slot.progress*.035;slot.root.rotation.x=-slot.progress*.08;slot.border.scale.x=1+slot.progress*.025;}
   else {violet.rotation.x=-slot.progress*.28;}
   if(slot.border){slot.border.material=i===selected?purple:edge;slot.base.material=i===selected?white:ivory;}
  }
 }
 return {left:lp,right:rp,anchor:violet,ready:figure.ready,hitTargets,selected:()=>selected,next,select,update,
  activateHit(object){let o=object;while(o){const index=hitTargets.indexOf(o);if(index>=0){select(index);return true;}o=o.parent;}return false;}
 };
}

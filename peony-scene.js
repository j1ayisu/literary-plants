import * as THREE from './assets/three.module.js';
import {GLTFLoader} from './assets/vendor/loaders/GLTFLoader.js';
import {extractBloomGeometry,openBloomGeometry} from './peony-geometry.js?v=2';

// An original paper theatre for Scene 10: a garden seen, then imagined.
// Its unfolding architecture is an interpretation, not a historical reconstruction.
const palette={ink:0x365850,jade:0x78988a,dark:0x3d6158,cream:0xf1e9d7,gold:0xc2a16c,pink:0xd8879d};
const paper=color=>new THREE.MeshStandardMaterial({color,roughness:.96,side:THREE.DoubleSide,envMapIntensity:.16});
const jade=paper(palette.jade),dark=paper(palette.dark),ivory=paper(palette.cream),gold=paper(palette.gold);
function mesh(parent,geometry,material,position=[0,0,0]){
 const m=new THREE.Mesh(geometry,material);m.position.set(...position);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function stroke(parent,points,r=.014,material=dark){
 return mesh(parent,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),24,r,5,false),material);
}
function card(parent,shape,material,position=[0,0,0],depth=.025){
 return mesh(parent,new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),material,position);
}
function texture(w,h,draw){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;draw(canvas.getContext('2d'),w,h);
 const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;return t;
}
function plaque(parent,title,subtitle,position,width=1.8){
 const map=texture(768,256,(c,w,h)=>{
  c.fillStyle='#eee6d3';c.fillRect(0,0,w,h);c.strokeStyle='#a79b7f';c.lineWidth=2;c.strokeRect(12,12,w-24,h-24);
  c.textAlign='center';c.fillStyle='#3d6158';c.font='italic 46px Georgia';c.fillText(title,w/2,106);
  c.font='19px Courier New';c.fillText(subtitle,w/2,171);
 });
 const p=mesh(parent,new THREE.PlaneGeometry(width,width/3),new THREE.MeshStandardMaterial({map,roughness:1,side:THREE.DoubleSide}),position);p.rotation.x=-1.24;
}
function leaf(parent,position,angle,length=.45,slender=false){
 const g=new THREE.PlaneGeometry(1,1,8,12),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const u=p.getX(i)*2,t=p.getY(i)+.5;
  const lobes=slender?1:1+.15*Math.sin(t*Math.PI*5);
  p.setXYZ(i,u*Math.pow(Math.sin(Math.PI*t),.8)*length*(slender?.12:.27)*lobes,t*length,Math.sin(t*Math.PI)*length*.11+Math.abs(u)*length*.05);
 }
 g.computeVertexNormals();const group=new THREE.Group();group.position.set(...position);group.rotation.z=angle;parent.add(group);
 mesh(group,g,jade);stroke(group,[[0,0,.01],[0,length*.5,length*.12],[0,length,.01]],.0035,gold);return group;
}
function moonGate(parent){
 const wall=new THREE.Shape();wall.moveTo(-1.64,0);wall.lineTo(1.64,0);wall.lineTo(1.64,2.62);wall.quadraticCurveTo(0,2.85,-1.64,2.62);wall.closePath();
 const hole=new THREE.Path();hole.absarc(0,1.20,1.02,0,Math.PI*2,true);wall.holes.push(hole);
 card(parent,wall,ivory,[0,.02,-.1],.075);
 const ring=mesh(parent,new THREE.TorusGeometry(1.035,.035,6,96),dark,[0,1.22,.005]);
 const outer=mesh(parent,new THREE.TorusGeometry(1.11,.012,5,96),gold,[0,1.22,.005]);
 stroke(parent,[[-1.75,2.64,-.06],[-1.0,2.72,-.06],[0,2.77,-.06],[1.0,2.72,-.06],[1.75,2.64,-.06]],.055,dark);
 stroke(parent,[[-1.75,2.70,-.06],[0,2.83,-.06],[1.75,2.70,-.06]],.012,gold);
 // Recessed garden lattice at the sides and a few ink marks in the plaster.
 for(const x of [-1.39,1.39]){
  for(let i=0;i<3;i++)stroke(parent,[[x-.12+i*.12,.76,.007],[x-.12+i*.12,1.75,.007]],.007,jade);
  for(let y=.76;y<1.80;y+=.23)stroke(parent,[[x-.16,y,.007],[x+.16,y,.007]],.007,jade);
 }
 for(const side of [-1,1]){
  const support=new THREE.Shape();support.moveTo(0,0);support.lineTo(.7,0);support.lineTo(0,1.1);support.closePath();
  const m=card(parent,support,ivory,[side*1.4,0,-.12]);m.rotation.y=-Math.PI/2;
 }
 return [ring,outer];
}
// Watercolor and original artwork stand on the page as paper silhouettes.
const illustrationLoads=[];
const illustrationMaterials=new Map();
function illustratedPaper(parent,file,width,height,position){
 let material=illustrationMaterials.get(file);
 if(!material){
  let resolve,reject;
  illustrationLoads.push(new Promise((yes,no)=>{resolve=yes;reject=no;}));
  const map=new THREE.TextureLoader().load(file,()=>resolve(),undefined,error=>reject(error));
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  material=new THREE.MeshStandardMaterial({map,transparent:true,alphaTest:.48,side:THREE.DoubleSide,roughness:1,envMapIntensity:.10});
  illustrationMaterials.set(file,material);
 }
 const sheet=mesh(parent,new THREE.PlaneGeometry(width,height),material,position);
 sheet.receiveShadow=false;
 sheet.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:material.map,alphaTest:.48,side:THREE.DoubleSide});
 return sheet;
}
function willow(parent){
 const tree=new THREE.Group();tree.position.set(-.05,.015,.09);parent.add(tree);
 illustratedPaper(tree,'./assets/willow-cutout.png',3.30,3.30,[0,1.65,0]);
 return tree;
}
// Unchanged Dai Dunbang stamp photographs mapped onto traced paper outlines.
// Faces, costumes and poses remain exactly as published.
const gardenFigureOutline=[[354,178],[364,183],[369,196],[366,213],[376,224],[383,241],[386,258],[392,276],[390,296],[383,313],[390,338],[399,360],[403,391],[414,421],[400,430],[361,435],[334,431],[324,425],[326,417],[339,413],[345,404],[341,390],[332,376],[326,363],[329,351],[319,355],[305,370],[290,381],[279,380],[286,367],[302,356],[316,338],[322,319],[319,302],[317,287],[309,275],[298,271],[297,263],[294,252],[294,241],[302,230],[316,223],[332,221],[335,214],[329,205],[328,195],[335,187],[343,183]];
const dreamCoupleOutline=[[435,214],[455,211],[469,220],[491,211],[506,226],[523,226],[533,242],[524,255],[536,271],[542,294],[564,313],[597,322],[627,338],[639,325],[637,305],[649,279],[667,269],[681,280],[699,276],[719,291],[725,308],[720,325],[729,330],[727,304],[737,278],[757,265],[786,261],[815,271],[839,287],[837,311],[850,328],[841,348],[855,359],[868,376],[877,397],[871,418],[850,428],[825,434],[800,444],[795,479],[793,522],[785,566],[785,609],[799,678],[777,685],[789,706],[770,709],[758,699],[737,714],[711,727],[677,744],[651,748],[619,734],[595,720],[572,696],[551,677],[542,644],[511,645],[494,631],[463,642],[439,631],[421,617],[423,593],[437,567],[457,549],[463,530],[454,505],[451,476],[455,446],[458,421],[460,394],[457,370],[457,347],[469,326],[451,318],[436,307],[424,310],[416,299],[414,281],[403,267],[409,251],[416,244],[409,232],[423,225]];
function sourceFigure(parent,kind,position,height){
 const garden=kind==='garden',outline=garden?gardenFigureOutline:dreamCoupleOutline;
 const file=garden?'./assets/peony-dai-1984-garden.png':'./assets/peony-dai-1984-dream.jpg';
 const sourceWidth=garden?965:1080,sourceHeight=garden?558:1415;
 const xs=outline.map(p=>p[0]),ys=outline.map(p=>p[1]);
 const cx=(Math.min(...xs)+Math.max(...xs))/2,bottom=Math.max(...ys),unit=height/(bottom-Math.min(...ys));
 const shape=new THREE.Shape(outline.map(([x,y])=>new THREE.Vector2((x-cx)*unit,(bottom-y)*unit)));
 const geometry=new THREE.ShapeGeometry(shape),pos=geometry.getAttribute('position'),uv=geometry.getAttribute('uv');
 for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)/unit+cx)/sourceWidth,1-(bottom-pos.getY(i)/unit)/sourceHeight);
 const group=new THREE.Group();group.position.set(...position);parent.add(group);
 const sheet=illustratedPaper(group,file,1,1,[0,0,0]);sheet.geometry.dispose();sheet.geometry=geometry;
 const tab=mesh(group,new THREE.PlaneGeometry(height*.14,.16),ivory,[0,.012,-.07]);tab.rotation.x=-Math.PI/2;
 return group;
}
function pavilion(parent){
 const g=new THREE.Group();parent.add(g);
 const floor=mesh(g,new THREE.CylinderGeometry(.68,.73,.10,8),ivory,[0,.08,0]);floor.rotation.y=Math.PI/8;
 const floorRim=mesh(g,new THREE.CylinderGeometry(.74,.74,.025,8),gold,[0,.135,0]);floorRim.rotation.y=Math.PI/8;
 const cols=[[-.49,-.38],[.49,-.38],[-.49,.38],[.49,.38]];
 for(const [x,z]of cols){
  mesh(g,new THREE.BoxGeometry(.065,1.17,.065),dark,[x,.73,z]);
  mesh(g,new THREE.BoxGeometry(.10,.07,.10),gold,[x,.20,z]);
 }
 for(const z of [-.38,.38]){
  mesh(g,new THREE.BoxGeometry(1.08,.075,.075),dark,[0,1.27,z]);
  // Open lattice frieze beneath the roof.
  for(let i=0;i<7;i++){
   const lattice=mesh(g,new THREE.BoxGeometry(.017,.18,.018),gold,[-.43+i*.14,1.17,z]);lattice.rotation.z=.65;
  }
 }
 for(const x of [-.49,.49]){
  stroke(g,[[x,.43,-.38],[x,.43,.38]],.018,dark);
  for(let z=-.30;z<=.35;z+=.15)stroke(g,[[x,.19,z],[x,.43,z]],.01,jade);
 }
 // Four separate bowed paper roof panels, with visible ribs and upturned corners.
 for(let face=0;face<4;face++){
  const panel=new THREE.Group();panel.rotation.y=face*Math.PI/2;panel.position.y=1.28;g.add(panel);
  const geo=new THREE.PlaneGeometry(1,1,24,18),p=geo.attributes.position;
  const point=(u,t)=>{
   const extent=.08+.86*t;
   return [u*extent,.67*(1-t)*(1-t)+.15*Math.pow(Math.abs(u),3)*t*t+.05*t*t,extent];
  };
  for(let i=0;i<p.count;i++){const a=point(p.getX(i)*2,p.getY(i)+.5);p.setXYZ(i,...a);}
  geo.computeVertexNormals();mesh(panel,geo,jade);
  for(let j=0;j<7;j++){
   const u=-1+j/3;stroke(panel,[0,.25,.5,.75,1].map(t=>{const p=point(u,t);p[1]+=.008;return p;}),.008,j===0||j===6?gold:dark);
  }
  stroke(panel,[-1,-.5,0,.5,1].map(u=>point(u,1)),.017,gold);
 }
 mesh(g,new THREE.SphereGeometry(.065,20,12),gold,[0,2.04,0]);
 const nameMap=texture(512,160,(c,w,h)=>{c.fillStyle='#3d6158';c.fillRect(0,0,w,h);c.fillStyle='#eee5cb';c.font='68px serif';c.textAlign='center';c.fillText('牡丹亭',w/2,109);});
 mesh(g,new THREE.PlaneGeometry(.48,.15),new THREE.MeshStandardMaterial({map:nameMap,roughness:1}),[0,1.25,.425]);
 return g;
}
function peony(parent){
 const root=new THREE.Group();root.position.set(.15,.12,.03);parent.add(root);
 const fallback=new THREE.Group();root.add(fallback);
 const petals=[],pinkColors=[0xcc829b,0xd18da3,0xde9eae,0xe7bac5];
 // Broad, gently ruffled petals: open cupped sheets, not concentric rigid discs.
 for(let layer=0;layer<4;layer++){
  const count=7+layer*2;
  for(let j=0;j<count;j++){
   const g=new THREE.PlaneGeometry(1,1,14,16),p=g.attributes.position;
   for(let k=0;k<p.count;k++){
    const u=p.getX(k)*2,t=p.getY(k)+.5;
    const tip=1-.20*u*u+.012*Math.cos(u*Math.PI*4+j*.7);
    const v=t*tip,length=.67+layer*.20;
    const width=(.38+layer*.09)*Math.pow(Math.sin(t*Math.PI*.87),.68);
    const y=(1.37-layer*.12)*v-(.38-layer*.03)*v*v + .014*Math.sin(u*8+j)*Math.pow(t,4);
    p.setXYZ(k,u*width,y,.09+length*v);
   }
   g.computeVertexNormals();const hinge=new THREE.Group();hinge.rotation.y=j/count*Math.PI*2+layer*.42;
   hinge.position.y=.19-layer*.04+j*.0018;fallback.add(hinge);
   const mat=paper(pinkColors[layer]);mat.emissive.set(pinkColors[layer]);mat.emissiveIntensity=.28;
   const sheet=mesh(hinge,g,mat);sheet.receiveShadow=false;sheet.castShadow=false;
   petals.push({sheet,layer,phase:j*.73});
  }
 }
 fallback.scale.set(1.20,.18,1.20);
 const bowl=mesh(fallback,new THREE.SphereGeometry(1.02,48,24,0,Math.PI*2,0,Math.PI/2),paper(0xd396aa),[0,.11,0]);bowl.scale.y=.45;bowl.receiveShadow=false;
 for(let i=0;i<23;i++){
  const a=i/23*Math.PI*2,r=.52;
  stroke(fallback,[[Math.cos(a)*r,.25,Math.sin(a)*r],[Math.cos(a)*r*1.03,.44,Math.sin(a)*r*1.03]],.006,gold);
  mesh(fallback,new THREE.SphereGeometry(.023,8,6),gold,[Math.cos(a)*r*1.03,.45,Math.sin(a)*r*1.03]);
 }
 for(let i=0;i<7;i++){
  const a=i/7*Math.PI*2;
  const l=leaf(parent,[.15+Math.cos(a)*.56,.08,.03+Math.sin(a)*.56],0,.85);l.rotation.set(-1.05,a,0);l.rotation.z=-.18;
 }
 const detailed=new THREE.Group();root.add(detailed);let loaded=false;
 const ready=new GLTFLoader().loadAsync('./assets/peony-mint.glb').then(gltf=>{
  const source=gltf.scene.getObjectByProperty('isMesh',true);
  if(!source)throw new Error('The peony asset contains no mesh');
  // Keep the flower head; its source stem would protrude through the book.
  const head=extractBloomGeometry(source.geometry,.28);
  const geometry=openBloomGeometry(head);head.dispose();
  const src=source.material;
  const material=new THREE.MeshPhysicalMaterial({
   map:src.map,normalMap:src.normalMap,roughnessMap:src.roughnessMap,
   color:0xf1dfe3,roughness:.76,metalness:0,side:THREE.DoubleSide,
   sheen:.32,sheenColor:new THREE.Color(0xffdce5),sheenRoughness:.85,
   envMapIntensity:.32,
  });
  material.normalScale.set(.36,.36);
  const bloom=mesh(detailed,geometry,material);bloom.rotation.y=.22;
  bloom.receiveShadow=false; // Preserve the soft petal shading beneath the pavilion.
  fallback.visible=false;loaded=true;
  document.getElementById('scene').dataset.peonyModel='loaded';
  source.geometry.dispose();
 }).catch(error=>{
  console.warn('Peony model did not load; using the paper flower.',error);
  document.getElementById('scene').dataset.peonyModel='fallback';
 });
 const hit=mesh(root,new THREE.SphereGeometry(1.45,24,16),new THREE.MeshBasicMaterial({visible:false}),[0,.72,0]);hit.scale.y=.72;
 return {root,hit,ready,update(progress){
  detailed.scale.set(1+progress*.10,1-progress*.08,1+progress*.10);
  if(!loaded)petals.forEach(({sheet})=>{sheet.rotation.x=-.05+progress*.14;sheet.scale.setScalar(1+progress*.14);});
 }};
}
function rock(parent,position,size){
 const s=new THREE.Shape();s.moveTo(-.38,0);s.lineTo(-.43,.4);s.lineTo(-.22,.53);s.lineTo(-.3,.8);s.lineTo(-.07,1.16);s.lineTo(.13,1.24);s.lineTo(.29,.96);s.lineTo(.17,.7);s.lineTo(.39,.4);s.lineTo(.28,0);s.closePath();
 const hole=new THREE.Path();hole.absellipse(.02,.63,.09,.14,0,Math.PI*2,true);s.holes.push(hole);
 const r=card(parent,s,paper(0x9aa696),position,.05);r.scale.setScalar(size);return r;
}

export function createPeonySpread(left,right){
 const lp=new THREE.Group(),rp=new THREE.Group();lp.position.set(-2.43,.10,.08);rp.position.set(2.04,.10,-.08);left.add(lp);right.add(rp);
 const garden=new THREE.Group();garden.position.set(.10,.02,-1.07);lp.add(garden);moonGate(garden);const willowPaper=willow(garden);
 // A shaped paper path and pool give the flat page its own quiet composition.
 const path=new THREE.Shape();path.moveTo(-.98,-1);path.bezierCurveTo(-1.38,.5,-.10,.7,-.72,1.88);path.lineTo(.08,1.88);path.bezierCurveTo(.63,.43,-.72,.14,-.37,-1);path.closePath();
 const pathMesh=mesh(lp,new THREE.ShapeGeometry(path,32),paper(0xd3d5be),[0,.025,.35]);pathMesh.rotation.x=-Math.PI/2;
 for(let i=0;i<6;i++){
  const stone=mesh(lp,new THREE.CylinderGeometry(.21,.24,.025,6),ivory,[-.23+Math.sin(i*.8)*.25,.05,1.48-i*.36]);stone.scale.z=.58;stone.rotation.y=i*.7;
 }
 const liniang=sourceFigure(lp,'garden',[.43,.055,.63],2.18);liniang.rotation.y=-.13;
 plaque(lp,'Du Liniang’s garden','SCENE 10 · THE INTERRUPTED DREAM',[-.02,.065,2.12],2.22);
 const flower=peony(rp);const theatre=pavilion(flower.root);theatre.position.set(0,.28,-.12);theatre.scale.setScalar(.98);
 const dream=new THREE.Group();dream.position.set(0,.015,0);theatre.add(dream);
 sourceFigure(dream,'dream',[0,.15,.63],.94);
 const moon=new THREE.Group();moon.position.set(.72,1.45,-1.47);rp.add(moon);
 const moonMap=texture(512,512,(c,w,h)=>{
  const grad=c.createRadialGradient(w*.40,h*.35,20,w*.5,h*.5,w*.5);grad.addColorStop(0,'#f8e9dd');grad.addColorStop(1,'#d8adba');c.fillStyle=grad;c.fillRect(0,0,w,h);
  c.fillStyle='#9a758817';for(let i=0;i<800;i++){const x=(Math.sin(i*78.23)*.5+.5)*w,y=(Math.sin(i*29.61)*.5+.5)*h;c.fillRect(x,y,2+(i%5),2+(i%4));}
 });
 mesh(moon,new THREE.CircleGeometry(.80,96),new THREE.MeshStandardMaterial({map:moonMap,roughness:1,side:THREE.DoubleSide}),[0,0,0]);
 mesh(moon,new THREE.TorusGeometry(.82,.012,6,96),gold,[0,0,.012]);
 rock(rp,[1.42,.04,-.92],.94);rock(rp,[-1.43,.04,-.68],.58);
 for(let i=0;i<3;i++)leaf(rp,[1.25+i*.10,.045,.70],-.6-i*.6,.40);
 // One paper butterfly rests on a thin folded tab near the flower.
 const butterfly=new THREE.Group();butterfly.position.set(-1.04,1.14,.26);rp.add(butterfly);
 stroke(rp,[[-1.04,.02,.26],[-1.04,1.14,.26]],.003,gold);
 const wings=[];
 for(const sign of [-1,1]){
  const s=new THREE.Shape();s.moveTo(0,0);s.bezierCurveTo(sign*.45,.44,sign*.50,-.12,sign*.17,-.04);s.bezierCurveTo(sign*.32,-.33,sign*.05,-.31,0,0);
  wings.push(card(butterfly,s,paper(0xd4a1b5),[0,0,0],.012));
 }
 stroke(butterfly,[[0,-.14,.015],[0,.12,.015]],.011,dark);
 plaque(rp,'Paeonia suffruticosa','DESIRE · YOUTH',[.22,.065,2.08],2.02);
 let target=0,progress=0,elapsed=0;
 const hitTargets=[flower.hit,theatre,moon,butterfly];
 function toggle(){target=1-target;return !!target;}
 function update(dt,reduced=false,visible=true){
  if(visible)elapsed+=dt;
  progress=reduced?target:THREE.MathUtils.damp(progress,target,2.5,dt);
  if(Math.abs(target-progress)<.0005)progress=target;
  flower.update(progress);
  theatre.scale.y=.98;
  dream.visible=progress>.02;dream.scale.y=Math.max(.001,progress);
  moon.visible=progress>.015;moon.scale.setScalar(Math.max(.001,progress));moon.position.y=1.45+progress*1.62;
  willowPaper.rotation.z=reduced?0:Math.sin(elapsed*.42)*.003;
  wings.forEach((w,i)=>{w.rotation.y=(i?1:-1)*(.3+(reduced?0:Math.sin(elapsed*2.0)*.09)*(progress*.7+.3));});
 }
 update(0,true);
 return {left:lp,right:rp,anchor:flower.root,hitTargets,toggle,update,ready:Promise.all([flower.ready,...illustrationLoads]).then(()=>{
 document.getElementById('scene').dataset.peonyIllustrations='loaded';
 }).catch(error=>{
 console.warn('Peony illustration did not load',error);
 document.getElementById('scene').dataset.peonyIllustrations='failed';
 }),isDream:()=>!!target,
  activateHit(object){let o=object;while(o){if(hitTargets.includes(o)){toggle();return true;}o=o.parent;}return false;},
 };
}

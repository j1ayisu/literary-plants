import * as THREE from './assets/three.module.js';
import {GLTFLoader} from './assets/vendor/loaders/GLTFLoader.js';

// Small interpretive garden details, kept beneath the portrait and peach crown.
// The original CC BY 4.0 rock is bundled unchanged; see MODEL-CREDITS.txt.
const paper=hex=>new THREE.MeshStandardMaterial({color:hex,roughness:1,side:THREE.DoubleSide,envMapIntensity:.12});
const leafFront=paper(0x8c9b83),leafBack=paper(0xb0b9a0),stemMat=paper(0x7d8a74),stoneMat=paper(0xc1bead),edgeMat=paper(0xaaa58e);
function mesh(parent,geometry,material,position=[0,0,0]){
 const m=new THREE.Mesh(geometry,material);m.position.set(...position);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function stroke(parent,points,r=.008,material=stemMat){
 const c=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
 return mesh(parent,new THREE.TubeGeometry(c,16,r,4,false),material);
}
function foldedLeaf(parent,start,angle,length,back=false){
 const g=new THREE.PlaneGeometry(1,1,2,10),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const t=p.getY(i)+.5,u=p.getX(i)*2,w=Math.pow(Math.sin(t*Math.PI),.8)*length*.105;
  p.setXYZ(i,u*w,t*length,.045*length*Math.sin(Math.PI*t)-Math.abs(u)*length*.065);
 }
 g.computeVertexNormals();const m=mesh(parent,g,back?leafBack:leafFront,start);m.rotation.z=angle;m.rotation.y=back?-.23:.12;return m;
}
function bamboo(parent){
 const g=new THREE.Group();g.name='Folded paper bamboo';g.position.set(1.48,.035,-1.49);g.rotation.y=-.12;parent.add(g);
 for(const [j,[x,h,lean]]of [[-.33,1.59,-.24],[-.13,2.05,-.15],[.13,1.78,.20],[.34,1.39,.28]].entries()){
  const points=[[x,0,0],[x+lean*.18,h*.35,-.015],[x+lean*.54,h*.72,.01],[x+lean,h,0]];
  stroke(g,points,.012-j*.0015);
  for(let k=1;k<=4;k++){
   const t=k/5,y=h*t,sx=x+lean*t*t;
   stroke(g,[[sx-.018,y,.012],[sx+.018,y+.003,.012]],.004,leafBack);
   if(k<2)continue;
   const side=(j+k)%2?1:-1,ex=sx+side*(.17+.015*k),ey=y+.13;
   stroke(g,[[sx,y,.01],[ex,ey,.02]],.0045);
   foldedLeaf(g,[ex,ey,.023],side*1.05,.35+(k%2)*.09,j%2===0);
   foldedLeaf(g,[ex-side*.05,ey-.02,.027],side*1.95,.31,j%2!==0);
   foldedLeaf(g,[ex,ey,.031],side*.35,.28,j%2===0);
  }
  foldedLeaf(g,[x+lean,h-.10,.02],-.3+lean,.26,true);
 }
 // Discreet triangular fold foot behind the paper silhouette.
 const tab=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(.35,0),new THREE.Vector2(0,.45)]);
 const support=mesh(g,new THREE.ShapeGeometry(tab),paper(0xe7dfca),[0,0,-.04]);support.rotation.y=-Math.PI/2;
 return g;
}
function gardenPath(parent){
 const g=new THREE.Group();g.name='Layered paper stepping stones';parent.add(g);
 const stones=[[-1.49,1.48,.40,.28,-.20],[-1.19,1.13,.42,.30,.17],[-.88,.84,.38,.28,-.30],[-.54,.59,.34,.25,.12],[-.20,.34,.31,.23,-.23],[.17,.13,.32,.22,.20]];
 for(const [i,[x,z,w,d,a]]of stones.entries()){
  const s=new THREE.Shape();
  for(let k=0;k<9;k++){
   const t=k/8*Math.PI*2,r=1+.085*Math.sin(k*7+i*1.9),px=Math.cos(t)*w*.5*r,py=Math.sin(t)*d*.5*r;
   if(k===0)s.moveTo(px,py);else s.lineTo(px,py);
  }
  const geo=new THREE.ExtrudeGeometry(s,{depth:.025,bevelEnabled:false}),p=mesh(g,geo,[stoneMat,edgeMat],[x,.055,z]);p.rotation.set(-Math.PI/2,0,a);
  // A fine drawn edge gives the paving the thickness of cut card.
  const inset=s.getPoints(8).map(v=>[v.x*.82,.001,-v.y*.82]);
  const outline=stroke(p,inset.map(([u,_,v])=>[u,-v,.027]),.0025,edgeMat);outline.receiveShadow=false;
 }
 return g;
}
function grass(parent,x,z,size){
 const g=new THREE.Group();g.position.set(x,.028,z);g.scale.setScalar(size);parent.add(g);
 for(let i=0;i<5;i++){
  const height=.24+Math.sin(i*1.8)*.06,lean=(i-2)*.085,s=new THREE.Shape();
  s.moveTo(-.013,0);s.quadraticCurveTo(lean*.2,height*.55,lean,height);s.quadraticCurveTo(lean*.7,height*.45,.015,0);
  const m=mesh(g,new THREE.ShapeGeometry(s,10),i%2?leafFront:leafBack,[i*.018,0,(i%2)*.018]);m.rotation.y=i*.52;
 }
 return g;
}
function moonGate(parent){
 const g=new THREE.Group();g.name='Folded garden wall with open moon gate';g.position.set(-.04,.035,-1.94);parent.add(g);
 const plaster=paper(0xd7d9cc),cutEdge=paper(0xa9b1a0),coping=paper(0x79887c);
 const wall=new THREE.Shape();
 wall.moveTo(-1.96,0);wall.lineTo(1.96,0);wall.lineTo(1.96,1.72);
 wall.bezierCurveTo(1.12,1.70,.90,2.13,.02,2.13);
 wall.bezierCurveTo(-.88,2.13,-1.13,1.70,-1.96,1.72);wall.closePath();
 // A real opening, with a thin card edge. All pieces share the left page's
 // fold hierarchy, so the wall closes before the leaf starts turning.
 const aperture=new THREE.Path();aperture.absarc(.02,1.02,.92,0,Math.PI*2,true);wall.holes.push(aperture);
 mesh(g,new THREE.ExtrudeGeometry(wall,{depth:.035,bevelEnabled:false,curveSegments:48}),[plaster,cutEdge]);
 const rim=new THREE.Shape();rim.absarc(.02,1.02,.982,0,Math.PI*2,false);
 const inner=new THREE.Path();inner.absarc(.02,1.02,.922,0,Math.PI*2,true);rim.holes.push(inner);
 mesh(g,new THREE.ExtrudeGeometry(rim,{depth:.026,bevelEnabled:false,curveSegments:64}),[coping,cutEdge],[0,0,.036]);
 // Two narrow layers follow the curved cap, like scored and folded paper.
 const cap=wall.getPoints(48).filter(v=>v.y>1.6).map(v=>[v.x,v.y,.025]);
 stroke(g,cap,.018,coping);
 stroke(g,cap.map(([x,y,z])=>[x,y-.055,z+.012]),.007,cutEdge);
 for(const x of [-1.72,1.72]){
  const foot=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(.33,0),new THREE.Vector2(0,.62)]);
  const m=mesh(g,new THREE.ShapeGeometry(foot),plaster,[x,0,-.02]);m.rotation.y=Math.PI/2;
 }
 // A small folded return on either side gives the wall visible depth.
 for(const sign of [-1,1]){
  const wing=mesh(g,new THREE.BoxGeometry(.24,1.72,.035),plaster,[sign*2.07,.86,.045]);wing.rotation.y=sign*.38;
  const edge=mesh(g,new THREE.BoxGeometry(.25,.04,.065),coping,[sign*2.07,1.73,.045]);edge.rotation.y=sign*.38;
 }
 return g;
}
function scholarRock(parent){
 const holder=new THREE.Group();holder.name='Taihu Scholar Rock · Polyfork';holder.position.set(1.39,.035,-.49);holder.rotation.y=-.35;parent.add(holder);
 // A small folded-stone fallback keeps the composition intact if loading fails.
 const fallback=mesh(holder,new THREE.DodecahedronGeometry(.34,0),stoneMat,[0,.36,0]);fallback.scale.set(.78,1.6,.66);
 const ready=new Promise(resolve=>{
  new GLTFLoader().load('./assets/taihu-scholar-rock-polyfork.glb',gltf=>{
   const rock=gltf.scene;rock.updateMatrixWorld(true);
   const box=new THREE.Box3().setFromObject(rock),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3()),scale=1.15/size.y;
   rock.position.set(-center.x*scale,-box.min.y*scale,-center.z*scale);rock.scale.setScalar(scale);
   rock.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;const materials=Array.isArray(o.material)?o.material:[o.material];materials.forEach(m=>{m.roughness=1;m.metalness=0;m.envMapIntensity=.12;});}});
   holder.add(rock);holder.remove(fallback);fallback.geometry.dispose();
   document.getElementById('scene').dataset.fallenGarden='loaded';resolve();
  },undefined,error=>{
   console.warn('Taihu rock unavailable; using folded-stone fallback',error);document.getElementById('scene').dataset.fallenGarden='fallback';resolve();
  });
 });
 return ready;
}
export function createFallenGarden(left,right){
 moonGate(left);bamboo(left);gardenPath(left);
 for(const [x,z,s]of [[1.18,-.21,1],[-1.62,1.04,.85],[-1.42,-.74,.8]])grass(left,x,z,s);
 grass(right,1.77,1.23,.9);
 return {ready:scholarRock(left)};
}

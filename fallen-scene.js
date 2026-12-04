import * as THREE from './assets/three.module.js';
import {createPeachTree} from './peach-tree.js?v=1';
import {createFallenGarden} from './fallen-garden.js?v=2';

// A paper garden for chapters 23 and 27. Scenery is curatorial staging;
// the figure retains Dai Dunbang's published brushwork, face and costume.
const ink=0x56645b,earth=0x9a8a76;
const paper=color=>new THREE.MeshStandardMaterial({color,roughness:1,side:THREE.DoubleSide,envMapIntensity:.12});
const bark=paper(0x6a6257),sage=paper(0x87917c),pale=paper(0xc5c7b4),cream=paper(0xeee5d2),rose=paper(0xc98792);
function mesh(parent,geometry,material,pos=[0,0,0]){
 const m=new THREE.Mesh(geometry,material);m.position.set(...pos);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function shape(parent,points,material,pos=[0,0,0],depth=.018){
 const s=new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));
 return mesh(parent,new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:false}),material,pos);
}
function line(parent,points,material=bark,r=.008){
 return mesh(parent,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),24,r,5,false),material);
}
function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
function plaque(parent,title,subtitle,position,width){
 const map=texture(1024,240,(c,w,h)=>{
  c.fillStyle='#eee5d2';c.fillRect(0,0,w,h);c.strokeStyle='#a99c87';c.strokeRect(10,10,w-20,h-20);
  c.fillStyle='#59645b';c.textAlign='center';c.font='italic 48px Georgia';c.fillText(title,w/2,100);
  c.font='22px Courier New';c.fillText(subtitle,w/2,172);
 });
 const p=mesh(parent,new THREE.PlaneGeometry(width,width*.235),new THREE.MeshStandardMaterial({map,roughness:1,side:THREE.DoubleSide}),position);p.rotation.x=-Math.PI/2;return p;
}
function leaf(parent,x,y,z,angle,size=.27){
 const s=new THREE.Shape();s.moveTo(0,0);s.bezierCurveTo(-size*.34,size*.34,-size*.16,size*.8,0,size);s.bezierCurveTo(size*.30,size*.7,size*.28,size*.3,0,0);
 const m=mesh(parent,new THREE.ShapeGeometry(s,14),sage,[x,y,z]);m.rotation.z=angle;return m;
}
function petalGeometry(){
 const s=new THREE.Shape();s.moveTo(0,-.09);s.bezierCurveTo(-.14,-.01,-.13,.12,-.025,.13);s.quadraticCurveTo(0,.10,.025,.13);s.bezierCurveTo(.13,.12,.14,-.01,0,-.09);
 const g=new THREE.ShapeGeometry(s,12),p=g.attributes.position;
 for(let i=0;i<p.count;i++)p.setZ(i,Math.pow(p.getY(i)+.09,2)*.65+Math.abs(p.getX(i))*.12);
 g.computeVertexNormals();return g;
}
const petalGeo=petalGeometry(),petalMats=[paper(0xe7b9bd),paper(0xf0d3cc),paper(0xd99fa9),paper(0xe8c4bb)];
function sourceFigure(parent){
 // Image-space trace with a little paper outside the ink. In particular, the
 // forehead-to-nose curve must never cut diagonally through the face (y 78–118).
 const outline=[[163,146],[166,115],[174,98],[163,90],[167,70],[166,54],[170,40],[183,27],[203,23],[213,24],[224,17],[240,19],[253,27],[259,41],[266,55],[268,70],[269,79],[273,89],[277,97],[278,105],[277,113],[272,119],[265,122],[265,128],[278,139],[295,143],[309,146],[323,157],[333,174],[327,188],[334,206],[344,210],[360,218],[366,239],[383,258],[457,309],[458,316],[373,271],[396,313],[412,339],[398,370],[380,351],[378,382],[365,407],[348,438],[341,469],[332,509],[314,515],[319,486],[298,491],[306,464],[289,440],[278,438],[264,458],[248,489],[230,514],[196,531],[155,534],[175,520],[190,500],[202,477],[210,450],[216,414],[222,379],[226,342],[224,307],[213,275],[208,250],[212,217],[207,198],[212,181],[210,162],[208,142],[208,126],[188,114],[175,119]];
 const unit=2.62/510,cx=278,bottom=531;
 const sh=new THREE.Shape(outline.map(([x,y])=>new THREE.Vector2((x-cx)*unit,(bottom-y)*unit)));
 const geo=new THREE.ShapeGeometry(sh),p=geo.attributes.position,uv=geo.attributes.uv;
 for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)/unit+cx)/600,1-(bottom-p.getY(i)/unit)/600);
 let resolve;
 const ready=new Promise(done=>{resolve=done;});
 const map=new THREE.TextureLoader().load('./assets/daiyu-dai-dunbang-xinmin.jpg',()=>{
  document.getElementById('scene').dataset.fallenIllustration='loaded';resolve();
 },undefined,error=>{
  console.warn('Daiyu source illustration did not load',error);
  document.getElementById('scene').dataset.fallenIllustration='failed';resolve();
 });
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 // Keep the source painting's delicate facial ink readable under bright
 // exhibition lighting. Its printed paper still casts its silhouette shadow.
 const mat=new THREE.MeshBasicMaterial({map,side:THREE.DoubleSide,toneMapped:false});
 const g=new THREE.Group();g.position.set(.22,.055,.45);g.rotation.y=-.05;parent.add(g);
 const figure=mesh(g,geo,mat);figure.receiveShadow=false;
 // The complete, unchanged source is retained beside its attribution in Credits.
 const tab=shape(g,[[0,0],[.40,0],[0,.70]],cream,[0,0,-.05]);tab.rotation.y=-Math.PI/2;
 return {figure,ready};
}
function lowHills(parent){
 const back=shape(parent,[[-1.95,0],[-1.95,.35],[-1.69,.58],[-1.4,.61],[-1.11,1.02],[-.85,1.19],[-.63,.87],[-.24,.96],[.12,.65],[.52,.83],[.87,.55],[1.25,.72],[1.91,.32],[1.91,0]],pale,[.02,.025,-1.71]);
 const front=shape(parent,[[-1.85,0],[-1.85,.24],[-1.41,.36],[-1.08,.63],[-.72,.48],[-.33,.56],[.08,.30],[.45,.42],[.88,.28],[1.50,.39],[1.9,.18],[1.9,0]],paper(0xaeb7a1),[0,.025,-1.48]);
 return [back,front];
}
function poemLeaf(parent){
 const map=texture(768,1024,(c,w,h)=>{
  c.fillStyle='#ece3d0';c.fillRect(0,0,w,h);
  c.strokeStyle='#afa58e';c.lineWidth=2;c.strokeRect(30,25,w-60,h-50);
  c.fillStyle='#656c60';c.textAlign='center';c.font='30px Georgia';c.fillText('FLOWER BURIAL SONG',w/2,90);
  c.font='58px serif';
  [...'花謝花飛花滿天'].forEach((ch,i)=>c.fillText(ch,470,205+i*78));
  [...'紅消香斷有誰憐'].forEach((ch,i)=>c.fillText(ch,300,205+i*78));
  c.font='italic 29px Georgia';c.fillText('Who will pity the fallen flowers?',w/2,845);
  c.font='23px Courier New';c.fillText('CHAPTER 27',w/2,931);
 });
 const g=new THREE.Group();g.position.set(.68,.05,-1.03);g.rotation.y=-.14;g.rotation.x=-.12;parent.add(g);
 const sheet=mesh(g,new THREE.PlaneGeometry(1.65,2.24,12,1),new THREE.MeshStandardMaterial({map,side:THREE.DoubleSide,roughness:1}),[0,1.12,0]);
 // A gently curved paper leaf and two folded feet.
 const p=sheet.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*2)*.035);sheet.geometry.computeVertexNormals();
 for(const x of [-.65,.65]){const tab=shape(g,[[0,0],[.40,0],[0,.65]],cream,[x,0,-.04]);tab.rotation.y=-Math.PI/2;}
 return g;
}
function stream(parent){
 const path=new THREE.Shape();path.moveTo(1.70,-1.50);path.bezierCurveTo(.9,-.65,1.70,.02,1.25,.72);path.bezierCurveTo(.98,1.15,1.30,1.55,1.80,1.72);
 path.lineTo(2.10,1.65);path.bezierCurveTo(1.60,1.09,1.48,1.02,1.65,.66);path.bezierCurveTo(2.10,-.16,1.35,-.74,2.05,-1.47);path.closePath();
 const water=mesh(parent,new THREE.ShapeGeometry(path,32),paper(0xb4c7bd),[0,.028,0]);water.rotation.x=-Math.PI/2;
 for(let i=0;i<5;i++)line(parent,[[1.57+i%2*.1,.038,-.99+i*.45],[1.76+i%2*.05,.038,-.93+i*.45]],cream,.005);
}
function flowerBed(parent){
 const g=new THREE.Group();g.position.set(-.28,.025,.78);parent.add(g);
 const bed=mesh(g,new THREE.SphereGeometry(.86,48,20,0,Math.PI*2,0,Math.PI/2),paper(earth),[0,0,0]);bed.scale.set(1,.14,.72);
 const rim=new THREE.EllipseCurve(0,0,.87,.63,0,Math.PI*2,false,0);
 for(let i=0;i<12;i++){const p=rim.getPoint(i/12);const stone=mesh(g,new THREE.DodecahedronGeometry(.13,0),i%3?pale:sage,[p.x,.045,p.y]);stone.scale.set(1.4,.44,.8);stone.rotation.y=i*.71;}
 // A folded silk pouch rests beside the flower grave.
 const pouch=mesh(g,new THREE.SphereGeometry(.28,24,16),paper(0xd8b9ad),[-.85,.18,.28]);pouch.scale.set(.8,1,.68);
 line(g,[[-1.02,.38,.29],[-.83,.35,.29],[-.69,.41,.29]],rose,.009);
 line(g,[[-.86,.36,.30],[-.99,.50,.30],[-1.06,.40,.30],[-.86,.36,.30],[-.72,.49,.30],[-.68,.39,.30],[-.86,.36,.30]],rose,.008);
 plaque(parent,'Fallen blossoms','GRIEF · CARE · IMPERMANENCE',[0,.055,2.08],2.4);
 return {g,bed};
}

export function createFallenSpread(left,right){
 const lp=new THREE.Group(),rp=new THREE.Group();lp.position.set(-2.30,.10,0);rp.position.set(2.30,.10,0);left.add(lp);right.add(rp);
 createPeachTree(lp);const portrait=sourceFigure(lp);
 const garden=createFallenGarden(lp,rp);
 plaque(lp,'Lin Daiyu · 林黛玉','DREAM OF THE RED CHAMBER',[-.04,.055,2.10],2.5);
 lowHills(rp);poemLeaf(rp);stream(rp);const {g:bedGroup,bed}=flowerBed(rp);
 for(const [x,z]of [[-1.65,-.4],[-1.48,-1.2],[1.6,1.5]])for(let i=0;i<3;i++){
  const l=leaf(rp,x+i*.06,.04,z,.6-i*.7,.34);l.rotation.x=-.4;
 }
 const petals=[];
 let seed=187;
 const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 // Keep petals above their own page until gathering; their targets share the
 // same world-space flower bed while each page retains its own fold hierarchy.
 for(let i=0;i<56;i++){
  const onLeft=i<25,parent=onLeft?lp:rp;
  const start=new THREE.Vector3(-1.65+rand()*3.1,.045+rand()*.035,-1.15+rand()*2.9);
  const a=rand()*Math.PI*2,r=Math.sqrt(rand())*.64;
  const end=new THREE.Vector3((onLeft?4.6:0)-.28+Math.cos(a)*r,.15+rand()*.045,.78+Math.sin(a)*r*.68);
  const m=mesh(parent,petalGeo,petalMats[i%4],start.toArray()),scale=.42+rand()*.23;
  m.scale.setScalar(scale);m.rotation.set(-Math.PI/2,0,rand()*6.28);m.receiveShadow=false;
  petals.push({m,start,end,angle:m.rotation.z,delay:rand()*.22});
 }
 const suspended=[];
 for(let i=0;i<9;i++){
  let x=-.8+Math.sin(i*2.4)*.95;const y=.8+i*.23;
  // Keep the drifting petals clear of the restored face in both camera views.
  if(y>1.9&&x>-.55&&x<.55)x=.88+(i%2)*.10;
  const p=mesh(lp,petalGeo,petalMats[i%4],[x,y,-.12+Math.cos(i)*.16]);
  p.scale.setScalar(.45);p.rotation.set(.16,i*.47,i*.9);suspended.push({p,y:p.position.y});
 }
 let target=0,progress=0,time=0;
 function toggle(){target=1-target;return !!target;}
 function update(dt,reduced=false,visible=true){
  if(visible){time+=dt;progress=reduced?target:THREE.MathUtils.damp(progress,target,1.55,dt);}
  if(Math.abs(progress-target)<.0008)progress=target;
  for(const {m,start,end,angle,delay}of petals){
   const t=THREE.MathUtils.clamp((progress-delay)/(1-delay),0,1),s=t*t*(3-2*t);
   m.position.copy(start).lerp(end,s);m.position.y+=Math.sin(s*Math.PI)*.32;
   m.rotation.x=-Math.PI/2+Math.sin(s*Math.PI)*.65;m.rotation.z=angle+s*1.7;
  }
  for(const {p,y}of suspended){p.visible=progress<.95;p.position.y=y-(reduced?0:Math.sin(time*.55+y)*.025)-progress*.28;p.scale.setScalar(.45*(1-progress));}
 }
 const hitTargets=[bed,portrait.figure];
 return {left:lp,right:rp,anchor:bedGroup,hitTargets,ready:Promise.all([portrait.ready,garden.ready]),toggle,isGathered:()=>!!target,update,
  activateHit(object){let p=object;while(p){if(hitTargets.includes(p)){toggle();return true;}p=p.parent;}return false;}
 };
}


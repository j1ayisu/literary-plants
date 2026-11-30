import * as THREE from './assets/three.module.js';
import { GLTFLoader } from './assets/vendor/loaders/GLTFLoader.js';
import { RoomEnvironment } from './assets/vendor/environments/RoomEnvironment.js';

const gold = new THREE.MeshStandardMaterial({color:0xbca16b,metalness:.72,roughness:.30,envMapIntensity:.55});
const sage = new THREE.MeshStandardMaterial({color:0x6d8265,roughness:.85,envMapIntensity:.18,side:THREE.DoubleSide});
const cream = new THREE.MeshStandardMaterial({color:0xe7dfc6,roughness:.95,envMapIntensity:.18,side:THREE.DoubleSide});
const blush = new THREE.MeshStandardMaterial({color:0xbd6268,roughness:.78,envMapIntensity:.18,side:THREE.DoubleSide});
function mesh(geometry,material,parent,position=[0,0,0]){const m=new THREE.Mesh(geometry,material);m.position.set(...position);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function ring(parent,radius,tube,y,material=gold){const m=mesh(new THREE.TorusGeometry(radius,tube,8,96),material,parent,[0,y,0]);m.rotation.x=Math.PI/2;return m;}
function curve(parent,points,r=.009,material=gold){const c=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));return mesh(new THREE.TubeGeometry(c,32,r,5,false),material,parent);}

export function refineLighting(renderer,scene){
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.85;
 const room=new RoomEnvironment();const pmrem=new THREE.PMREMGenerator(renderer);
 scene.environment=pmrem.fromScene(room,.05).texture;room.dispose();pmrem.dispose();
 const rim=new THREE.DirectionalLight(0xf6dfbd,1.3);rim.position.set(1,5,-5);scene.add(rim);
}

export function createRoseDisplay(parent){
 const base=new THREE.Group();base.position.set(-.22,.02,.45);parent.add(base);
 const ceramic=new THREE.MeshStandardMaterial({color:0x24473c,roughness:.32,metalness:.12,envMapIntensity:.4});
 mesh(new THREE.CylinderGeometry(.91,.97,.09,96),ceramic,base,[0,.06,0]);
 mesh(new THREE.CylinderGeometry(.85,.91,.085,96),ceramic,base,[0,.14,0]);
 mesh(new THREE.CylinderGeometry(.78,.81,.035,96),new THREE.MeshStandardMaterial({color:0xd8ca9d,roughness:.72,envMapIntensity:.2}),base,[0,.198,0]);
 ring(base,.94,.012,.025);ring(base,.90,.014,.10);ring(base,.82,.012,.19);
 for(let i=0;i<40;i++){const a=i/40*Math.PI*2;const dot=mesh(new THREE.SphereGeometry(.012,6,4),gold,base,[Math.cos(a)*.90,.115,Math.sin(a)*.90]);dot.scale.y=.7;}
 const rose=new THREE.Group();rose.position.set(-.22,.24,.45);parent.add(rose);
 const loadingRose=new THREE.Group();rose.add(loadingRose);
 mesh(new THREE.CylinderGeometry(.018,.022,1.6,8),sage,loadingRose,[0,.8,0]);
 mesh(new THREE.SphereGeometry(.23,24,16),blush,loadingRose,[0,1.65,0]);
 const ready=new GLTFLoader().loadAsync('./assets/rose-mint.glb').then(gltf=>{
  const model=gltf.scene;const bounds=new THREE.Box3().setFromObject(model);const size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());const scale=2.08/size.y;
  model.position.set(-center.x,-bounds.min.y,-center.z);const normalized=new THREE.Group();normalized.add(model);normalized.scale.setScalar(scale);normalized.rotation.y=-.25;
  model.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;const src=o.material;const m=new THREE.MeshPhysicalMaterial({map:src.map,normalMap:src.normalMap,roughnessMap:src.roughnessMap,roughness:.78,metalness:0,side:THREE.DoubleSide,sheen:.15,sheenColor:new THREE.Color(0xffb2a7),sheenRoughness:.8,envMapIntensity:.25});m.normalScale.set(.45,.45);o.material=m;});
  rose.remove(loadingRose);loadingRose.traverse(o=>{o.geometry?.dispose();});rose.add(normalized);rose.userData.loaded=true;
  document.getElementById('scene').dataset.roseModel='loaded';
  return normalized;
 }).catch(error=>{console.warn('Rose model did not load',error);document.getElementById('scene').dataset.roseModel='fallback';});
 const dome=new THREE.Group();dome.position.set(-.22,.235,.45);parent.add(dome);
 // Smooth bell profile, with enough divisions for a continuous glass silhouette.
 const profile=[new THREE.Vector2(.865,0),new THREE.Vector2(.869,.035),new THREE.Vector2(.854,.075),new THREE.Vector2(.85,.16),new THREE.Vector2(.85,1.66)];
 for(let i=1;i<=36;i++){const angle=i/36*Math.PI/2;profile.push(new THREE.Vector2(.85*Math.cos(angle),1.66+.85*Math.sin(angle)));}
 const glassMaterial=new THREE.MeshPhysicalMaterial({color:0xffffff,metalness:0,roughness:.035,transmission:.92,thickness:.025,ior:1.45,transparent:true,opacity:.24,envMapIntensity:.4,attenuationColor:new THREE.Color(0xeaf7f2),attenuationDistance:9,side:THREE.FrontSide,depthWrite:false});
 const glass=mesh(new THREE.LatheGeometry(profile,128),glassMaterial,dome);glass.castShadow=false;glass.receiveShadow=false;
 const glassRim=new THREE.MeshPhysicalMaterial({color:0xddebe2,roughness:.06,metalness:.1,transparent:true,opacity:.65,envMapIntensity:.35});
 ring(dome,.859,.018,.035,glassRim);ring(dome,.854,.010,.085,glassRim);
 mesh(new THREE.CylinderGeometry(.052,.07,.05,32),gold,dome,[0,2.525,0]);
 const knob=mesh(new THREE.SphereGeometry(.105,32,24),glassRim,dome,[0,2.61,0]);knob.scale.set(.9,1.15,.9);
 // Restrained softbox highlights remain readable against the paper backdrop.
 for(const [a,width,opacity]of [[-.72,.012,.14],[.65,.008,.20]]){
  const pts=profile.slice(3,30).map(p=>new THREE.Vector3(Math.sin(a)*p.x,p.y,Math.cos(a)*p.x));
  const highlight=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),50,width,6,false),new THREE.MeshBasicMaterial({color:0xfffae9,transparent:true,opacity,depthWrite:false}));dome.add(highlight);
 }
 // Fallen petals sit inside and beside the display, gently cupped in three dimensions.
 for(const [x,z,s,a]of [[.38,.22,.16,.7],[-.42,.05,.12,2.3],[.18,-.42,.11,-.6],[.76,.72,.15,.3],[-.94,.52,.12,-.8]]){
  const p=makePetal(s);p.position.set(-.22+x,Math.abs(x)>.7?.06:.245,.45+z);p.rotation.y=a;parent.add(p);
 }
 return {mainRose:rose,dome,glass,ready};
}

function makePetal(s){const g=new THREE.PlaneGeometry(s*1.8,s*1.9,12,12);const pos=g.attributes.position;for(let i=0;i<pos.count;i++){const u=pos.getX(i)/s,v=pos.getY(i)/s;pos.setXYZ(i,u*s*Math.sqrt(Math.max(.03,1-v*v)),s*(.13*u*u+.22*v*v),v*s);}g.computeVertexNormals();return new THREE.Mesh(g,blush);}

function leaf(parent,origin,angle,size,material=sage){
 const geometry=new THREE.PlaneGeometry(1,1,8,8),p=geometry.attributes.position;
 for(let i=0;i<p.count;i++){const u=p.getX(i)*2,v=p.getY(i)+.5;p.setXYZ(i,Math.sin(Math.PI*v)*u*size*.29,v*size,Math.abs(u)*size*.12+Math.sin(v*Math.PI)*size*.09);}
 geometry.computeVertexNormals();const g=new THREE.Group();g.position.set(...origin);g.rotation.z=angle;parent.add(g);mesh(geometry,material,g);curve(g,[[0,0,.008],[0,size*.5,size*.09],[0,size,0]],.004,new THREE.MeshStandardMaterial({color:0xbdc6a1,roughness:.8}));return g;
}

function sprig(parent,x,y,z,height=1,angle=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.z=angle;parent.add(g);curve(g,[[0,0,0],[.07,height*.45,0],[-.03,height,0]],.009,sage);for(let i=0;i<4;i++){const yy=height*(.22+i*.18);leaf(g,[.04,yy,0],(i%2?1:-1)*.85,height*.36,i%2?cream:sage);}return g;}

function tinyFlower(parent,x,y,z,scale=.1){const group=new THREE.Group();group.position.set(x,y,z);parent.add(group);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;const petal=mesh(new THREE.SphereGeometry(scale*.62,12,8),cream,group,[Math.cos(a)*scale*.6,Math.sin(a)*scale*.6,0]);petal.scale.set(.70,1,.23);petal.rotation.z=a-Math.PI/2;}mesh(new THREE.SphereGeometry(scale*.26,12,8),gold,group,[0,0,.03]);return group;}

function paperHill(parent,points,material,position){const s=new THREE.Shape();s.moveTo(points[0][0],0);for(const p of points)s.lineTo(p[0],p[1]);s.lineTo(points[points.length-1][0],0);s.closePath();const m=mesh(new THREE.ExtrudeGeometry(s,{depth:.018,bevelEnabled:false}),material,parent,position);return m;}

export function decorateSpread(lp,rp,left,right,paper){
 // A layered sunset is a folded paper theatre behind the original watercolor.
 const scenery=new THREE.Group();scenery.position.set(-.30,.05,-1.35);lp.add(scenery);
 const sunsetColors=[0xc6a97a,0xd7b983,0xe4c998];
 for(let i=0;i<3;i++){const s=mesh(new THREE.CircleGeometry(.86-i*.12,64),new THREE.MeshStandardMaterial({color:sunsetColors[i],roughness:1,envMapIntensity:.2,side:THREE.DoubleSide}),scenery,[-.65,1.15,-.12+i*.028]);s.scale.y=1.04;}
 paperHill(scenery,[[-1.6,.25],[-1.25,.62],[-.8,.38],[-.3,.78],[.3,.37],[.8,.56],[1.5,.15]],new THREE.MeshStandardMaterial({color:0xa4b09a,roughness:1,envMapIntensity:.2,side:THREE.DoubleSide}),[0,.02,.08]);
 paperHill(scenery,[[-1.5,.08],[-1.1,.25],[-.65,.18],[-.2,.35],[.3,.22],[.9,.42],[1.45,.06]],sage,[0,.02,.24]);
 for(const [x,z,h,a]of [[-1.38,.45,.58,.25],[-1.05,.98,.4,.45],[1.13,.62,.64,-.38],[1.4,-.5,.48,-.2]])sprig(lp,x,.12,z,h,a);
 for(const [x,z,h,a]of [[1.03,-.4,.68,-.35],[1.48,.40,.54,-.15],[-1.21,.9,.43,.5],[-1.03,-.8,.5,.3]])sprig(rp,x,.08,z,h,a);
 // Delicate white flowers and a small gold seed head at the page edges.
 for(let i=0;i<5;i++){const x=-1.35+i*.13,y=.38+Math.sin(i*1.4)*.12,z=.8;curve(lp,[[x,.1,z],[x-.06,y*.65,z],[x,y,z]],.006,sage);tinyFlower(lp,x,y,z,.055);}
 for(let i=0;i<4;i++){const x=1.15+i*.10,y=.42+Math.sin(i*1.6)*.1,z=.85;curve(rp,[[x,.08,z],[x-.03,y*.7,z],[x,y,z]],.006,sage);tinyFlower(rp,x,y,z,.05);}
 // Floating crescent with a suspension thread, echoing the prince's stars.
 const moonShape=new THREE.Shape();moonShape.moveTo(.14,.26);moonShape.bezierCurveTo(-.32,.36,-.37,-.26,.10,-.29);moonShape.bezierCurveTo(-.06,-.10,-.10,.13,.14,.26);moonShape.closePath();
 const moon=mesh(new THREE.ExtrudeGeometry(moonShape,{depth:.023,bevelEnabled:true,bevelSize:.005,bevelThickness:.004,bevelSegments:2,steps:1}),gold,lp,[-1.4,2.65,-1.1]);moon.rotation.z=-.25;
 curve(lp,[[-1.4,.30,-1.1],[-1.4,1.4,-1.1],[-1.4,2.65,-1.1]],.0035,new THREE.MeshStandardMaterial({color:0x9a9c80,transparent:true,opacity:.45}));
 // A slim gold orbit around the planet and a small travelling star.
 const orbitPts=[];for(let i=0;i<80;i++){const a=i/79*Math.PI*1.6-.45;orbitPts.push([Math.cos(a)*1.68,.14+Math.sin(a)*.06,Math.sin(a)*1.31]);}curve(lp,orbitPts,.008,gold);
 for(const [x,z]of [[-1.7,-.35],[.85,1.17],[1.53,-.7]])mesh(new THREE.OctahedronGeometry(.05),gold,lp,[x,.16,z]);
 // Bookmark ribbon bends over the page edge; its forked tail stays attached to the book.
 const ribbon=new THREE.Shape();ribbon.moveTo(-.15,0);ribbon.lineTo(.15,0);ribbon.lineTo(.15,1.2);ribbon.lineTo(0,1.08);ribbon.lineTo(-.15,1.2);ribbon.closePath();const ribbonMesh=mesh(new THREE.ShapeGeometry(ribbon),new THREE.MeshStandardMaterial({color:0x9c5960,side:THREE.DoubleSide,roughness:.8}),right,[3.85,.08,2.12]);const v=ribbonMesh.geometry.attributes.position;for(let i=0;i<v.count;i++){const t=v.getY(i);v.setXYZ(i,v.getX(i),t>.62?-.08-(t-.62)*.65:0,t);}ribbonMesh.geometry.computeVertexNormals();
 // Small folded label, visibly part of the exhibition design.
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;const c=canvas.getContext('2d');c.fillStyle='#e9dfc6';c.fillRect(0,0,512,256);c.strokeStyle='#a59970';c.lineWidth=2;c.strokeRect(15,15,482,226);c.textAlign='center';c.fillStyle='#506249';c.font='italic 52px Georgia';c.fillText('Rosa',256,116);c.font='19px Georgia';c.fillText('CARE  ·  TIME  ·  RESPONSIBILITY',256,173);const tx=new THREE.CanvasTexture(canvas);tx.colorSpace=THREE.SRGBColorSpace;const tag=mesh(new THREE.PlaneGeometry(.91,.46),new THREE.MeshStandardMaterial({map:tx,roughness:1,envMapIntensity:.2,side:THREE.DoubleSide}),rp,[.3,.10,1.95]);tag.rotation.x=-1.17;tag.rotation.z=-.08;
 // Fine paper grain catches the raking light without obscuring the typography.
 const grain=document.createElement('canvas');grain.width=128;grain.height=128;const ctx=grain.getContext('2d');const data=ctx.createImageData(128,128);let seed=7;for(let i=0;i<data.data.length;i+=4){seed=(seed*16807)%2147483647;const n=120+(seed%28);data.data[i]=data.data[i+1]=data.data[i+2]=n;data.data[i+3]=255;}ctx.putImageData(data,0,0);const texture=new THREE.CanvasTexture(grain);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(8,8);paper.envMapIntensity=.15;paper.bumpMap=texture;paper.bumpScale=.012;paper.needsUpdate=true;
 return {bookmark:ribbonMesh};
}

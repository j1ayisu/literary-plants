import * as THREE from './assets/three.module.js';
import {mergeGeometries} from './assets/vendor/utils/BufferGeometryUtils.js';

// An interpretive paper landscape, based on the 1815 text, not a reconstructed view.
const TAU=Math.PI*2;
const paper=c=>new THREE.MeshStandardMaterial({color:c,roughness:1,side:THREE.DoubleSide,envMapIntensity:.10});
const sage=paper(0x869a70),leafMat=paper(0x667f58),stemMat=paper(0x6e8050),cream=paper(0xeee7ce),gold=paper(0xc5a04b);
const flowerMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,side:THREE.DoubleSide,envMapIntensity:.16,emissive:0xeedb9d,emissiveIntensity:.18});
const mesh=(parent,g,m,at=[0,0,0])=>{const o=new THREE.Mesh(g,m);o.position.set(...at);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;};
const curve=points=>new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
const tube=(parent,points,r=.012,mat=stemMat)=>mesh(parent,new THREE.TubeGeometry(curve(points),20,r,5,false),mat);
function cut(parent,shape,mat,at=[0,0,0],depth=.016){return mesh(parent,new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:30}),mat,at);}
function tint(g,color){
 const c=new THREE.Color(color),p=g.attributes.position,a=[];for(let i=0;i<p.count;i++)a.push(c.r,c.g,c.b);
 g.setAttribute('color',new THREE.Float32BufferAttribute(a,3));g.deleteAttribute('uv');return g.index?g.toNonIndexed():g;
}
function flowerGeometry(){
 const parts=[];
 for(let k=0;k<6;k++){
  const p=[],colors=[],indices=[],rows=16,cols=8,a=k*TAU/6+.05*Math.sin(k*2),base=new THREE.Color(0xdbc86d),rim=new THREE.Color(0xfff4b5);
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
   const t=i/rows,u=j/cols*2-1,w=.118*Math.pow(Math.sin(Math.PI*t),.66)*(1+.04*Math.sin(t*27));
   const x=u*w,y=.027+t*.30,z=-.027*Math.sin(Math.PI*t)+.056*t*t+.016*u*u*Math.sin(Math.PI*t);
   p.push(x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),z);
   const col=base.clone().lerp(rim,.35+t*.65);col.multiplyScalar(1-.055*Math.pow(Math.max(0,Math.cos(u*25+t*5)),18)*(1-t));colors.push(col.r,col.g,col.b);
   if(i<rows&&j<cols){const q=i*(cols+1)+j;indices.push(q,q+1,q+cols+1,q+1,q+cols+2,q+cols+1);}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();parts.push(g.toNonIndexed());
 }
 // An open corona: flared trumpet with a finely ruffled rim and visible interior.
 const p=[],colors=[],indices=[],rows=15,sides=48;
 for(let i=0;i<=rows;i++)for(let j=0;j<=sides;j++){
  const t=i/rows,a=j/sides*TAU,r=.062+.035*t+.046*Math.pow(t,5)+.008*Math.sin(a*12)*t*t;
  p.push(Math.cos(a)*r,Math.sin(a)*r,.015+.255*t+.012*Math.sin(a*6)*Math.pow(t,5));
  const c=new THREE.Color(0xe1a633).lerp(new THREE.Color(0xffe67b),t*.82);c.multiplyScalar(.95+.05*Math.cos(a*12));colors.push(c.r,c.g,c.b);
  if(i<rows&&j<sides){const q=i*(sides+1)+j;indices.push(q,q+1,q+sides+1,q+1,q+sides+2,q+sides+1);}
 }
 const corona=new THREE.BufferGeometry();corona.setAttribute('position',new THREE.Float32BufferAttribute(p,3));corona.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));corona.setIndex(indices);corona.computeVertexNormals();parts.push(corona.toNonIndexed());
 const throat=new THREE.SphereGeometry(.062,16,8);throat.scale(1,1,.20);throat.translate(0,0,.025);parts.push(tint(throat,0xedc352));
 for(let k=0;k<6;k++){
  const a=k*TAU/6,x=Math.cos(a)*.025,y=Math.sin(a)*.025;
  parts.push(tint(new THREE.TubeGeometry(curve([[x,y,.03],[x*.8,y*.8,.16]]),3,.0025,4,false),0xf1d885));
  const tip=new THREE.SphereGeometry(.008,6,4);tip.translate(x*.8,y*.8,.16);parts.push(tint(tip,0xe7b746));
 }
 const g=mergeGeometries(parts,false);parts.forEach(p=>p.dispose());g.computeBoundingSphere();return g;
}
function strap(parent,height,lean,angle,width=.052){
 const g=new THREE.PlaneGeometry(1,1,4,20),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const t=p.getY(i)+.5,u=p.getX(i)*2,w=width*Math.pow(Math.sin(Math.PI*t),.38);
  p.setXYZ(i,lean*t*t+u*w,t*height,.08*Math.sin(Math.PI*t)-Math.abs(u)*.025);
 }
 g.computeVertexNormals();const m=mesh(parent,g,leafMat);m.rotation.y=angle;return m;
}
function addFlower(parent,geo,x,z,height,scale,angle,phase){
 const g=new THREE.Group();g.position.set(x,.045,z);parent.add(g);
 const lean=.14*Math.sin(phase),y=height;
 tube(g,[[0,0,0],[lean*.30,y*.60,-.06],[lean,y+.07,-.08],[lean+.06,y,.02]],.014);
 const bloom=mesh(g,geo,flowerMat,[lean+.06,y,.045]);bloom.scale.setScalar(scale);bloom.rotation.set(-.20+.09*Math.sin(phase),angle,.07*Math.sin(phase*2));
 for(let k=0;k<3;k++)strap(g,height*(.60+.08*(k%2)),(k-1)*.35+.08,angle+k*1.9,.047+(k%2)*.012);
 // A slim, papery spathe behind the nodding head.
 const sheath=new THREE.Shape();sheath.moveTo(-.03,0);sheath.quadraticCurveTo(-.13,.22,-.04,.35);sheath.quadraticCurveTo(.10,.13,.03,0);sheath.closePath();
 const sp=cut(g,sheath,paper(0xc5b486),[lean-.01,y-.07,-.07],.007);sp.rotation.z=-.45;sp.scale.setScalar(scale*.66);
 return {root:g,head:bloom,phase};
}
function groundShape(w,d){
 const s=new THREE.Shape();s.moveTo(-w*.48,0);s.bezierCurveTo(-w*.52,d*.28,-w*.20,d*.45,w*.10,d*.38);s.bezierCurveTo(w*.42,d*.33,w*.54,-d*.10,w*.37,-d*.30);s.bezierCurveTo(w*.15,-d*.45,-w*.29,-d*.28,-w*.48,0);return s;
}
function ground(parent,x,z,w,d,color,y=.02,angle=0){const o=cut(parent,groundShape(w,d),paper(color),[x,y,z]);o.rotation.set(-Math.PI/2,0,angle);return o;}
function ridge(parent,points,at,color){
 const s=new THREE.Shape();s.moveTo(points[0][0],0);s.lineTo(...points[0]);
 for(let i=1;i<points.length-1;i++){const [x,y]=points[i],next=points[i+1];s.quadraticCurveTo(x,y,(x+next[0])/2,(y+next[1])/2);}
 s.lineTo(...points.at(-1));s.lineTo(points.at(-1)[0],0);s.closePath();
 return cut(parent,s,paper(color),at,.028);
}
function lake(parent){
 ground(parent,.25,-.20,3.75,3.50,0x8eacac,.024,-.14);
 ground(parent,.37,-.20,3.25,2.95,0xb2c6c0,.047,-.13);
 for(let i=0;i<6;i++){
  const z=-1.03+i*.38,x=.22+Math.sin(i)*.30,len=.42+(i%3)*.14;
  tube(parent,[[x-len,.068,z],[x,.068,z+.025],[x+len,.068,z-.02]],.006,cream);
 }
 for(const [x,z,w]of [[-.15,-.67,1.55],[.66,.25,1.2],[.20,.92,.9]]){
  const wave=new THREE.Shape();wave.moveTo(-w/2,0);wave.bezierCurveTo(-w*.15,.22,w*.18,-.05,w/2,.06);wave.lineTo(w/2,0);wave.closePath();
  const m=cut(parent,wave,paper(0xd9e1d5),[x,.06,z],.011);m.rotation.y=.12;
 }
}
function tree(parent){
 const g=new THREE.Group();g.position.set(-1.52,.025,-.65);parent.add(g);const wood=paper(0x91836b);
 const paths=[[[0,0,0],[-.10,1.0,0],[.05,1.85,0],[.50,2.55,0],[1.11,2.91,0]],[[.03,1.65,0],[-.38,2.12,0],[-.37,2.69,0]],[[.34,2.34,0],[.36,2.95,0],[.76,3.22,0]],[[.53,2.57,0],[1.17,2.64,0],[1.62,2.98,0]]];
 for(const [k,points]of paths.entries()){
  const c=curve(points),a=[],b=[];for(let i=0;i<=32;i++){
   const t=i/32,p=c.getPoint(t),v=c.getTangent(t),w=(k===0?.073:.035)*(1-t)+.006;
   a.push(new THREE.Vector2(p.x-v.y*w,p.y+v.x*w));b.push(new THREE.Vector2(p.x+v.y*w,p.y-v.x*w));
  }
  cut(g,new THREE.Shape([...a,...b.reverse()]),wood,[0,0,0],.032);
  for(let i=0;i<6;i++){
   const t=.32+i*.12;
   for(const sign of [-1,1]){
    const p=c.getPoint(Math.min(.99,t+sign*.025));
    const sh=new THREE.Shape();sh.moveTo(0,0);sh.bezierCurveTo(-.065,.13,-.075,.25,0,.35);sh.bezierCurveTo(.07,.25,.08,.10,0,0);
    const l=cut(g,sh,(i+k)%3?sage:cream,[p.x,p.y,.04],.008);l.rotation.z=sign*(.50+.20*Math.sin(i*2));l.rotation.y=sign*.16;l.scale.setScalar(.65+.3*Math.sin(i*1.7+k)**2);
   }
  }
 }
}
function cloud(parent,x,y,z,w){
 const s=new THREE.Shape();s.moveTo(-w/2,0);s.bezierCurveTo(-w*.62,.18,-w*.34,.35,-w*.18,.23);s.bezierCurveTo(-w*.12,.54,w*.21,.43,w*.20,.22);s.bezierCurveTo(w*.48,.34,w*.63,.08,w*.43,0);s.closePath();return cut(parent,s,cream,[x,y,z],.014);
}
function textMap(lines,heading){
 const c=document.createElement('canvas');c.width=1024;c.height=820;const x=c.getContext('2d');
 x.fillStyle='#f0ebda';x.fillRect(0,0,1024,820);x.strokeStyle='#beb991';x.lineWidth=2;x.strokeRect(35,35,954,750);
 x.textAlign='center';x.fillStyle='#647055';x.font='27px Courier New';x.fillText(heading,512,123);
 x.font='italic 51px Georgia';lines.forEach((line,i)=>x.fillText(line,512,245+i*85));
 x.font='23px Courier New';x.fillText('WILLIAM WORDSWORTH · 1815',512,720);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
function memoryLeaf(parent){
 const g=new THREE.Group();g.position.set(.28,.10,1.47);g.rotation.y=-.08;parent.add(g);
 const base=mesh(g,new THREE.BoxGeometry(2.37,.027,1.60),paper(0xc4c8ac),[0,-.012,0]);
 const hinge=new THREE.Group();hinge.position.set(0,.035,.79);g.add(hinge);
 const sheet=mesh(hinge,new THREE.PlaneGeometry(2.30,1.55,12,12),new THREE.MeshBasicMaterial({map:textMap(['They flash upon that inward eye','Which is the bliss of solitude,','And then my heart with pleasure fills,','And dances with the Daffodils.'],'THE INWARD EYE'),side:THREE.DoubleSide,toneMapped:false}),[0,.775,0]);
 // A concertina support opens with the leaf, never lifting an unattached page.
 const support=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(.49,0),new THREE.Vector2(.49,.72)]);
 const tab=cut(g,support,cream,[.78,.015,.75]);tab.rotation.y=Math.PI/2;
 return {group:g,hinge,tab,targets:[sheet,base]};
}
function star(parent,x,y,z,r){
 const s=new THREE.Shape();for(let k=0;k<8;k++){const a=k*Math.PI/4,v=k%2?r*.24:r;k?s.lineTo(Math.cos(a)*v,Math.sin(a)*v):s.moveTo(Math.cos(a)*v,Math.sin(a)*v);}s.closePath();return cut(parent,s,gold,[x,y,z],.009);
}
export function createDaffodilSpread(left,right){
 const lp=new THREE.Group(),rp=new THREE.Group();lp.position.set(-2.30,.10,0);rp.position.set(2.30,.10,0);left.add(lp);right.add(rp);
 lake(lp);
 ridge(lp,[[-2.04,.34],[-1.48,.73],[-.95,1.14],[-.35,.81],[.10,1.03],[.70,.72],[1.25,1.04],[2.03,.27]],[0,.03,-1.93],0xabbfbd);
 ridge(lp,[[-2,.10],[-1.58,.44],[-1.14,.63],[-.60,.40],[.07,.77],[.69,.48],[1.32,.63],[2,.13]],[0,.03,-1.62],0x8fa89b);
 ridge(lp,[[-2,.06],[-1.45,.25],[-.67,.32],[.20,.15],[.96,.36],[1.98,.10]],[0,.03,-1.32],0xb7c2a6);
 tree(lp);cloud(lp,.75,2.28,-1.88,1.30);cloud(lp,-.10,2.77,-2.0,.72);
 ground(lp,-1.20,.57,1.35,1.62,0xbdc89d,.08,-.3);
 ground(rp,.02,-.05,4.18,4.55,0xc6cfa5,.024,-.20);
 ground(rp,.11,.11,3.82,3.73,0xdde0b9,.05,-.18);
 ground(rp,.10,.14,3.28,2.95,0xe9e6c8,.076,-.23);
 // A distant shore joins the blue lake to the flower-covered right page.
 ridge(rp,[[-2.08,.08],[-1.50,.32],[-.9,.24],[-.20,.53],[.45,.29],[1.10,.41],[1.95,.08]],[0,.025,-1.92],0xb0bd93);
 const geo=flowerGeometry(),flowers=[];
 const rightPlants=[[-1.45,-1.30,1.05,.66,-.3],[-.85,-1.25,1.40,.80,.15],[-.16,-1.55,1.15,.73,-.23],[.54,-1.27,1.61,.82,.3],[1.14,-1.23,1.35,.73,-.12],[1.63,-.91,.96,.67,.38],[-1.52,-.51,1.42,.92,-.42],[-.70,-.35,1.80,1.1,.12],[.10,-.55,2.16,1.22,-.25],[.85,-.30,1.91,1.14,.32],[1.52,-.04,1.50,.93,.14],[-1.15,.29,1.25,.90,-.27],[-.33,.22,1.61,1.06,.18],[.38,.39,1.35,.94,-.18],[1.13,.66,1.15,.80,.3],[-1.35,1.04,.79,.69,-.4],[-.65,1.08,1.10,.94,.02],[.10,1.18,.85,.78,-.1],[.67,1.33,.72,.65,.4],[1.51,.94,.65,.58,.1]];
 rightPlants.forEach(([x,z,h,s,a],i)=>flowers.push(addFlower(rp,geo,x,z,h,s,a,i*1.17)));
 for(const [i,[x,z,h,s]]of [[-1.72,.73,.92,.68],[-1.25,.40,1.23,.83],[-.88,.83,.75,.61],[-1.58,1.24,.62,.52],[1.48,-.57,.69,.47]].entries())flowers.push(addFlower(lp,geo,x,z,h,s,.12,i*1.8+25));
 const leaf=memoryLeaf(lp),hitTargets=[...flowers.map(f=>f.head),...leaf.targets];
 const constellation=new THREE.Group();rp.add(constellation);
 for(const [i,[x,y,z,r]]of [[-1.44,2.33,-1.2,.066],[-.91,2.78,-1.14,.085],[-.28,3.07,-1.22,.095],[.46,2.83,-1.05,.072],[1.10,2.48,-.9,.078],[1.60,2.02,-.75,.054]].entries()){
  star(constellation,x,y,z,r);
  const wire=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x,.07,z),new THREE.Vector3(x,y,z)]),new THREE.LineBasicMaterial({color:0xb8ae79,transparent:true,opacity:.23}));constellation.add(wire);
 }
 const anchor=new THREE.Object3D();anchor.position.set(.40,.08,1.90);rp.add(anchor);
 let memory=false,progress=0,time=0;
 function toggle(){memory=!memory;return memory;}
 function update(dt,reduced=false,visible=true){
  if(!visible)return;
  progress=reduced?Number(memory):THREE.MathUtils.damp(progress,Number(memory),3.1,dt);if(Math.abs(progress-Number(memory))<.001)progress=Number(memory);
  if(!reduced)time+=Math.min(dt,.05);
  leaf.hinge.rotation.x=-Math.PI/2+progress*.98;leaf.tab.scale.y=.015+progress*.985;
  constellation.visible=progress>.01;constellation.scale.y=.001+.999*progress;
  for(const f of flowers){f.root.rotation.z=reduced?0:Math.sin(time*.8+f.phase)*(.012+progress*.024);f.root.rotation.x=reduced?0:Math.sin(time*.64+f.phase)*.009;}
  document.getElementById('exhibition').dataset.daffodilProgress=progress.toFixed(3);
 }
 update(0,true,true);
 return {left:lp,right:rp,anchor,hitTargets,ready:Promise.resolve(),toggle,isMemory:()=>memory,update,
  activateHit(object){if(hitTargets.includes(object)){toggle();return true;}return false;}};
}

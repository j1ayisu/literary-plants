import * as THREE from './assets/three.module.js';

// Rounded cloth boards and individual, lightly cupped leaves.
export function createBinding(book,left,right,paper){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(256,256);let seed=31;
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  seed=seed*16807%2147483647;
  const n=128+(x%3===0?12:0)+(y%4===0?9:0)+(seed%15)-7;
  pixels.data.set([n,n,n,255],(y*256+x)*4);
 }
 ctx.putImageData(pixels,0,0);
 const weave=new THREE.CanvasTexture(canvas);weave.wrapS=weave.wrapT=THREE.RepeatWrapping;weave.repeat.set(5,6);
 const cloth=new THREE.MeshStandardMaterial({color:0x617a67,roughness:.94,bumpMap:weave,bumpScale:.018,envMapIntensity:.18});
 const edges=[0xe0d7c1,0xebe3d0,0xd9cfb7,0xf0e8d7].map(color=>new THREE.MeshStandardMaterial({color,roughness:1,envMapIntensity:.12,side:THREE.DoubleSide}));
 const boards=[],leaves=[];
 function boardGeometry(){
  const w=4.78,h=5.82,r=.10,x=-w/2,y=-h/2,s=new THREE.Shape();
  s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);
  s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);
  s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
  const g=new THREE.ExtrudeGeometry(s,{depth:.075,bevelEnabled:true,bevelThickness:.024,bevelSize:.024,bevelSegments:3,curveSegments:8,steps:1});
  g.rotateX(Math.PI/2);return g;
 }
 function sheetGeometry(sign,layer){
  const width=4.59-(layer%3)*.009,depth=5.58-(layer%4)*.007;
  const geometry=new THREE.BoxGeometry(width,.009,depth,48,1,8);
  geometry.translate(sign*(width/2+.018),.052-layer*.012,0);
  const p=geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),t=Math.abs(x)/4.61;
   const gutter=-.040*Math.exp(-t*30),shoulder=.16*(1-Math.exp(-t*20))*Math.exp(-t*8)+.012*Math.sin(t*Math.PI);
   const edge=Math.pow(t,7)*(.013+.006*Math.sin(z*1.5+layer*.23));
   p.setY(i,p.getY(i)+gutter+shoulder+edge);
   p.setZ(i,z+Math.pow(t,8)*.012*Math.sin(t*11+layer*.8));
  }
  geometry.computeVertexNormals();return geometry;
 }
 for(const [group,sign]of [[left,-1],[right,1]]){
  const board=new THREE.Group();group.add(board);boards.push(board);
  const cover=new THREE.Mesh(boardGeometry(),cloth);cover.position.set(sign*2.39,-.145,0);cover.castShadow=cover.receiveShadow=true;board.add(cover);
  for(let i=14;i>=0;i--){
   const geometry=sheetGeometry(sign,i),sheet=new THREE.Mesh(geometry,i===0?paper:edges[i%edges.length]);
   sheet.castShadow=i===0;sheet.receiveShadow=true;group.add(sheet);
   leaves.push({geometry,rest:geometry.attributes.position.array.slice(),sign,layer:i});
  }
 }
 const spine=new THREE.Mesh(new THREE.CylinderGeometry(.105,.105,5.79,24),cloth);
 spine.rotation.x=Math.PI/2;spine.position.set(0,-.15,0);book.add(spine);
 let last=-1;
 return {frontBoard:boards[0],cloth,flex(open){
  if(Math.abs(last-open)<.0002)return;last=open;
  const lift=Math.sin(open*Math.PI);boards[0].rotation.z=lift*.055;
  for(const {geometry,rest,sign,layer}of leaves){
   const p=geometry.attributes.position,amount=lift*(sign<0?.095:.026)*(1-layer/20);
   for(let i=0;i<p.count;i++){const t=Math.abs(rest[i*3])/4.61;p.setY(i,rest[i*3+1]+Math.sin(t*Math.PI)*amount);}
   p.needsUpdate=true;geometry.computeVertexNormals();
  }
 }};
}

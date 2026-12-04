import * as THREE from './assets/three.module.js';

// The Mint source is a single textured mesh. Select the head above its calyx,
// compact the vertex buffers, and retain the original UVs and smooth normals.
export function extractBloomGeometry(source,cutY=.28,width=2.75){
 const position=source.getAttribute('position'),index=source.getIndex();
 const kept=[],vertices=[],remap=new Map(),count=index?index.count:position.count;
 for(let i=0;i<count;i+=3){
  const tri=[0,1,2].map(j=>index?index.getX(i+j):i+j);
  if(tri.some(id=>position.getY(id)<cutY))continue;
  for(const id of tri){
   if(!remap.has(id)){remap.set(id,vertices.length);vertices.push(id);}
   kept.push(remap.get(id));
  }
 }
 if(!kept.length)throw new Error('No peony petals remain above the cut');
 const geometry=new THREE.BufferGeometry();
 for(const name of ['position','normal','uv']){
  const attribute=source.getAttribute(name);if(!attribute)continue;
  const values=new Float32Array(vertices.length*attribute.itemSize);
  vertices.forEach((old,i)=>{for(let c=0;c<attribute.itemSize;c++)values[i*attribute.itemSize+c]=attribute.getComponent(old,c);});
  geometry.setAttribute(name,new THREE.BufferAttribute(values,attribute.itemSize));
 }
 geometry.setIndex(kept);geometry.computeBoundingBox();
 const box=geometry.boundingBox,size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
 geometry.translate(-center.x,-box.min.y,-center.z);
 const scale=width/Math.max(size.x,size.z);geometry.scale(scale,scale,scale);
 geometry.computeBoundingBox();geometry.computeBoundingSphere();
 return geometry;
}

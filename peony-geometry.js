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

// Open the dense flower into a shallow cup below the pavilion floor.
// Transform normals with the inverse Jacobian while retaining source UVs.
export function openBloomGeometry(source){
 const geometry=source.clone(),p=geometry.getAttribute('position'),n=geometry.getAttribute('normal');
 const spread=1.18,inner=.74,outer=1.16;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=Math.hypot(x,z);
  const t=THREE.MathUtils.clamp((r-inner)/(outer-inner),0,1);
  const smooth=t*t*(3-2*t),derivative=6*t*(1-t)/(outer-inner);
  const lift=.07+.43*smooth,dr=derivative*(.43*y+.12);
  p.setXYZ(i,x*spread,.05+y*lift+.12*smooth,z*spread);
  if(n){
   const ny=n.getY(i)/lift,nx=(n.getX(i)-ny*dr*(r?x/r:0))/spread,nz=(n.getZ(i)-ny*dr*(r?z/r:0))/spread;
   const length=Math.hypot(nx,ny,nz);n.setXYZ(i,nx/length,ny/length,nz/length);
  }
 }
 geometry.computeBoundingBox();geometry.computeBoundingSphere();
 return geometry;
}

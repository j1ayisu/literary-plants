import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import * as THREE from './assets/three.module.js';
import {extractBloomGeometry,openBloomGeometry} from './peony-geometry.js';

const file=readFileSync(new URL('./assets/peony-mint.glb',import.meta.url));
assert.equal(file.toString('ascii',0,4),'glTF');
const jsonLength=file.readUInt32LE(12),doc=JSON.parse(file.toString('utf8',20,20+jsonLength));
const binaryStart=28+jsonLength,primitive=doc.meshes[0].primitives[0];
function attribute(id){
 const a=doc.accessors[id],view=doc.bufferViews[a.bufferView],size={SCALAR:1,VEC2:2,VEC3:3}[a.type];
 const start=binaryStart+(view.byteOffset||0)+(a.byteOffset||0),length=a.count*size;
 const bytes=file.subarray(start,start+length*4),copy=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
 return new THREE.BufferAttribute(a.componentType===5125?new Uint32Array(copy):new Float32Array(copy),size);
}
const source=new THREE.BufferGeometry();
for(const [name,gltfName]of [['position','POSITION'],['normal','NORMAL'],['uv','TEXCOORD_0']])source.setAttribute(name,attribute(primitive.attributes[gltfName]));
source.setIndex(attribute(primitive.indices));
const original=source.getAttribute('position').array.slice();
const flower=extractBloomGeometry(source);

test('the actual downloaded head is finite, grounded and normalized to the book',()=>{
 assert(flower.index.count>30000,'Retain detailed flower geometry');
 assert(flower.index.count<source.index.count,'Remove the source stem and lower foliage');
 assert(Math.abs(flower.boundingBox.min.y)<1e-6);
 const size=flower.boundingBox.getSize(new THREE.Vector3());
 assert(Math.abs(Math.max(size.x,size.z)-2.75)<1e-5);
 assert(size.y>1&&size.y<2,'Preserve the full curved flower head');
 for(const value of flower.getAttribute('position').array)assert(Number.isFinite(value));
 for(const index of flower.index.array)assert(index<flower.getAttribute('position').count);
});
test('source normals and texture coordinates survive without modifying the source',()=>{
 assert.deepEqual(source.getAttribute('position').array,original);
 const sourcePairs=new Map();
 const uv=source.getAttribute('uv'),normal=source.getAttribute('normal');
 for(let i=0;i<uv.count;i++){
  const key=[uv.getX(i),uv.getY(i)].join(','),n=new THREE.Vector3(normal.getX(i),normal.getY(i),normal.getZ(i)).normalize();
  if(!sourcePairs.has(key))sourcePairs.set(key,[]);sourcePairs.get(key).push(n);
 }
 const outUv=flower.getAttribute('uv'),outNormal=flower.getAttribute('normal');
 assert.equal(outUv.count,flower.getAttribute('position').count);
 for(let i=0;i<outUv.count;i++){
  const candidates=sourcePairs.get([outUv.getX(i),outUv.getY(i)].join(','));
  const n=new THREE.Vector3(outNormal.getX(i),outNormal.getY(i),outNormal.getZ(i));
  assert(candidates?.some(original=>original.distanceTo(n)<1e-6),'Preserve UVs and normal direction through uniform scaling');
 }
});
test('an invalid cut fails explicitly so the illustrated fallback can remain',()=>{
 assert.throws(()=>extractBloomGeometry(source,10),/No peony petals/);
});

test('opened bloom clears the entire pavilion footprint and preserves texture data',()=>{
 const before=flower.attributes.position.array.slice(),open=openBloomGeometry(flower);
 const p=open.attributes.position,n=open.attributes.normal;
 let innerCount=0;
 for(let i=0;i<p.count;i++){
  const r=Math.hypot(p.getX(i),p.getZ(i));
  if(r<.85){innerCount++;assert(p.getY(i)<.28,'No central petal intersects the pavilion floor');}
  assert(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)));
  assert(Math.abs(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))-1)<1e-5);
 }
 assert(innerCount>1000,'Test the dense central petals of the real asset');
 assert.deepEqual(open.attributes.uv.array,flower.attributes.uv.array);
 assert.deepEqual(open.index.array,flower.index.array,'No holes or jagged triangle cuts');
 assert.deepEqual(flower.attributes.position.array,before,'Keep source head reusable');
 const size=open.boundingBox.getSize(new THREE.Vector3());
 assert(Math.max(size.x,size.z)>3.2&&size.y<.75,'A broad shallow bloom fits the page');
});

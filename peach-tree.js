import * as THREE from './assets/three.module.js';
import {mergeGeometries} from './assets/vendor/utils/BufferGeometryUtils.js';

// Original lightweight geometry. References and botanical distinctions are
// recorded in MODEL-CREDITS.txt; no downloaded tree or tutorial textures used.
const TAU=Math.PI*2;
const color=hex=>new THREE.Color(hex);
function tinted(geometry,paint){
 const p=geometry.attributes.position,colors=[];
 for(let i=0;i<p.count;i++){
  const c=typeof paint==='function'?paint(p.getX(i),p.getY(i),p.getZ(i),i):paint;
  colors.push(c.r,c.g,c.b);
 }
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 geometry.deleteAttribute('uv');return geometry.index?geometry.toNonIndexed():geometry;
}
function combined(parts){const result=mergeGeometries(parts,false);for(const p of parts)p.dispose();return result;}
function curve(points){return new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),false,'centripetal');}

// A shallow-volume trunk keeps the paper theatre readable from both book views.
// Cross sections taper continuously and follow the branch tangent.
function branchGeometry(path,startRadius,endRadius,seed=0,flat=.66){
 const c=curve(path),steps=Math.max(14,Math.ceil(c.getLength()*22)),sides=9;
 const pos=[],col=[],indices=[],dark=color(0x504740),light=color(0x97816b);
 for(let i=0;i<=steps;i++){
  const t=i/steps,pt=c.getPoint(t),tangent=c.getTangent(t).normalize();
  const normal=new THREE.Vector3().crossVectors(tangent,new THREE.Vector3(0,0,1)).normalize();
  const binormal=new THREE.Vector3().crossVectors(tangent,normal).normalize();
  const r=THREE.MathUtils.lerp(startRadius,endRadius,Math.pow(t,.72));
  for(let j=0;j<=sides;j++){
   const a=j/sides*TAU,furrow=1+.055*Math.sin(a*5+seed+t*7)+.025*Math.sin(t*39+seed);
   const p=pt.clone().addScaledVector(normal,Math.cos(a)*r*furrow).addScaledVector(binormal,Math.sin(a)*r*flat*furrow);
   pos.push(p.x,p.y,p.z);
   const wash=.28+.24*Math.sin(a+1.7)+.09*Math.sin(a*5+seed+t*8)+.045*Math.sin(t*97+seed);
   const shade=dark.clone().lerp(light,THREE.MathUtils.clamp(wash,.04,.78));col.push(shade.r,shade.g,shade.b);
   if(i<steps&&j<sides){const q=i*(sides+1)+j;indices.push(q,q+1,q+sides+1,q+1,q+sides+2,q+sides+1);}
  }
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(indices);g.computeVertexNormals();
 return g.toNonIndexed();
}

function blossomGeometry(cup,variant){
 const parts=[],base=color(0xc46381),middle=color(0xf0b4c4),edge=color(0xffe7e1);
 for(let k=0;k<5;k++){
  const pos=[],colors=[],indices=[],rows=10,cols=8,a=k*TAU/5+.06*Math.sin(k*3+variant);
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
   const t=i/rows,u=j/cols*2-1;
   const width=.092*Math.pow(Math.sin(Math.PI*t),.61)*(1+.06*Math.sin(t*12+k));
   const radius=.013+t*(.164+.008*Math.sin(k*2+variant));
   const x=u*width,y=radius,z=cup*t*t+.018*u*u*Math.sin(Math.PI*t)+.004*Math.sin(u*6+k)*t;
   pos.push(Math.cos(a)*x-Math.sin(a)*y,Math.sin(a)*x+Math.cos(a)*y,z);
   const c=base.clone().lerp(middle,Math.min(1,t*2.8));c.lerp(edge,Math.pow(t,.9)*.72);
   // Fine radial folds read as softly printed veins at close range.
   const vein=Math.pow(Math.max(0,Math.cos(u*19+t*1.8)),18)*.09*(1-t);
   c.lerp(base,vein);colors.push(c.r,c.g,c.b);
   if(i<rows&&j<cols){const q=i*(cols+1)+j;indices.push(q,q+1,q+cols+1,q+1,q+cols+2,q+cols+1);}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();parts.push(g.toNonIndexed());
 }
 const center=new THREE.SphereGeometry(.024,10,6);center.scale(1,1,.55);center.translate(0,0,.012);parts.push(tinted(center,color(0xb05f72)));
 for(let i=0;i<18;i++){
  const a=i*TAU/18,reach=.043+(i%3)*.009,height=.058+(i%4)*.008;
  const stem=curve([[Math.cos(a)*.013,Math.sin(a)*.013,.018],[Math.cos(a)*reach*.55,Math.sin(a)*reach*.55,height*.85],[Math.cos(a)*reach,Math.sin(a)*reach,height]]);
  parts.push(tinted(new THREE.TubeGeometry(stem,4,.0016,3,false),color(0xf1cebd)));
  const tip=new THREE.OctahedronGeometry(.0048);tip.translate(Math.cos(a)*reach,Math.sin(a)*reach,height);parts.push(tinted(tip,color(0xd5b66f)));
 }
 // Small wine-red calyx behind the petals.
 const calyx=new THREE.SphereGeometry(.028,8,5);calyx.scale(1,1,.7);calyx.translate(0,0,-.011);parts.push(tinted(calyx,color(0x81575a)));
 return combined(parts);
}
function budGeometry(){
 const parts=[],bud=new THREE.SphereGeometry(.042,10,8);bud.scale(.8,1.28,.8);
 parts.push(tinted(bud,(x,y)=>color(0x944d60).lerp(color(0xe4a7b4),(y+.054)/.108)));
 const base=new THREE.ConeGeometry(.027,.052,7);base.translate(0,-.04,0);parts.push(tinted(base,color(0x74684f)));
 return combined(parts);
}
function leafGeometry(){
 const pos=[],colors=[],indices=[];
 for(let i=0;i<=12;i++)for(let j=0;j<=4;j++){
  const t=i/12,u=j/4*2-1,w=Math.sin(Math.PI*t)*.029*(1+.05*Math.sin(t*60));
  pos.push(u*w,t*.23,.017*Math.sin(t*Math.PI)+.014*Math.abs(u)*Math.sin(t*Math.PI));
  const c=color(0x67765a).lerp(color(0xacb491),t*.5+Math.abs(u)*.18);colors.push(c.r,c.g,c.b);
  if(i<12&&j<4){const q=i*5+j;indices.push(q,q+1,q+5,q+1,q+6,q+5);}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();return g;
}
function instances(parent,geometry,material,placements){
 const m=new THREE.InstancedMesh(geometry,material,placements.length),dummy=new THREE.Object3D();
 placements.forEach(({p,r,s},i)=>{dummy.position.copy(p);dummy.rotation.set(...r);dummy.scale.setScalar(s);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);});
 m.instanceMatrix.needsUpdate=true;m.castShadow=true;m.receiveShadow=false;m.computeBoundingSphere();parent.add(m);return m;
}

export function createPeachTree(parent){
 const tree=new THREE.Group();tree.name='Peach tree — tapered branches and five-petalled flowers';tree.position.set(-.07,.025,-1.04);parent.add(tree);
 let seed=32847;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const wood=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,envMapIntensity:.10});
 const petals=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.90,side:THREE.DoubleSide,envMapIntensity:.22,emissive:0xe9b6bf,emissiveIntensity:.32});
 const branchParts=[],blossoms=[[],[],[]],buds=[],leaves=[];
 const main=[[-1.46,0,0],[-1.38,.48,.01],[-1.52,1.04,-.02],[-1.37,1.54,0],[-1.05,2.06,.02],[-.56,2.52,.03],[-.04,2.89,0],[.61,3.13,-.04],[1.23,3.20,-.09]];
 branchParts.push(branchGeometry(main,.145,.006,2));
 // Separate spreading limbs and ascending shoots leave air above Daiyu's head.
 const limbs=[
  {p:[[-1.42,1.43,0],[-1.73,1.83,-.05],[-1.91,2.25,-.10],[-1.82,2.66,-.05]],r:.068},
  {p:[[-1.13,1.94,0],[-.86,2.23,.07],[-.25,2.34,.14],[.37,2.50,.11],[.99,2.60,.07],[1.55,2.83,.02]],r:.067},
  {p:[[-.60,2.48,0],[-.59,2.85,-.11],[-.32,3.20,-.13],[.02,3.50,-.15]],r:.048},
  {p:[[-.07,2.87,0],[.36,2.88,.17],[.85,2.99,.25],[1.38,3.32,.21]],r:.035},
  {p:[[-1.73,1.85,-.05],[-1.59,2.28,.11],[-1.27,2.66,.15],[-.94,2.88,.16]],r:.035},
  {p:[[-1.86,2.17,-.08],[-2.07,2.42,-.06],[-2.13,2.77,0]],r:.022},
  {p:[[-.91,2.20,.07],[-.99,2.61,-.08],[-.76,2.98,-.16],[-.62,3.35,-.16]],r:.035},
 ];
 const flowering=[{p:main.slice(4),r:.03},...limbs];
 limbs.forEach(({p,r},i)=>branchParts.push(branchGeometry(p,r,.0035,i+4)));
 flowering.forEach(({p},limb)=>{
  const branch=curve(p),count=limb===0?5:3;
  for(let i=0;i<count;i++){
   const t=.25+i/(count-1)*.65,origin=branch.getPoint(t),side=i%2?1:-1;
   const length=.32+rand()*.25,dx=(.18+rand()*.30)*side;
   const tip=origin.clone().add(new THREE.Vector3(dx,length*(side>0?.65:1),-.08+rand()*.23));
   const middle=origin.clone().lerp(tip,.52);middle.x-=.035*side;
   const shoot=curve([origin.toArray(),middle.toArray(),tip.toArray()]);
   branchParts.push(branchGeometry([origin.toArray(),middle.toArray(),tip.toArray()],.011,.002,limb*8+i,.85));
   const n=2+((i+limb)%3===0?1:0);
   for(let f=0;f<n;f++){
    const ft=.20+f*.28+rand()*.06,at=shoot.getPoint(ft),off=f%2?-.04:.04;
    const flower=at.clone().add(new THREE.Vector3(off,.015,.035+rand()*.025));
    // Peach flowers sit singly or in pairs very close to their twig.
    branchParts.push(branchGeometry([at.toArray(),flower.toArray()],.004,.002,7));
    const variant=(i+f+limb)%3;
    blossoms[variant].push({p:flower,r:[-.42+rand()*.65,-.65+rand()*1.3,rand()*TAU],s:.70+rand()*.30});
   }
   buds.push({p:tip,r:[-.2+rand()*.4,0,-dx*.6],s:.68+rand()*.4});
   if((i+limb)%3===0)leaves.push({p:shoot.getPoint(.78),r:[-.25,rand()*.5,side*(.70+rand()*.6)],s:.7+rand()*.4});
  }
 });
 // Roots and tiny bark marks anchor the tree without a pot or a circular base.
 for(const [i,end]of [[-1.76,.025,.10],[-1.19,.025,.18],[-1.51,.025,-.28]].entries())branchParts.push(branchGeometry([[-1.46,.15,0],[-1.45,.05,.01],end],.058,.005,20+i));
 const branches=new THREE.Mesh(combined(branchParts),wood);branches.castShadow=true;branches.receiveShadow=true;tree.add(branches);
 blossoms.forEach((list,i)=>instances(tree,blossomGeometry([.025,.055,.09][i],i),petals,list));
 instances(tree,budGeometry(),petals,buds);instances(tree,leafGeometry(),petals,leaves);
 tree.userData={flowerCount:blossoms.reduce((n,a)=>n+a.length,0),budCount:buds.length,design:'peach-tree-v2'};
 return tree;
}

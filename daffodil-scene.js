import * as THREE from './assets/three.module.js';

// An interpretive paper landscape, based on the 1815 text, not a reconstructed view.
const TAU=Math.PI*2;
const paper=c=>new THREE.MeshStandardMaterial({color:c,roughness:1,side:THREE.DoubleSide,envMapIntensity:.10});
const sage=paper(0x869a70),leafMat=paper(0x667f58),stemMat=paper(0x6e8050),cream=paper(0xeee7ce),gold=paper(0xc5a04b);
const mesh=(parent,g,m,at=[0,0,0])=>{const o=new THREE.Mesh(g,m);o.position.set(...at);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;};
const curve=points=>new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
const tube=(parent,points,r=.012,mat=stemMat)=>mesh(parent,new THREE.TubeGeometry(curve(points),20,r,5,false),mat);
function cut(parent,shape,mat,at=[0,0,0],depth=.016){return mesh(parent,new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:30}),mat,at);}
// The complete Redouté scan stays unchanged. Image-space outlines become actual
// paper geometry, with source UVs retained through every fold and curve.
const botanicalOutlines={
 flower:[[625,176],[614,169],[601,173],[586,172],[565,191],[553,194],[569,202],[589,222],[600,245],[608,267],[610,279],[595,276],[578,266],[561,253],[539,246],[528,269],[508,294],[488,311],[465,320],[468,307],[468,288],[458,281],[450,285],[442,284],[437,277],[425,282],[423,275],[415,277],[412,272],[404,275],[404,265],[393,264],[397,250],[389,248],[394,231],[392,223],[398,217],[385,214],[371,208],[358,198],[365,192],[371,181],[389,174],[404,170],[416,160],[430,155],[449,153],[465,158],[451,145],[440,132],[436,118],[432,88],[448,94],[464,105],[481,117],[493,134],[504,153],[508,159],[514,142],[527,131],[537,125],[540,119],[546,111],[554,107],[571,103],[569,113],[573,126],[576,137],[574,151],[569,166],[562,181],[571,166],[580,156],[591,150],[602,148],[613,151],[621,160],[627,170]],
 corona:[[482,169],[502,166],[518,173],[531,184],[533,197],[527,210],[513,222],[493,236],[489,240],[486,244],[488,252],[484,255],[487,260],[481,263],[485,267],[474,269],[473,281],[461,276],[451,285],[443,282],[439,275],[426,282],[424,275],[415,278],[413,271],[405,276],[406,266],[395,264],[399,252],[390,248],[395,232],[393,223],[400,218],[393,213],[406,207],[402,203],[415,201],[413,192],[425,194],[436,184],[445,196],[453,188],[458,193],[469,192]],
 leftLeaf:[[560,1004],[558,873],[555,790],[546,733],[529,695],[509,656],[490,623],[472,589],[455,552],[439,514],[430,478],[425,445],[426,420],[439,433],[454,460],[470,502],[493,555],[520,610],[544,655],[556,699],[566,744],[571,798],[568,905],[565,1004]],
 rightLeaf:[[552,1005],[579,935],[614,862],[654,786],[694,713],[735,641],[776,573],[815,510],[851,457],[880,393],[861,404],[839,427],[809,472],[778,521],[743,581],[707,648],[669,719],[633,791],[597,870],[567,946]],
 uprightLeaf:[[552,1005],[588,953],[626,901],[659,849],[690,787],[719,711],[746,623],[769,534],[787,444],[787,423],[777,435],[768,464],[747,536],[724,611],[695,688],[665,762],[634,830],[599,902],[567,966]]
};
function botanicalAssets(){
 let finish;
 const ready=new Promise(resolve=>{finish=resolve;});
 const map=new THREE.TextureLoader().load('./assets/daffodil-redoute.jpg',()=>{
  document.getElementById('scene').dataset.daffodilIllustration='loaded';finish();
 },undefined,()=>{
  document.getElementById('scene').dataset.daffodilIllustration='failed';finish();
 });
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 const print=new THREE.MeshBasicMaterial({map,side:THREE.DoubleSide,toneMapped:false});
 const backing=paper(0xe9e3ca),geometries={};
 function geometry(name,cx,bottom,unit,bend){
  const points=botanicalOutlines[name];
  const flat=new THREE.ShapeGeometry(new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y))));
  const pos=flat.attributes.position,idx=flat.index,vertices=[],uvs=[];
  // Subdivide before bending so long leaves retain a continuous paper curve.
  function vertex(a,b,c,u,v){
   const x=a.x+(b.x-a.x)*u+(c.x-a.x)*v,y=a.y+(b.y-a.y)*u+(c.y-a.y)*v;
   const px=(x-cx)*unit,py=(bottom-y)*unit;
   vertices.push(px,py,bend(px,py));uvs.push(x/1000,1-y/(5504/3944*1000));
  }
  for(let i=0;i<idx.count;i+=3){
   const a=new THREE.Vector3().fromBufferAttribute(pos,idx.getX(i)),b=new THREE.Vector3().fromBufferAttribute(pos,idx.getX(i+1)),c=new THREE.Vector3().fromBufferAttribute(pos,idx.getX(i+2)),n=5;
   for(let r=0;r<n;r++)for(let q=0;q<n-r;q++){
    vertex(a,b,c,r/n,q/n);vertex(a,b,c,(r+1)/n,q/n);vertex(a,b,c,r/n,(q+1)/n);
    if(q<n-r-1){vertex(a,b,c,(r+1)/n,q/n);vertex(a,b,c,(r+1)/n,(q+1)/n);vertex(a,b,c,r/n,(q+1)/n);}
   }
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.computeVertexNormals();flat.dispose();return g;
 }
 geometries.flower=geometry('flower',622,175,.0042,(x,y)=>.09*x*x+.025*Math.sin(y*8));
 geometries.corona=geometry('corona',622,175,.0042,(x,y)=>.09*x*x+.025*Math.sin(y*8)+.022+.065*Math.max(0,Math.min(1,(-x-.38)/.45)));
 for(const name of ['leftLeaf','rightLeaf','uprightLeaf'])geometries[name]=geometry(name,558,1004,.0032,(x,y)=>.11*Math.sin(y*1.7)+.045*x*x);
 return {ready,print,backing,geometries};
}
function paperLayer(parent,geo,art){
 const group=new THREE.Group();parent.add(group);
 const back=mesh(group,geo,art.backing);back.position.z=-.008;
 const ink=mesh(group,geo,art.print);ink.receiveShadow=false;
 return ink;
}
function addFlower(parent,art,x,z,height,size,angle,phase,mirror=false,hero=false){
 const root=new THREE.Group();root.position.set(x,.075,z);parent.add(root);
 const plant=new THREE.Group();plant.rotation.y=angle;plant.scale.x=mirror?-1:1;root.add(plant);
 const lean=.13*Math.sin(phase);
 tube(plant,[[0,0,0],[lean*.40,height*.40,-.025],[lean,height*.83,0],[lean,height,.005]],hero?.015:.010);
 const head=new THREE.Group();head.position.set(lean,height,0);head.scale.setScalar(size);head.rotation.set(-.08+.09*Math.sin(phase),.05*Math.sin(phase),.09*Math.sin(phase*1.3));plant.add(head);
 const bloom=paperLayer(head,art.geometries.flower,art);
 if(hero)paperLayer(head,art.geometries.corona,art);
 for(const [i,name]of ['leftLeaf','rightLeaf','uprightLeaf'].entries()){
  const g=new THREE.Group();plant.add(g);const s=height*.46*(i===2?.90:1);
  g.scale.set(s,s,s);g.rotation.y=(i-1)*.24;g.rotation.z=(i-1)*.04+.025*Math.sin(phase);g.position.z=(i-1)*.065;
  paperLayer(g,art.geometries[name],art);
 }
 if(hero){
  const tab=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(.16,0),new THREE.Vector2(0,.31)]);
  const foot=cut(root,tab,cream,[.015,0,-.035],.01);foot.rotation.y=Math.PI/2;
 }
 return {root,head:bloom,phase,rest:root.rotation.z,hero};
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
 const art=botanicalAssets(),flowers=[];
 // Loose back-to-front drifts leave air around five foreground specimens.
 const distant=[[-1.45,-1.38,.91,.47,-.20,false],[-.82,-1.56,1.18,.55,.32,true],[-.20,-1.42,.99,.46,-.32,false],[.48,-1.50,1.28,.55,.20,true],[1.21,-1.26,1.02,.46,-.22,false],[1.66,-.87,.72,.39,.38,true]];
 distant.forEach(([x,z,h,s,a,m],i)=>flowers.push(addFlower(rp,art,x,z,h,s,a,i*1.7,m)));
 const foreground=[[-1.15,-.10,1.61,.93,-.15,false],[-.28,-.42,2.16,1.14,.10,false],[.59,.02,1.92,1.05,-.15,true],[1.28,.50,1.35,.85,.24,true],[-.51,.99,1.26,.93,.12,false]];
 foreground.forEach(([x,z,h,s,a,m],i)=>flowers.push(addFlower(rp,art,x,z,h,s,a,2+i*1.45,m,true)));
 for(const [i,[x,z,h,s,m]]of [[-1.49,.42,1.27,.70,false],[-1.07,.89,.91,.58,true],[1.54,-.72,.66,.35,false]].entries())flowers.push(addFlower(lp,art,x,z,h,s,.06,i*1.8+25,m));
 const leaf=memoryLeaf(lp),hitTargets=[...leaf.targets];
 for(const f of flowers)f.root.traverse(o=>{if(o.isMesh)hitTargets.push(o);});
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
  for(const f of flowers){f.root.rotation.z=f.rest+(reduced?0:Math.sin(time*.65+f.phase)*(.009+progress*.014));f.root.rotation.x=reduced?0:Math.sin(time*.49+f.phase)*.006;}
  document.getElementById('exhibition').dataset.daffodilProgress=progress.toFixed(3);
 }
 update(0,true,true);
 return {left:lp,right:rp,anchor,hitTargets,ready:art.ready,toggle,isMemory:()=>memory,update,
  activateHit(object){if(hitTargets.includes(object)){toggle();return true;}return false;}};
}

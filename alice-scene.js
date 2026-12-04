import * as THREE from './assets/three.module.js';

// Original paper scenery for Carroll's chapter VIII. No additional remote assets.
const ink = 0x233d32, red = 0x9f2538, ivory = 0xf2ebd6;
const paper = color => new THREE.MeshStandardMaterial({color,roughness:.92,side:THREE.DoubleSide,envMapIntensity:.22});
const green = paper(ink), pale = paper(ivory), edge = paper(0xcbbb96), carmine = paper(red);
function add(parent,geometry,material,position=[0,0,0]) {
 const m=new THREE.Mesh(geometry,material);m.position.set(...position);
 m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function line(parent,points,r=.018,material=green) {
 return add(parent,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),24,r,6,false),material);
}
function rounded(w,h,r=.08) {
 const s=new THREE.Shape(),x=-w/2,y=0;
 s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);
 s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
 s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);
 s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;
}
function texture(w,h,draw) {
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
function label(parent,text,sub,position,width=1.6) {
 const map=texture(768,256,(c,w,h)=>{
  c.fillStyle='#eee5cf';c.fillRect(0,0,w,h);c.strokeStyle='#8b8c70';c.lineWidth=2;c.strokeRect(12,12,w-24,h-24);
  c.textAlign='center';c.fillStyle='#294034';c.font='italic 48px Georgia';c.fillText(text,w/2,107);
  c.font='20px Courier New';c.fillText(sub,w/2,169);
 });
 const m=add(parent,new THREE.PlaneGeometry(width,width/3),new THREE.MeshStandardMaterial({map,roughness:1,side:THREE.DoubleSide}),position);m.rotation.x=-1.2;return m;
}
function leaf(parent,position,angle,size=.35) {
 const g=new THREE.PlaneGeometry(1,1,8,12),v=g.attributes.position;
 for(let i=0;i<v.count;i++){
  const u=v.getX(i)*2,t=v.getY(i)+.5;
  v.setXYZ(i,Math.sin(Math.PI*t)*u*size*.32,t*size,Math.abs(u)*size*.07+Math.sin(Math.PI*t)*size*.13);
 }
 g.computeVertexNormals();const group=new THREE.Group();group.position.set(...position);group.rotation.z=angle;parent.add(group);
 add(group,g,paper(0x48664a));line(group,[[0,0,.008],[0,size*.5,size*.14],[0,size,.005]],.004,paper(0x9aab7a));
 return group;
}
function hedgeArch(parent) {
 const s=new THREE.Shape();s.moveTo(-1.35,0);s.lineTo(-1.35,1.45);
 s.bezierCurveTo(-1.35,3.0,1.35,3.0,1.35,1.45);s.lineTo(1.35,0);s.lineTo(.68,0);s.lineTo(.68,1.47);
 s.bezierCurveTo(.68,2.39,-.68,2.39,-.68,1.47);s.lineTo(-.68,0);s.closePath();
 for(let i=0;i<3;i++){
  const m=add(parent,new THREE.ExtrudeGeometry(s,{depth:.035,bevelEnabled:false}),paper([0x879379,0x587159,0x344f3d][i]),[0,.02,-.12+i*.14]);
  m.scale.setScalar(1-i*.035);
 }
 // Small inset paper leaves break up the silhouette without obscuring the opening.
 for(let i=0;i<17;i++){
  const a=i/16*Math.PI,x=Math.cos(a)*1.05,y=1.42+Math.sin(a)*1.05;
  const l=leaf(parent,[x,y,.25],-a+.6,.23);l.rotation.y=.25;
 }
 for(const x of [-1.12,1.12])for(let i=0;i<4;i++)leaf(parent,[x,.2+i*.32,.25],(i%2?-.4:.5),.26);
 // Folded triangular supports make the garden read as a paper construction.
 for(const x of [-1.02,1.02]){
  const t=new THREE.Shape();t.moveTo(0,0);t.lineTo(.65,0);t.lineTo(0,1.1);t.closePath();
  const m=add(parent,new THREE.ShapeGeometry(t),pale,[x,.02,-.05]);m.rotation.y=Math.PI/2;
 }
 const crest=new THREE.Group();crest.position.set(0,2.58,.21);parent.add(crest);
 const heart=new THREE.Shape();heart.moveTo(0,0);heart.bezierCurveTo(-.48,.29,-.30,.65,0,.40);heart.bezierCurveTo(.30,.65,.48,.29,0,0);
 add(crest,new THREE.ExtrudeGeometry(heart,{depth:.025,bevelEnabled:false}),carmine);
}
function cardTexture(number) {
 return texture(512,768,(c,w,h)=>{
  c.fillStyle='#f0e8d1';c.fillRect(0,0,w,h);c.strokeStyle='#294034';c.lineWidth=3;c.strokeRect(19,19,w-38,h-38);
  c.strokeStyle='#9b9e85';c.lineWidth=1;c.strokeRect(29,29,w-58,h-58);
  const corner=()=>{c.fillStyle='#233d32';c.textAlign='center';c.font='62px Georgia';c.fillText(String(number),65,93);c.font='66px Georgia';c.fillText('♠',65,153);};
  corner();c.save();c.translate(w,h);c.rotate(Math.PI);corner();c.restore();
  c.textAlign='center';c.fillStyle='#233d32';c.font='99px Georgia';
  const positions=number===2?[[.5,.34],[.5,.68]]:number===5?[[.31,.29],[.69,.29],[.5,.50],[.31,.73],[.69,.73]]:[[.31,.23],[.69,.23],[.31,.46],[.69,.46],[.5,.62],[.31,.80],[.69,.80]];
  for(const [x,y]of positions)c.fillText('♠',x*w,y*h+20);
  // A few painted smudges belong to the gardeners, not to a flat background image.
  c.fillStyle='#a62c3c';c.beginPath();c.ellipse(405,585,15,34,-.3,0,Math.PI*2);c.fill();
 });
}
function gardener(parent,number,position,rotation=0) {
 const group=new THREE.Group();group.position.set(...position);group.rotation.z=rotation;parent.add(group);
 const body=add(group,new THREE.ExtrudeGeometry(rounded(.73,1.04,.055),{depth:.045,bevelEnabled:true,bevelSegments:2,bevelThickness:.008,bevelSize:.008}),pale,[0,.27,0]);
 const front=add(group,new THREE.PlaneGeometry(.71,1.02),new THREE.MeshStandardMaterial({map:cardTexture(number),roughness:1,side:THREE.DoubleSide}),[0,.79,.054]);
 body.rotation.y=front.rotation.y=0;
 for(const side of [-1,1]){
  line(group,[[side*.18,.32,.02],[side*.21,.12,.04],[side*.30,.055,.18]],.025,green);
  const shoe=add(group,new THREE.SphereGeometry(.085,14,8),green,[side*.30,.055,.20]);shoe.scale.set(1,.45,1.7);
 }
 const headMap=texture(256,256,(c)=>{
  c.fillStyle='#ece1c5';c.beginPath();c.arc(128,128,116,0,Math.PI*2);c.fill();
  c.strokeStyle='#233d32';c.lineWidth=6;c.beginPath();c.arc(128,128,113,0,Math.PI*2);c.stroke();
  c.fillStyle='#233d32';for(const x of [90,165]){c.beginPath();c.ellipse(x,110,8,13,0,0,Math.PI*2);c.fill();}
  c.lineWidth=4;c.beginPath();c.arc(128,138,36,.2,Math.PI-.2);c.stroke();
 });
 add(group,new THREE.CircleGeometry(.15,32),new THREE.MeshStandardMaterial({map:headMap,transparent:true,side:THREE.DoubleSide,roughness:1}),[0,1.46,.036]);
 const hat=add(group,new THREE.ConeGeometry(.17,.16,3),green,[0,1.65,.02]);hat.rotation.y=.45;
 line(group,[[-.35,1.08,.02],[-.57,.86,.06],[-.56,.68,.15]],.023,green);
 line(group,[[.35,1.08,.02],[.55,1.20,.06],[.71,1.15,.13]],.023,green);
 add(group,new THREE.SphereGeometry(.055,12,8),pale,[.71,1.15,.13]);
 return group;
}
function brush(parent,position) {
 const g=new THREE.Group();g.position.set(...position);g.rotation.z=-.38;parent.add(g);
 add(g,new THREE.CylinderGeometry(.025,.038,.48,12),paper(0xb68d5b),[0,0,0]);
 add(g,new THREE.BoxGeometry(.115,.12,.06),paper(0x8e977d),[0,.26,0]);
 add(g,new THREE.BoxGeometry(.12,.17,.055),carmine,[0,.39,0]);
 for(let i=0;i<6;i++)line(g,[[-.05+i*.02,.32,.033],[-.05+i*.02,.47,.033]],.002,paper(0xd45c65));
 return g;
}
function paintPot(parent,position) {
 const g=new THREE.Group();g.position.set(...position);parent.add(g);
 add(g,new THREE.CylinderGeometry(.18,.14,.30,40),pale,[0,.17,0]);
 add(g,new THREE.CylinderGeometry(.174,.174,.018,40),carmine,[0,.325,0]);
 const rim=add(g,new THREE.TorusGeometry(.18,.012,8,40),green,[0,.335,0]);rim.rotation.x=Math.PI/2;
 line(g,[[-.18,.26,0],[-.17,.55,0],[.17,.55,0],[.18,.26,0]],.009,green);
 const band=add(g,new THREE.CylinderGeometry(.165,.155,.08,40),carmine,[0,.14,0]);
 line(g,[[.10,.32,.14],[.10,.25,.14],[.10,.21,.13]],.018,carmine);
 return g;
}
function rose(parent,position,size,lean) {
 const root=new THREE.Group();root.position.set(...position);root.rotation.x=.85;root.rotation.z=lean;root.scale.setScalar(size);parent.add(root);
 const backing=paper(ivory);
 const bloom=add(root,new THREE.SphereGeometry(.335,40,24),backing,[0,.055,0]);
 bloom.scale.y=.51;bloom.receiveShadow=false;
 const materials=[backing];
 // Each petal is a cupped, curved sheet, with a distinct edge and a curled lip.
 for(let layer=0;layer<4;layer++){
  const count=layer===0?5:7,base=.035+layer*.085;
  for(let j=0;j<count;j++){
   const geometry=new THREE.PlaneGeometry(1,1,10,12),v=geometry.attributes.position;
   for(let k=0;k<v.count;k++){
    const u=v.getX(k)*2,t=v.getY(k)+.5;
    const angle=u*Math.PI/count*1.12;
    const radius=base+.055*t+.065*t*t+.009*Math.cos(u*Math.PI);
    const height=.018+(.30-layer*.049)*t*Math.sqrt(1-u*u*.58);
    v.setXYZ(k,Math.sin(angle)*radius,height,Math.cos(angle)*radius);
   }
   geometry.computeVertexNormals();const mat=paper(ivory);materials.push(mat);
   const p=add(root,geometry,mat);p.rotation.y=j/count*Math.PI*2+layer*.66;
   p.position.y=j*.0007;p.receiveShadow=false;
  }
 }
 const core=add(root,new THREE.SphereGeometry(.039,16,10),paper(0xeadbbc),[0,.19,0]);core.scale.set(1,1.6,1);materials.push(core.material);
 const target=new THREE.Mesh(new THREE.SphereGeometry(.45,16,12),new THREE.MeshBasicMaterial({visible:false}));root.add(target);
 return {root,target,materials,progress:0,goal:0};
}

export function createAliceSpread(left,right) {
 const lp=new THREE.Group(),rp=new THREE.Group();lp.position.set(-2.45,.10,.1);rp.position.set(2.03,.10,-.12);left.add(lp);right.add(rp);
 const arch=new THREE.Group();arch.position.set(-.18,.03,-1.20);lp.add(arch);hedgeArch(arch);
 // A printed chessboard path lies flat, with the garden rising behind it.
 const pathMap=texture(1024,1024,(c,w,h)=>{
  c.fillStyle='#d8d6bd';c.fillRect(0,0,w,h);
  for(let x=0;x<8;x++)for(let y=0;y<9;y++){c.fillStyle=(x+y)%2?'#bbc3a7':'#eee4ce';c.fillRect(x*w/8,y*h/9,w/8,h/9);}
  c.strokeStyle='#7a8a67';c.lineWidth=12;c.strokeRect(6,6,w-12,h-12);
 });
 const path=add(lp,new THREE.PlaneGeometry(3.45,3.3),new THREE.MeshStandardMaterial({map:pathMap,roughness:1}),[.12,.015,.30]);path.rotation.x=-Math.PI/2;
 for(const x of [-1.48,1.55]){
  const hedge=add(lp,new THREE.ExtrudeGeometry(rounded(.28,.47,.12),{depth:1.8,bevelEnabled:false}),paper(0x597451),[x,.025,-.55]);
  for(let j=0;j<6;j++)leaf(lp,[x,.40,-.43+j*.29],j%2?.6:-.6,.22);
 }
 const two=gardener(lp,2,[-.75,.04,.56],-.12);two.rotation.y=.10;
 const five=gardener(lp,5,[.70,.04,-.04],.10);five.rotation.y=-.10;
 const seven=gardener(rp,7,[-1.11,.04,.85],-.16);seven.rotation.y=.10;
 brush(two,[.71,1.30,.13]);brush(five,[.71,1.30,.13]);
 const activeBrush=brush(seven,[.71,1.30,.13]);
 const pots=[paintPot(lp,[-1.04,.03,1.33]),paintPot(rp,[-.45,.03,1.40])];
 // A single branching rose tree is the specimen on this spread.
 const tree=new THREE.Group();tree.position.set(.32,.02,-.15);rp.add(tree);
 const potMaterial=paper(0xc8bea0);
 add(tree,new THREE.CylinderGeometry(.48,.35,.49,48),potMaterial,[0,.28,0]);
 add(tree,new THREE.CylinderGeometry(.51,.49,.07,48),edge,[0,.54,0]);
 add(tree,new THREE.CircleGeometry(.45,48),paper(0x737456),[0,.579,0]).rotation.x=-Math.PI/2;
 for(let i=0;i<16;i++){const a=i/16*Math.PI*2;line(tree,[[Math.cos(a)*.35,.06,Math.sin(a)*.35],[Math.cos(a)*.46,.49,Math.sin(a)*.46]],.009,pale);}
 line(tree,[[0,.56,0],[-.10,1.15,.03],[.06,1.76,-.08],[.01,2.35,-.02]],.038,green);
 const flowerPositions=[[-.64,1.73,.34],[.52,1.94,.37],[-.40,2.53,-.01],[.39,2.77,-.27],[.02,3.14,.12]];
 const roses=flowerPositions.map((p,i)=>{
  line(tree,[[0,.86+i*.15,0],[p[0]*.55,p[1]-.45,p[2]*.5],p],.018,green);
  leaf(tree,[p[0]*.52,p[1]-.47,p[2]*.65],i%2?-.95:.95,.49);
  leaf(tree,[p[0]*.75,p[1]-.65,p[2]*.8],i%2?.65:-.65,.34);
  return rose(tree,p,[1.10,1.18,1.08,1.03,.94][i],i%2?-.25:.17);
 });
 for(let i=0;i<5;i++)leaf(tree,[-.05,.76+i*.20,.04],i%2?1.1:-1.2,.40);
 const roseBed=add(rp,new THREE.CylinderGeometry(1.22,1.28,.045,64),paper(0xd6d9bb),[.32,.014,-.03]);roseBed.scale.z=.78;
 for(let i=0;i<7;i++){
  const a=i*.86;leaf(rp,[.32+Math.cos(a)*1.13,.045,Math.sin(a)*.88-.03],a,.26);
 }
 label(lp,'The Queen’s garden','TWO · FIVE · SEVEN',[.06,.06,2.03],1.9);
 label(rp,'Rosa, painted','POWER · OBEDIENCE',[.55,.06,1.98],1.65);
 // A restrained trail of wet paint on the paper, beside the working gardener.
 for(const [x,z,s]of [[-.52,1.70,.06],[-.77,1.47,.04],[-.35,1.76,.025]]){
  const drop=add(rp,new THREE.CircleGeometry(s,20),carmine,[x,.038,z]);drop.rotation.x=-Math.PI/2;drop.scale.y=.65;
 }
 const home=activeBrush.position.clone();let active=-1,paintTime=0;
 function paint(index=roses.findIndex(r=>r.goal===0)) {
  if(index<0||!roses[index]||roses[index].goal)return false;
  roses[index].goal=1;active=index;paintTime=0;return true;
 }
 function reset(){roses.forEach(r=>r.goal=0);active=-1;activeBrush.position.copy(home);activeBrush.rotation.z=-.38;}
 const white=new THREE.Color(ivory),paintRed=new THREE.Color(red);
 function update(dt,reduced=false,visible=true) {
  roses.forEach(r=>{
   r.progress=reduced?r.goal:THREE.MathUtils.damp(r.progress,r.goal,3.8,dt);
   r.materials.forEach((m,i)=>{
    const offset=(i%7)/7*.3,t=THREE.MathUtils.smoothstep(r.progress,offset,offset+.65);
    m.color.copy(white).lerp(paintRed,t);m.roughness=.92-t*.25;
   });
  });
  if(active>=0&&visible&&!reduced){
   paintTime+=dt;const t=Math.min(1,paintTime/1.2),lift=Math.sin(t*Math.PI);
   activeBrush.position.copy(home);activeBrush.position.y+=lift*.23;activeBrush.rotation.z=-.38+lift*.55;
   if(t===1)active=-1;
  }
 }
 const hitTargets=[...roses.map(r=>r.target),...pots,activeBrush];
 function paintHit(object){
  let o=object;
  while(o){const i=roses.findIndex(r=>r.target===o);if(i>=0)return paint(i);if(hitTargets.includes(o))return paint();o=o.parent;}
  return false;
 }
 return {left:lp,right:rp,roses,paint,reset,update,paintHit,hitTargets,
  count:()=>roses.filter(r=>r.goal===1).length,total:roses.length,
  anchor:tree,
 };
}

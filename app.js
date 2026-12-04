import * as THREE from './assets/three.module.js';
import {createBinding} from './book-binding.js?v=1';
import {transitionPose,advanceTransition,dragDestination,commitDrag} from './chapter-motion.js?v=1';
import {refineLighting,createRoseDisplay,decorateSpread} from './scene-detail.js?v=5';
import {createAliceSpread} from './alice-scene.js?v=1';
import {createPeonySpread} from './peony-scene.js?v=3';
import {createFallenSpread} from './fallen-scene.js?v=4';
import {createOpheliaSpread,opheliaFlowers} from './ophelia-scene.js?v=2';
import {createDaffodilSpread} from './daffodil-scene.js?v=2';

const $=s=>document.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const chapters=[
 {id:'contents',title:'Contents',work:'Contents',byline:'Six literary encounters<br>Six chapters on view',aria:'An open book displaying the chapter contents'},
 {id:'prince',entry:'rose',title:'The rose',work:'The Little Prince',byline:'The Little Prince<br>Antoine de Saint-Exupéry<br>1943',aria:'The Little Prince chapter, with a single rose under glass and paper decorations',image:'assets/prince-watering.jpg'},
 {id:'alice',entry:'painted',title:'Painted roses',work:'Alice in Wonderland',byline:'Alice’s Adventures in Wonderland<br>Lewis Carroll · 1865<br>The Queen’s garden',aria:'The Queen’s paper garden, with three playing-card gardeners, five white roses and red paint',image:'assets/painted-rose.png'},
 {id:'peony',entry:'peony',title:'The peony',work:'The Peony Pavilion',byline:'The Peony Pavilion · 牡丹亭<br>Tang Xianzu · 1598<br>Scene 10 · The Interrupted Dream',aria:'A paper Chinese garden with a moon gate, Du Liniang, a layered pink peony and a folding pavilion',image:'assets/the-peony.png'},
 {id:'fallen',entry:'fallen',title:'Fallen flowers',work:'Dream of the Red Chamber',byline:'Dream of the Red Chamber · 红楼梦<br>Cao Xueqin · 18th century<br>Chapters 23 &amp; 27',aria:'Lin Daiyu beneath peach branches, with a folded moon-gate garden wall, a Taihu rock, folded bamboo, stepping stones, scattered petals, a stream and a flower grave',image:'assets/fallen-blossom-print.jpg'},
 {id:'ophelia',entry:'ophelia',title:'Ophelia’s flowers',work:'Hamlet',byline:'Hamlet<br>William Shakespeare · c. 1600<br>Act 4, scene 5',aria:'Ophelia framed by curved paper foliage beside a gathering of six flowering plants and an empty card for the withered violets',image:'assets/ophelia-waterhouse-1894.jpg'},
 {id:'daffodils',entry:'daffodils',title:'The daffodils',work:'Daffodils',byline:'I Wandered Lonely as a Cloud<br>William Wordsworth<br>1807 · revised 1815',aria:'A layered paper lake and distant hills beside a woodland tree, layered Redouté botanical paper daffodils, and a folding poetry leaf',image:'assets/wandered.jpg'},
];
const hashPage=()=>Math.max(0,chapters.findIndex(c=>c.id===location.hash.slice(1)));
let page=window.archiveIntro?.active?0:hashPage(),transition=null,chapterDragging=false;
let openTarget=window.archiveIntro?.active?0:1,openness=openTarget,domeTarget=0,domeLift=0,aliceAPI=null,peonyAPI=null,fallenAPI=null,opheliaAPI=null,daffodilAPI=null;
function focusContents(){
 const id=chapters[page]?.id||'prince';
 const selector=matchMedia('(max-width:650px)').matches?'data-open-chapter':'data-chapter';
 (document.querySelector(`button[${selector}="${id}"]`)||document.querySelector(`button[${selector}="prince"]`))?.focus({preventScroll:true});
}
function updateChapterUI(){
 const chapter=chapters[page],busy=!!transition,hasChapter=page>0;
 $('#exhibition').dataset.bookPage=hasChapter?'chapter':'contents';
 $('#exhibition').dataset.chapter=chapter.id;
 $('#stage-label').textContent=hasChapter?'On view':'The book';
 $('#stage-title').textContent=chapter.title;$('#stage-byline').innerHTML=chapter.byline;
 $('#stage-guide').textContent=page===0?'Select an entry to open its chapter':page===chapters.length-1?'Drag right for the previous chapter':'Drag left or right to turn the page';
 $('#page-position').textContent=chapter.work;
 $('#scene').setAttribute('aria-label',chapter.aria);
 $('#book-status').textContent=hasChapter?`${chapter.work} is open. The bookmark returns to contents.`:'Contents. Choose The Little Prince, Alice’s Adventures in Wonderland, The Peony Pavilion, Dream of the Red Chamber, Hamlet, or I Wandered Lonely as a Cloud.';
 $('#previous-page').disabled=busy||page===0;$('#next-page').disabled=busy||page===chapters.length-1;
 $('#reading').hidden=busy||!hasChapter;$('#dome').hidden=page!==1;
 $('#alice-controls').hidden=busy||page!==2;
 $('#peony-controls').hidden=busy||page!==3;
 $('#fallen-controls').hidden=busy||page!==4;
 $('#ophelia-controls').hidden=busy||page!==5;
 $('#daffodil-controls').hidden=busy||page!==6;
 $('#focus-rose').hidden=busy||!hasChapter;
 $('#rose-hotspot').href='archive.html#'+(chapter.entry||'rose');
 const readingLabel='Read '+chapter.title.toLowerCase();
 $('#rose-hotspot').setAttribute('aria-label',readingLabel+' in the Index');
 $('#rose-hotspot .hotspot-label').textContent=readingLabel;
 const fallback=$('#fallback');fallback.querySelector('img').src=chapter.image||chapters[1].image;
 fallback.querySelector('img').alt=page===6?'A literary quote print of Wordsworth’s poem beside yellow daffodils':page===5?'John William Waterhouse’s 1894 painting of Ophelia arranging flowers in her hair':page===4?'Dai Dunbang’s painting of Lin Daiyu among fallen flowers':page===3?'Contemporary illustration of The Peony Pavilion by YUGAWEI yu':page===2?'John Tenniel’s illustration of the gardeners painting roses':'Original illustration of the Little Prince watering his rose';
 fallback.querySelector('a').href='archive.html#'+(chapter.entry||'rose');fallback.querySelector('a').textContent=readingLabel+' entry';
 if(!$('#exhibition').classList.contains('has-3d')){
  $('#book-contents').hidden=hasChapter;$('#contents-bookmark').hidden=!hasChapter;
 }
}
function updatePaintUI(){
 const count=aliceAPI?.count()||0,total=aliceAPI?.total||5;
 $('#paint-rose').textContent=count===total?'All roses painted':'Paint a rose';
 $('#paint-rose').disabled=count===total||!!transition;
 $('#reset-paint').disabled=count===0||!!transition;
 $('#paint-status').textContent=`${count} / ${total} roses painted`;
}
function paintRose(){if(page===2&&!transition&&aliceAPI?.paint())updatePaintUI();}
function updateDreamUI(){
 const dream=peonyAPI?.isDream()||false;
 $('#enter-dream').textContent=dream?'Return to the garden':'Enter the dream';
 $('#enter-dream').setAttribute('aria-pressed',String(dream));
 $('#dream-status').textContent=dream?'A pavilion held in a flower.':'A garden, waiting to be imagined.';
 $('#exhibition').dataset.dream=String(dream);
}
function updateFallenUI(){
 const gathered=fallenAPI?.isGathered()||false;
 $('#gather-petals').textContent=gathered?'Let the petals scatter':'Gather the fallen petals';
 $('#gather-petals').setAttribute('aria-pressed',String(gathered));
 $('#fallen-status').textContent=gathered?'A quiet place for the fallen flowers.':'A last act of care.';
 $('#exhibition').dataset.petalsGathered=String(gathered);
}
function updateOpheliaUI(){
 const index=opheliaAPI?.selected()??0,flower=opheliaFlowers[index];
 $('#ophelia-flower').textContent=flower.name+' · '+flower.reading;
 $('#ophelia-status').textContent=flower.note;
 $('#ophelia-count').textContent=(index+1)+' / '+opheliaFlowers.length;
 $('#exhibition').dataset.opheliaFlower=String(index);
}
function updateDaffodilUI(){
 const memory=daffodilAPI?.isMemory()||false;
 $('#recall-flowers').textContent=memory?'Return to the lakeshore':'Recall the flowers';
 $('#recall-flowers').setAttribute('aria-pressed',String(memory));
 $('#daffodil-status').textContent=memory?'“And then my heart with pleasure fills, / And dances with the Daffodils.”':'A lakeshore becomes a lasting memory.';
 $('#exhibition').dataset.daffodilMemory=String(memory);
}
function syncControls(){
 $('#fold').textContent=openTarget?'Close book':'Open book';$('#fold').setAttribute('aria-pressed',String(!openTarget));
 $('#dome').textContent=domeTarget?'Lower the glass':'Lift the glass';$('#dome').setAttribute('aria-pressed',String(!!domeTarget));
}
function beginTransition(to){
 transition={from:page,to,progress:0,target:1};domeTarget=0;openTarget=1;
 $('#book-contents').inert=true;updateChapterUI();syncControls();
 window.dispatchEvent(new CustomEvent('archive:book-page',{detail:to}));
}
function finishTransition(destination,focus=true){
 page=destination;transition=null;chapterDragging=false;
 history.replaceState(null,'',location.pathname+location.search+(page?'#'+chapters[page].id:''));
 updateChapterUI();updatePaintUI();updateDreamUI();updateFallenUI();updateOpheliaUI();updateDaffodilUI();
 if(focus)requestAnimationFrame(()=>page?$('#contents-bookmark').focus({preventScroll:true}):focusContents());
}
function turnChapter(target){
 if(transition||chapterDragging)return;
 target=Math.max(0,Math.min(chapters.length-1,target));
 if(target===page){openTarget=1;syncControls();return;}
 if(!$('#exhibition').classList.contains('has-3d')){finishTransition(target);return;}
 beginTransition(target);
}
for(const button of document.querySelectorAll('[data-chapter],[data-open-chapter]')){
 const id=button.dataset.chapter||button.dataset.openChapter;
 button.addEventListener('click',()=>turnChapter(chapters.findIndex(c=>c.id===id)));
}
const tocEntries=[...document.querySelectorAll('.toc-entry:not(:disabled)')];
let hoveredEntry=null;
function refreshContentsHighlight(){
 const focused=tocEntries.find(entry=>entry.matches(':focus-visible'));
 const id=hoveredEntry||focused?.dataset.entry;
 if(id)$('#book-contents').dataset.activeEntry=id;
 else delete $('#book-contents').dataset.activeEntry;
 for(const entry of tocEntries)entry.classList.toggle('is-active',entry.dataset.entry===id);
}
for(const entry of tocEntries){
 entry.addEventListener('pointerenter',event=>{if(event.pointerType==='touch')return;hoveredEntry=entry.dataset.entry;refreshContentsHighlight();});
 entry.addEventListener('pointerleave',()=>{hoveredEntry=null;refreshContentsHighlight();});
 entry.addEventListener('focus',refreshContentsHighlight);
 entry.addEventListener('keydown',()=>{hoveredEntry=null;requestAnimationFrame(refreshContentsHighlight);});
 entry.addEventListener('blur',()=>requestAnimationFrame(refreshContentsHighlight));
}
$('#contents-bookmark').addEventListener('click',()=>turnChapter(0));
$('#open-contents').addEventListener('click',()=>{openTarget=1;syncControls();});
$('#previous-page').addEventListener('click',()=>turnChapter(page-1));
$('#next-page').addEventListener('click',()=>turnChapter(page+1));
$('#paint-rose').addEventListener('click',paintRose);
$('#reset-paint').addEventListener('click',()=>{aliceAPI?.reset();updatePaintUI();});
$('#enter-dream').addEventListener('click',()=>{if(page===3&&!transition&&peonyAPI){peonyAPI.toggle();updateDreamUI();}});
$('#gather-petals').addEventListener('click',()=>{if(page===4&&!transition&&fallenAPI){fallenAPI.toggle();updateFallenUI();}});
$('#recall-flowers').addEventListener('click',()=>{if(page===6&&!transition&&daffodilAPI){daffodilAPI.toggle();updateDaffodilUI();}});
$('#next-flower').addEventListener('click',()=>{if(page===5&&!transition&&opheliaAPI){opheliaAPI.next();updateOpheliaUI();}});
$('#dome').addEventListener('click',()=>{openTarget=1;domeTarget=1-domeTarget;syncControls();});
$('#fold').addEventListener('click',()=>{openTarget=1-openTarget;syncControls();});
$('#exhibition').addEventListener('keydown',event=>{
 if(event.target.closest('a,button'))return;
 if(event.key==='ArrowLeft'){event.preventDefault();turnChapter(page-1);}
 if(event.key==='ArrowRight'){event.preventDefault();turnChapter(page+1);}
});
window.addEventListener('archive:open-prince',()=>turnChapter(1));
window.addEventListener('hashchange',()=>{if(!location.hash||chapters.some(c=>'#'+c.id===location.hash))turnChapter(hashPage());});
window.addEventListener('archive:show-index',()=>location.assign('archive.html#'+chapters[page].entry));
updateChapterUI();syncControls();
try {initScene();}catch(error){
 console.warn('3D view unavailable; using illustrated view.',error);$('#fallback').hidden=false;
 $('#exhibition').classList.remove('has-3d');document.body.classList.add('no-webgl');updateChapterUI();
 ['scene','illustration','rose'].forEach(key=>window.archiveIntro?.ready(key));
}

function initScene(){
 const container=$('#scene');
 const scene=new THREE.Scene();
 const camera=new THREE.PerspectiveCamera(33,1,.1,100);
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.setClearColor(0x000000,0);container.appendChild(renderer.domElement);$('#fallback').hidden=true;document.body.classList.remove('no-webgl');$('#exhibition').classList.add('has-3d');$('#book-contents').hidden=false;refineLighting(renderer,scene);
 const hemi=new THREE.HemisphereLight(0xfff6e8,0x557061,.85);scene.add(hemi);
 const key=new THREE.DirectionalLight(0xfff5e5,2.2);key.position.set(-4,9,7);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-9;key.shadow.camera.right=9;key.shadow.camera.top=8;key.shadow.camera.bottom=-8;key.shadow.normalBias=.012;key.shadow.radius=3;key.shadow.bias=-.00015;scene.add(key);
 const fill=new THREE.DirectionalLight(0xbacfd0,.6);fill.position.set(6,4,-3);scene.add(fill);
 const book=new THREE.Group();book.rotation.y=-.07;scene.add(book);
 const paper=new THREE.MeshStandardMaterial({color:0xeee5d2,roughness:1,side:THREE.DoubleSide});
 const right=new THREE.Group(),left=new THREE.Group(),leftHinge=new THREE.Group();
 // Raise the hinge above the paper so the two page blocks close without intersecting.
 leftHinge.position.y=.12;left.position.y=-.12;leftHinge.add(left);book.add(right,leftHinge);
 const binding=createBinding(book,left,right,paper);
 // Fine ink on the actual book pages, including the illustrated cover.
 function canvasTexture(draw,w=1024,h=1024){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
 const coverTexture=canvasTexture((c,w,h)=>{c.fillStyle='#617a67';c.fillRect(0,0,w,h);c.strokeStyle='#d2c79c';c.lineWidth=2;c.strokeRect(65,65,w-130,h-130);c.strokeRect(79,79,w-158,h-158);c.textAlign='center';c.fillStyle='#e9dfbd';c.font='22px Georgia';c.fillText('AN ARCHIVE IN BLOOM',w/2,200);c.font='82px Georgia';c.fillText('Literary',w/2,345);c.fillText('Plants',w/2,435);c.font='italic 32px Georgia';c.fillText('A garden between the lines',w/2,780);c.strokeStyle='#d7cba5';c.lineWidth=4;c.beginPath();c.moveTo(510,690);c.bezierCurveTo(510,620,480,590,515,515);c.stroke();for(let i=0;i<7;i++){c.beginPath();c.ellipse(512+Math.cos(i)*20,518+Math.sin(i)*19,29,19,i,0,Math.PI*2);c.stroke();}c.beginPath();c.ellipse(486,615,35,12,-.7,0,Math.PI*2);c.stroke();c.beginPath();c.ellipse(538,650,35,12,.7,0,Math.PI*2);c.stroke();});
 const coverFace=new THREE.Mesh(new THREE.PlaneGeometry(4.60,5.62),new THREE.MeshStandardMaterial({map:coverTexture,bumpMap:binding.cloth.bumpMap,bumpScale:.018,side:THREE.DoubleSide,roughness:.94,envMapIntensity:.18}));coverFace.rotation.x=Math.PI/2;coverFace.rotation.z=Math.PI;coverFace.position.set(-2.31,-.245,0);binding.frontBoard.add(coverFace);
 const chapterInk=[];
 const inkMaps=chapters.map((chapter,index)=>[-1,1].map(sign=>canvasTexture((c,w,h)=>{
  if(!index)return;
  c.fillStyle=index===2?'#586b50':'#7e886b';c.font='22px Georgia';c.textAlign='center';
  const titles=[null,['THE LITTLE PRINCE','A ROSE, MADE SINGULAR'],['THE QUEEN’S GARDEN','THE WRONG COLOUR'],['THE PEONY PAVILION','A GARDEN BECOMES A DREAM'],['DREAM OF THE RED CHAMBER','A PLACE FOR FALLEN FLOWERS'],['HAMLET','A LANGUAGE OF FLOWERS'],['BESIDE THE LAKE','A HOST OF GOLDEN DAFFODILS']];
  c.fillText(titles[index][sign<0?0:1],w/2,90);
  c.strokeStyle='#b8b99c';c.lineWidth=1;c.beginPath();c.moveTo(140,117);c.lineTo(884,117);c.stroke();
  const captions=[null,['A world small enough to care for.',''],['A garden under orders.','White petals. Red paint.'],['A beauty seen for the first time.','What can a flower make imaginable?'],['The last days of spring.','Care after the bloom.'],['Pray you, love, remember.','Some meanings are spoken. Others remain open.'],['A place once seen.','A joy remembered.']];
  c.font='italic 21px Georgia';c.fillText(captions[index][sign<0?0:1],w/2,865);
  c.font='19px Georgia';c.fillText('—  '+String(index*2+(sign<0?-1:0)).padStart(2,'0')+'  —',w/2,930);
 })));
 for(const [group,sign]of [[left,-1],[right,1]]){
  const ink=new THREE.Mesh(new THREE.PlaneGeometry(4.4,5.4),new THREE.MeshBasicMaterial({map:inkMaps[1][sign<0?0:1],transparent:true,depthWrite:false}));
  ink.rotation.x=-Math.PI/2;ink.position.set(sign*2.31,.095,0);group.add(ink);chapterInk.push(ink);
 }
 // A real leaf turns around the spine before the existing chapter rises.
 const turningLeaf=new THREE.Group();turningLeaf.position.y=.10;book.add(turningLeaf);
 const leafGeometry=new THREE.PlaneGeometry(4.58,5.57,32,2);
 leafGeometry.rotateX(-Math.PI/2);leafGeometry.translate(2.3,0,0);
 const leafRest=leafGeometry.attributes.position.array.slice();
 const leafPaper=new THREE.Mesh(leafGeometry,paper);leafPaper.castShadow=true;leafPaper.receiveShadow=true;turningLeaf.add(leafPaper);
 turningLeaf.visible=false;
 // Pop-up panels pivot at their paper folds.
 const lp=new THREE.Group(),rp=new THREE.Group();lp.position.set(-2.45,.09,.1);rp.position.set(2.03,.09,-.12);left.add(lp);right.add(rp);
 const planetMat=new THREE.MeshStandardMaterial({color:0xc0bf9d,flatShading:false,roughness:1,envMapIntensity:.2});
 const planet=new THREE.Mesh(new THREE.SphereGeometry(1.45,48,24,0,Math.PI*2,0,Math.PI/2),planetMat);planet.scale.set(1,.45,.78);planet.castShadow=true;planet.receiveShadow=true;lp.add(planet);
 const loader=new THREE.TextureLoader();const princeTexture=loader.load('./assets/prince-cutout.png',()=>window.archiveIntro?.ready('illustration'),undefined,()=>window.archiveIntro?.ready('illustration'));princeTexture.colorSpace=THREE.SRGBColorSpace;
 const prince=new THREE.Mesh(new THREE.PlaneGeometry(2.1,2.8),new THREE.MeshStandardMaterial({map:princeTexture,transparent:true,alphaTest:.12,side:THREE.DoubleSide,roughness:1,envMapIntensity:.1}));prince.position.set(.16,1.79,.18);prince.rotation.y=.07;prince.castShadow=true;lp.add(prince);
 // Folded supports remain visible when viewed from the side.
 function support(parent,x,y,z,w=.6,h=.7){const shape=new THREE.Shape();shape.moveTo(0,0);shape.lineTo(w,0);shape.lineTo(0,h);shape.closePath();const m=new THREE.Mesh(new THREE.ShapeGeometry(shape),new THREE.MeshStandardMaterial({color:0xe3d8ba,side:THREE.DoubleSide,roughness:1}));m.rotation.y=Math.PI/2;m.position.set(x,y,z);parent.add(m);m.castShadow=true;}
 support(lp,.1,.25,-.35,.9,1.4);
 const display=createRoseDisplay(rp);const {mainRose,dome,glass}=display;
 const {bookmark}=decorateSpread(lp,rp,left,right,paper);
 display.ready.then(()=>window.archiveIntro?.ready('rose'));
 // Paper constellations are suspended above the tiny planet.
 function star(size){const sh=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?size*.40:size;const x=Math.cos(a)*r,y=Math.sin(a)*r;i?sh.lineTo(x,y):sh.moveTo(x,y);}sh.closePath();return new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshStandardMaterial({color:0xcfb876,roughness:1,side:THREE.DoubleSide}));}
 const stars=[];for(const [x,y,z,s]of [[-1.05,2.75,-.9,.12],[.50,3.65,-.55,.16],[1.25,2.78,-.65,.11],[-.5,3.37,-.75,.07]]){const st=star(s);st.position.set(x,y,z);lp.add(st);stars.push(st);const wire=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x,.4,z),new THREE.Vector3(x,y,z)]),new THREE.LineBasicMaterial({color:0xb8b79a,transparent:true,opacity:.24}));lp.add(wire);}
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(35,25),new THREE.ShadowMaterial({opacity:.16}));ground.rotation.x=-Math.PI/2;ground.position.y=-.29;ground.receiveShadow=true;scene.add(ground);
 const alice=createAliceSpread(left,right);aliceAPI=alice;updatePaintUI();
 const peony=createPeonySpread(left,right);peonyAPI=peony;updateDreamUI();
 const fallen=createFallenSpread(left,right);fallenAPI=fallen;updateFallenUI();
 const ophelia=createOpheliaSpread(left,right);opheliaAPI=ophelia;updateOpheliaUI();
 const daffodils=createDaffodilSpread(left,right);daffodilAPI=daffodils;updateDaffodilUI();
 let closeTarget=0,closeView=0;const fullCamera=new THREE.Vector3(),lookAt=new THREE.Vector3(),contentsCamera=new THREE.Vector3(),contentsLook=new THREE.Vector3(),closedCamera=new THREE.Vector3();
 $('#focus-rose').addEventListener('click',()=>{closeTarget=1-closeTarget;openTarget=1;syncControls();$('#focus-rose').textContent=closeTarget?'Whole book':'Look closer';$('#focus-rose').setAttribute('aria-pressed',String(!!closeTarget));});
 let yawTarget=-.07,yaw=-.07,tiltTarget=0,tilt=0;
 const stage=$('#exhibition');let openingTime=null,gesture=null,suppressClickUntil=0;
 function resetView(){closeTarget=0;yawTarget=-.07;tiltTarget=0;$('#focus-rose').textContent='Look closer';$('#focus-rose').setAttribute('aria-pressed','false');}
 function prepareOpening(){
  openingTime=null;openTarget=openness=0;page=0;transition=null;chapterDragging=false;
  domeTarget=domeLift=0;closeView=0;yaw=-.07;tilt=0;gesture=null;resetView();
  history.replaceState(null,'',location.pathname+location.search);updateChapterUI();syncControls();
 }
 window.addEventListener('archive:opening-start',prepareOpening);
 window.addEventListener('archive:opening-play',event=>{
  openTarget=1;
  if(event.detail?.immediate||reduced){openness=1;openingTime=null;window.dispatchEvent(new Event('archive:opening-complete'));}
  else openingTime=0;syncControls();
 });
 window.addEventListener('archive:book-page',resetView);
 stage.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||transition||!openTarget||window.archiveIntro?.active)return;
  if(e.target.closest('a,button')&&!e.target.closest('.chapter-list'))return;
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastTime:e.timeStamp,velocity:0,active:false};
 });
 stage.addEventListener('pointermove',e=>{
  if(!gesture||gesture.id!==e.pointerId)return;
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
  if(!gesture.active){
   if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){gesture=null;return;}
   if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy))return;
   const to=dragDestination(page,dx,chapters.length-1);if(to===page){gesture=null;return;}
   gesture.active=true;gesture.direction=Math.sign(to-page);beginTransition(to);chapterDragging=true;
   stage.setPointerCapture(e.pointerId);stage.classList.add('is-turning');
  }
  e.preventDefault();const elapsed=e.timeStamp-gesture.lastTime;
  if(elapsed>0)gesture.velocity=(e.clientX-gesture.lastX)/elapsed;
  gesture.lastX=e.clientX;gesture.lastTime=e.timeStamp;
  transition.target=THREE.MathUtils.clamp(-dx*gesture.direction/Math.min(520,Math.max(220,container.clientWidth*.48)),0,1);
 });
 function finishGesture(e,cancelled=false){
  if(!gesture||e.pointerId!==gesture.id)return;
  const g=gesture;gesture=null;if(!g.active)return;
  chapterDragging=false;stage.classList.remove('is-turning');suppressClickUntil=performance.now()+350;
  const velocity=e.timeStamp-g.lastTime<100?g.velocity:0;
  const committed=commitDrag(transition.target,-(e.clientX-g.x)*g.direction,-velocity*g.direction,cancelled);
  transition.target=committed?1:0;
  if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);
 }
 stage.addEventListener('pointerup',e=>finishGesture(e));stage.addEventListener('pointercancel',e=>finishGesture(e,true));
 stage.addEventListener('lostpointercapture',e=>finishGesture(e,true));
 window.addEventListener('blur',()=>{if(gesture)finishGesture({pointerId:gesture.id,clientX:gesture.lastX,timeStamp:performance.now()},true);});
 stage.addEventListener('click',e=>{if(performance.now()<suppressClickUntil){e.preventDefault();e.stopImmediatePropagation();}},true);
 const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
 renderer.domElement.addEventListener('click',e=>{
  if(!openTarget||!page||transition||chapterDragging)return;
  const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);
  const hits=raycaster.intersectObjects(page===6?[...daffodils.hitTargets,bookmark]:page===5?[...ophelia.hitTargets,bookmark]:page===4?[...fallen.hitTargets,bookmark]:page===3?[...peony.hitTargets,bookmark]:page===2?[...alice.hitTargets,bookmark]:[glass,mainRose,prince,bookmark],true);
  if(!hits.length)return;
  if(hits[0].object===bookmark)turnChapter(0);
  else if(page===6){if(daffodils.activateHit(hits[0].object))updateDaffodilUI();}
  else if(page===5){if(ophelia.activateHit(hits[0].object))updateOpheliaUI();}
  else if(page===4){if(fallen.activateHit(hits[0].object))updateFallenUI();}
  else if(page===3){if(peony.activateHit(hits[0].object))updateDreamUI();}
  else if(page===2){if(alice.paintHit(hits[0].object))updatePaintUI();}
  else if(hits[0].object===glass){domeTarget=1-domeTarget;syncControls();}
  else window.dispatchEvent(new Event('archive:show-index'));
 });
 $('#reset').addEventListener('click',()=>{resetView();openTarget=1;syncControls();});
 function resize(){
  const w=container.clientWidth,h=container.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;
  const distance=w<650?Math.max(18.8,10*h/(w*.592)):w<900?15.4:12.6;fullCamera.set(0,distance*.52,distance);
  const tocDistance=w<650?Math.max(13.7,5.6*h/(w*.592)):w<1000?13.5:11.7;
  contentsCamera.set(w<650?2.2:0,tocDistance*(w<650?.94:.88),tocDistance*(w<650?.32:.46));contentsLook.set(w<650?2.2:0,0,0);
  const closedDistance=w<650?Math.max(14.2,6.5*h/(w*.592)):13.4;closedCamera.set(0,closedDistance*.79,closedDistance*.61);camera.updateProjectionMatrix();
 }
 new ResizeObserver(resize).observe(container);resize();
 let last=performance.now(),firstFrame=true,lastSurface=-1;
 const anchor=new THREE.Vector3(),pagePoint=new THREE.Vector3(),contents=$('#book-contents');
 function projectPage(element,parent,sign){
  const points=[[-2.2,-2.7],[2.2,-2.7],[2.2,2.7],[-2.2,2.7]].map(([x,z])=>{
   pagePoint.set(sign*2.31+x,.105,z);parent.localToWorld(pagePoint);pagePoint.project(camera);
   return {x:(pagePoint.x*.5+.5)*container.clientWidth,y:(-.5*pagePoint.y+.5)*container.clientHeight};
  });
  const [p0,p1,p2,p3]=points,dx1=p1.x-p2.x,dx2=p3.x-p2.x,dx3=p0.x-p1.x+p2.x-p3.x,dy1=p1.y-p2.y,dy2=p3.y-p2.y,dy3=p0.y-p1.y+p2.y-p3.y;
  const denominator=dx1*dy2-dx2*dy1;
  if(Math.abs(denominator)<.01)return;
  const g=(dx3*dy2-dx2*dy3)/denominator,h=(dx1*dy3-dx3*dy1)/denominator;
  const a=p1.x-p0.x+g*p1.x,b=p3.x-p0.x+h*p3.x,d=p1.y-p0.y+g*p1.y,e=p3.y-p0.y+h*p3.y;
  element.style.transform=`matrix3d(${a/440},${d/440},0,${g/440},${b/540},${e/540},0,${h/540},0,0,1,0,${p0.x},${p0.y},0,1)`;
 }
 function animate(now){
  requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.05);last=now;const a=reduced?1:1-Math.exp(-dt*5);
  if(transition){
   transition.progress=advanceTransition(transition.progress,transition.target,dt,reduced);
   if(!chapterDragging&&transition.progress===transition.target)finishTransition(transition.target?transition.to:transition.from);
  }
  const busy=!!transition;
  const pose=transition?transitionPose(transition.progress,transition.from,transition.to):{fromPopup:page?1:0,toPopup:0,leaf:0,leafAngle:0,camera:page?1:0,surface:page};
  const phase=!busy?(page?'chapter':'contents'):pose.fromPopup>0?'folding':pose.toPopup>0?'unfolding':pose.leaf>0&&pose.leaf<1?'turning':'settling';
  if(stage.dataset.pagePhase!==phase){
   stage.dataset.pagePhase=phase;updateChapterUI();
   if(busy){$('#stage-label').textContent='The book';$('#stage-title').textContent=phase==='folding'?'Folding the scene':phase==='unfolding'?'Opening the scene':'Turning the page';$('#page-position').textContent='Turning…';$('#stage-guide').textContent=chapterDragging?'Release to complete or return':'Letting the page settle';}
  }
  for(const id of ['fold','reset','focus-rose','dome','enter-dream','gather-petals','next-flower','recall-flowers'])$('#'+id).disabled=busy;
  $('#previous-page').disabled=busy||page===0;$('#next-page').disabled=busy||page===chapters.length-1;
  if(openingTime!==null){
   openingTime=Math.min(1,openingTime+dt/3.2);const t=openingTime;openness=t*t*t*(t*(t*6-15)+10);
   if(t===1){openingTime=null;openness=1;window.dispatchEvent(new Event('archive:opening-complete'));}
  }else{openness+=(openTarget-openness)*a;if(Math.abs(openness-openTarget)<.0001)openness=openTarget;}
  if(!window.archiveIntro?.active&&!openTarget&&document.documentElement.dataset.introPhase==='waiting'){openTarget=1;syncControls();}
  domeLift+=(domeTarget-domeLift)*a;yaw+=(yawTarget-yaw)*a;tilt+=(tiltTarget-tilt)*a;
  closeView+=((openTarget&&page&&!busy?closeTarget:0)-closeView)*a;container.parentElement.classList.toggle('detail-view',closeView>.5);
  const pageOpen=THREE.MathUtils.clamp(openness/.90,0,1),coverPopup=THREE.MathUtils.smoothstep(openness,.92,1);
  const framing=THREE.MathUtils.smoothstep(openness,0,1),openingArc=Math.sin(pageOpen*Math.PI);
  const detailCamera=page===6?new THREE.Vector3(0,5.8,11.3):page===5?new THREE.Vector3(.1,5.7,10.8):page===4?new THREE.Vector3(0,5.7,10.5):page===3?new THREE.Vector3(1.8,6.2,10.4):page===2?new THREE.Vector3(1.5,5.3,9.8):new THREE.Vector3(3.15,4.55+domeLift*.5,7+domeLift*1.2);
  const detailLook=page===6?new THREE.Vector3(0,1.25,.1):page===5?new THREE.Vector3(.1,1.25,.1):page===4?new THREE.Vector3(0,1.25,.1):page===3?new THREE.Vector3(1.0,1.65,0):page===2?new THREE.Vector3(.7,1.0,0):new THREE.Vector3(1.45,1.25+domeLift*.4,.25);
  camera.position.copy(closedCamera).lerp(contentsCamera,framing).lerp(fullCamera,pose.camera*framing).lerp(detailCamera,closeView);
  lookAt.copy(contentsLook).multiplyScalar(framing).lerp(new THREE.Vector3(0,.9,0),pose.camera*framing).lerp(detailLook,closeView);
  camera.position.multiplyScalar(1+openingArc*.50);lookAt.y+=openingArc*2;camera.lookAt(lookAt);
  leftHinge.rotation.z=-(1-pageOpen)*Math.PI;book.position.x=-2.3*(1-pageOpen);book.rotation.y=yaw-(1-pageOpen)*.10;book.rotation.x=tilt;binding.flex(pageOpen);
  let raised=0;
  for(const [id,l,r]of [[1,lp,rp],[2,alice.left,alice.right],[3,peony.left,peony.right],[4,fallen.left,fallen.right],[5,ophelia.left,ophelia.right],[6,daffodils.left,daffodils.right]]){
   const weight=coverPopup*(transition?((transition.from===id?pose.fromPopup:0)+(transition.to===id?pose.toPopup:0)):(page===id?1:0));
   l.scale.y=r.scale.y=.001+.999*weight;l.visible=r.visible=weight>.001;raised=Math.max(raised,weight);
  }
  if(lastSurface!==pose.surface){chapterInk.forEach((mesh,i)=>{mesh.material.map=inkMaps[pose.surface][i];mesh.material.needsUpdate=true;});lastSurface=pose.surface;}
  chapterInk.forEach(m=>m.visible=pose.surface>0);
  turningLeaf.visible=busy&&pose.leaf>0&&pose.leaf<1;turningLeaf.rotation.z=pose.leafAngle;
  const positions=leafGeometry.attributes.position,bow=Math.sin(pose.leaf*Math.PI)*.16;
  for(let i=0;i<positions.count;i++)positions.setY(i,leafRest[i*3+1]+Math.sin(leafRest[i*3]/4.6*Math.PI)*bow);
  positions.needsUpdate=true;leafGeometry.computeVertexNormals();
  dome.position.y=.235+domeLift*1.35;dome.position.x=-.22+domeLift*.65;dome.rotation.z=domeLift*-.13;
  // Contents never floats over the moving leaf. Exhibits are fully folded first.
  const showContents=pose.surface===0&&openness>.98&&!busy;
  contents.style.opacity=showContents?'1':'0';contents.style.visibility=showContents?'visible':'hidden';contents.inert=busy||!showContents;
  $('#contents-left').style.opacity='1';
  stage.dataset.coverProgress=pageOpen.toFixed(3);stage.dataset.turnProgress=(transition?.progress||0).toFixed(3);
  stage.dataset.leafProgress=pose.leaf.toFixed(3);stage.dataset.popupProgress=raised.toFixed(3);
  const showChapter=page>0&&!busy&&openness>.95;
  $('#rose-hotspot').hidden=!showChapter;$('#contents-bookmark').hidden=!showChapter;$('#open-contents').hidden=openness>.05;
  $('#reading').hidden=!showChapter;$('#alice-controls').hidden=!showChapter||page!==2;$('#peony-controls').hidden=!showChapter||page!==3;$('#fallen-controls').hidden=!showChapter||page!==4;$('#ophelia-controls').hidden=!showChapter||page!==5;$('#daffodil-controls').hidden=!showChapter||page!==6;$('#focus-rose').hidden=!showChapter;
  $('#rose-hotspot').style.opacity=showChapter?'1':'0';$('#rose-hotspot').style.pointerEvents=showChapter?'auto':'none';
  alice.update(dt,reduced,page===2&&!busy);
  peony.update(dt,reduced,page===3&&!busy);
  fallen.update(dt,reduced,page===4&&!busy);
  ophelia.update(dt,reduced,page===5&&!busy);
  daffodils.update(dt,reduced,page===6&&!busy);
  scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
  if(showContents){projectPage($('#contents-left'),left,-1);projectPage($('#contents-right'),right,1);}
  (page===6?daffodils.anchor:page===5?ophelia.anchor:page===4?fallen.anchor:page===3?peony.anchor:page===2?alice.anchor:mainRose).getWorldPosition(anchor);anchor.y+=page===6?1.08:page===5?1.12:page===4?.22:page===3?.65:page===2?1.25:1.35;anchor.x+=page>=2?1.1:.85;anchor.project(camera);
  const px=(anchor.x*.5+.5)*container.clientWidth,py=(-anchor.y*.5+.5)*container.clientHeight;
  $('#rose-hotspot').style.left=`${Math.max(10,Math.min(container.clientWidth-(innerWidth<=650?45:page>=2?220:135),px))}px`;$('#rose-hotspot').style.top=`${py}px`;
  anchor.set(3.85,.08,2.88);right.localToWorld(anchor);anchor.project(camera);
  $('#contents-bookmark').style.left=`${Math.min(container.clientWidth-30,Math.max(30,(anchor.x*.5+.5)*container.clientWidth))}px`;
  $('#contents-bookmark').style.top=`${Math.min(container.clientHeight-135,Math.max(35,(-anchor.y*.5+.5)*container.clientHeight))}px`;
  stars.forEach((st,i)=>st.rotation.z=reduced?0:Math.sin(now*.0004+i)*.1);
  renderer.render(scene,camera);if(firstFrame){firstFrame=false;window.archiveIntro?.ready('scene');}
 }
 requestAnimationFrame(animate);
}

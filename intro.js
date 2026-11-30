(() => {
 clearTimeout(window.archiveIntro?.failsafe);
 const root=document.documentElement,screen=document.getElementById('archive-intro');
 const skip=document.getElementById('intro-skip'),replay=document.getElementById('replay-intro');
 const message=document.getElementById('intro-status'),progress=document.getElementById('intro-progress');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const ready=window.archiveIntro?.pending||new Set(),required=['type','illustration','rose','scene'];
 const regions=[document.querySelector('.masthead'),document.querySelector('main'),document.querySelector('.skip-link'),document.querySelector('.site-footer')];
 let started=performance.now(),sceneSeen=ready.has('scene')?started:0,phase='waiting',timer,timeout,recovery,returnFocus;
 const controller=window.archiveIntro={active:root.classList.contains('intro-pending'),ready(name){ready.add(name);if(name==='scene')sceneSeen=performance.now();update();}};
 function update(){
  progress.style.setProperty('--load',String(required.filter(k=>ready.has(k)).length/required.length));
  if(!controller.active||phase!=='waiting'||!required.every(k=>ready.has(k)))return;
  clearTimeout(timer);timer=setTimeout(()=>play(false),reduced?0:Math.max(0,1000-(performance.now()-started),650-(performance.now()-sceneSeen)));
 }
 function unlock(){
  if(!controller.active)return;
  clearTimeout(timer);clearTimeout(timeout);clearTimeout(recovery);
  controller.active=false;phase='complete';screen.hidden=true;
  root.classList.remove('intro-pending','intro-opening');root.dataset.introPhase='complete';
  regions.forEach(el=>{if(el)el.inert=false;});
  if(!document.querySelector('#scene canvas')){document.getElementById('fallback').hidden=false;document.body.classList.add('no-webgl');}
  try{sessionStorage.setItem('lp-opening-v2','1');}catch{}
  if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
  else if(screen.contains(document.activeElement)){
   const heading=document.getElementById('site-title');heading.tabIndex=-1;heading.focus({preventScroll:true});
   heading.addEventListener('blur',()=>heading.removeAttribute('tabindex'),{once:true});
  }
  window.dispatchEvent(new Event('archive:entered'));
 }
 function play(immediate){
  if(!controller.active)return;
  clearTimeout(timer);clearTimeout(timeout);
  if(phase==='opening'&&!immediate)return;
  phase='opening';root.dataset.introPhase='opening';root.classList.add('intro-opening');message.textContent='Opening the collection.';
  window.dispatchEvent(new CustomEvent('archive:opening-play',{detail:{immediate:immediate||reduced}}));
  if(immediate||reduced||!document.querySelector('#scene canvas'))unlock();
  else recovery=setTimeout(()=>{window.dispatchEvent(new CustomEvent('archive:opening-play',{detail:{immediate:true}}));unlock();},5500);
 }
 function start(replaying=false){
  clearTimeout(timer);clearTimeout(timeout);clearTimeout(recovery);
  if(replaying){returnFocus=document.activeElement;window.scrollTo({top:0,behavior:'instant'});}
  started=performance.now();sceneSeen=ready.has('scene')?started:0;phase='waiting';controller.active=true;
  root.classList.add('intro-pending');root.classList.remove('intro-opening');root.dataset.introPhase='waiting';screen.hidden=false;
  regions.forEach(el=>{if(el)el.inert=true;});message.textContent='Gathering the pages.';
  window.dispatchEvent(new Event('archive:opening-start'));timeout=setTimeout(()=>play(false),6500);
  if(replaying)skip.focus({preventScroll:true});update();
 }
 skip.addEventListener('click',()=>play(true));
 document.addEventListener('keydown',event=>{
  if(!controller.active)return;
  if(event.key==='Escape'){event.preventDefault();play(true);}
  if(event.key==='Tab'){event.preventDefault();skip.focus({preventScroll:true});}
 });
 replay.addEventListener('click',()=>start(true));
 window.addEventListener('archive:opening-complete',unlock);
 window.addEventListener('pageshow',e=>{if(e.persisted&&controller.active)play(true);});
 window.addEventListener('pagehide',()=>{clearTimeout(timer);clearTimeout(timeout);clearTimeout(recovery);});
 if(controller.active)start();else screen.hidden=true;
 if(document.fonts?.load)document.fonts.load('16px Plex').then(()=>controller.ready('type'),()=>controller.ready('type'));else controller.ready('type');
})();

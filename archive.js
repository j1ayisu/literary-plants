import { panels } from './readings.js?v=10';
import { items } from './entries.js?v=5';
const cards=document.getElementById('archive-cards'),dialog=document.getElementById('reader'),content=document.getElementById('panel-content');
let opener=null,fromIndex=false;
const placeholder=item=>`<div class="image-placeholder" role="img" aria-label="Image placeholder for ${item.name}"><span aria-hidden="true">Image placeholder</span></div>`;
const art=item=>item.image?`<img class="archive-card-image" src="${item.image}" alt="${item.imageAlt}" loading="lazy">`:placeholder(item);
items.forEach(item=>{
 const card=document.createElement('article');card.className='archive-card';card.setAttribute('role','listitem');
 card.innerHTML=`<a class="archive-card-link" href="#${item.id}" aria-label="${item.name}: read story and insight"><div class="archive-card-art">${art(item)}<span class="card-open" aria-hidden="true">+</span></div><div class="archive-card-text"><span class="label">${item.theme}</span><h2>${item.name}</h2><p class="archive-card-work">${item.work}</p><p class="archive-card-copy">${item.copy}</p><span class="archive-card-status">${item.ready?'Pop-up chapter on view':'Archive entry · pop-up chapter to come'}</span></div></a>`;
 cards.append(card);
});
function entry(item){
 const index=items.indexOf(item),next=items[(index+1)%items.length],p=item.passage;
 const figure=`<figure class="entry-image">${item.image?`<img src="${item.image}" alt="${item.imageAlt}">`:placeholder(item)}<figcaption>${item.caption||'Image to be added.<br>Source artifact pending.'}</figcaption></figure>`;
 const passage=`<h3>Key passage</h3><figure class="key-passage"><blockquote>${p.text}</blockquote>${p.translation?`<p class="passage-translation">${p.translation}</p>`:''}<figcaption>${p.cite}</figcaption></figure>`;
 const links=`<div class="entry-links">${item.ready?'<a class="bracket" href="./#prince">Open in Display</a>':''}${item.url?`<a href="${item.url}" target="_blank" rel="noreferrer">${item.urlLabel||'Read the source'}</a>`:''}<a href="#analysis">Analysis & AI</a></div>`;
 return `<div class="entry-layout">${figure}<article class="entry-text"><div class="kicker">ARTIFACT ${String(index+1).padStart(2,'0')} · ${item.theme.toUpperCase()}</div><h2 id="panel-title">${item.name}</h2><p class="entry-names">${item.names}</p><p class="meta"><i>${item.work}</i><br>${item.author} · ${item.year}<br>${item.scene}</p><p class="entry-status">${item.ready?'Opening exhibit · Pop-up chapter on view in Display':'Archive entry · Pop-up chapter in preparation'}</p>${item.warning?`<p class="content-note">${item.warning}</p>`:''}<blockquote class="placard"><p>${item.placard}</p></blockquote><p class="lead">${item.question}</p>${passage}<h3>The scene</h3><p>${item.story}</p><div class="entry-insight"><h3>Why it belongs in the archive</h3><p>${item.insight}</p><p class="entry-question">${item.lens}</p></div><h3>About the image</h3><p>${item.imageNote}</p><h3>${item.analysisDone?'AI analysis':'Planned AI analysis'}</h3><p>${item.analysis} ${item.analysisDone?'<a href="#analysis">See the full results.</a>':'<span class="entry-planned">Not yet run.</span>'}</p><div class="tag-list entry-tags" aria-label="Tags">${item.tags.map(t=>`<span>${t}</span>`).join('')}</div><p class="citation">${item.source}</p>${links}</article></div><p class="entry-thread">${item.thread}</p><div class="entry-next"><a href="#" data-return-index>Back to all plants</a><a href="#${next.id}">Next reading: ${next.name}</a></div>`;
}
function syncReading(){
 const id=location.hash.slice(1),item=items.find(i=>i.id===id),panel={credits:'sources',analysis:'analysis',notes:'notes'}[id];
 if(!item&&!panel){if(dialog.open)dialog.close();return;}
 if(!dialog.open){opener=document.activeElement;dialog.showModal();document.documentElement.classList.add('dialog-open');}
 content.innerHTML=item?entry(item):panels[panel];
 content.querySelector('h2').id='panel-title';dialog.scrollTop=0;document.getElementById('dismiss').focus({preventScroll:true});
}
function closeReading(){
 if(fromIndex){fromIndex=false;history.back();}
 else {history.replaceState(null,'',location.pathname+location.search);dialog.close();}
}
document.addEventListener('click',event=>{
 const link=event.target.closest('a[href^="#"]');if(!link)return;
 if(link.hasAttribute('data-return-index')){event.preventDefault();closeReading();return;}
 if(!dialog.open&&link.hash){fromIndex=true;opener=link;}
 if(dialog.open&&link.hash){event.preventDefault();history.replaceState(null,'',link.hash);syncReading();}
});
document.getElementById('dismiss').addEventListener('click',closeReading);
dialog.addEventListener('cancel',event=>{event.preventDefault();closeReading();});
dialog.addEventListener('close',()=>{document.documentElement.classList.remove('dialog-open');opener?.focus({preventScroll:true});});
window.addEventListener('hashchange',syncReading);syncReading();

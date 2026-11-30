import { panels } from './readings.js?v=7';
const items=[
 {id:'rose',name:'The rose',work:'The Little Prince',author:'Antoine de Saint-Exupéry · 1943',theme:'Care & responsibility',ready:true,image:'assets/prince-watering.jpg',imageAlt:'Original illustration of the Little Prince watering his rose',caption:'Antoine de Saint-Exupéry<br>Original illustration, 1943',
  copy:'A flower made irreplaceable through the time and care given to her.',
  question:'How does a flower become irreplaceable?',
  story:'The prince waters a single rose, shelters her from the wind, and covers her with a glass globe. Later, a garden of roses unsettles his belief that his flower is unique. His encounter with the fox helps him reconsider the time he has given her.',
  insight:'The rose gathers a relationship into a visible form. Watering, protecting, listening, and remembering give the flower a history shared with the prince. Her value develops through these repeated actions. Read this way, care is a practice that creates responsibility.',
  lens:'Look at the verbs around the flower. What does each act of care ask of the person who performs it?',
  source:'Chapters VIII–IX and XX–XXI. Original illustration reproduced by Wolne Lektury; reproduction credited to Marta Rydz-Domańska.',url:'https://wolnelektury.pl/katalog/lektura/saint-exupery-maly-ksiaze.html'},
 {id:'painted',name:'Painted roses',work:'Alice’s Adventures in Wonderland',author:'Lewis Carroll',theme:'Power & obedience',image:'assets/painted-rose.png',imageAlt:'John Tenniel’s coloured illustration of three playing-card gardeners painting white roses red in the Queen’s garden',caption:'John Tenniel<br>The Queen’s garden: painting the roses red',
  copy:'A garden in which even the colour of a flower becomes a matter of authority.',
  question:'Who gets to decide how a garden should look?',
  story:'This entry follows the painted roses in Alice’s Adventures in Wonderland. The proposed exhibit pairs the rose motif with the archive’s question about power: what happens when living things must meet someone else’s expectations?',
  insight:'Painting a flower offers a useful image of enforced appearances. A garden can be read as a place where authority becomes visible through small acts of correction. This draft proposes looking at the work of changing the roses, the fear attached to it, and the difference between outward order and the experience of those maintaining it.',
  lens:'Follow who gives instructions, who carries them out, and what the flowers are expected to conceal.',
  source:'Proposed focus: the Queen’s garden (chapter VIII). Illustration by John Tenniel, in a later hand-coloured printing. A passage and edition-specific citation are still to be added.'},
 {id:'peony',name:'The peony',work:'The Peony Pavilion',author:'Tang Xianzu',theme:'Desire & youth',image:'assets/the-peony.png',imageAlt:'Contemporary illustration of a garden pavilion rising from a vast pink peony, with two figures inside, a pale moon, willow, rocks and lotus leaves',caption:'Illustration by YUGAWEI yu<br>Via Behance',
  copy:'A bloom at the meeting point of the garden, the imagination, and desire.',
  question:'What can a flower make imaginable?',
  story:'The peony is the starting motif for a future exhibit on The Peony Pavilion. The planned reading brings the garden into conversation with youth and desire, asking how a place filled with flowers can make an inner life visible.',
  insight:'A bloom offers a language for experiences that are still taking shape. This draft treats the garden as an environment that invites attention to beauty, possibility, and the passing of time. The next step is to test this reading against a chosen scene and translation, keeping the play’s language distinct from later symbolic associations with peonies.',
  lens:'Notice when a description of the garden begins to suggest an unspoken feeling.',
  source:'Curatorial proposal. The selected scene, translation, and primary-source artifact have yet to be documented.'},
 {id:'fallen',name:'Fallen flowers',work:'Dream of the Red Chamber',author:'Cao Xueqin',theme:'Grief & impermanence',image:'assets/fallen-blossom-print.jpg',imageAlt:'Ink-and-colour painting of Lin Daiyu bowing her head among fallen petals, a flower hoe and silk pouch in hand, beneath misty hills',caption:'Dai Dunbang, Lin Daiyu burying fallen flowers<br>Print via Daiist Style',
  copy:'Fallen blossoms draw attention to beauty, loss, and what we choose to preserve.',
  question:'What does it mean to care for something that has already fallen?',
  story:'This proposed exhibit uses fallen flowers as an entry into Dream of the Red Chamber. Its focus is the relationship between fragile beauty and acts of mourning: the attention given to what a garden can no longer keep in bloom.',
  insight:'Gathering fallen flowers can be read as an act of recognition. Something brief is treated as worthy of attention and remembrance. This draft asks how the flower’s changing condition gives form to an awareness of loss, and how a gesture toward a plant can also express concern for a human life.',
  lens:'Compare the language used for the flowers with the language used for the person attending to them.',
  warning:'Content note: grief and mortality.',source:'Curatorial proposal. A selected passage, translation, and source artifact are still in preparation.'},
 {id:'ophelia',name:'Ophelia’s flowers',work:'Hamlet',author:'William Shakespeare · Act 4, scene 5',theme:'Memory & grief',image:'assets/ophelia-flowers.jpg',imageAlt:'Hand-coloured botanical plate of rosemary, a pansy, columbines, fennel, rue, a daisy and withered violets, above Ophelia’s lines in gothic lettering',caption:'Jane Elizabeth Giraud, <i>The Flowers of Shakespeare</i>, 1846<br>Rosemary, pansy, columbine, violet',
  copy:'A handful of flowers becomes a language of remembrance and loss.',
  question:'What can flowers say when speech becomes difficult?',
  story:'In Act 4, scene 5, Ophelia names flowers and herbs while speaking to those around her. She connects rosemary with remembrance and pansies with thoughts. The flowers become part of a scene shaped by her father’s death.',
  insight:'The flowers give Ophelia’s speech a material vocabulary. Their names allow remembrance and grief to pass through objects that can be offered, held, or imagined. A careful reading should preserve the scene’s uncertainty: assigning one fixed meaning or recipient to every flower may make the exchange seem more settled than the text allows.',
  lens:'Separate meanings spoken by Ophelia from meanings supplied by later readers.',
  warning:'Content note: bereavement and psychological distress.',source:'Hamlet, Act 4, scene 5. Folger Shakespeare Library edition.',url:'https://www.folger.edu/explore/shakespeares-works/hamlet/read/4/5/'},
 {id:'daffodils',name:'The daffodils',work:'I Wandered Lonely as a Cloud',author:'William Wordsworth',theme:'Memory & joy',image:'assets/wandered.jpg',imageAlt:'Quote print with the opening stanza of I Wandered Lonely as a Cloud in hand-lettered capitals beside a bunch of yellow daffodils on textured parchment',caption:'“Golden Daffodils” literary quote print<br>Artist and source to be credited',
  copy:'A field of flowers returns as an image that can be visited in memory.',
  question:'How does a landscape continue to live in the mind?',
  story:'This entry proposes a reading of the daffodils in Wordsworth’s I Wandered Lonely as a Cloud. It follows the movement from an encounter with flowers to a later act of remembering them.',
  insight:'A remembered flower can become a resource for feeling. The proposed exhibit asks how the scene’s emotional value changes when it is revisited in thought. In an archive, the same question can guide the design: what do we retain from an encounter, and what does returning to it allow us to feel again?',
  lens:'Trace the change in time between seeing the flowers and remembering them.',source:'Curatorial draft. The poem’s chosen edition and a source artifact still need to be recorded.'}
];
const cards=document.getElementById('archive-cards'),dialog=document.getElementById('reader'),content=document.getElementById('panel-content');
let opener=null,fromIndex=false;
const placeholder=item=>`<div class="image-placeholder" role="img" aria-label="Image placeholder for ${item.name}"><span aria-hidden="true">Image placeholder</span></div>`;
const art=item=>item.image?`<img class="archive-card-image" src="${item.image}" alt="${item.imageAlt}" loading="lazy">`:placeholder(item);
items.forEach(item=>{
 const card=document.createElement('article');card.className='archive-card';card.setAttribute('role','listitem');
 card.innerHTML=`<a class="archive-card-link" href="#${item.id}" aria-label="${item.name}: read story and insight"><div class="archive-card-art">${art(item)}<span class="card-open" aria-hidden="true">+</span></div><div class="archive-card-text"><span class="label">${item.theme}</span><h2>${item.name}</h2><p class="archive-card-work">${item.work}</p><p class="archive-card-copy">${item.copy}</p><span class="archive-card-status">${item.ready?'Pop-up chapter on view':'Curatorial draft · 3D chapter to come'}</span></div></a>`;
 cards.append(card);
});
function entry(item){
 const next=items[(items.indexOf(item)+1)%items.length];
 return `<div class="entry-layout"><figure class="entry-image">${item.image?`<img src="${item.image}" alt="${item.imageAlt}">`:placeholder(item)}<figcaption>${item.caption||'Image to be added.<br>Source artifact pending.'}</figcaption></figure><article class="entry-text"><div class="kicker">${item.theme.toUpperCase()}</div><h2 id="panel-title">${item.name}</h2><p class="meta"><i>${item.work}</i><br>${item.author}</p><p class="entry-status">${item.ready?'Opening exhibit · Proposed curatorial reading':'Curatorial reading draft · 3D chapter in preparation'}</p>${item.warning?`<p class="content-note">${item.warning}</p>`:''}<p class="lead">${item.question}</p><h3>The story</h3><p>${item.story}</p><div class="entry-insight"><h3>A curatorial insight</h3><p>${item.insight}</p><p class="entry-question">${item.lens}</p></div><p class="citation">${item.source}${item.url?` <a href="${item.url}" target="_blank" rel="noreferrer">Read the source</a>.`:''}</p>${item.ready?'<div class="entry-links"><a class="bracket" href="./#prince">Open in Display</a><a href="#analysis">Analysis & AI</a></div>':''}</article></div><div class="entry-next"><a href="#" data-return-index>Back to all plants</a><a href="#${next.id}">Next reading: ${next.name}</a></div>`;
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

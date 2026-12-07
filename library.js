(() => {
'use strict';
const root=document.getElementById('libraryView');
const base=new URL('content/textbooks/',document.baseURI);
const words={
en:{library:'Library',search:'Search all chapters',saved:'Saved study items',back:'Library',draft:'Not yet published',empty:'No published chapters yet.',bookmark:'Bookmark',highlight:'Highlight paragraph',note:'Personal note',save:'Save note',remove:'Remove',listen:'Listen',stop:'Stop',unavailable:'Audio unavailable',error:'Unable to load library. Try again.',noResults:'No matches',language:'Content language',storage:'Notes remain on this device; clearing browser data removes them.'},
am:{library:'መጻሕፍት',search:'ምዕራፎችን ፈልግ',saved:'የተቀመጡ ማስታወሻዎች',back:'መጻሕፍት',draft:'ገና አልታተመም',empty:'የታተመ ምዕራፍ የለም።',bookmark:'ዕልባት',highlight:'አንቀጽ አድምቅ',note:'የግል ማስታወሻ',save:'አስቀምጥ',remove:'አስወግድ',listen:'አዳምጥ',stop:'አቁም',unavailable:'ድምፅ የለም',error:'መጻሕፍትን መጫን አልተቻለም።',noResults:'ውጤት የለም',language:'ቋንቋ',storage:'ማስታወሻዎች በዚህ መሣሪያ ይቀመጣሉ።'}
};
let catalog,language='en',generation=0;
const key='tewahedo.study.v1';let study={};
try {study=JSON.parse(localStorage.getItem(key)||'{}')||{};}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(study));}catch{alert('Unable to save on this device.');}}
const t=k=>(words[document.documentElement.lang]||words.en)[k]||words.en[k];
function node(tag,text,parent){const el=document.createElement(tag);if(text!=null)el.textContent=text;if(parent)parent.append(el);return el;}
function button(text,fn,parent){const b=node('button',text,parent);b.type='button';b.addEventListener('click',fn);return b;}
function title(obj){return typeof obj==='string'?obj:obj?.[language]||obj?.en||obj?.am||obj?.gez||'';}
function url(path){const u=new URL(path,base);if(u.origin!==base.origin||!u.pathname.startsWith(base.pathname))throw Error('Invalid content path');return u;}
async function json(path){const r=await fetch(url(path));if(!r.ok)throw Error('HTTP '+r.status);return r.json();}
function chapters(book){return book.status==='published'&&book.rightsStatus==='cleared'?(book.chapters||[]).filter(c=>c.language===language&&c.path&&c.status==='published'):[];}
function id(b,c){return b.id+'/'+c.id+'/'+c.language;}
function toolbar(){root.replaceChildren();const bar=node('div',null,root);bar.className='library-tools';button(t('back'),show,bar);button(t('saved'),saved,bar);const label=node('label',t('language')+' ',bar);const sel=node('select',null,label);for(const [v,n] of [['en','English'],['am','አማርኛ'],['gez','ግዕዝ']]){const o=node('option',n,sel);o.value=v;}sel.value=language;sel.onchange=()=>{language=sel.value;show();};}
async function show(){const ticket=++generation;toolbar();try{catalog=catalog||await json('catalog.json');if(ticket!==generation)return;const search=node('input',null,root);search.type='search';search.placeholder=t('search');search.setAttribute('aria-label',t('search'));const results=node('div',null,root);const form=node('div',null,root);button(t('search'),()=>runSearch(search.value,results),form);search.onkeydown=e=>{if(e.key==='Enter')runSearch(search.value,results);};for(const b of catalog.books){const card=node('section',null,root);card.className='card';node('h3',title(b.title),card);const cs=chapters(b);if(!cs.length)node('p',b.status==='draft'?t('draft'):t('empty'),card);for(const c of cs)button(title(c.title),()=>open(b,c),card);} }catch{if(ticket===generation)node('p',t('error'),root);}}
async function runSearch(q,out){const ticket=++generation;out.replaceChildren();q=q.trim().normalize('NFC').toLowerCase();if(!q)return;let found=0,failed=0;for(const b of catalog.books)for(const c of chapters(b)){try{const data=await json(c.path);if(ticket!==generation)return;const body=(data.paragraphs||[]).map(p=>p.text).join(' ');if((title(b.title)+' '+title(c.title)+' '+body).normalize('NFC').toLowerCase().includes(q)){found++;button(title(b.title)+' — '+title(c.title),()=>open(b,c),out);}}catch{failed++;}}if(ticket!==generation)return;if(!found)node('p',t('noResults'),out);if(failed)node('p',t('error'),out);}
async function open(b,c){const ticket=++generation;toolbar();try{const data=await json(c.path);if(ticket!==generation)return;const k=id(b,c);const item=study[k]||(study[k]={highlights:[],note:'',bookmark:false});node('h2',title(c.title),root);const mark=button((item.bookmark?'✓ ':'')+t('bookmark'),()=>{item.bookmark=!item.bookmark;mark.textContent=(item.bookmark?'✓ ':'')+t('bookmark');save();},root);if(data.audio){const a=node('audio',null,root);a.controls=true;a.preload='none';a.src=url(data.audio).href;}if(data.image){const img=node('img',null,root);img.src=url(data.image.path).href;img.alt=data.image.alt||'';img.loading='lazy';}
for(const p of data.paragraphs||[]){const section=node('section',null,root);section.className='library-paragraph';const body=node('p',p.text,section);body.lang=c.language;const render=()=>body.classList.toggle('study-highlight',item.highlights.includes(p.id));render();button(t('highlight'),()=>{item.highlights=item.highlights.includes(p.id)?item.highlights.filter(x=>x!==p.id):[...item.highlights,p.id];render();save();},section);}
const label=node('label',t('note'),root);const note=node('textarea',null,label);note.value=item.note;button(t('save'),()=>{item.note=note.value;save();},root);node('p',t('storage'),root);
}catch{if(ticket===generation)node('p',t('error'),root);}}
function saved(){++generation;toolbar();for(const b of catalog?.books||[])for(const c of chapters(b)){const k=id(b,c),item=study[k];if(!item||!(item.bookmark||item.note||item.highlights.length))continue;const row=node('section',null,root);button(title(b.title)+' — '+title(c.title),()=>open(b,c),row);if(item.note)node('p',item.note,row);button(t('remove'),()=>{delete study[k];save();saved();},row);}}
document.getElementById('bottomNav').addEventListener('click',e=>{if(e.target.closest('[data-panel="library"]'))show();});
document.getElementById('langToggle').addEventListener('click',()=>{document.getElementById('libraryNavLabel').textContent=t('library');if(document.getElementById('panel-library').classList.contains('active'))show();});
document.getElementById('libraryNavLabel').textContent=t('library');
})();
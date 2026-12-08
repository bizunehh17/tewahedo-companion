(()=>{const n=(tag,t,p)=>{const e=document.createElement(tag);if(t!=null)e.textContent=t;if(p)p.append(e);return e;};const button=(t,fn,p)=>{const e=n('button',t,p);e.type='button';e.className='arch-link';e.onclick=fn;return e;};const roots={};const books={mahlet:[{title:'ማኅሌተ ጽጌ',url:'https://www.ethiopianorthodox.org/amharic/holybooks/mahlete%20Tsige.pdf',author:'Original EOTC source edition'}],gadlat:[{title:'ገድለ ሐዋርያት · Volume I (1899)',url:'https://archive.org/details/contendingsofapo01budguoft',embed:'https://archive.org/embed/contendingsofapo01budguoft',author:'E. A. Wallis Budge (editor); original Ethiopic edition, Henry Frowde, 1899. Public-domain historical edition in the US. Online reader.'},{title:'ገድለ ሰማዕታት',url:'https://www.ethiopianorthodox.org/amharic/holybooks/gedele%20semaetat.pdf',author:'Original EOTC source edition'},{title:'ገድለ ተክለ ሃይማኖት · Volume I (1906)',url:'https://archive.org/details/gri_33125012259343',embed:'https://archive.org/embed/gri_33125012259343',author:'E. A. Wallis Budge (editor and translator). Geʽez and English; 792 scanned pages. Printed page 242 reported missing. Historical public-domain edition in the US; online reading only.'},{title:'ገድለ ተክለ ሃይማኖት · Volume II (1906)',url:'https://archive.org/download/gri_33125012259277/gri_33125012259277.pdf',author:'E. A. Wallis Budge (editor and translator); Getty Research Institute scan. Geʽez and English. Public domain in the US. Online PDF; local copy not yet installed.'}],geez:[]};const patterns={mahlet:/ምዕራፍ|ዚቅ|ድጓ|ማኅሌት/,geez:/ልሳነ ግ[እዕ]ዝ|የግ[እዕ]ዝ ቋንቋ|^ግ[እዕ]ዝ፣/};const scope=new URL('./',document.baseURI);
function localUrl(b){try{const u=new URL(b.url||'',scope);return u.origin===scope.origin&&u.pathname.startsWith(scope.pathname+'content/')&&u.pathname.toLowerCase().endsWith('.pdf')?u:null;}catch{return null;}}
function db(){return new Promise((resolve,reject)=>{const req=indexedDB.open('tewahedo-private-pdfs',1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('books'))req.result.createObjectStore('books');};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
async function privatePdf(key,file){const conn=await db();try{return await new Promise((resolve,reject)=>{const tx=conn.transaction('books',file?'readwrite':'readonly');const req=file?tx.objectStore('books').put(file,key):tx.objectStore('books').get(key);let result;req.onsuccess=()=>{result=req.result;};tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}finally{conn.close();}}
async function validPdf(blob){return blob&&blob.size>=5&&(await blob.slice(0,1024).text()).includes('%PDF-');}
const activeUrls=new WeakMap();
function release(root){const old=activeUrls.get(root);if(old){URL.revokeObjectURL(old);activeUrls.delete(root);}}
async function pdf(b,p,back){release(p);p.replaceChildren();button('← Books',()=>{release(p);back();},p);n('h2',b.title,p);n('p',b.author||'',p);const status=n('p','Loading local PDF…',p);const target=n('div',null,p);const alive=()=>p.contains(status);const local=localUrl(b);const key=b.id||b.url||b.title;
async function show(blob,description){
if(!alive())return;release(p);target.replaceChildren();status.textContent='Loading PDF.js…';
const u=URL.createObjectURL(blob);activeUrls.set(p,u);
try{
let lib,base=new URL('pdfjs/',scope).href;
try{lib=await import(base+'build/pdf.mjs');}catch{base='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/';lib=await import(base+'legacy/build/pdf.mjs');}
if(!alive())return;
lib.GlobalWorkerOptions.workerSrc=base+(base.startsWith(scope.origin)?'build/pdf.worker.mjs':'legacy/build/pdf.worker.mjs');
const task=lib.getDocument({data:new Uint8Array(await blob.arrayBuffer()),cMapUrl:base+'cmaps/',cMapPacked:true,standardFontDataUrl:base+'standard_fonts/',wasmUrl:base+'wasm/',isEvalSupported:false});
const doc=await task.promise;if(!alive()){await task.destroy();return;}
const bar=n('div',null,target);bar.style.cssText='display:flex;flex-wrap:wrap;gap:.5rem;align-items:center';
const pageInput=n('input',null,bar);pageInput.type='number';pageInput.min=1;pageInput.max=doc.numPages;pageInput.setAttribute('aria-label','Page number');pageInput.style.width='5em';
const count=n('span',' / '+doc.numPages,bar);let page=1,zoom=1,revision=0;
const progressKey='tewahedo.pdf.page.'+key;try{page=Math.max(1,Math.min(doc.numPages,Math.trunc(Number(localStorage.getItem(progressKey)))||1));}catch{}
const viewport=n('div',null,target);viewport.style.cssText='overflow:auto;max-width:100%;height:75vh;background:#ddd;padding:4px;text-align:center;overscroll-behavior:contain';
const first=await doc.getPage(1);const initial=first.getViewport({scale:1});const slots=[],jobs=new Map();let disposed=false,working=false,scheduled=false;
function width(){return Math.max(100,viewport.clientWidth-16);}
function sizeSlot(slot){const w=width()*zoom;slot.el.style.width=w+'px';slot.el.style.height=Math.round(w*slot.aspect)+'px';}
for(let i=1;i<=doc.numPages;i++){const el=n('section',null,viewport);el.style.cssText='position:relative;margin:0 auto 12px;background:white;color:#333;display:flex;align-items:center;justify-content:center;flex-shrink:0';el.setAttribute('aria-label','Page '+i);const slot={el,num:i,aspect:initial.height/initial.width,ready:false};slots.push(slot);sizeSlot(slot);n('span','Page '+i,el);}
function position(){const top=viewport.scrollTop,h=viewport.clientHeight;let lo=0,hi=slots.length-1;while(lo<hi){const mid=(lo+hi)>>1;if(slots[mid].el.offsetTop+slots[mid].el.offsetHeight<top+h*.35)lo=mid+1;else hi=mid;}return lo;}
function record(i){page=i+1;pageInput.value=page;status.textContent=description+' · PDF.js · Page '+page+' of '+doc.numPages;try{localStorage.setItem(progressKey,String(page));}catch{}}
async function draw(slot,token){const pg=await doc.getPage(slot.num);if(disposed||token!==revision)return;const normal=pg.getViewport({scale:1});slot.aspect=normal.height/normal.width;sizeSlot(slot);const v=pg.getViewport({scale:width()*zoom/normal.width});const canvas=document.createElement('canvas');const ratio=Math.min(window.devicePixelRatio||1,2,Math.sqrt(5000000/(v.width*v.height)));canvas.width=Math.max(1,Math.ceil(v.width*ratio));canvas.height=Math.max(1,Math.ceil(v.height*ratio));canvas.style.cssText='display:block;width:100%;height:100%';const job=pg.render({canvasContext:canvas.getContext('2d'),canvas,viewport:v,transform:[ratio,0,0,ratio,0,0]});jobs.set(slot.num,job);try{await job.promise;if(!disposed&&token===revision){slot.el.replaceChildren(canvas);slot.ready=true;}}finally{jobs.delete(slot.num);}}
async function refresh(){scheduled=false;if(disposed||working||!alive())return;working=true;const token=revision;try{const center=position();record(center);for(const slot of slots){if(Math.abs(slot.num-1-center)>5&&slot.ready){slot.el.replaceChildren();n('span','Page '+slot.num,slot.el);slot.ready=false;}}for(const i of [center,center+1,center-1,center+2,center-2]){if(disposed||token!==revision)break;const slot=slots[i];if(!slot||slot.ready)continue;try{await draw(slot,token);}catch(e){if(!disposed&&token===revision&&e.name!=='RenderingCancelledException'){slot.el.replaceChildren();button('Retry page '+slot.num,()=>{slot.ready=false;schedule();},slot.el);slot.ready=true;}}}}finally{working=false;if(!disposed&&(token!==revision||position()!==page-1))schedule();}}
function schedule(){if(!scheduled&&!disposed){scheduled=true;requestAnimationFrame(refresh);}}
function go(v){const i=Math.max(0,Math.min(doc.numPages-1,Math.trunc(Number(v)||1)-1));viewport.scrollTop=slots[i].el.offsetTop;record(i);schedule();}
function resize(z){const i=page;zoom=z;revision++;for(const job of jobs.values())job.cancel();for(const slot of slots){slot.ready=false;slot.el.replaceChildren();n('span','Page '+slot.num,slot.el);sizeSlot(slot);}go(i);}
viewport.style.position='relative';
// offsetTop is relative to the positioned viewport.
function scrollPage(v){const i=Math.max(0,Math.min(doc.numPages-1,Math.trunc(Number(v)||1)-1));viewport.scrollTop=slots[i].el.offsetTop;record(i);schedule();}
button('Previous',()=>scrollPage(page-1),bar);button('Next',()=>scrollPage(page+1),bar);pageInput.onchange=()=>scrollPage(pageInput.value);
button('Zoom −',()=>resize(Math.max(.5,zoom/1.25)),bar);button('Zoom +',()=>resize(Math.min(3,zoom*1.25)),bar);button('Fit',()=>resize(1),bar);
viewport.addEventListener('scroll',schedule,{passive:true});
button('Save offline',async()=>{try{await privatePdf(key,blob);if(alive())status.textContent='Saved on this device for offline reading (reader assets must also be available).';}catch(e){if(alive())status.textContent='Unable to save offline: '+e.message;}},bar);
const observer=new MutationObserver(()=>{if(!alive()||!target.contains(bar)){observer.disconnect();disposed=true;revision++;for(const job of jobs.values())job.cancel();task.destroy().catch(()=>{});}});observer.observe(p,{childList:true,subtree:true});
let lastWidth=width();const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(()=>{if(disposed){ro.disconnect();return;}const w=width();if(Math.abs(w-lastWidth)>8){lastWidth=w;resize(zoom);}}):null;if(ro)ro.observe(viewport);
scrollPage(page);
}catch(e){if(!alive())return;target.replaceChildren();status.textContent='PDF.js unavailable: '+e.message+' · using browser PDF viewer';const f=n('iframe',null,target);f.className='heritage-pdf';f.title=b.title;f.src=u;f.style.width='100%';f.style.minHeight='75vh';}
if(alive()){const a=n('a','Save original PDF to this device',target);a.href=u;a.download=(b.title||'book')+'.pdf';}}
function importControl(){if(!alive())return;if(b.id&&p===roots.mahlet){status.textContent='This Mahlet file could not be loaded. Please try again online or report the problem.';button('Retry',()=>pdf(b,p,back),target);return;}status.textContent='Local PDF not installed · የመጽሐፉ ፋይል ገና አልተጫነም።';n('p','No external PDF will open. A lawful personal copy can be imported for private reading on this device; it is not published or uploaded.',target);const label=n('label','Choose a PDF · ',target);const file=n('input',null,label);file.type='file';file.accept='application/pdf,.pdf';file.onchange=async()=>{const chosen=file.files[0];if(!chosen)return;try{if(!await validPdf(chosen))throw Error('Invalid PDF');const blob=new Blob([chosen],{type:'application/pdf'});await privatePdf(key,blob);show(blob,'Private local PDF · available on this device');}catch(e){if(alive())status.textContent='Unable to import PDF: '+e.message;}};}
try{if(local){const response=await fetch(local.href);if(!response.ok)throw Error('HTTP '+response.status);const blob=await response.blob();if(!await validPdf(blob))throw Error('Invalid PDF response');show(new Blob([blob],{type:'application/pdf'}),'Original PDF · in-app reader');return;}}catch(e){if(alive())status.textContent='Local file unavailable: '+e.message;}
try{const saved=await privatePdf(key);if(await validPdf(saved)){show(saved,'Private local PDF · available on this device');return;}}catch(e){console.warn('Private PDF storage unavailable',e);}importControl();}
async function presentation(b,root,back){
 release(root);root._mahletToken=null;root.replaceChildren();button('← Mahlet library',back,root);n('h2',b.title,root);const status=n('p','Loading original presentation…',root);const target=n('div',null,root);const alive=()=>root.contains(status);
 try{
 const url=new URL(b.presentation,scope);if(url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname+'content/mahlet/ppt/')||!url.pathname.endsWith('.pptx'))throw Error('Invalid presentation path');
 const download=n('a','Download original PowerPoint · የፓወርፖይንት ፋይል',root);download.href=url.href;download.download=url.pathname.split('/').pop();
 const response=await fetch(url.href);if(!response.ok)throw Error('HTTP '+response.status);
 const bytes=new Uint8Array(await response.arrayBuffer()),view=new DataView(bytes.buffer);let end=-1;for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--)if(view.getUint32(i,true)===0x06054b50){end=i;break;}if(end<0)throw Error('Invalid PPTX archive');
 const entries=new Map(),decode=new TextDecoder();let p=view.getUint32(end+16,true);const count=view.getUint16(end+10,true);for(let i=0;i<count;i++){if(view.getUint32(p,true)!==0x02014b50)throw Error('Invalid ZIP directory');const method=view.getUint16(p+10,true),size=view.getUint32(p+20,true),length=view.getUint32(p+24,true),nl=view.getUint16(p+28,true),extra=view.getUint16(p+30,true),comment=view.getUint16(p+32,true),offset=view.getUint32(p+42,true);const name=decode.decode(bytes.subarray(p+46,p+46+nl));entries.set(name,{method,size,length,offset});p+=46+nl+extra+comment;}
 async function read(name){const e=entries.get(name);if(!e)throw Error('Missing '+name);if(e.length>20000000)throw Error('Oversized presentation entry');const start=e.offset+30+view.getUint16(e.offset+26,true)+view.getUint16(e.offset+28,true);const data=bytes.slice(start,start+e.size);if(e.method===0)return data;if(e.method!==8)throw Error('Unsupported ZIP compression');return new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());}
 const names=[...entries.keys()].filter(x=>/^ppt\/slides\/slide\d+\.xml$/.test(x)).sort((a,z)=>Number(a.match(/(\d+)\.xml$/)[1])-Number(z.match(/(\d+)\.xml$/)[1]));if(!names.length)throw Error('No slides');
 const slides=[];for(const name of names){const xml=new DOMParser().parseFromString(decode.decode(await read(name)),'application/xml');const lines=[...xml.getElementsByTagNameNS('http://schemas.openxmlformats.org/drawingml/2006/main','p')].map(p=>[...p.getElementsByTagNameNS('http://schemas.openxmlformats.org/drawingml/2006/main','t')].map(t=>t.textContent).join('')).filter(Boolean);slides.push(lines);}
 if(!alive())return;status.textContent=slides.length+' slides · In-app text presentation (original formatting available in download)';
 let index=0;const nav=n('div',null,target);const prev=button('← Previous',()=>show(index-1),nav);const next=button('Next →',()=>show(index+1),nav);const counter=n('span',null,nav);const slide=n('section',null,target);slide.style.cssText='background:#101f32;color:#fff9eb;padding:1.2rem;border-radius:12px;min-height:50vh;margin-top:.8rem;text-align:center;white-space:pre-wrap;line-height:1.65';const imageName=[...entries.keys()].find(x=>/^ppt\/media\/.*\.(png|jpe?g|webp)$/i.test(x));let imageUrl=null;if(imageName){try{const ext=imageName.split('.').pop().toLowerCase();imageUrl=URL.createObjectURL(new Blob([await read(imageName)],{type:'image/'+(ext==='jpg'?'jpeg':ext)}));if(!alive()){URL.revokeObjectURL(imageUrl);return;}activeUrls.set(root,imageUrl);}catch{}}
 function show(i){index=Math.max(0,Math.min(slides.length-1,i));slide.replaceChildren();if(index===0&&imageUrl){const img=n('img',null,slide);img.src=imageUrl;img.alt='Original presentation icon';img.style.cssText='max-height:45vh;max-width:100%;object-fit:contain';}for(const [j,line] of slides[index].entries()){const el=n(j===0?'h3':'p',line,slide);el.style.cssText='font-size:clamp(1rem,3vw,1.6rem);margin:.35em 0;color:'+(j===0?'#eac36d':'#fff9eb');}counter.textContent=' '+(index+1)+' / '+slides.length+' ';prev.disabled=index===0;next.disabled=index===slides.length-1;}
 show(0);
 }catch(e){if(alive())status.textContent='In-app presentation unavailable: '+e.message+' · Use the original PowerPoint download.';}
}
window.openTekleMahlet=async function(){const root=roots.mahlet;try{const res=await fetch('./content/mahlet/catalog.json?v=57');if(!res.ok)throw Error('HTTP '+res.status);const data=await res.json();const b=data.books.find(x=>x.id==='tekle-tahsas');if(!b)throw Error('Missing feast presentation');if(document.getElementById('panel-mahlet').classList.contains('active'))presentation(b,root,()=>mahletHome(root));}catch(e){root.replaceChildren();n('p','Unable to open presentation: '+e.message,root);button('Mahlet library',()=>mahletHome(root),root);}};
async function mahletHome(root){
 const token={};root._mahletToken=token;release(root);root.replaceChildren();
 n('p','Mahlet library · የማኅሌት መጻሕፍት',root);
 const status=n('p','Loading catalog…',root);let entries=[];
 try{const res=await fetch('./content/mahlet/catalog.json?v=57');if(!res.ok)throw Error('HTTP '+res.status);const data=await res.json();if(data.schemaVersion!==1||!Array.isArray(data.books))throw Error('Invalid Mahlet catalog');entries=data.books.filter(b=>typeof b.id==='string'&&typeof b.title==='string');}catch(e){if(root._mahletToken===token)status.textContent='Mahlet catalog unavailable: '+e.message;}
 try{const res=await fetch('./content/references/publication.json');if(res.ok){const d=await res.json();for(const b of d.books||[]){if(patterns.mahlet.test(b.title)&&/^pdf\/ref-[a-f0-9]{12}\.pdf$/.test(b.pdfPath)){entries.push({id:b.id||b.pdfPath,title:b.title,author:b.author,english:b.title.includes('ጥያቄዎችና መልሶቻቸው')?'Study guide · ጥያቄና መልስ':'Reference notes · ማስታወሻ',category:'study',url:'./content/references/'+b.pdfPath,rights:'Existing reference edition; original authors retain rights'});}}}}catch(e){console.warn('Mahlet references unavailable',e);}
 if(root._mahletToken!==token||!root.contains(status))return;
 entries=Array.from(new Map(entries.map(b=>[b.id,b])).values());
 if(!entries.length){status.textContent='No Mahlet records currently available.';return;}
 status.textContent=entries.length+' source records · Installed books open inside the app. Catalog records are not yet full books.';
 const filter=n('select',null,root);filter.setAttribute('aria-label','Mahlet category');
 for(const [v,label] of [['all','All materials · ሁሉም'],['books','Liturgical books · መጻሕፍት'],['feasts','Feast hymns · በዓላት'],['education','Chant education · ዜማ'],['study','Study materials · ትምህርት']]){const o=n('option',label,filter);o.value=v;}
 const search=n('input',null,root);search.type='search';search.placeholder='Search Mahlet · ማኅሌት ፈልግ';search.setAttribute('aria-label','Search Mahlet');
 const available=n('select',null,root);available.setAttribute('aria-label','Availability');for(const [v,label] of [['installed','Available in app · የተጫኑ'],['sources','Source references · ምንጮች'],['all','All records']]){const o=n('option',label,available);o.value=v;}const list=n('div',null,root);
 function render(){list.replaceChildren();const q=search.value.normalize('NFC').toLowerCase().trim();const matches=entries.filter(b=>(available.value==='all'||(available.value==='installed'&&!!(b.presentation||localUrl(b)))||(available.value==='sources'&&!b.presentation&&!localUrl(b)))&&(filter.value==='all'||b.category===filter.value)&&[b.title,b.english,b.author].filter(Boolean).join(' ').normalize('NFC').toLowerCase().includes(q));
 for(const b of matches){
   const card=n('section',null,list);
   card.className='card';
   n('h3',b.title,card);
   n('p',b.english||'',card);
   n('p',b.author||'',card);
   const installed=localUrl(b);
   if(b.presentation){
     button('Open slides · ማኅሌቱን ክፈት',()=>presentation(b,root,()=>mahletHome(root)),card);
   }else if(installed){
     button('Read inside app · አንብብ',()=>pdf(b,root,()=>mahletHome(root)),card);
   }else if(b.source){
     const labels={
       pdf:'Open PDF · PDF ክፈት',
       manuscript:'View manuscript record · የብራና መዝገብ ይመልከቱ',
       audio:'Listen to chant lessons · የዜማ ትምህርት ያዳምጡ',
       text:'Read online · በመስመር ላይ ያንብቡ',
       research:'View research record · የጥናቱን መዝገብ ይመልከቱ'
     };
     const label=labels[b.sourceType]||'View original source · ምንጭ';
     const a=n('a',label,card);
     a.href=b.source;
     a.target='_blank';
     a.rel='noopener noreferrer';
     n('p',b.sourceType==='pdf'&&b.pages?b.pages+' pages · Opens on the source website':'Opens on the source website · በምንጩ ድረ ገጽ ይከፈታል',card);
   }
   const details=n('details',null,card);
   n('summary','Source and attribution · ምንጭ',details);
   n('p',b.rights||'Rights review pending',details);
   if(b.source)n('p',b.source,details);
   const link=b.presentation||installed?.href||b.source;
   button('Report a problem · ችግር ያሳውቁ',()=>window.openAppSection('feedback',{
     title:b.title,link:link?new URL(link,scope).href:''
   }),card);
 }
 if(!matches.length)n('p','No matching materials',list);}
 available.onchange=render;filter.onchange=render;search.oninput=render;render();
}
window.openGabrielMahlet=async function(){const root=roots.mahlet;try{const res=await fetch('./content/mahlet/catalog.json?v=57');if(!res.ok)throw Error('HTTP '+res.status);const d=await res.json();const b=d.books.find(x=>x.id==='gabriel-tahsas');if(!b)throw Error('Missing feast edition');if(!document.getElementById('panel-mahlet').classList.contains('active'))return;root._mahletToken=null;pdf(b,root,()=>mahletHome(root));}catch(e){root.replaceChildren();n('p','Unable to open feast edition: '+e.message,root);button('Mahlet library',()=>mahletHome(root),root);}};
async function home(id){if(id==='mahlet')return mahletHome(roots[id]);const root=roots[id];release(root);root.replaceChildren();n('p','Read locally hosted PDFs inside the app. Missing editions are labeled and can be imported privately.',root);let items=[...books[id]];try{const r=await fetch('./content/references/publication.json');if(!r.ok)throw Error('HTTP '+r.status);const d=await r.json();if(patterns[id])items.push(...d.books.filter(b=>patterns[id].test(b.title)&&/^pdf\/ref-[a-f0-9]{12}\.pdf$/.test(b.pdfPath)).map(b=>({title:b.title,author:b.author,url:'./content/references/'+b.pdfPath})));}catch(e){n('p','Local textbook index unavailable: '+e.message,root);}items=Array.from(new Map(items.map(b=>[b.url,b])).values());const search=n('input',null,root);search.type='search';search.placeholder='Search titles · መጽሐፍ ፈልግ';search.setAttribute('aria-label','Search book titles');const list=n('div',null,root);for(const b of items){const c=n('section',null,list);c.className='card';c.dataset.search=(b.title+' '+(b.author||'')).toLowerCase();button(b.title,()=>pdf(b,root,()=>home(id)),c);n('p',b.author,c);n('p',localUrl(b)?'Local PDF listed':'Local PDF installation pending',c);}search.oninput=()=>{const q=search.value.trim().toLowerCase();for(const c of list.children)c.hidden=!c.dataset.search.includes(q);};if(!items.length)n('p','No available PDF editions.',root);}for(const id of Object.keys(books))roots[id]=document.getElementById(id+'PdfReader');window.openHeritagePdf=home;window.openReferencePdf=(b,p,back)=>pdf(b,p,back);})();